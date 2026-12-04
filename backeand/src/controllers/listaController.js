import {
  criarLista,
  buscarMinhasListas,
  atualizarLista,
  excluirLista,
  adicionarFilme
} from "../services/listaService.js";

export async function criar(req, res, next) {
  try {
    const lista = await criarLista(req.usuario.id, req.body);
    res.status(201).json(lista);
  } catch (error) {
    next(error);
  }
}

export async function minhasListas(req, res, next) {
  try {
    const listas = await buscarMinhasListas(req.usuario.id);
    res.json(listas);
  } catch (error) {
    next(error);
  }
}

export async function atualizar(req, res, next) {
  try {
    const lista = await atualizarLista(
      req.usuario.id,
      req.params.id,
      req.body
    );
    res.json(lista);
  } catch (error) {
    next(error);
  }
}

export async function excluir(req, res, next) {
  try {
    await excluirLista(req.usuario.id, req.params.id);
    res.json({ mensagem: "Lista excluída com sucesso" });
  } catch (error) {
    next(error);
  }
}

export async function adicionar(req, res, next) {
  try {
    const lista = await adicionarFilme(
      req.usuario.id,
      req.params.id,
      req.body.filmeId
    );
    res.json(lista);
  } catch (error) {
    next(error);
  }
}