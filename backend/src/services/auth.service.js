import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";

const JWT_SECRET = process.env.JWT_SECRET || "cambia_este_secreto_por_uno_seguro";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = (stored || "").split(":");
  if (!salt || !key) return false;
  const hashBuf = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (hashBuf.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(hashBuf, keyBuf);
}

function signToken(usuario) {
  return jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.rol },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function registrarUsuario({ nombre, email, password }) {
  const user = await prisma.usuario.create({
    data: {
      nombre,
      email,
      passwordHash: hashPassword(password),
      rol: "usuario",
    },
    select: { id: true, nombre: true, email: true, rol: true },
  });

  const token = signToken(user);
  return { user, token };
}

export async function iniciarSesion({ email, password }) {
  const usuario = await prisma.usuario.findUnique({ where: { email } });
  if (!usuario || !verifyPassword(password, usuario.passwordHash)) {
    const err = new Error("Credenciales inválidas");
    err.statusCode = 401;
    throw err;
  }

  const user = {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
  };
  const token = signToken(user);
  return { user, token };
}