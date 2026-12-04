
import prisma from "../config/prisma.js";

function erro(mensagem, statusCode = 400) {
  const error = new Error(mensagem);
  error.statusCode = statusCode;
  return error;
}

export async function criarLista(usuarioId, dados) {
  if (!dados.nome || typeof dados.nome !== "string" || !dados.nome.trim()) {
    throw erro("Informe um nome para a lista.");
  }

  if (dados.nome.trim().length > 60) {
    throw erro("O nome da lista deve ter no máximo 60 caracteres.");
  }

  if (
    dados.descricao !== undefined &&
    (typeof dados.descricao !== "string" || dados.descricao.length > 300)
  ) {
    throw erro("A descrição deve ter no máximo 300 caracteres.");
  }

  if (dados.privada !== undefined && typeof dados.privada !== "boolean") {
    throw erro("O campo privada deve ser verdadeiro ou falso.");
  }

  return prisma.lista.create({
    data: {
      nome: dados.nome.trim(),
      descricao: dados.descricao?.trim() || "",
      privada: dados.privada ?? false,
      filmesIds: [],
      usuarioId
    }
  });
}

export async function buscarMinhasListas(usuarioId) {
  return prisma.lista.findMany({
    where: { usuarioId },
    orderBy: { createdAt: "desc" }
  });
}

export async function atualizarLista(usuarioId, listaId, dados) {
  const lista = await prisma.lista.findFirst({
    where: { id: listaId, usuarioId }
  });

  if (!lista) {
    throw erro("Lista não encontrada.", 404);
  }

  const data = {};

  if (dados.nome !== undefined) {
    if (
      typeof dados.nome !== "string" ||
      !dados.nome.trim() ||
      dados.nome.trim().length > 60
    ) {
      throw erro("O nome deve ter entre 1 e 60 caracteres.");
    }

    data.nome = dados.nome.trim();
  }

  if (dados.descricao !== undefined) {
    if (
      typeof dados.descricao !== "string" ||
      dados.descricao.length > 300
    ) {
      throw erro("A descrição deve ter no máximo 300 caracteres.");
    }

    data.descricao = dados.descricao.trim();
  }

  if (dados.privada !== undefined) {
    if (typeof dados.privada !== "boolean") {
      throw erro("O campo privada deve ser verdadeiro ou falso.");
    }

    data.privada = dados.privada;
  }

  if (Object.keys(data).length === 0) {
    throw erro("Informe pelo menos um campo válido para atualizar.");
  }

  return prisma.lista.update({
    where: { id: listaId },
    data
  });
}

export async function excluirLista(usuarioId, listaId) {
  const lista = await prisma.lista.findFirst({
    where: { id: listaId, usuarioId }
  });

  if (!lista) {
    throw erro("Lista não encontrada.", 404);
  }

  return prisma.lista.delete({
    where: { id: listaId }
  });
}

export async function adicionarFilme(usuarioId, listaId, filmeId) {
  if (!filmeId || typeof filmeId !== "string") {
    throw erro("Informe um identificador de filme válido.");
  }

  const lista = await prisma.lista.findFirst({
    where: { id: listaId, usuarioId }
  });

  if (!lista) {
    throw erro("Lista não encontrada.", 404);
  }

  if (lista.filmesIds.includes(filmeId)) {
    throw erro("Esse filme já está na lista.");
  }

  return prisma.lista.update({
    where: { id: listaId },
    data: {
      filmesIds: { push: filmeId }
    }
  });
}
