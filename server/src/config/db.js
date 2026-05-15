import mongoose from "mongoose";
import { logger } from "./logger.js";
import { requireEnv } from "./env.js";

export async function connectDatabase() {
  const connectionString = requireEnv("MONGO_URI");

  const options = {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  };

  try {
    await mongoose.connect(connectionString, options);
    logger.info("MongoDB connection established");
  } catch (error) {
    logger.error({ error: error.message }, "Initial MongoDB connection failed");
    process.exit(1);
  }

  mongoose.connection.on("error", (error) => {
    logger.error({ error: error.message }, "MongoDB connection error");
  });

  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected. Attempting to reconnect...");
  });

  return mongoose.connection;
}
