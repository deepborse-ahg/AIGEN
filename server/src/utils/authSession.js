import crypto from "crypto";

import { env } from "../config/env.js";
import { Session } from "../models/Session.js";
import { generateToken } from "./generateToken.js";

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createAccessToken(user) {
  return generateToken(
    { id: user._id.toString(), email: user.email, role: user.role },
    env.ACCESS_TOKEN_TTL
  );
}

export async function createSessionTokens({ user, userAgent, ipAddress }) {
  const refreshToken = crypto.randomBytes(48).toString("hex");
  const refreshTokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

  await Session.create({
    userId: user._id,
    refreshTokenHash,
    userAgent,
    ipAddress,
    expiresAt
  });

  const accessToken = createAccessToken(user);
  return {
    accessToken,
    refreshToken,
    expiresIn: env.ACCESS_TOKEN_TTL
  };
}

export async function rotateSessionToken({
  refreshToken,
  userAgent,
  ipAddress
}) {
  const refreshTokenHash = hashToken(refreshToken);
  const session = await Session.findOne({ refreshTokenHash, revokedAt: null });
  if (!session || session.expiresAt <= new Date()) {
    return null;
  }

  session.revokedAt = new Date();
  const nextRefreshToken = crypto.randomBytes(48).toString("hex");
  const nextRefreshTokenHash = hashToken(nextRefreshToken);
  session.replacedByTokenHash = nextRefreshTokenHash;
  await session.save();

  const nextSession = await Session.create({
    userId: session.userId,
    refreshTokenHash: nextRefreshTokenHash,
    userAgent,
    ipAddress,
    expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000)
  });

  return {
    session: nextSession,
    refreshToken: nextRefreshToken
  };
}

export async function revokeSessionByRefreshToken(refreshToken) {
  const refreshTokenHash = hashToken(refreshToken);
  const session = await Session.findOne({ refreshTokenHash, revokedAt: null });
  if (!session) {
    return false;
  }

  session.revokedAt = new Date();
  await session.save();
  return true;
}

export async function revokeAllUserSessions(userId) {
  await Session.updateMany({ userId, revokedAt: null }, { $set: { revokedAt: new Date() } });
}
