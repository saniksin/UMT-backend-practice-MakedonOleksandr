import { Router } from "express";

import { validateBody, validateParams, validateQuery } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/commonSchemas.js";
import * as orderController from "./order.controller.js";
import { createOrderSchema, listOrdersQuerySchema, updateOrderSchema } from "./order.schemas.js";

const router = Router();

router.post("/", validateBody(createOrderSchema), orderController.create);
router.get("/", validateQuery(listOrdersQuerySchema), orderController.list);
router.get("/:id", validateParams(idParamSchema), orderController.getById);
router.put("/:id", validateParams(idParamSchema), validateBody(updateOrderSchema), orderController.update);
router.delete("/:id", validateParams(idParamSchema), orderController.remove);

export default router;
