
export default function errorHandler(err, req, res, next) {
  console.error("Erro:", err.message);

  // Erros de validação do Zod
  if (err.name === "ZodError") {
    return res.status(400).json({
      type: "VALIDATION_ERROR",
      message: "Os dados enviados são inválidos.",
      detalhes: err.issues?.map((item) => ({
        campo: item.path.join("."),
        mensagem: item.message
      }))
    });
  }

  // Registro não encontrado no Prisma
  if (err.code === "P2025") {
    return res.status(404).json({
      type: "NOT_FOUND",
      message: "Registro não encontrado."
    });
  }

  // Registro duplicado
  if (err.code === "P2002") {
    return res.status(409).json({
      type: "CONFLICT",
      message: "Já existe um registro com esses dados."
    });
  }

  // Identificador inválido para o MongoDB
  if (err.code === "P2023") {
    return res.status(400).json({
      type: "INVALID_ID",
      message: "O identificador informado é inválido."
    });
  }

  // Erros de negócio e validações dos serviços
  if (err.statusCode || err.status) {
    const status = err.statusCode || err.status;

    return res.status(status).json({
      type: status === 404 ? "NOT_FOUND" : "ERROR",
      message: err.message
    });
  }

  return res.status(500).json({
    type: "INTERNAL_SERVER_ERROR",
    message: "Erro interno do servidor."
  });
}
