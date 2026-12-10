import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "cambia_este_secreto_por_uno_seguro";

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ mensaje: "Token de autenticación requerido" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.usuario = payload;
    req.user = payload;
    return next();
  } catch {
    return res.status(401).json({ mensaje: "Token inválido o expirado" });
  }
}

export function adminMiddleware(req, res, next) {
  const rol = req.usuario?.rol || req.user?.rol || req.user?.role;
  if (rol !== "administrador" && rol !== "admin") {
    return res.status(403).json({ mensaje: "Acceso restringido a administradores" });
  }
  return next();
}