import {
  cadastrarUsuario,
  loginUsuario
} from "../services/authService.js";

import {
  cadastroSchema,
  loginSchema
} from "../schemas/usuarioSchema.js";

export async function cadastro(req, res, next) {
  try {
    const dados = cadastroSchema.parse(req.body);
    const resultado = await cadastrarUsuario(dados);

    res.status(201).json(resultado);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const dados = loginSchema.parse(req.body);
    const resultado = await loginUsuario(dados.email, dados.senha);

    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}