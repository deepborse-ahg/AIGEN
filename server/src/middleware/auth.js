import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

export const protect = asyncHandler(async (request, response, next) => {
  const header = request.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    throw new AppError("Authentication required", 401);
  }

  const token = header.split(" ")[1];
  let decoded;
  try {
    decoded = jwt.verify(token, env.JWT_SECRET);
  } catch (error) {
    throw new AppError("Invalid or expired token", 401, { code: "INVALID_TOKEN" });
  }
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    throw new AppError("User not found", 401);
  }

  if (!user.isActive) {
    throw new AppError("Account is inactive", 403);
  }

  if (decoded.role && decoded.role !== user.role) {
    throw new AppError("Invalid token role", 401, { code: "INVALID_TOKEN_ROLE" });
  }

  request.user = {
    id: user._id.toString(),
    role: user.role,
    email: user.email,
    name: user.name
  };
  next();
});

export function requireRole(...roles) {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return next(new AppError("Access denied", 403));
    }

    next();
  };
}
