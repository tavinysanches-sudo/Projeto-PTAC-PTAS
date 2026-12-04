import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import FilmeCard from "./FilmeCard";

describe("FilmeCard", () => {
  it("exibe os dados do filme", () => {
    render(
      <FilmeCard
        filme={{
          _id: "123",
          titulo: "Interestelar",
          genero: "Ficção científica",
          ano: 2014,
        }}
        onEditar={vi.fn()}
        onExcluir={vi.fn()}
      />
    );

    expect(screen.getByText("Interestelar")).toBeInTheDocument();
    expect(screen.getByText("Ficção científica")).toBeInTheDocument();
    expect(screen.getByText("2014")).toBeInTheDocument();
  });

  it("chama a função de edição ao clicar no botão", () => {
    const onEditar = vi.fn();

    const filme = {
      _id: "123",
      titulo: "Interestelar",
      genero: "Ficção científica",
      ano: 2014,
    };

    render(
      <FilmeCard
        filme={filme}
        onEditar={onEditar}
        onExcluir={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Editar" }));

    expect(onEditar).toHaveBeenCalledWith(filme);
  });
});