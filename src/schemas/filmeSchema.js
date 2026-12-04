import { z } from "zod";

export const filmeSchema = z.object({
  titulo: z.string().min(1, "O título é obrigatório."),
  genero: z.string().min(1, "O gênero é obrigatório."),
  ano: z.coerce.number().int().min(1888).max(2100),
});