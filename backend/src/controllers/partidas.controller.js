import {
  abandonarPartida,
  finalizarPartida,
  iniciarPartida,
  obtenerEstadisticas,
} from "../services/partidas.service.js";

export async function iniciarPartidaController(req, res, next) {
  try {
    const usuarioId = req.usuario?.id ?? req.user?.id;
    const data = await iniciarPartida(usuarioId, req.body);
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}

export async function finalizarPartidaController(req, res, next) {
  try {
    const usuarioId = req.usuario?.id ?? req.user?.id;
    const data = await finalizarPartida(req.params.id, usuarioId, req.body);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function abandonarPartidaController(req, res, next) {
  try {
    const usuarioId = req.usuario?.id ?? req.user?.id;
    const data = await abandonarPartida(req.params.id, usuarioId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function estadisticasController(req, res, next) {
  try {
    const usuarioId = req.usuario?.id ?? req.user?.id;
    const data = await obtenerEstadisticas(usuarioId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}