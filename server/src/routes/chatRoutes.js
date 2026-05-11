import { Router } from "express";

import { getChatByBooking, postChatMessage } from "../controllers/chatController.js";
import { protect, requireRole } from "../middleware/auth.js";
import { schemas, validateBody, validateObjectIdParam } from "../middleware/validate.js";

const router = Router();

router.use(protect, requireRole("user", "technician", "admin"));

router
  .route("/:bookingId")
  .get(validateObjectIdParam("bookingId"), getChatByBooking)
  .post(validateObjectIdParam("bookingId"), validateBody(schemas.chatMessage), postChatMessage);

export default router;
