import { useState } from "react";

function FilmeForm({ onSalvar, filmeEditando, onCancelar }) {
  const [formulario, setFormulario] = useState(() => ({
    titulo: filmeEditando?.titulo || "",
    genero: filmeEditando?.genero || "",
    ano: filmeEditando?.ano ? String(filmeEditando.ano) : "",
  }));

  const [mensagem, setMensagem] = useState("");

  function atualizarCampo(event) {
    setFormulario({
      ...formulario,
      [event.target.name]: event.target.value,
    });
    setMensagem("");
  }

  function enviarFormulario(event) {
    event.preventDefault();

    if (!formulario.titulo.trim()) {
      setMensagem("Informe o título do filme.");
      return;
    }

    if (!formulario.genero.trim()) {
      setMensagem("Informe o gênero do filme.");
      return;
    }

    if (!formulario.ano || Number(formulario.ano) <= 0) {
      setMensagem("Informe um ano válido.");
      return;
    }

    onSalvar({
      titulo: formulario.titulo.trim(),
      genero: formulario.genero.trim(),
      ano: Number(formulario.ano),
    });
  }

  return (
    <section className="form-section">
      <h2>{filmeEditando ? "Editar filme" : "Adicionar filme"}</h2>

      <form onSubmit={enviarFormulario}>
        <input
          name="titulo"
          placeholder="Título do filme"
          value={formulario.titulo}
          onChange={atualizarCampo}
        />

        <input
          name="genero"
          placeholder="Gênero"
          value={formulario.genero}
          onChange={atualizarCampo}
        />

        <input
          name="ano"
          type="number"
          placeholder="Ano de lançamento"
          value={formulario.ano}
          onChange={atualizarCampo}
        />

        <button type="submit">
          {filmeEditando ? "Salvar alterações" : "Cadastrar filme"}
        </button>

        {filmeEditando && (
          <button type="button" className="cancelar" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </form>

      {mensagem && (
        <p className="mensagem-validacao" role="alert">
          {mensagem}
        </p>
      )}
    </section>
  );
}

export default FilmeForm;