import { Router } from "express";

import { aiAssistantChat, analyzeProblem } from "../controllers/aiController.js";
import { aiRateLimiter } from "../middleware/rateLimit.js";
import { schemas, validateBody } from "../middleware/validate.js";

const router = Router();

router.post("/analyze", validateBody(schemas.aiAnalyze), analyzeProblem);
router.post("/chat", aiRateLimiter, validateBody(schemas.aiChat), aiAssistantChat);

export default router;
