import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function generateToken(payload, expiresIn = env.JWT_EXPIRES_IN) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn
  });
}
