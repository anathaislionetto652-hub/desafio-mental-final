import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

export function errorMiddleware(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  console.error(error);

  if (error instanceof ZodError) {
    return res.status(400).json({
      mensaje: "Los datos enviados no son válidos",
      errores: error.issues.map((issue) => ({
        campo: issue.path.join("."),
        mensaje: issue.message,
      })),
    });
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return res.status(409).json({
      mensaje: "Ya existe un registro con ese valor",
    });
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    return res.status(404).json({
      mensaje: "No se encontró el registro solicitado",
    });
  }

  const status = error.statusCode || error.status;
  if (status && status >= 400 && status < 500) {
    return res.status(status).json({
      mensaje: error.message || "Solicitud inválida",
    });
  }

  return res.status(500).json({
    mensaje: "Ocurrió un error interno del servidor",
  });
}