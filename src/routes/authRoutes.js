import express from "express";
import { cadastro, login } from "../controllers/authController.js";
import autenticarUsuario from "../middlewares/autenticarUsuario.js";

const router = express.Router();

router.post("/cadastro", cadastro);
router.post("/login", login);

router.get("/me", autenticarUsuario, (req, res) => {
  res.json({ usuario: req.usuario });
});

export default router;