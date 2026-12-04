
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import crypto from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pastaUploads = path.resolve(__dirname, "../../uploads");

if (!fs.existsSync(pastaUploads)) {
  fs.mkdirSync(pastaUploads, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, pastaUploads);
  },
  filename: (req, file, cb) => {
    const extensoesPermitidas = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp"
    };

    const extensao = extensoesPermitidas[file.mimetype];

    if (!extensao) {
      return cb(new Error("Formato de imagem não permitido."));
    }

    cb(null, `${crypto.randomUUID()}${extensao}`);
  }
});

function validarImagem(req, file, cb) {
  const tiposPermitidos = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!tiposPermitidos.includes(file.mimetype)) {
    return cb(new Error("Envie uma imagem JPG, PNG ou WEBP."));
  }

  cb(null, true);
}

const uploadFoto = multer({
  storage,
  fileFilter: validarImagem,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

export default uploadFoto;
