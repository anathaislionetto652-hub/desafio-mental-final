import { prisma } from "../config/prisma.js";

function mezclarArray(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export async function iniciarPartida(usuarioId, { categoria, cantidad = 5 } = {}) {
  const where = categoria && categoria !== "todas" ? { categoria } : {};
  const banco = await prisma.pregunta.findMany({
    where,
    include: { opciones: { orderBy: { id: "asc" } } },
  });

  if (banco.length === 0) {
    const err = new Error("No hay preguntas suficientes para esta categoría");
    err.statusCode = 400;
    throw err;
  }

  const elegidas = mezclarArray(banco).slice(0, Math.min(cantidad, banco.length));

  const partida = await prisma.partida.create({
    data: {
      usuarioId,
      categoria: categoria && categoria !== "todas" ? categoria : "Todas",
      estado: "en_curso",
      totalPreguntas: elegidas.length,
    },
  });

  return {
    id: partida.id,
    categoria: partida.categoria,
    estado: partida.estado,
    preguntas: elegidas.map((p) => ({
      id: p.id,
      categoria: p.categoria,
      enunciado: p.enunciado,
      opciones: p.opciones.map((op) => op.texto),
    })),
  };
}

export async function finalizarPartida(partidaId, usuarioId, { respuestas = [] } = {}) {
  const id = Number(partidaId);
  const partida = await prisma.partida.findUnique({ where: { id } });
  if (!partida) {
    const err = new Error("Partida no encontrada");
    err.statusCode = 404;
    throw err;
  }
  if (partida.usuarioId !== usuarioId) {
    const err = new Error("No tienes permiso sobre esta partida");
    err.statusCode = 403;
    throw err;
  }

  const preguntaIds = respuestas.map((r) => r.preguntaId).filter(Boolean);
  const preguntasDb = await prisma.pregunta.findMany({
    where: { id: { in: preguntaIds } },
    include: { opciones: { orderBy: { id: "asc" } } },
  });
  const mapaPreguntas = new Map(preguntasDb.map((p) => [p.id, p]));

  let aciertos = 0;
  const detalle = respuestas.map((r) => {
    const p = mapaPreguntas.get(r.preguntaId);
    const correctaIdx = p ? p.opciones.findIndex((op) => op.esCorrecta) : -1;
    const esCorrecta =
      typeof r.respuestaSeleccionada === "number" && r.respuestaSeleccionada === correctaIdx;
    if (esCorrecta) aciertos += 1;
    return {
      preguntaId: r.preguntaId,
      enunciado: p?.enunciado || "",
      esCorrecta,
    };
  });

  const puntaje = aciertos * 100;
  const totalPreguntas = partida.totalPreguntas || respuestas.length;

  const actualizada = await prisma.partida.update({
    where: { id },
    data: {
      estado: "finalizada",
      puntaje,
      aciertos,
      totalPreguntas,
      finalizadaEn: new Date(),
    },
  });

  return {
    id: actualizada.id,
    puntaje: actualizada.puntaje,
    aciertos: actualizada.aciertos,
    totalPreguntas: actualizada.totalPreguntas,
    detalle,
  };
}

export async function abandonarPartida(partidaId, usuarioId) {
  const id = Number(partidaId);
  const partida = await prisma.partida.findUnique({ where: { id } });
  if (!partida) {
    const err = new Error("Partida no encontrada");
    err.statusCode = 404;
    throw err;
  }
  if (partida.usuarioId !== usuarioId) {
    const err = new Error("No tienes permiso sobre esta partida");
    err.statusCode = 403;
    throw err;
  }

  await prisma.partida.update({
    where: { id },
    data: {
      estado: "abandonada",
      puntaje: 0,
      finalizadaEn: new Date(),
    },
  });

  return { id, estado: "abandonada" };
}

export async function obtenerEstadisticas(usuarioId) {
  const partidasUsuario = await prisma.partida.findMany({
    where: { usuarioId },
    orderBy: { creadaEn: "desc" },
  });

  const finalizadas = partidasUsuario.filter((p) => p.estado === "finalizada");
  const puntajeTotal = finalizadas.reduce((acc, p) => acc + p.puntaje, 0);
  const totalAciertos = finalizadas.reduce((acc, p) => acc + p.aciertos, 0);
  const totalPreguntas = finalizadas.reduce((acc, p) => acc + p.totalPreguntas, 0);
  const precision =
    totalPreguntas > 0 ? Math.round((totalAciertos / totalPreguntas) * 100) : 0;

  const todasFinalizadas = await prisma.partida.findMany({
    where: { estado: "finalizada" },
    include: { usuario: { select: { id: true, nombre: true, email: true } } },
  });

  const acumulados = new Map();
  for (const p of todasFinalizadas) {
    const actual = acumulados.get(p.usuarioId) || {
      usuarioId: p.usuarioId,
      nombre: p.usuario.nombre,
      email: p.usuario.email,
      puntajeTotal: 0,
    };
    actual.puntajeTotal += p.puntaje;
    acumulados.set(p.usuarioId, actual);
  }

  const ranking = Array.from(acumulados.values()).sort(
    (a, b) => b.puntajeTotal - a.puntajeTotal
  );

  return {
    resumen: {
      partidasJugadas: partidasUsuario.length,
      puntajeTotal,
      precision,
    },
    ranking,
    historial: partidasUsuario.map((p) => ({
      id: p.id,
      categoria: p.categoria,
      estado: p.estado,
      puntaje: p.puntaje,
      aciertos: p.aciertos,
      totalPreguntas: p.totalPreguntas,
    })),
  };
}