export function validarFilme(filme) {
  if (!filme.titulo?.trim()) {
    throw new Error("O título é obrigatório.");
  }

  if (!filme.genero?.trim()) {
    throw new Error("O gênero é obrigatório.");
  }

  if (!filme.ano || Number(filme.ano) <= 0) {
    throw new Error("Informe um ano válido.");
  }

  return true;
}

export function filtrarFilmes(filmes, termo) {
  return filmes.filter((filme) =>
    filme.titulo.toLowerCase().includes(termo.toLowerCase().trim())
  );
}

export function formatarAno(ano) {
  return String(ano);
}

export function contarFilmes(filmes) {
  return filmes.length;
}
