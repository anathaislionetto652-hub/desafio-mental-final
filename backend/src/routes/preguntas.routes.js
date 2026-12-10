import { Router } from "express";
import {
  createPreguntaController,
  deletePreguntaController,
  getPreguntasController,
  updatePreguntaController,
} from "../controllers/preguntas.controller.js";
import { adminMiddleware, authMiddleware } from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { preguntaSchema } from "../schemas/schemas.js";

const router = Router();

router.get("/", authMiddleware, getPreguntasController);
router.post("/", authMiddleware, adminMiddleware, validateBody(preguntaSchema), createPreguntaController);
router.put("/:id", authMiddleware, adminMiddleware, validateBody(preguntaSchema), updatePreguntaController);
router.delete("/:id", authMiddleware, adminMiddleware, deletePreguntaController);

export default router;