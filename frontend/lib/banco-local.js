import {
    generos as generosIniciais,
    livros as livrosIniciais,
  } from "@/dados/exemplo";
  
  import { pegarToken } from "@/lib/sessao";
  
  const CHAVES = {
    generos: "banco-generos",
    livros: "banco-livros",
    usuarios: "banco-usuarios",
  };
  
  function esperar() {
    return new Promise((resolve) => setTimeout(resolve, 300));
  }
  
  function ler(chave, inicial) {
    try {
      const texto = localStorage.getItem(chave);
      return texto ? JSON.parse(texto) : inicial;
    } catch {
      return inicial;
    }
  }
   
  function gravar(chave, dados) {
    localStorage.setItem(chave, JSON.stringify(dados));
  }

  function erro(status, mensagem) {
    const e = new Error(mensagem);
    e.status = status;
    return e;
  }
   
  function usuarioLogado() {
    const token = pegarToken();
    const usuario = ler(CHAVES.usuarios, []).find((u) => u.token && u.token === token);
    if (!usuario) throw erro(401, "Faça login para continuar.");
    return usuario;
  }
  export async function listarGeneros() {
    await esperar();
    return ler(CHAVES.generos, generosIniciais);
  }
  
  export async function criarGenero({ nome }) {
    await esperar();
    usuarioLogado();
    const nomeLimpo = (nome || "").trim();
    if (nomeLimpo === "") throw erro(400, "O nome do genero é obrigatório.");
  
    const generos = ler(CHAVES.generos, generosIniciais);
    if (generos.some((c) => c.nome.toLowerCase() === nomeLimpo.toLowerCase())) {
      throw erro(409, "Já existe um genero com esse nome.");
    }
    const nova = { id: Date.now(), nome: nomeLimpo };
    gravar(CHAVES.generos, [...generos, nova]);
    return nova;
  }

  export async function listarLivros() {
    await esperar();
    return ler(CHAVES.livros, livrosIniciais);
  }

  export async function buscarLivro(id) {
    await esperar();
    const livro = ler(CHAVES.livros, livrosIniciais).find(
      (s) => s.id === Number(id),
    );
    if (!livro) throw erro(404, "Livro não encontrado.");
    return livro;
  }

function montarLivro(dados) {
  if (!dados.titulo || dados.titulo.trim() === "")
    throw erro(400, "O título é obrigatório.");

  if (!dados.autor || dados.autor.trim() === "")
    throw erro(400, "O autor é obrigatório.");

  if (!dados.generoId)
    throw erro(400, "O gênero é obrigatório.");

  const genero = ler(CHAVES.generos, generosIniciais).find(
    (c) => c.id === Number(dados.generoId)
  );

  if (!genero)
    throw erro(400, "Gênero inválido.");

  return {
    titulo: dados.titulo.trim(),
    autor: dados.autor.trim(),
    ano: Number(dados.ano),
    isbn: dados.isbn.trim(),
    disponivel:
      dados.disponivel === true || dados.disponivel === "true",
    generoId: genero.id,
    genero: genero.nome,
  };
}

  export async function criarLivro(dados) {
    await esperar();
    const usuario = usuarioLogado();
    const novo = { id: Date.now(), ...montarLivro(dados), usuario_id: usuario.id };
    gravar(CHAVES.livros, [...ler(CHAVES.livros, livrosIniciais), novo]);
    return novo;
  }

export async function atualizarLivro(id, dados) {
  await esperar();
  usuarioLogado();

  const livros = ler(CHAVES.livros, livrosIniciais);

  const posicao = livros.findIndex(
    (s) => s.id === Number(id)
  );

  if (posicao === -1)
    throw erro(404, "Livro não encontrado.");

  const atualizado = {
    ...livros[posicao],
    ...montarLivro(dados),
  };

  gravar(
    CHAVES.livros,
    livros.map((s, i) =>
      i === posicao ? atualizado : s
    )
  );

  return atualizado;
}

  export async function excluirLivro(id) {
    await esperar();
    usuarioLogado();
    const livros = ler(CHAVES.livros, livrosIniciais);
    if (!livros.some((r) => r.id === Number(id)))
      throw erro(404, "Livro não encontrado.");
    gravar(
      CHAVES.livros,
      livros.filter((r) => r.id !== Number(id)),
    );
  }
  export async function cadastrarUsuario({ nome, email, senha }) {
    await esperar();
    if (!nome || !email || !senha) throw erro(400, "Preencha nome, e-mail e senha.");
    const usuarios = ler(CHAVES.usuarios, []);
    const emailLimpo = email.trim().toLowerCase();
    if (usuarios.some((u) => u.email === emailLimpo)) {
      throw erro(409, "Este e-mail já está cadastrado.");
    }
    const novo = {
      id: Date.now(),
      nome: nome.trim(),
      email: emailLimpo,
      senha,
      token: null,
    };
    gravar(CHAVES.usuarios, [...usuarios, novo]);
    return { id: novo.id, nome: novo.nome, email: novo.email };
  }
   
  export async function fazerLogin({ email, senha }) {
    await esperar();
    if (!email || !senha) throw erro(400, "Preencha e-mail e senha.");
    const usuarios = ler(CHAVES.usuarios, []);
    const usuario = usuarios.find((u) => u.email === email.trim().toLowerCase());
    if (!usuario || usuario.senha !== senha)
      throw erro(401, "E-mail ou senha incorretos.");
    const token = `token-${usuario.id}-${Date.now()}`;
    gravar(
      CHAVES.usuarios,
      usuarios.map((u) => (u.id === usuario.id ? { ...u, token } : u)),
    );
    return { token, nome: usuario.nome };
  }