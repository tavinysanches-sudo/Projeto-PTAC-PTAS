import express from "express";
import autenticarUsuario from "../middlewares/autenticarUsuario.js";

import {
  criar,
  minhasListas,
  atualizar,
  excluir,
  adicionar
} from "../controllers/listaController.js";

const router = express.Router();

router.use(autenticarUsuario);

router.post("/", criar);
router.get("/", minhasListas);
router.put("/:id", atualizar);
router.delete("/:id", excluir);
router.post("/:id/filmes", adicionar);

export default router;