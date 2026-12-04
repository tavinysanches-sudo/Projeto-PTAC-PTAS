import { describe, it, expect } from "vitest";
import {
  validarFilme,
  filtrarFilmes,
  formatarAno,
  contarFilmes,
} from "./filmes";

describe("Funções de filmes", () => {
  it("valida um filme corretamente", () => {
    expect(validarFilme({
      titulo: "Interestelar",
      genero: "Ficção científica",
      ano: 2014
    })).toBe(true);
  });

  it("rejeita título vazio", () => {
    expect(() => validarFilme({
      titulo: "",
      genero: "Drama",
      ano: 2020
    })).toThrow();
  });

  it("filtra filmes pelo título", () => {
    const filmes = [
      { titulo: "Interestelar" },
      { titulo: "Titanic" },
      { titulo: "A Origem" }
    ];

    expect(filtrarFilmes(filmes, "titanic")).toHaveLength(1);
  });

  it("formata o ano", () => {
    expect(formatarAno(2020)).toBe("2020");
  });

  it("conta os filmes", () => {
    expect(contarFilmes([
      { titulo: "Titanic" },
      { titulo: "Avatar" }
    ])).toBe(2);
  });
});