import mongoose from "mongoose";
import { logger } from "./logger.js";
import { requireEnv } from "./env.js";

export async function connectDatabase() {
  const connectionString = requireEnv("MONGO_URI");

  await mongoose.connect(connectionString);
  logger.info("MongoDB connection established");
  return mongoose.connection;
}
