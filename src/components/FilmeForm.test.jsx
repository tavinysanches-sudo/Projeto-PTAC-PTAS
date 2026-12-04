import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import FilmeForm from "./FilmeForm";

describe("FilmeForm", () => {
  it("mostra mensagem quando o formulário é enviado vazio", () => {
    const onSalvar = vi.fn();

    render(
      <FilmeForm
        onSalvar={onSalvar}
        filmeEditando={null}
        onCancelar={vi.fn()}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Cadastrar filme" })
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Informe o título do filme."
    );

    expect(onSalvar).not.toHaveBeenCalled();
  });
});