import bcrypt from "bcryptjs";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";

import { Technician } from "../models/Technician.js";
import { User } from "../models/User.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createAccessToken,
  createSessionTokens,
  revokeAllUserSessions,
  revokeSessionByRefreshToken,
  rotateSessionToken
} from "../utils/authSession.js";
import { consumeAuthHandoffCode, createAuthHandoffCode } from "../utils/authHandoffStore.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { emitAdminSnapshot } from "../utils/realtimeEvents.js";

const googleClient = new OAuth2Client();

function serializeAuthUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive
  };
}

async function buildSessionPayload({ request, user }) {
  const { accessToken, refreshToken, expiresIn } = await createSessionTokens({
    user,
    userAgent: request.headers["user-agent"],
    ipAddress: request.ip
  });

  return {
    token: accessToken,
    refreshToken,
    expiresIn,
    user: serializeAuthUser(user)
  };
}

export const register = asyncHandler(async (request, response) => {
  const { name, email, password, address } = request.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("User already exists", 400);
  }

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
    role: "user",
    address
  });

  const session = await buildSessionPayload({ request, user });
  sendSuccess(response, session, "Registration successful", 201);
});

export const registerTechnician = asyncHandler(async (request, response) => {
  const {
    name,
    email,
    password,
    phone,
    skills,
    serviceCategories,
    experience,
    city,
    pincode,
    aadhaarLast4,
    idProofUrl,
    profilePhotoUrl
  } = request.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("User already exists", 400);
  }

  const user = await User.create({
    name,
    profilePhotoUrl,
    email,
    password: await bcrypt.hash(password, 10),
    role: "technician"
  });

  const primaryCategory = serviceCategories?.[0] ?? "General Service";

  await Technician.create({
    userId: user._id,
    name,
    phone,
    specialty: Array.isArray(skills) ? skills.join(", ") : String(skills ?? ""),
    skills,
    category: primaryCategory,
    serviceCategories,
    experience,
    status: "pending",
    verification: {
      status: "pending",
      aadhaarLast4,
      idProofUrl
    },
    location: {
      city,
      pincode
    },
    isAvailable: false,
    liveStatus: "offline"
  });
  await emitAdminSnapshot();

  const session = await buildSessionPayload({ request, user });
  sendSuccess(
    response,
    {
      ...session,
      onboardingStatus: "pending_review"
    },
    "Technician registration submitted successfully",
    201
  );
});

export const login = asyncHandler(async (request, response) => {
  const { email, password } = request.body;
  const user = await User.findOne({ email });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError("Invalid credentials", 401);
  }

  if (!user.isActive) {
    throw new AppError("Account is inactive", 403);
  }

  const session = await buildSessionPayload({ request, user });
  sendSuccess(response, session);
});

export const googleLogin = asyncHandler(async (request, response) => {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new AppError("Google login is not configured", 500);
  }

  const { idToken } = request.body;
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID
  });

  const payload = ticket.getPayload();
  const email = payload?.email?.toLowerCase();
  const name = payload?.name?.trim();
  const googleId = payload?.sub;

  if (!email || !name || !googleId || !payload?.email_verified) {
    throw new AppError("Invalid Google account payload", 401);
  }

  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name,
      email,
      password: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10),
      role: "user",
      authProvider: "google",
      googleId,
      profilePhotoUrl: payload.picture
    });
  } else {
    if (user.role !== "user") {
      throw new AppError("This account role must use the existing login method", 403);
    }

    if (user.authProvider !== "google" && user.authProvider !== "local") {
      throw new AppError("Unsupported auth provider", 403);
    }

    if (!user.googleId) {
      user.googleId = googleId;
      user.profilePhotoUrl = user.profilePhotoUrl ?? payload.picture;
      await user.save();
    }
  }

  if (!user.isActive) {
    throw new AppError("Account is inactive", 403);
  }

  const session = await buildSessionPayload({ request, user });
  sendSuccess(response, session);
});

