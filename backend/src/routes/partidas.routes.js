import { Router } from "express";
import {
  abandonarPartidaController,
  estadisticasController,
  finalizarPartidaController,
  iniciarPartidaController,
} from "../controllers/partidas.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { finalizarPartidaSchema, iniciarPartidaSchema } from "../schemas/schemas.js";

const router = Router();

router.post("/iniciar", authMiddleware, validateBody(iniciarPartidaSchema), iniciarPartidaController);
router.post("/:id/finalizar", authMiddleware, validateBody(finalizarPartidaSchema), finalizarPartidaController);
router.post("/:id/abandonar", authMiddleware, abandonarPartidaController);
router.get("/estadisticas", authMiddleware, estadisticasController);

export default router;