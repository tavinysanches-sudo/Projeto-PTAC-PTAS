
import express from "express";
import autenticarUsuario from "../middlewares/autenticarUsuario.js";
import uploadFoto from "../middlewares/uploadFoto.js";

import {
  atualizarMeuPerfil,
  perfilPublico
} from "../controllers/usuarioController.js";

const router = express.Router();

router.use(autenticarUsuario);

router.patch("/me", uploadFoto.single("foto"), atualizarMeuPerfil);
router.get("/:username", perfilPublico);

export default router;
