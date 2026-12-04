import {
  salvarAvaliacao,
  buscarAvaliacoes,
  excluirAvaliacao
} from "../services/avaliacaoService.js";

export async function criar(req, res, next) {
  try {
    const { nota, comentario, filmeId } = req.body;

    if (!Number.isInteger(nota) || nota < 0 || nota > 5) {
      return res.status(400).json({
        mensagem: "A nota deve ser um número inteiro de 0 a 5."
      });
    }

    if (!filmeId) {
      return res.status(400).json({
        mensagem: "Informe o filme que deseja avaliar."
      });
    }

    const avaliacao = await salvarAvaliacao(req.usuario.id, {
      nota,
      comentario,
      filmeId
    });

    res.status(201).json(avaliacao);
  } catch (error) {
    next(error);
  }
}


export async function listar(req, res, next) {
  try {
    const avaliacoes = await buscarAvaliacoes(
      req.params.filmeId,
      req.usuario.id
    );

    res.json(avaliacoes);
  } catch (error) {
    next(error);
  }
}


export async function excluir(req, res, next) {
  try {
    await excluirAvaliacao(req.usuario.id, req.params.id);
    res.json({ mensagem: "Avaliação excluída." });
  } catch (error) {
    next(error);
  }
}