
import prisma from "../config/prisma.js";

export async function salvarAvaliacao(usuarioId, dados) {
  return prisma.avaliacao.upsert({
    where: {
      usuarioId_filmeId: {
        usuarioId,
        filmeId: dados.filmeId
      }
    },
    update: {
      nota: dados.nota,
      comentario: dados.comentario || ""
    },
    create: {
      usuarioId,
      filmeId: dados.filmeId,
      nota: dados.nota,
      comentario: dados.comentario || ""
    }
  });
}

export async function buscarAvaliacoes(filmeId, visitanteId) {
  const relacoes = await prisma.seguidor.findMany({
    where: {
      seguidorId: visitanteId,
      aprovado: true
    },
    select: {
      seguidoId: true
    }
  });

  const idsSeguidos = relacoes.map((relacao) => relacao.seguidoId);
  const usuariosPermitidos = [visitanteId, ...idsSeguidos];

  const avaliacoes = await prisma.avaliacao.findMany({
    where: { filmeId },
    orderBy: { createdAt: "desc" },
    include: {
      usuario: {
        select: {
          id: true,
          nome: true,
          username: true,
          foto: true,
          privado: true
        }
      }
    }
  });

  return avaliacoes
    .filter((avaliacao) => {
      return (
        !avaliacao.usuario.privado ||
        usuariosPermitidos.includes(avaliacao.usuarioId)
      );
    })
    .map((avaliacao) => {
      const { privado, ...usuario } = avaliacao.usuario;

      return {
        ...avaliacao,
        usuario
      };
    });
}

export async function excluirAvaliacao(usuarioId, avaliacaoId) {
  const resultado = await prisma.avaliacao.deleteMany({
    where: {
      id: avaliacaoId,
      usuarioId
    }
  });

  if (resultado.count === 0) {
    throw new Error("Avaliação não encontrada.");
  }
}
