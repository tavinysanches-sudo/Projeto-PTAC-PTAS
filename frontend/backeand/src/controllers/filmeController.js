import filmeService from "../services/filmeService.js";

const filmeDTO = (filme) => ({
  _id: filme.id,
  titulo: filme.titulo,
  genero: filme.genero,
  ano: filme.ano,
  createdAt: filme.createdAt,
  updatedAt: filme.updatedAt,
});

const filmeController = {
  listar: async (req, res, next) => {
    try {
      const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
      const limit = Math.min(
        100,
        Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
      );

      const q = String(req.query.q || "").trim();
      const sort = String(req.query.sort || "-createdAt");

      const resultado = await filmeService.listar({
        page,
        limit,
        q,
        sort,
      });

      res.json({
        data: resultado.filmes.map(filmeDTO),
        meta: resultado.meta,
      });
    } catch (erro) {
      next(erro);
    }
  },

  buscarPorId: async (req, res, next) => {
    try {
      const filme = await filmeService.buscarPorId(req.params.id);
      res.json(filmeDTO(filme));
    } catch (erro) {
      next(erro);
    }
  },

  criar: async (req, res, next) => {
    try {
      const filme = await filmeService.criar(req.body);
      res.status(201).json(filmeDTO(filme));
    } catch (erro) {
      next(erro);
    }
  },

  atualizar: async (req, res, next) => {
    try {
      const filme = await filmeService.atualizar(
        req.params.id,
        req.body
      );

      res.json(filmeDTO(filme));
    } catch (erro) {
      next(erro);
    }
  },

  excluir: async (req, res, next) => {
    try {
      await filmeService.excluir(req.params.id);
      res.status(204).send();
    } catch (erro) {
      next(erro);
    }
  },
};

export default filmeController;