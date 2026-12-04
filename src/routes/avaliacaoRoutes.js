import express from "express";
import autenticarUsuario from "../middlewares/autenticarUsuario.js";

import {
  criar,
  listar,
  excluir
} from "../controllers/avaliacaoController.js";

const router = express.Router();

router.use(autenticarUsuario);

router.post("/", criar);
router.get("/filme/:filmeId", listar);
router.delete("/:id", excluir);

export default router;