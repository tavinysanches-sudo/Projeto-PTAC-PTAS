import { Router } from "express";
import filmeController from "../controllers/filmeController.js";
import validarFilme from "../middlewares/validarFilme.js";

const router = Router();

router.get("/", filmeController.listar);
router.get("/:id", filmeController.buscarPorId);
router.post("/", validarFilme, filmeController.criar);
router.put("/:id", validarFilme, filmeController.atualizar);
router.delete("/:id", filmeController.excluir);

export default router;