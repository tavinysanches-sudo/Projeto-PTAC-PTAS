import { filmeSchema } from "../schemas/filmeSchema.js";

export default function validarFilme(req, res, next) {
  const resultado = filmeSchema.safeParse(req.body);

  if (!resultado.success) {
    return res.status(400).json({
      type: "VALIDATION_ERROR",
      message: "Dados inválidos.",
      details: resultado.error.flatten().fieldErrors,
    });
  }

  req.body = resultado.data;
  next();
}