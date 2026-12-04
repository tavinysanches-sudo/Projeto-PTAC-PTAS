function FilmeCard({ filme, onEditar, onExcluir }) {
  return (
    <article className="filme-card">
      <div className="filme-icon">🎬</div>

      <h3>{filme.titulo}</h3>
      <p>{filme.genero}</p>
      <span>{filme.ano}</span>

      <div className="acoes">
        <button onClick={() => onEditar(filme)}>
          Editar
        </button>

        <button
          className="excluir"
          onClick={() => onExcluir(filme._id)}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}

export default FilmeCard;