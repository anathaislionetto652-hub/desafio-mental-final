import { prisma } from "../config/prisma.js";

function mapPregunta(p) {
  const correctaIdx = Math.max(
    0,
    p.opciones.findIndex((op) => op.esCorrecta)
  );
  return {
    id: p.id,
    categoria: p.categoria,
    enunciado: p.enunciado,
    opciones: p.opciones.map((op) => op.texto),
    respuestaCorrecta: correctaIdx,
  };
}

export async function obtenerPreguntas({ categoria } = {}) {
  const where = categoria && categoria !== "todas" ? { categoria } : {};
  const rows = await prisma.pregunta.findMany({
    where,
    include: { opciones: { orderBy: { id: "asc" } } },
    orderBy: { id: "asc" },
  });
  return rows.map(mapPregunta);
}

export async function crearPregunta({ categoria, enunciado, opciones, respuestaCorrecta }) {
  if (respuestaCorrecta >= opciones.length) {
    const err = new Error("El índice de respuesta correcta está fuera de rango");
    err.statusCode = 400;
    throw err;
  }

  const creada = await prisma.pregunta.create({
    data: {
      categoria,
      enunciado,
      opciones: {
        create: opciones.map((texto, idx) => ({
          texto,
          esCorrecta: idx === respuestaCorrecta,
        })),
      },
    },
    include: { opciones: { orderBy: { id: "asc" } } },
  });

  return mapPregunta(creada);
}

export async function actualizarPregunta(id, { categoria, enunciado, opciones, respuestaCorrecta }) {
  const preguntaId = Number(id);
  if (respuestaCorrecta >= opciones.length) {
    const err = new Error("El índice de respuesta correcta está fuera de rango");
    err.statusCode = 400;
    throw err;
  }

  await prisma.opcion.deleteMany({ where: { preguntaId } });
  const actualizada = await prisma.pregunta.update({
    where: { id: preguntaId },
    data: {
      categoria,
      enunciado,
      opciones: {
        create: opciones.map((texto, idx) => ({
          texto,
          esCorrecta: idx === respuestaCorrecta,
        })),
      },
    },
    include: { opciones: { orderBy: { id: "asc" } } },
  });

  return mapPregunta(actualizada);
}

export async function eliminarPregunta(id) {
  const preguntaId = Number(id);
  await prisma.pregunta.delete({ where: { id: preguntaId } });
  return { eliminada: true, id: preguntaId };
}