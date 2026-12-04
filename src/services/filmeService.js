import filmeModel from "../models/filmeModel.js";

const camposOrdenacao = [
  "titulo",
  "genero",
  "ano",
  "createdAt",
  "updatedAt",
];

const erroFilmeNaoEncontrado = () => {
  const erro = new Error("Filme não encontrado.");
  erro.statusCode = 404;
  erro.type = "NOT_FOUND";
  return erro;
};

const validarId = (id) => {
  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    const erro = new Error("Identificador inválido.");
    erro.statusCode = 400;
    erro.type = "BAD_REQUEST";
    throw erro;
  }
};

const filmeService = {
  listar: async ({ page, limit, q, sort }) => {
    const campo = sort.replace(/^-/, "");

    if (!camposOrdenacao.includes(campo)) {
      const erro = new Error("Campo de ordenação inválido.");
      erro.statusCode = 400;
      erro.type = "BAD_REQUEST";
      throw erro;
    }

    const sortOrder = sort.startsWith("-") ? "desc" : "asc";

    const skip = (page - 1) * limit;

    const { filmes, total } = await filmeModel.listar({
      skip,
      take: limit,
      q,
      sortField: campo,
      sortOrder,
    });

    return {
      filmes,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  buscarPorId: async (id) => {
    validarId(id);

    const filme = await filmeModel.buscarPorId(id);

    if (!filme) {
      throw erroFilmeNaoEncontrado();
    }

    return filme;
  },

  criar: (dados) => filmeModel.criar(dados),

  atualizar: async (id, dados) => {
    await filmeService.buscarPorId(id);
    return filmeModel.atualizar(id, dados);
  },

  excluir: async (id) => {
    await filmeService.buscarPorId(id);
    return filmeModel.excluir(id);
  },
};

export default filmeService;