
import {
  seguirUsuario,
  deixarDeSeguir,
  buscarFeed,
  buscarSolicitacoes,
  responderSolicitacao
} from "../services/socialService.js";

export async function seguir(req, res, next) {
  try {
    const resultado = await seguirUsuario(
      req.usuario.id,
      req.params.id
    );

    return res.status(201).json({
      mensagem: resultado.solicitacaoPendente
        ? "Solicitação enviada. Aguarde a aprovação."
        : "Agora você está seguindo esse usuário.",
      resultado
    });
  } catch (error) {
    next(error);
  }
}

export async function deixar(req, res, next) {
  try {
    await deixarDeSeguir(req.usuario.id, req.params.id);

    return res.json({
      mensagem: "Você deixou de seguir esse usuário."
    });
  } catch (error) {
    next(error);
  }
}

export async function feed(req, res, next) {
  try {
    const atividades = await buscarFeed(req.usuario.id);
    return res.json(atividades);
  } catch (error) {
    next(error);
  }
}

export async function solicitacoes(req, res, next) {
  try {
    const resultado = await buscarSolicitacoes(req.usuario.id);
    return res.json(resultado);
  } catch (error) {
    next(error);
  }
}

export async function responder(req, res, next) {
  try {
    const { aprovado } = req.body;

    if (typeof aprovado !== "boolean") {
      return res.status(400).json({
        mensagem: "Informe se deseja aprovar ou recusar a solicitação."
      });
    }

    await responderSolicitacao(
      req.usuario.id,
      req.params.id,
      aprovado
    );

    return res.json({
      mensagem: aprovado
        ? "Solicitação aprovada!"
        : "Solicitação recusada."
    });
  } catch (error) {
    next(error);
  }
}
