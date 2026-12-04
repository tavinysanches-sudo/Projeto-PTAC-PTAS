const BASE_URL = "http://localhost:3000/api/v1";

async function requisicao(endpoint, options = {}) {
  try {
    const resposta = await fetch(BASE_URL + endpoint, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!resposta.ok) {
      let mensagem = "Erro na requisição: " + resposta.status;

      try {
        const erro = await resposta.json();
        mensagem = erro.message || mensagem;
      } catch {
        // Mantém a mensagem padrão quando a resposta não é JSON.
      }

      if (resposta.status === 404) {
        mensagem = "Filme não encontrado.";
      }

      throw new Error(mensagem);
    }

    if (resposta.status === 204) {
      return null;
    }

    return await resposta.json();
  } catch (erro) {
    if (erro.name === "AbortError") {
      throw erro;
    }

    throw erro;
  }
}

export async function apiGet(endpoint, signal) {
  const resposta = await requisicao(endpoint, { signal });

  if (resposta && Array.isArray(resposta.data)) {
    return resposta.data;
  }

  return resposta;
}

export async function apiPost(endpoint, dados) {
  return requisicao(endpoint, {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export async function apiPut(endpoint, dados) {
  return requisicao(endpoint, {
    method: "PUT",
    body: JSON.stringify(dados),
  });
}

export async function apiDelete(endpoint) {
  return requisicao(endpoint, {
    method: "DELETE",
  });
}