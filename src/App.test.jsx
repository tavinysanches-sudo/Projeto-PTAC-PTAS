import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

vi.mock("./api", () => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  apiPut: vi.fn(),
  apiDelete: vi.fn(),
}));

import { apiGet, apiPost } from "./api";

describe("Componente App", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiGet.mockResolvedValue([]);
    apiPost.mockResolvedValue({
      _id: "filme-123",
      titulo: "Interestelar",
      genero: "Ficção científica",
      ano: 2014,
    });
  });

  it("exibe o título do CineVibe", async () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /cinevibe/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(apiGet).toHaveBeenCalled();
    });
  });

  it("permite preencher e cadastrar um filme", async () => {
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText("Título do filme"), {
      target: { value: "Interestelar" },
    });

    fireEvent.change(screen.getByPlaceholderText("Gênero"), {
      target: { value: "Ficção científica" },
    });

    fireEvent.change(screen.getByPlaceholderText("Ano de lançamento"), {
      target: { value: "2014" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Cadastrar filme" })
    );

    await waitFor(() => {
      expect(apiPost).toHaveBeenCalledWith("/filmes", {
        titulo: "Interestelar",
        genero: "Ficção científica",
        ano: 2014,
      });
    });

    expect(await screen.findByText("Interestelar")).toBeInTheDocument();
  });
});