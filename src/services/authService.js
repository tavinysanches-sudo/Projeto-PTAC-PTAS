
import prisma from "../config/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

function verificarJwtSecret() {
  if (!process.env.JWT_SECRET) {
    const erro = new Error("A configuração de autenticação está ausente.");
    erro.statusCode = 500;
    throw erro;
  }
}

function gerarToken(usuarioId) {
  verificarJwtSecret();

  return jwt.sign(
    { id: usuarioId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function cadastrarUsuario(dados) {
  const email = dados.email.trim().toLowerCase();
  const username = dados.username.trim();

  const existente = await prisma.usuario.findFirst({
    where: {
      OR: [
        { email },
        { username }
      ]
    }
  });

  if (existente) {
    const erro = new Error("E-mail ou username já cadastrado.");
    erro.statusCode = 409;
    throw erro;
  }

  const senhaHash = await bcrypt.hash(dados.senha, 10);

  const usuario = await prisma.usuario.create({
    data: {
      nome: dados.nome.trim(),
      username,
      email,
      senhaHash
    },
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

  const token = gerarToken(usuario.id);

  return { usuario, token };
}

export async function loginUsuario(email, senha) {
  const usuario = await prisma.usuario.findUnique({
    where: {
      email: email.trim().toLowerCase()
    }
  });

  if (!usuario) {
    const erro = new Error("E-mail ou senha incorretos.");
    erro.statusCode = 401;
    throw erro;
  }

  const senhaCorreta = await bcrypt.compare(senha, usuario.senhaHash);

  if (!senhaCorreta) {
    const erro = new Error("E-mail ou senha incorretos.");
    erro.statusCode = 401;
    throw erro;
  }

  const token = gerarToken(usuario.id);

  const usuarioSeguro = {
    id: usuario.id,
    nome: usuario.nome,
    username: usuario.username,
    email: usuario.email,
    bio: usuario.bio,
    foto: usuario.foto,
    privado: usuario.privado
  };

  return {
    usuario: usuarioSeguro,
    token
  };
}
