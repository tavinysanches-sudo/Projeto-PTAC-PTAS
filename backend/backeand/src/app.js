import express from "express";
import cors from "cors";
import filmeRoutes from "./routes/filmeRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import logger from "./middlewares/logger.js";
import errorHandler from "./middlewares/errorHandler.js";
import listaRoutes from "./routes/listaRoutes.js"; 
import usuarioRoutes from "./routes/usuarioRoutes.js";
import avaliacaoRoutes from "./routes/avaliacaoRoutes.js";
import socialRoutes from "./routes/socialRoutes.js";
import path from "path";
import { fileURLToPath } from "url";


const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());
app.use(logger);

app.get("/", (req, res) => {
  res.json({
    mensagem: "API CineVibe funcionando!"
  });
});

app.use("/api/v1/filmes", filmeRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/listas", listaRoutes);
app.use("/api/v1/usuarios", usuarioRoutes);
app.use("/api/v1/avaliacoes", avaliacaoRoutes);
app.use("/api/v1/social", socialRoutes);

app.use(errorHandler);

export default app;