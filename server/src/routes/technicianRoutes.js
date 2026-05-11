import { Router } from "express";

import {
  decideOnRequest,
  getTechnicianDashboard,
  getTechnicianJobs,
  getTechnicianMessages,
  getTechnicianProfile,
  getTechnicianRequests,
  getAvailabilitySlots,
  updateTechnicianJob,
  updateTechnicianProfile,
  upsertAvailabilitySlots
} from "../controllers/technicianController.js";
import { protect, requireRole } from "../middleware/auth.js";
import {
  schemas,
  validateBody,
  validateObjectIdParam,
  validateDecision,
  validateTechnicianReviewStatus
} from "../middleware/validate.js";

const router = Router();

router.use(protect, requireRole("technician"));

router.get("/dashboard", getTechnicianDashboard);
router.get("/requests", getTechnicianRequests);
router.patch("/requests/:id", validateObjectIdParam("id"), validateDecision, decideOnRequest);
router.get("/jobs", getTechnicianJobs);
router.patch(
  "/jobs/:id",
  validateObjectIdParam("id"),
  validateTechnicianReviewStatus,
  updateTechnicianJob
);
router.get("/profile", getTechnicianProfile);
router.patch("/profile", validateBody(schemas.technicianProfileUpdate), updateTechnicianProfile);
router.get("/messages", getTechnicianMessages);
router.get("/availability", getAvailabilitySlots);
router.post("/availability", validateBody(schemas.availabilitySlot), upsertAvailabilitySlots);

export default router;
