
import {
  atualizarPerfil,
  buscarPerfil
} from "../services/usuarioService.js";

export async function atualizarMeuPerfil(req, res, next) {
  try {
    const { nome, bio, privado } = req.body;

    if (
      nome !== undefined &&
      (typeof nome !== "string" || !nome.trim())
    ) {
      return res.status(400).json({
        mensagem: "Informe um nome válido."
      });
    }

    if (
      bio !== undefined &&
      bio !== null &&
      (typeof bio !== "string" || bio.length > 300)
    ) {
      return res.status(400).json({
        mensagem: "A biografia deve ter até 300 caracteres."
      });
    }

    if (
      privado !== undefined &&
      !["true", "false", true, false].includes(privado)
    ) {
      return res.status(400).json({
        mensagem: "A configuração de privacidade é inválida."
      });
    }

    const foto = req.file
      ? `/uploads/${req.file.filename}`
      : undefined;

    const usuario = await atualizarPerfil(req.usuario.id, {
      nome: nome?.trim(),
      bio: bio === undefined ? undefined : bio.trim(),
      foto,
      privado: privado === undefined
        ? undefined
        : privado === true || privado === "true"
    });

    return res.json({
      mensagem: "Perfil atualizado!",
      usuario
    });
  } catch (error) {
    next(error);
  }
}

export async function perfilPublico(req, res, next) {
  try {
    const perfil = await buscarPerfil(
      req.params.username,
      req.usuario.id
    );

    return res.json(perfil);
  } catch (error) {
    next(error);
  }
}
