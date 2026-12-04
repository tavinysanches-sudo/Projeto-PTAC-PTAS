
import prisma from "../config/prisma.js";

export async function seguirUsuario(seguidorId, seguidoId) {
  if (seguidorId === seguidoId) {
    throw new Error("Você não pode seguir a si mesmo.");
  }

  const usuario = await prisma.usuario.findUnique({
    where: { id: seguidoId },
    select: { id: true, privado: true }
  });

  if (!usuario) {
    throw new Error("Usuário não encontrado.");
  }

  const existente = await prisma.seguidor.findUnique({
    where: {
      seguidorId_seguidoId: { seguidorId, seguidoId }
    }
  });

  if (existente) {
    throw new Error(
      "Você já segue esse usuário ou possui uma solicitação pendente."
    );
  }

  const aprovado = !usuario.privado;

  const relacao = await prisma.seguidor.create({
    data: { seguidorId, seguidoId, aprovado }
  });

  return {
    ...relacao,
    solicitacaoPendente: !aprovado
  };
}

export async function deixarDeSeguir(seguidorId, seguidoId) {
  const resultado = await prisma.seguidor.deleteMany({
    where: { seguidorId, seguidoId }
  });

  if (resultado.count === 0) {
    throw new Error(
      "Você não segue esse usuário e não possui solicitação pendente."
    );
  }
}

export async function buscarFeed(usuarioId) {
  const relacoes = await prisma.seguidor.findMany({
    where: {
      seguidorId: usuarioId,
      aprovado: true
    },
    select: { seguidoId: true }
  });

  const idsSeguidos = relacoes.map((item) => item.seguidoId);

  if (idsSeguidos.length === 0) {
    return [];
  }

  return prisma.avaliacao.findMany({
    where: {
      usuarioId: { in: idsSeguidos }
    },
    orderBy: { createdAt: "desc" },
    take: 30,
    include: {
      usuario: {
        select: {
          id: true,
          nome: true,
          username: true,
          foto: true
        }
      }
    }
  });
}

export async function buscarSolicitacoes(usuarioId) {
  return prisma.seguidor.findMany({
    where: {
      seguidoId: usuarioId,
      aprovado: false
    },
    orderBy: { createdAt: "desc" },
    include: {
      seguidor: {
        select: {
          id: true,
          nome: true,
          username: true,
          foto: true
        }
      }
    }
  });
}

export async function responderSolicitacao(
  usuarioId,
  solicitacaoId,
  aprovado
) {
  const solicitacao = await prisma.seguidor.findFirst({
    where: {
      id: solicitacaoId,
      seguidoId: usuarioId,
      aprovado: false
    }
  });

  if (!solicitacao) {
    throw new Error("Solicitação não encontrada.");
  }

  if (aprovado) {
    return prisma.seguidor.update({
      where: { id: solicitacaoId },
      data: { aprovado: true }
    });
  }

  await prisma.seguidor.delete({
    where: { id: solicitacaoId }
  });

  return null;
}