export const getCurrentUser = asyncHandler(async (request, response) => {
  const user = await User.findById(request.user.id).select("-password");
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const data = {
    user: serializeAuthUser(user)
  };

  if (user.role === "technician") {
    const technician = await Technician.findOne({ userId: user._id });
    data.technicianId = technician?._id?.toString() ?? null;
  }

  sendSuccess(response, data);
});

export const refreshSession = asyncHandler(async (request, response) => {
  const { refreshToken } = request.body;
  const rotated = await rotateSessionToken({
    refreshToken,
    userAgent: request.headers["user-agent"],
    ipAddress: request.ip
  });

  if (!rotated) {
    throw new AppError("Invalid or expired refresh token", 401, {
      code: "INVALID_REFRESH_TOKEN"
    });
  }

  const user = await User.findById(rotated.session.userId).select("-password");
  if (!user || !user.isActive) {
    throw new AppError("User not found", 401);
  }

  sendSuccess(response, {
    token: createAccessToken(user),
    refreshToken: rotated.refreshToken,
    expiresIn: env.ACCESS_TOKEN_TTL,
    user: serializeAuthUser(user)
  });
});

export const logout = asyncHandler(async (request, response) => {
  const { refreshToken, allSessions = false } = request.body;

  if (allSessions && request.user?.id) {
    await revokeAllUserSessions(request.user.id);
    sendSuccess(response, { loggedOut: true }, "Logged out from all sessions");
    return;
  }

  if (refreshToken) {
    await revokeSessionByRefreshToken(refreshToken);
  }

  sendSuccess(response, { loggedOut: true }, "Logged out");
});

export const forgotPassword = asyncHandler(async (request, response) => {
  const { email } = request.body;
  const user = await User.findOne({ email });

  if (!user) {
    sendSuccess(
      response,
      { sent: true },
      "If an account exists for this email, a reset link has been sent."
    );
    return;
  }

  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  user.resetPasswordTokenHash = tokenHash;
  user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  sendSuccess(
    response,
    {
      sent: true,
      resetToken: process.env.NODE_ENV === "production" ? undefined : token
    },
    "If an account exists for this email, a reset link has been sent."
  );
});

export const resetPassword = asyncHandler(async (request, response) => {
  const { token, password } = request.body;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() }
  });

  if (!user) {
    throw new AppError("Invalid or expired reset token", 400);
  }

  user.password = await bcrypt.hash(password, 10);
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpiresAt = undefined;
  await user.save();

  await revokeAllUserSessions(user._id);
  const session = await buildSessionPayload({ request, user });
  sendSuccess(response, session, "Password reset successful");
});

const targetAppByRole = {
  user: "user",
  technician: "technician",
  admin: "admin"
};

export const createHandoff = asyncHandler(async (request, response) => {
  const targetApp = targetAppByRole[request.user.role];
  if (!targetApp) {
    throw new AppError("Unsupported role for handoff", 400, { code: "INVALID_ROLE" });
  }

  const { code, expiresAt } = createAuthHandoffCode({
    userId: request.user.id,
    role: request.user.role,
    targetApp
  });

  sendSuccess(response, {
    code,
    targetApp,
    expiresAt
  });
});

export const exchangeHandoff = asyncHandler(async (request, response) => {
  const { code, targetApp } = request.body;
  const result = consumeAuthHandoffCode(code, targetApp);

  if (!result.ok) {
    throw new AppError("Invalid or expired auth handoff code", 401, {
      code: "INVALID_HANDOFF_CODE"
    });
  }

  const user = await User.findById(result.record.userId).select("-password");
  if (!user) {
    throw new AppError("User not found", 401);
  }

  if (user.role !== result.record.role) {
    throw new AppError("Invalid handoff role", 401, { code: "INVALID_HANDOFF_ROLE" });
  }

  const session = await buildSessionPayload({ request, user });
  sendSuccess(response, session);
});
