import http from "http";
import net from "net";

import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Server } from "socket.io";

import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env, getAllowedOrigins } from "./config/env.js";
import { Booking } from "./models/Booking.js";
import { Technician } from "./models/Technician.js";
import { User } from "./models/User.js";
import { logger } from "./config/logger.js";
import { getUserRoom, setSocketServer } from "./utils/socket.js";
import { emitAdminSnapshot } from "./utils/realtimeEvents.js";

const PORT = env.PORT;
const allowedOrigins = getAllowedOrigins();
const onlineUserSockets = new Map();

async function canAccessBookingRoom(bookingId, socketUser) {
  const booking = await Booking.findById(bookingId).populate("technicianId");
  if (!booking) {
    return { allowed: false, reason: "Booking not found" };
  }

  const canJoin =
    socketUser.role === "admin" ||
    booking.customerId?.toString() === socketUser.id ||
    booking.technicianId?.userId?.toString() === socketUser.id;

  if (!canJoin) {
    return { allowed: false, reason: "Access denied" };
  }

  return { allowed: true, booking };
}

async function updateTechnicianLiveStatus(userId, status) {
  await Technician.findOneAndUpdate({ userId }, { liveStatus: status, isAvailable: status !== "offline" });
}

async function isPortFree(port) {
  return new Promise((resolve) => {
    const tester = net.createServer();
    tester.once("error", () => resolve(false));
    tester.once("listening", () => {
      tester.close(() => resolve(true));
    });
    tester.listen(port);
  });
}

async function findAvailablePort(startPort, maxRetries = 10) {
  for (let offset = 0; offset <= maxRetries; offset += 1) {
    const candidate = startPort + offset;
    // eslint-disable-next-line no-await-in-loop
    const free = await isPortFree(candidate);
    if (free) {
      return candidate;
    }
    logger.warn(
      { occupiedPort: candidate, retriesLeft: maxRetries - offset },
      "Port is in use, trying next port"
    );
  }

  return null;
}

async function bootstrap() {
  await connectDatabase();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins
    }
  });
  setSocketServer(io);

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token || typeof token !== "string") {
      logger.warn(
        {
          socketId: socket.id,
          origin: socket.handshake.headers?.origin
        },
        "Socket connection rejected: missing token"
      );
      return next(new Error("Authentication required"));
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("_id role email name");
      if (!user) {
        return next(new Error("Invalid token"));
      }

      if (decoded.role && decoded.role !== user.role) {
        return next(new Error("Invalid token role"));
      }

      socket.user = {
        id: user._id.toString(),
        role: user.role,
        email: user.email,
        name: user.name
      };
      next();
    } catch (error) {
      logger.warn(
        {
          socketId: socket.id,
          origin: socket.handshake.headers?.origin,
          message: error.message
        },
        "Socket connection rejected: invalid token"
      );
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const userRoom = getUserRoom(socket.user.id);
    socket.join(userRoom);
    socket.join(`role:${socket.user.role}`);

    if (!onlineUserSockets.has(socket.user.id)) {
      onlineUserSockets.set(socket.user.id, new Set());
    }
    onlineUserSockets.get(socket.user.id).add(socket.id);

    if (socket.user.role === "technician") {
      updateTechnicianLiveStatus(socket.user.id, "online").catch((error) => {
        logger.warn({ userId: socket.user.id, error: error.message }, "Failed to update online status");
      });
      emitAdminSnapshot().catch(() => {});
    }

    logger.info(
      {
        socketId: socket.id,
        userId: socket.user?.id,
        role: socket.user?.role
      },
      "Socket connected"
    );

    socket.on("join-booking-room", async (bookingId) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
          socket.emit("socket:error", { message: "Invalid booking id" });
          return;
        }

        const access = await canAccessBookingRoom(bookingId, socket.user);
        if (!access.allowed) {
          socket.emit("socket:error", { message: access.reason });
          return;
        }

        socket.join(bookingId);
        socket.emit("booking-room:joined", { bookingId });
      } catch (error) {
        logger.warn(
          {
            socketId: socket.id,
            bookingId,
            error: error.message
          },
          "Socket failed to join booking room"
        );
        socket.emit("socket:error", { message: "Unable to join booking room" });
      }
    });

    socket.on("leave-booking-room", (bookingId) => {
      socket.leave(bookingId);
    });

    socket.on("chat:typing", async ({ bookingId, isTyping }) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
          return;
        }

        const access = await canAccessBookingRoom(bookingId, socket.user);
        if (!access.allowed) {
          return;
        }

        socket.to(bookingId).emit("chat:typing", {
          bookingId,
          userId: socket.user.id,
          role: socket.user.role,
          isTyping: Boolean(isTyping)
        });
      } catch (error) {
        logger.warn(
          {
            socketId: socket.id,
            bookingId,
            error: error.message
          },
          "Failed to broadcast typing status"
        );
      }
    });

    socket.on("disconnect", (reason) => {
      const userSockets = onlineUserSockets.get(socket.user.id);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUserSockets.delete(socket.user.id);
          if (socket.user.role === "technician") {
            updateTechnicianLiveStatus(socket.user.id, "offline").catch((error) => {
              logger.warn(
                { userId: socket.user.id, error: error.message },
                "Failed to update offline status"
              );
            });
            emitAdminSnapshot().catch(() => {});
          }
        }
      }

      logger.info(
        {
          socketId: socket.id,
          userId: socket.user?.id,
          reason
        },
        "Socket disconnected"
      );
    });
  });

  const selectedPort = await findAvailablePort(PORT, 10);
  if (!selectedPort) {
    logger.error(
      { startPort: PORT },
      "No available port found in retry range. Stop existing process or set PORT explicitly."
    );
    process.exit(1);
  }

  server.listen(selectedPort, () => {
    logger.info({ port: selectedPort, allowedOrigins }, "GEN-SERV API running");
  });
}

// Global error handlers for production stability
process.on("uncaughtException", (error) => {
  logger.fatal({ error: error.message, stack: error.stack }, "Uncaught Exception! Shutting down gracefully...");
  process.exit(1);
});

process.on("unhandledRejection", (error) => {
  logger.fatal({ error: error?.message || error, stack: error?.stack }, "Unhandled Rejection! Shutting down gracefully...");
  process.exit(1);
});

bootstrap();
