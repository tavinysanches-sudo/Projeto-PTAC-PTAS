
import { useCallback, useEffect, useState } from "react";
import { apiGet, apiPost, apiPut, apiDelete } from "./api";
import { filtrarFilmes } from "./utils/filmes";
import FilmeForm from "./components/FilmeForm";
import FilmeLista from "./components/FilmeLista";
import "./App.css";

const ENDPOINT = "/filmes";
const API = "http://localhost:3000/api/v1";
const AUTH_URL = API + "/auth";
const LISTAS_URL = API + "/listas";
const USUARIOS_URL = API + "/usuarios";
const AVALIACOES_URL = API + "/avaliacoes";
const SOCIAL_URL = API + "/social";

function App() {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("cinevibe_token"));
  const [verificando, setVerificando] = useState(true);

  // Autenticação
  const [modo, setModo] = useState("login");
  const [nome, setNome] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erroAuth, setErroAuth] = useState("");
  const [carregandoAuth, setCarregandoAuth] = useState(false);

  // Catálogo
  const [filmes, setFilmes] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [filmeEditando, setFilmeEditando] = useState(null);

  // Navegação
  const [aba, setAba] = useState("catalogo");

  // Listas
  const [listas, setListas] = useState([]);
  const [carregandoListas, setCarregandoListas] = useState(false);
  const [erroListas, setErroListas] = useState("");
  const [nomeLista, setNomeLista] = useState("");
  const [descricaoLista, setDescricaoLista] = useState("");
  const [listaPrivada, setListaPrivada] = useState(false);
  const [filmeSelecionado, setFilmeSelecionado] = useState({});

  // Perfil
  const [nomePerfil, setNomePerfil] = useState("");
  const [bioPerfil, setBioPerfil] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState("");
  const [arquivoFoto, setArquivoFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState("");
  const [privadoPerfil, setPrivadoPerfil] = useState(false);
  const [mensagemPerfil, setMensagemPerfil] = useState("");

  // Comunidade
  const [termoUsuario, setTermoUsuario] = useState("");
  const [perfilEncontrado, setPerfilEncontrado] = useState(null);
  const [erroBuscaUsuario, setErroBuscaUsuario] = useState("");
  const [carregandoPerfil, setCarregandoPerfil] = useState(false);
  const [feed, setFeed] = useState([]);
  const [erroFeed, setErroFeed] = useState("");
  const [solicitacoes, setSolicitacoes] = useState([]);
  const [erroSolicitacoes, setErroSolicitacoes] = useState("");

  // Avaliações
  const [filmeAvaliado, setFilmeAvaliado] = useState("");
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState("");
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [mensagemAvaliacao, setMensagemAvaliacao] = useState("");

  // Requisição autenticada
  const requisicao = useCallback(async (url, opcoes = {}) => {
    const resposta = await fetch(url, {
      ...opcoes,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
        ...opcoes.headers
      }
    });

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(
        dados.mensagem ||
        dados.message ||
        "Não foi possível concluir a operação."
      );
    }

    return dados;
  }, [token]);

  const requisicaoListas = useCallback((url, opcoes = {}) => {
    return requisicao(url, opcoes);
  }, [requisicao]);

  // Atualizar dados locais do perfil
  function preencherPerfil(dadosUsuario) {
    if (!dadosUsuario) return;

    setNomePerfil(dadosUsuario.nome || "");
    setBioPerfil(dadosUsuario.bio || "");
    setFotoPerfil(dadosUsuario.foto || "");
    setPrivadoPerfil(Boolean(dadosUsuario.privado));
  }

  // Verificar sessão ao abrir o sistema
  useEffect(() => {
    let ativo = true;

    async function verificarSessao() {
      if (!token) {
        if (ativo) {
          setVerificando(false);
        }
        return;
      }

      try {
        const resposta = await fetch(AUTH_URL + "/me", {
          headers: {
            Authorization: "Bearer " + token
          }
        });

        if (!resposta.ok) {
          throw new Error("Sessão expirada");
        }

        const dados = await resposta.json();
        const usuarioAtual = dados.usuario || dados;

        if (ativo) {
          setUsuario(usuarioAtual);
          preencherPerfil(usuarioAtual);
        }
      } catch {
        if (ativo) {
          localStorage.removeItem("cinevibe_token");
          setToken(null);
          setUsuario(null);
        }
      } finally {
        if (ativo) {
          setVerificando(false);
        }
      }
    }

    verificarSessao();

    return () => {
      ativo = false;
    };
  }, [token]);

  // Cadastro e login
  async function autenticar(event) {
    event.preventDefault();
    setErroAuth("");
    setCarregandoAuth(true);

    try {
      const cadastro = modo === "cadastro";

      const corpo = cadastro
        ? { nome, username, email, senha }
        : { email, senha };

      const resposta = await fetch(
        AUTH_URL + "/" + (cadastro ? "cadastro" : "login"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(corpo)
        }
      );

      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem ||
          dados.message ||
          "Não foi possível entrar."
        );
      }

      const usuarioAtual = dados.usuario || dados;

      localStorage.setItem("cinevibe_token", dados.token);
      setToken(dados.token);
      setUsuario(usuarioAtual);
      preencherPerfil(usuarioAtual);
      setSenha("");
    } catch (error) {
      setErroAuth(error.message);
    } finally {
      setCarregandoAuth(false);
    }
  }

  // Sair da conta
  function sair() {
    localStorage.removeItem("cinevibe_token");

    setToken(null);
    setUsuario(null);
    setFilmes([]);
    setListas([]);
    setFeed([]);
    setSolicitacoes([]);
    setPerfilEncontrado(null);
    setAvaliacoes([]);
    setAba("catalogo");
    setModo("login");
    setEmail("");
    setSenha("");
    setNomePerfil("");
    setBioPerfil("");
    setFotoPerfil("");
    setArquivoFoto(null);
    setPreviewFoto("");
    setPrivadoPerfil(false);
    setVerificando(false);
  }

  // Carregar catálogo
  useEffect(() => {
    if (!usuario) return;

    const controller = new AbortController();

    async function carregarFilmes() {
      try {
        setCarregando(true);
        setErro("");

        const dados = await apiGet(ENDPOINT, controller.signal);

        if (!controller.signal.aborted) {
          setFilmes(Array.isArray(dados) ? dados : []);
        }
      } catch (error) {
        if (
          error.name !== "AbortError" &&
          !controller.signal.aborted
        ) {
          setErro(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCarregando(false);
        }
      }
    }

    carregarFilmes();

    return () => controller.abort();
  }, [usuario]);

  // Carregar listas
  const carregarListas = useCallback(async () => {
    try {
      setCarregandoListas(true);
      setErroListas("");

      const dados = await requisicaoListas(LISTAS_URL);

      setListas(Array.isArray(dados) ? dados : []);
    } catch (error) {
      setErroListas(error.message);
    } finally {
      setCarregandoListas(false);
    }
  }, [requisicaoListas]);

  useEffect(() => {
    if (!usuario || !token) return;

    let ativo = true;

    async function buscarListas() {
      try {
        setCarregandoListas(true);
        setErroListas("");

        const dados = await requisicaoListas(LISTAS_URL);

        if (ativo) {
          setListas(Array.isArray(dados) ? dados : []);
        }
      } catch (error) {
        if (ativo) {
          setErroListas(error.message);
        }
      } finally {
        if (ativo) {
          setCarregandoListas(false);
        }
      }
    }

    buscarListas();

    return () => {
      ativo = false;
    };
  }, [usuario, token, requisicaoListas]);

  // Criar lista
  async function criarNovaLista(event) {
    event.preventDefault();

    if (!nomeLista.trim()) return;

    try {
      await requisicaoListas(LISTAS_URL, {
        method: "POST",
        body: JSON.stringify({
          nome: nomeLista,
          descricao: descricaoLista,
          privada: listaPrivada
        })
      });

      setNomeLista("");
      setDescricaoLista("");
      setListaPrivada(false);

      await carregarListas();
    } catch (error) {
      setErroListas(error.message);
    }
  }

  // Excluir lista
  async function excluirMinhaLista(id) {
    if (!window.confirm("Deseja excluir esta lista?")) return;

    try {
      await requisicaoListas(LISTAS_URL + "/" + id, {
        method: "DELETE"
      });

      setListas((atuais) =>
        atuais.filter((lista) => lista.id !== id)
      );
    } catch (error) {
      setErroListas(error.message);
    }
  }

  // Adicionar filme à lista
  async function adicionarFilmeNaLista(listaId) {
    const filmeId = filmeSelecionado[listaId];

    if (!filmeId) {
      setErroListas("Selecione um filme primeiro.");
      return;
    }

    try {
      await requisicaoListas(
        LISTAS_URL + "/" + listaId + "/filmes",
        {
          method: "POST",
          body: JSON.stringify({ filmeId })
        }
      );

      await carregarListas();

      setFilmeSelecionado((atual) => ({
        ...atual,
        [listaId]: ""
      }));
    } catch (error) {
      setErroListas(error.message);
    }
  }

  // Salvar filme no catálogo
  async function salvarFilme(filme) {
    try {
      setErro("");

      if (filmeEditando) {
        const atualizado = await apiPut(
          ENDPOINT + "/" + filmeEditando._id,
          filme
        );

        setFilmes((lista) =>
          lista.map((item) =>
            item._id === filmeEditando._id
              ? atualizado
              : item
          )
        );

        setFilmeEditando(null);
      } else {
        const criado = await apiPost(ENDPOINT, filme);

        setFilmes((lista) => [criado, ...lista]);
      }
    } catch (error) {
      setErro(error.message);
    }
  }

  // Preparar edição de filme
  function prepararEdicao(filme) {
    setFilmeEditando(filme);
    setAba("catalogo");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // Excluir filme do catálogo
  async function excluirFilme(id) {
    if (!window.confirm("Deseja realmente excluir este filme?")) {
      return;
    }

    try {
      setErro("");

      await apiDelete(ENDPOINT + "/" + id);

      setFilmes((lista) =>
        lista.filter((filme) => filme._id !== id)
      );
    } catch (error) {
      setErro(error.message);
    }
  }

  // Salvar perfil
  async function salvarPerfil(event) {
    event.preventDefault();
    setMensagemPerfil("");

    const dadosFormulario = new FormData();

    dadosFormulario.append("nome", nomePerfil);
    dadosFormulario.append("bio", bioPerfil);
    dadosFormulario.append("privado", String(privadoPerfil));

    if (arquivoFoto) {
      dadosFormulario.append("foto", arquivoFoto);
    }

    try {
      const resposta = await fetch(USUARIOS_URL + "/me", {
        method: "PATCH",
        headers: {
          Authorization: "Bearer " + token
        },
        body: dadosFormulario
      });

      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem || "Erro ao atualizar perfil."
        );
      }

      const atualizado = dados.usuario || dados;

      setUsuario((atual) => ({
        ...atual,
        ...atualizado
      }));

      preencherPerfil(atualizado);
      setArquivoFoto(null);
      setPreviewFoto("");
      setMensagemPerfil("Perfil atualizado com sucesso!");
    } catch (error) {
      setMensagemPerfil(error.message);
    }
  }

  // Buscar perfil pelo username
  async function buscarPerfil(event) {
    event.preventDefault();

    setErroBuscaUsuario("");
    setPerfilEncontrado(null);

    if (!termoUsuario.trim()) return;

    try {
      setCarregandoPerfil(true);

      const usernameBusca = termoUsuario
        .trim()
        .replace(/^@/, "");

      const dados = await requisicao(
        USUARIOS_URL + "/" + encodeURIComponent(usernameBusca)
      );

      setPerfilEncontrado(dados.usuario || dados);
    } catch (error) {
      setErroBuscaUsuario(error.message);
    } finally {
      setCarregandoPerfil(false);
    }
  }

  // Seguir, deixar de seguir ou cancelar solicitação
  async function alternarSeguimento() {
    if (!perfilEncontrado) return;

    const id = perfilEncontrado.id || perfilEncontrado._id;

    if (!id) {
      setErroBuscaUsuario("Não foi possível identificar esse usuário.");
      return;
    }

    const jaSegue = Boolean(perfilEncontrado.seguindo);
    const solicitacaoPendente = Boolean(
      perfilEncontrado.solicitacaoPendente
    );

    try {
      const resposta = await requisicao(
        SOCIAL_URL + "/" + id + "/seguir",
        {
          method:
            jaSegue || solicitacaoPendente
              ? "DELETE"
              : "POST"
        }
      );

      setPerfilEncontrado((atual) => ({
        ...atual,
        seguindo: Boolean(resposta.seguindo),
        solicitacaoPendente: Boolean(
          resposta.solicitacaoPendente
        )
      }));

      setErroBuscaUsuario("");
    } catch (error) {
      setErroBuscaUsuario(error.message);
    }
  }

  // Carregar feed
  const carregarFeed = useCallback(async () => {
    try {
      setErroFeed("");

      const dados = await requisicao(SOCIAL_URL + "/feed");

      setFeed(
        Array.isArray(dados)
          ? dados
          : dados.feed || dados.avaliacoes || []
      );
    } catch (error) {
      setErroFeed(error.message);
    }
  }, [requisicao]);

  // Carregar solicitações recebidas
  const carregarSolicitacoes = useCallback(async () => {
    try {
      setErroSolicitacoes("");

      const dados = await requisicao(
        SOCIAL_URL + "/solicitacoes"
      );

      setSolicitacoes(
        Array.isArray(dados)
          ? dados
          : dados.solicitacoes || []
      );
    } catch (error) {
      setErroSolicitacoes(error.message);
    }
  }, [requisicao]);

  // Aprovar ou recusar solicitação
  async function responderSolicitacao(id, aprovado) {
    try {
      setErroSolicitacoes("");

      await requisicao(
        SOCIAL_URL + "/solicitacoes/" + id,
        {
          method: "PATCH",
          body: JSON.stringify({ aprovado })
        }
      );

      setSolicitacoes((atuais) =>
        atuais.filter((item) => item.id !== id)
      );

      if (aprovado) {
        await carregarFeed();
      }
    } catch (error) {
      setErroSolicitacoes(error.message);
    }
  }

  // Carregar feed e solicitações ao abrir a comunidade
  useEffect(() => {
    if (!usuario || !token || aba !== "comunidade") return;

    let ativo = true;

    async function carregarComunidade() {
      const [resultadoFeed, resultadoSolicitacoes] =
        await Promise.allSettled([
          requisicao(SOCIAL_URL + "/feed"),
          requisicao(SOCIAL_URL + "/solicitacoes")
        ]);

      if (!ativo) return;

      if (resultadoFeed.status === "fulfilled") {
        const dados = resultadoFeed.value;

        setFeed(
          Array.isArray(dados)
            ? dados
            : dados.feed || dados.avaliacoes || []
        );
        setErroFeed("");
      } else {
        setErroFeed(resultadoFeed.reason.message);
      }

      if (resultadoSolicitacoes.status === "fulfilled") {
        const dados = resultadoSolicitacoes.value;

        setSolicitacoes(
          Array.isArray(dados)
            ? dados
            : dados.solicitacoes || []
        );
        setErroSolicitacoes("");
      } else {
        setErroSolicitacoes(resultadoSolicitacoes.reason.message);
      }
    }

    carregarComunidade();

    return () => {
      ativo = false;
    };
  }, [usuario, token, aba, requisicao]);

  // Carregar avaliações de um filme
  async function carregarAvaliacoes(filmeId) {
    setFilmeAvaliado(filmeId);
    setMensagemAvaliacao("");
    setAvaliacoes([]);
    setNota(5);
    setComentario("");

    if (!filmeId) return;

    try {
      const dados = await requisicao(
        AVALIACOES_URL + "/filme/" + filmeId
      );

      setAvaliacoes(
        Array.isArray(dados)
          ? dados
          : dados.avaliacoes || []
      );
    } catch (error) {
      setMensagemAvaliacao(error.message);
    }
  }

  // Salvar avaliação
  async function salvarAvaliacao(event) {
    event.preventDefault();
    setMensagemAvaliacao("");

    if (!filmeAvaliado) {
      setMensagemAvaliacao("Escolha um filme.");
      return;
    }

    try {
      await requisicao(AVALIACOES_URL, {
        method: "POST",
        body: JSON.stringify({
          filmeId: filmeAvaliado,
          nota,
          comentario
        })
      });

      setMensagemAvaliacao("Sua avaliação foi salva!");
      setComentario("");

      await carregarAvaliacoes(filmeAvaliado);
    } catch (error) {
      setMensagemAvaliacao(error.message);
    }
  }

  // Excluir uma avaliação da própria conta
  async function excluirAvaliacao(avaliacaoId) {
    if (!window.confirm("Deseja realmente excluir sua avaliação?")) {
      return;
    }

    try {
      await requisicao(AVALIACOES_URL + "/" + avaliacaoId, {
        method: "DELETE"
      });

      setAvaliacoes((atuais) =>
        atuais.filter((item) => (item.id || item._id) !== avaliacaoId)
      );

      setMensagemAvaliacao("Sua avaliação foi excluída.");
    } catch (error) {
      setMensagemAvaliacao(error.message);
    }
  }

  // Encontrar título do filme pelo ID
  function tituloDoFilme(id) {
    const filme = filmes.find(
      (item) => (item._id || item.id) === id
    );

    return filme?.titulo || "Filme";
  }

  // Tela de carregamento
  if (verificando) {
    return (
      <main className="container">
        Carregando CineVibe...
      </main>
    );
  }

  // Tela de login e cadastro
  if (!usuario) {
    return (
      <main className="container">
        <header className="header">
          <h1>
            Cine<span>Vibe</span>
          </h1>
          <p>Seu universo cinematográfico em um só lugar.</p>
        </header>

        <section className="auth-card">
          <h2>
            {modo === "login"
              ? "Bem-vindo de volta!"
              : "Crie sua conta"}
          </h2>

          <p>
            {modo === "login"
              ? "Entre para explorar seu universo cinematográfico."
              : "Faça parte da comunidade CineVibe."}
          </p>

          <form onSubmit={autenticar}>
            {modo === "cadastro" && (
              <>
                <label>Nome</label>
                <input
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome"
                  required
                />

                <label>Nome de usuário</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="seuusername"
                  minLength={3}
                  required
                />
              </>
            )}

            <label>E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
            />

            <label>Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Sua senha"
              minLength={6}
              required
            />

            {erroAuth && (
              <p className="erro" role="alert">
                {erroAuth}
              </p>
            )}

            <button
              type="submit"
              disabled={carregandoAuth}
            >
              {carregandoAuth
                ? "Aguarde..."
                : modo === "login"
                  ? "Entrar"
                  : "Criar conta"}
            </button>
          </form>

          <p className="auth-alternativa">
            {modo === "login"
              ? "Ainda não tem uma conta?"
              : "Já possui uma conta?"}
          </p>

          <button
            type="button"
            className="auth-trocar"
            onClick={() => {
              setModo(
                modo === "login" ? "cadastro" : "login"
              );
              setErroAuth("");
            }}
          >
            {modo === "login"
              ? "Cadastre-se"
              : "Fazer login"}
          </button>
        </section>

        <footer>
          <p>
            © 2026 CineVibe — Feito para quem ama cinema.
          </p>
        </footer>
      </main>
    );
  }

  const filmesFiltrados = filtrarFilmes(filmes, busca);

  // Aplicação principal
  return (
    <main className="container">
      <header className="header">
        <h1>
          Cine<span>Vibe</span>
        </h1>
        <p>Seu universo cinematográfico em um só lugar.</p>
      </header>

      {/* Navegação */}
      <nav className="cv-nav">
        <button
          className={aba === "catalogo" ? "ativo" : ""}
          onClick={() => setAba("catalogo")}
        >
          Catálogo
        </button>

        <button
          className={aba === "listas" ? "ativo" : ""}
          onClick={() => setAba("listas")}
        >
          Minhas listas
        </button>

        <button
          className={aba === "avaliacoes" ? "ativo" : ""}
          onClick={() => setAba("avaliacoes")}
        >
          Avaliações
        </button>

        <button
          className={aba === "comunidade" ? "ativo" : ""}
          onClick={() => setAba("comunidade")}
        >
          Comunidade
        </button>

        <button
          className={aba === "perfil" ? "ativo" : ""}
          onClick={() => setAba("perfil")}
        >
          Meu perfil
        </button>
      </nav>

      {/* Meu perfil */}
      {aba === "perfil" && (
        <section className="cv-perfil">
          <h2>Meu perfil</h2>

          <div className="cv-avatar">
            {(previewFoto || fotoPerfil) ? (
              <img
                src={
                  previewFoto ||
                  (fotoPerfil.startsWith("http")
                    ? fotoPerfil
                    : `http://localhost:3000${fotoPerfil}`)
                }
                alt="Foto do perfil"
              />
            ) : (
              (usuario.nome || "U").charAt(0).toUpperCase()
            )}
          </div>

          <p className="cv-username">
            @{usuario.username}
          </p>

          <form
            onSubmit={salvarPerfil}
            className="cv-form-lista"
          >
            <label>Nome</label>
            <input
              value={nomePerfil}
              onChange={(e) => setNomePerfil(e.target.value)}
              required
            />

            <label>Biografia</label>
            <textarea
              value={bioPerfil}
              onChange={(e) => setBioPerfil(e.target.value)}
              maxLength={300}
              placeholder="Conte um pouco sobre você e seus gostos cinematográficos."
            />

            <label>Foto de perfil</label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => {
                const arquivo = event.target.files?.[0];

                if (!arquivo) return;

                if (arquivo.size > 5 * 1024 * 1024) {
                  setMensagemPerfil("A imagem deve ter no máximo 5 MB.");
                  event.target.value = "";
                  return;
                }

                setArquivoFoto(arquivo);
                setPreviewFoto(URL.createObjectURL(arquivo));
                setMensagemPerfil("");
              }}
            />

            <label className="cv-checkbox">
              <input
                type="checkbox"
                checked={privadoPerfil}
                onChange={(e) =>
                  setPrivadoPerfil(e.target.checked)
                }
              />
              Manter perfil privado
            </label>

            <button type="submit">
              Salvar alterações
            </button>
          </form>

          {mensagemPerfil && (
            <p className="mensagem">
              {mensagemPerfil}
            </p>
          )}

          <div className="cv-perfil-info">
            <span>
              <strong>{filmes.length}</strong> filmes no catálogo
            </span>

            <span>
              <strong>{listas.length}</strong> listas criadas
            </span>
          </div>

          <button onClick={sair}>
            Sair da conta
          </button>
        </section>
      )}

      {/* Minhas listas */}
      {aba === "listas" && (
        <section className="cv-listas">
          <div className="catalogo-topo">
            <h2>Minhas listas</h2>
            <span>{listas.length} listas</span>
          </div>

          <form
            className="cv-form-lista"
            onSubmit={criarNovaLista}
          >
            <h3>Criar nova lista</h3>

            <input
              value={nomeLista}
              onChange={(e) => setNomeLista(e.target.value)}
              placeholder="Nome da lista"
              required
            />

            <textarea
              value={descricaoLista}
              onChange={(e) =>
                setDescricaoLista(e.target.value)
              }
              placeholder="Descrição (opcional)"
            />

            <label className="cv-checkbox">
              <input
                type="checkbox"
                checked={listaPrivada}
                onChange={(e) =>
                  setListaPrivada(e.target.checked)
                }
              />
              Lista privada
            </label>

            <button type="submit">
              Criar lista
            </button>
          </form>

          {erroListas && (
            <p className="erro" role="alert">
              {erroListas}
            </p>
          )}

          {carregandoListas && (
            <p>Carregando listas...</p>
          )}

          {!carregandoListas && listas.length === 0 && (
            <p className="mensagem">
              Você ainda não criou listas.
            </p>
          )}

          <div className="cv-listas-grid">
            {listas.map((lista) => (
              <article
                className="cv-lista-card"
                key={lista.id}
              >
                <div className="catalogo-topo">
                  <h3>{lista.nome}</h3>
                  <span>
                    {lista.privada ? "Privada" : "Pública"}
                  </span>
                </div>

                {lista.descricao && (
                  <p>{lista.descricao}</p>
                )}

                <p>
                  {lista.filmesIds?.length || 0} filmes
                </p>

                <ul>
                  {(lista.filmesIds || []).map((id) => (
                    <li key={id}>
                      {tituloDoFilme(id)}
                    </li>
                  ))}
                </ul>

                <div className="cv-adicionar-filme">
                  <select
                    value={filmeSelecionado[lista.id] || ""}
                    onChange={(e) =>
                      setFilmeSelecionado((atual) => ({
                        ...atual,
                        [lista.id]: e.target.value
                      }))
                    }
                  >
                    <option value="">
                      Escolha um filme
                    </option>

                    {filmes.map((filme) => (
                      <option
                        key={filme._id || filme.id}
                        value={filme._id || filme.id}
                      >
                        {filme.titulo}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      adicionarFilmeNaLista(lista.id)
                    }
                  >
                    Adicionar
                  </button>
                </div>

                <button
                  type="button"
                  className="cv-excluir-lista"
                  onClick={() =>
                    excluirMinhaLista(lista.id)
                  }
                >
                  Excluir lista
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Avaliações */}
      {aba === "avaliacoes" && (
        <section className="cv-listas">
          <h2>Avaliações de filmes</h2>

          <p>
            Escolha um filme para registrar sua opinião
            e consultar as avaliações.
          </p>

          <select
            value={filmeAvaliado}
            onChange={(e) =>
              carregarAvaliacoes(e.target.value)
            }
          >
            <option value="">
              Selecione um filme
            </option>

            {filmes.map((filme) => (
              <option
                key={filme._id || filme.id}
                value={filme._id || filme.id}
              >
                {filme.titulo}
              </option>
            ))}
          </select>

          {filmeAvaliado && (
            <>
              <form
                className="cv-form-lista"
                onSubmit={salvarAvaliacao}
              >
                <h3>Sua avaliação</h3>

                <label>Nota</label>

                <select
                  value={nota}
                  onChange={(e) =>
                    setNota(Number(e.target.value))
                  }
                >
                  <option value={1}>1 estrela</option>
                  <option value={2}>2 estrelas</option>
                  <option value={3}>3 estrelas</option>
                  <option value={4}>4 estrelas</option>
                  <option value={5}>5 estrelas</option>
                </select>

                <label>Comentário</label>

                <textarea
                  value={comentario}
                  onChange={(e) =>
                    setComentario(e.target.value)
                  }
                  placeholder="O que você achou desse filme?"
                />

                <button type="submit">
                  Publicar avaliação
                </button>
              </form>

              {mensagemAvaliacao && (
                <p className="mensagem">
                  {mensagemAvaliacao}
                </p>
              )}

              <h3>Avaliações da comunidade</h3>

              {avaliacoes.length === 0 && (
                <p>
                  Ainda não há avaliações para este filme.
                </p>
              )}

              {avaliacoes.map((item) => (
                <article
                  className="cv-lista-card"
                  key={item.id || item._id}
                >
                  <strong>
                    {item.usuario?.nome ||
                      item.usuario?.username ||
                      "Usuário"}
                  </strong>

                  <p>
                    {"★".repeat(item.nota || 0)}
                    {"☆".repeat(5 - (item.nota || 0))}
                  </p>

                  <p>
                    {item.comentario || "Sem comentário."}
                  </p>

                  {(item.usuario?.id || item.usuario?._id) ===
                    (usuario?.id || usuario?._id) && (
                    <button
                      type="button"
                      onClick={() =>
                        excluirAvaliacao(item.id || item._id)
                      }
                    >
                      Excluir minha avaliação
                    </button>
                  )}
                </article>
              ))}
            </>
          )}
        </section>
      )}

      {/* Comunidade */}
      {aba === "comunidade" && (
        <section className="cv-listas">
          <h2>Comunidade CineVibe</h2>

          {/* Solicitações recebidas */}
          <section className="cv-listas">
            <div className="catalogo-topo">
              <h3>Solicitações para seguir</h3>
              <span>
                {solicitacoes.length} pendentes
              </span>
            </div>

            {erroSolicitacoes && (
              <p className="erro" role="alert">
                {erroSolicitacoes}
              </p>
            )}

            {solicitacoes.length === 0 && !erroSolicitacoes && (
              <p>
                Você não tem solicitações pendentes.
              </p>
            )}

            {solicitacoes.map((item) => (
              <article
                className="cv-lista-card"
                key={item.id}
              >
                <strong>
                  {item.seguidor?.nome ||
                    item.seguidor?.username ||
                    "Usuário"}
                </strong>

                <p>
                  @{item.seguidor?.username}
                </p>

                <div className="cv-acoes">
                  <button
                    type="button"
                    onClick={() =>
                      responderSolicitacao(item.id, true)
                    }
                  >
                    Aceitar
                  </button>

                  <button
                    type="button"
                    className="cv-excluir-lista"
                    onClick={() =>
                      responderSolicitacao(item.id, false)
                    }
                  >
                    Recusar
                  </button>
                </div>
              </article>
            ))}
          </section>

          {/* Buscar pessoas */}
          <form
            className="cv-form-lista"
            onSubmit={buscarPerfil}
          >
            <h3>Encontrar pessoas</h3>

            <input
              value={termoUsuario}
              onChange={(e) =>
                setTermoUsuario(e.target.value)
              }
              placeholder="Digite o username exato"
            />

            <button type="submit">
              Buscar usuário
            </button>
          </form>

          {carregandoPerfil && (
            <p>Buscando perfil...</p>
          )}

          {erroBuscaUsuario && (
            <p className="erro" role="alert">
              {erroBuscaUsuario}
            </p>
          )}

          {perfilEncontrado && (
            <article className="cv-lista-card">
              <div className="cv-avatar">
                {perfilEncontrado.foto ? (
                  <img
                    src={
                      perfilEncontrado.foto.startsWith("http")
                        ? perfilEncontrado.foto
                        : `http://localhost:3000${perfilEncontrado.foto}`
                    }
                    alt={`Foto de ${perfilEncontrado.nome}`}
                  />
                ) : (
                  (perfilEncontrado.nome || "U")
                    .charAt(0)
                    .toUpperCase()
                )}
              </div>

              <h3>{perfilEncontrado.nome}</h3>
              <p>@{perfilEncontrado.username}</p>

              <p>
                {perfilEncontrado.bio ||
                  (perfilEncontrado.conteudoRestrito
                    ? "Este perfil é privado."
                    : "Este usuário ainda não adicionou uma bio.")}
              </p>

              <div className="cv-perfil-info">
                <span>
                  <strong>{perfilEncontrado.totalSeguidores || 0}</strong> seguidores
                </span>
                <span>
                  <strong>{perfilEncontrado.totalSeguindo || 0}</strong> seguindo
                </span>
              </div>

              {perfilEncontrado.conteudoRestrito && (
                <p className="mensagem">
                  Siga este usuário para solicitar acesso ao perfil.
                </p>
              )}

              {!perfilEncontrado.proprioPerfil && (
                <button type="button" onClick={alternarSeguimento}>
                  {perfilEncontrado.seguindo
                    ? "Deixar de seguir"
                    : perfilEncontrado.solicitacaoPendente
                      ? "Cancelar solicitação"
                      : "Seguir"}
                </button>
              )}
            </article>
          )}

          {/* Feed */}
          <div className="catalogo-topo">
            <h2>Feed</h2>

            <button
              type="button"
              onClick={() => {
                carregarFeed();
                carregarSolicitacoes();
              }}
            >
              Atualizar
            </button>
          </div>

          {erroFeed && (
            <p className="erro" role="alert">
              {erroFeed}
            </p>
          )}

          {feed.length === 0 && !erroFeed && (
            <p>
              Seu feed está vazio. Siga pessoas para
              acompanhar as avaliações delas.
            </p>
          )}

          {feed.map((item) => (
            <article
              className="cv-lista-card"
              key={item.id || item._id}
            >
              <strong>
                {item.usuario?.nome ||
                  item.usuario?.username ||
                  "Usuário"}
              </strong>

              <p>
                Avaliou um filme: {tituloDoFilme(item.filmeId)}
              </p>

              <p>
                {"★".repeat(item.nota || 0)}
                {"☆".repeat(5 - (item.nota || 0))}
              </p>

              <p>
                {item.comentario || "Sem comentário."}
              </p>
            </article>
          ))}
        </section>
      )}

      {/* Catálogo */}
      {aba === "catalogo" && (
        <>
          <section className="usuario-logado">
            <div>
              <strong>
                Olá, {usuario.nome}!
              </strong>

              <p>@{usuario.username}</p>
            </div>

            <button onClick={sair}>
              Sair
            </button>
          </section>

          <FilmeForm
            key={
              filmeEditando
                ? filmeEditando._id
                : "novo"
            }
            filmeEditando={filmeEditando}
            onSalvar={salvarFilme}
            onCancelar={() => setFilmeEditando(null)}
          />

          <section className="catalogo">
            <div className="catalogo-topo">
              <h2>Catálogo</h2>
              <span>{filmes.length} filmes</span>
            </div>

            <input
              className="busca"
              placeholder="Pesquisar filme pelo título..."
              value={busca}
              onChange={(event) =>
                setBusca(event.target.value)
              }
            />

            {carregando && (
              <p className="mensagem">
                Carregando filmes...
              </p>
            )}

            {erro && (
              <div className="erro" role="alert">
                <p>{erro}</p>

                <button
                  onClick={() => window.location.reload()}
                >
                  Tentar novamente
                </button>
              </div>
            )}

            {!carregando && !erro && (
              <FilmeLista
                filmes={filmesFiltrados}
                onEditar={prepararEdicao}
                onExcluir={excluirFilme}
              />
            )}
          </section>
        </>
      )}

      <footer>
        <p>
          © 2026 CineVibe — Feito para quem ama cinema.
        </p>
      </footer>
    </main>
  );
}

export default App;
