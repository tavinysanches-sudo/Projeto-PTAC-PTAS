
import prisma from "../config/prisma.js";

export async function atualizarPerfil(usuarioId, dados) {
  const data = {};

  for (const campo of ["nome", "bio", "foto", "privado"]) {
    if (dados[campo] !== undefined) {
      data[campo] = dados[campo];
    }
  }

  return prisma.usuario.update({
    where: { id: usuarioId },
    data,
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
}

export async function buscarPerfil(username, visitanteId) {
  const usuario = await prisma.usuario.findUnique({
    where: { username },
    select: {
      id: true,
      nome: true,
      username: true,
      bio: true,
      foto: true,
      privado: true
    }
  });

  if (!usuario) {
    const erro = new Error("Usuário não encontrado.");
    erro.status = 404;
    throw erro;
  }

  const proprioPerfil = visitanteId === usuario.id;
  let seguindo = false;
  let solicitacaoPendente = false;

  if (!proprioPerfil) {
    const relacao = await prisma.seguidor.findUnique({
      where: {
        seguidorId_seguidoId: {
          seguidorId: visitanteId,
          seguidoId: usuario.id
        }
      }
    });

    seguindo = Boolean(relacao?.aprovado);
    solicitacaoPendente = Boolean(relacao && !relacao.aprovado);
  }

  const [totalSeguidores, totalSeguindo] = await Promise.all([
    prisma.seguidor.count({
      where: { seguidoId: usuario.id, aprovado: true }
    }),
    prisma.seguidor.count({
      where: { seguidorId: usuario.id, aprovado: true }
    })
  ]);

  const conteudoRestrito =
    usuario.privado && !proprioPerfil && !seguindo;

  return {
    ...usuario,
    bio: conteudoRestrito ? null : usuario.bio,
    totalSeguidores,
    totalSeguindo,
    seguindo,
    solicitacaoPendente,
    proprioPerfil,
    conteudoRestrito
  };
}
