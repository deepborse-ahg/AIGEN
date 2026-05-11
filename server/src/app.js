import cors from "cors";
import express from "express";
import helmet from "helmet";

import { env, getAllowedOrigins } from "./config/env.js";
import adminRoutes from "./routes/adminRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import { globalRateLimiter } from "./middleware/rateLimit.js";
import { requestLogger } from "./middleware/requestLogger.js";
import technicianRoutes from "./routes/technicianRoutes.js";
import technicianPublicRoutes from "./routes/technicianPublicRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { AppError } from "./utils/AppError.js";

const app = express();
const allowedOrigins = getAllowedOrigins();

app.use(requestLogger);
app.use(
  helmet({
    crossOriginResourcePolicy: false
  })
);
app.use(globalRateLimiter);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new AppError("Origin not allowed by CORS", 403, { code: "CORS_ORIGIN_BLOCKED" }));
    }
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (request, response) => {
  response.json({
    success: true,
    data: { ok: true, service: "GEN-SERV API", environment: env.NODE_ENV }
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/technician", technicianRoutes);
app.use("/api/technicians", technicianPublicRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reviews", reviewRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
