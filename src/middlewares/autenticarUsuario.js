import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

export default async function autenticarUsuario(req, res, next) {
  try {
    const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
      return res.status(401).json({
        mensagem: "Token não informado"
      });
    }

    const token = cabecalho.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const usuario = await prisma.usuario.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        nome: true,
        username: true,
        email: true,
        bio: true,
        foto: true,
        privado: true
      }
    });

    if (!usuario) {
      return res.status(401).json({
        mensagem: "Usuário não encontrado"
      });
    }

    req.usuario = usuario;
    next();
  } catch (error) {
    return res.status(401).json({
      mensagem: "Token inválido ou expirado"
    });
  }
}