import { Router } from "express";

import {
  createHandoff,
  exchangeHandoff,
  forgotPassword,
  getCurrentUser,
  googleLogin,
  login,
  logout,
  refreshSession,
  register,
  registerTechnician,
  resetPassword
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { authRateLimiter } from "../middleware/rateLimit.js";
import { schemas, validateBody } from "../middleware/validate.js";

const router = Router();

router.post("/register", authRateLimiter, validateBody(schemas.register), register);
router.post(
  "/register-technician",
  authRateLimiter,
  validateBody(schemas.registerTechnician),
  registerTechnician
);
router.post("/login", authRateLimiter, validateBody(schemas.login), login);
router.post("/google", authRateLimiter, validateBody(schemas.googleLogin), googleLogin);
router.post("/refresh", authRateLimiter, validateBody(schemas.refreshSession), refreshSession);
router.post("/logout", protect, validateBody(schemas.logout), logout);
router.post("/forgot-password", authRateLimiter, validateBody(schemas.forgotPassword), forgotPassword);
router.post("/reset-password", authRateLimiter, validateBody(schemas.resetPassword), resetPassword);
router.post("/handoff", protect, createHandoff);
router.post(
  "/handoff/exchange",
  authRateLimiter,
  validateBody(schemas.authHandoffExchange),
  exchangeHandoff
);
router.get("/me", protect, getCurrentUser);

export default router;
