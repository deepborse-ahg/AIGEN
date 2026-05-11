import { Router } from "express";

import {
  getPublicTechnicianById,
  getPublicTechnicians
} from "../controllers/publicTechnicianController.js";
import { schemas, validateObjectIdParam, validateQuery } from "../middleware/validate.js";

const router = Router();

router.get("/", validateQuery(schemas.publicTechnicianFilters), getPublicTechnicians);
router.get("/:id", validateObjectIdParam("id"), getPublicTechnicianById);

export default router;
