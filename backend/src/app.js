import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import preguntasRoutes from "./routes/preguntas.routes.js";
import partidasRoutes from "./routes/partidas.routes.js";
import { notFoundMiddleware } from "./middlewares/notFound.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/preguntas", preguntasRoutes);
app.use("/api/partidas", partidasRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;