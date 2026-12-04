
import prisma from "../config/prisma.js";

const filmeModel = {
  listar: async ({ skip, take, q, sortField, sortOrder }) => {
    const where = {
      OR: [
        { deletedAt: null },
        { deletedAt: { isSet: false } },
      ],
      ...(q
        ? {
            AND: [
              {
                OR: [
                  { titulo: { contains: q } },
                  { genero: { contains: q } },
                ],
              },
            ],
          }
        : {}),
    };

    const [filmes, total] = await Promise.all([
      prisma.filme.findMany({
        where,
        skip,
        take,
        orderBy: {
          [sortField]: sortOrder,
        },
      }),
      prisma.filme.count({ where }),
    ]);

    return { filmes, total };
  },

  buscarPorId: (id) =>
    prisma.filme.findFirst({
      where: {
        id,
        OR: [
          { deletedAt: null },
          { deletedAt: { isSet: false } },
        ],
      },
    }),

  criar: (dados) =>
    prisma.filme.create({
      data: {
        ...dados,
        deletedAt: null,
      },
    }),

  atualizar: (id, dados) =>
    prisma.filme.update({
      where: { id },
      data: dados,
    }),

  excluir: (id) =>
    prisma.filme.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    }),
};

export default filmeModel;
