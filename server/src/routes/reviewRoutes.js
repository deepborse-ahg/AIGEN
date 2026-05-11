import { Router } from "express";

import { createReview, getTechnicianReviews } from "../controllers/reviewController.js";
import { protect, requireRole } from "../middleware/auth.js";
import { schemas, validateBody, validateObjectIdParam } from "../middleware/validate.js";

const router = Router();

router.get("/technician/:technicianId", validateObjectIdParam("technicianId"), getTechnicianReviews);
router.post(
  "/booking/:bookingId",
  protect,
  requireRole("user"),
  validateObjectIdParam("bookingId"),
  validateBody(schemas.createReview),
  createReview
);

export default router;
