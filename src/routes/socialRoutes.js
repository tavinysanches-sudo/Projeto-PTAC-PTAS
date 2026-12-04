
import express from "express";
import autenticarUsuario from "../middlewares/autenticarUsuario.js";

import {
  seguir,
  deixar,
  feed,
  solicitacoes,
  responder
} from "../controllers/socialController.js";

const router = express.Router();

router.use(autenticarUsuario);

router.get("/feed", feed);
router.get("/solicitacoes", solicitacoes);
router.patch("/solicitacoes/:id", responder);
router.post("/:id/seguir", seguir);
router.delete("/:id/seguir", deixar);

export default router;
