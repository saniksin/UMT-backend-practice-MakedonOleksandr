import { Router } from "express";

import { upload } from "../../middlewares/upload.js";
import { validateBody, validateParams, validateQuery } from "../../middlewares/validate.js";
import { idParamSchema } from "../../utils/commonSchemas.js";
import * as bouquetController from "./bouquet.controller.js";
import { createBouquetSchema, favoriteBouquetSchema, listBouquetsQuerySchema, updateBouquetSchema } from "./bouquet.schemas.js";

const router = Router();

router.get("/", validateQuery(listBouquetsQuerySchema), bouquetController.list);
// Declared before "/:id" so "favorites" isn't parsed as an id.
router.get("/favorites", bouquetController.favorites);
router.get("/:id", validateParams(idParamSchema), bouquetController.getById);

// Create with an image upload (field name: "photo").
router.post("/", upload.single("photo"), validateBody(createBouquetSchema), bouquetController.create);

// Update text fields (empty body → 400 via updateBouquetSchema.min(1)).
router.put("/:id", validateParams(idParamSchema), validateBody(updateBouquetSchema), bouquetController.update);

// Toggle / set the favorite flag.
router.patch(
  "/:id/favorite",
  validateParams(idParamSchema),
  validateBody(favoriteBouquetSchema),
  bouquetController.toggleFavorite
);

// Replace the bouquet photo (multipart/form-data, field "photo").
router.patch("/:id/photo", validateParams(idParamSchema), upload.single("photo"), bouquetController.updatePhoto);

router.delete("/:id", validateParams(idParamSchema), bouquetController.remove);

export default router;
