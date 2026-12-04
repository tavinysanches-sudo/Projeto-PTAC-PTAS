import FilmeCard from "./FilmeCard";

function FilmeLista({ filmes, onEditar, onExcluir }) {
  if (filmes.length === 0) {
    return (
      <p className="mensagem">
        Seu catálogo está vazio. Adicione seu primeiro filme!
      </p>
    );
  }

  return (
    <div className="filmes-grid">
      {filmes.map((filme) => (
        <FilmeCard
          key={filme._id}
          filme={filme}
          onEditar={onEditar}
          onExcluir={onExcluir}
        />
      ))}
    </div>
  );
}

export default FilmeLista;