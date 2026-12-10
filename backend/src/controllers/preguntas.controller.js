import {
  actualizarPregunta,
  crearPregunta,
  eliminarPregunta,
  obtenerPreguntas,
} from "../services/preguntas.service.js";

export async function getPreguntasController(req, res, next) {
  try {
    const data = await obtenerPreguntas({ categoria: req.query.categoria });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function createPreguntaController(req, res, next) {
  try {
    const data = await crearPregunta(req.body);
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}

export async function updatePreguntaController(req, res, next) {
  try {
    const data = await actualizarPregunta(req.params.id, req.body);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function deletePreguntaController(req, res, next) {
  try {
    const data = await eliminarPregunta(req.params.id);
    res.json(data);
  } catch (err) {
    next(err);
  }
}