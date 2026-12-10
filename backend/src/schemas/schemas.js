import { z } from "zod";

export const registerSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre es obligatorio"),
  email: z.string().trim().email("Correo electrónico inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Correo electrónico inválido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export const preguntaSchema = z.object({
  categoria: z.string().trim().min(1, "La categoría es obligatoria"),
  enunciado: z.string().trim().min(4, "El enunciado es obligatorio"),
  opciones: z
    .array(z.string().trim().min(1, "Cada opción debe tener texto"))
    .min(2, "Debe haber al menos 2 opciones"),
  respuestaCorrecta: z.number().int().min(0),
});

export const iniciarPartidaSchema = z.object({
  categoria: z.string().trim().optional(),
  cantidad: z.number().int().min(1).max(20).optional(),
});

export const finalizarPartidaSchema = z.object({
  respuestas: z
    .array(
      z.object({
        preguntaId: z.number().int().positive(),
        respuestaSeleccionada: z.number().int().nullable().optional(),
      })
    )
    .default([]),
});