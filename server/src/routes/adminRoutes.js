import { Router } from "express";

import {
  getAdminBookings,
  getAdminOverview,
  getAdminTechnicians,
  getAdminUsers,
  updateAdminTechnician
} from "../controllers/adminController.js";
import { protect, requireRole } from "../middleware/auth.js";
import {
  validateObjectIdParam,
  validateTechnicianModerationStatus
} from "../middleware/validate.js";

const router = Router();

router.use(protect, requireRole("admin"));

router.get("/overview", getAdminOverview);
router.get("/users", getAdminUsers);
router.get("/technicians", getAdminTechnicians);
router.patch(
  "/technicians/:id",
  validateObjectIdParam("id"),
  validateTechnicianModerationStatus,
  updateAdminTechnician
);
router.get("/bookings", getAdminBookings);

export default router;
