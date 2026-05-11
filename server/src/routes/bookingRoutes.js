import { Router } from "express";

import {
  createBooking,
  getBookingById,
  getBookings
} from "../controllers/bookingController.js";
import { protect, requireRole } from "../middleware/auth.js";
import { schemas, validateBody, validateObjectIdParam } from "../middleware/validate.js";

const router = Router();

router.use(protect);

router
  .route("/")
  .get(requireRole("user", "technician", "admin"), getBookings)
  .post(requireRole("user"), validateBody(schemas.createBooking), createBooking);
router
  .route("/:id")
  .get(requireRole("user", "technician", "admin"), validateObjectIdParam("id"), getBookingById);

export default router;
