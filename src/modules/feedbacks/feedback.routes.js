import { Router } from "express";

import { validateBody, validateParams } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/commonSchemas.js";
import * as feedbackController from "./feedback.controller.js";
import { createFeedbackSchema, updateFeedbackSchema } from "./feedback.schemas.js";

const router = Router();

router.get("/", feedbackController.list);
router.get("/:id", validateParams(idParamSchema), feedbackController.getById);
router.post("/", validateBody(createFeedbackSchema), feedbackController.create);
router.put("/:id", validateParams(idParamSchema), validateBody(updateFeedbackSchema), feedbackController.update);
router.delete("/:id", validateParams(idParamSchema), feedbackController.remove);

export default router;
