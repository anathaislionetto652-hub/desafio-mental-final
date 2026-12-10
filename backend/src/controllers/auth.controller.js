import { iniciarSesion, registrarUsuario } from "../services/auth.service.js";

export async function registerController(req, res, next) {
  try {
    const data = await registrarUsuario(req.body);
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}

export async function loginController(req, res, next) {
  try {
    const data = await iniciarSesion(req.body);
    res.json(data);
  } catch (err) {
    next(err);
  }
}