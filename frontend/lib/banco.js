import {
    generos as generosIniciais,
    livros as livrosIniciais,
  } from "@/dados/exemplo";
  
  import { pegarToken } from "@/lib/sessao";
  import { chamarApi } from "@/lib/api";
  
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
  
  function montarLivro(dados) {
    if (!dados.titulo || dados.titulo.trim() === "")
      throw erro(400, "O título é obrigatório.");
  
    if (!dados.genero_id)
      throw erro(400, "O gênero é obrigatório.");
  
    const genero = ler(CHAVES.generos, generosIniciais).find(
      (c) => c.id === Number(dados.genero_id)
    );
  
    if (!genero)
      throw erro(400, "Gênero inválido.");
  
    return {
      titulo: dados.titulo.trim(),
      autor: dados.autor.trim(),
      ano: Number(dados.ano),
      isbn: dados.isbn.trim(),
      disponivel: Boolean(dados.disponivel),
      genero_id: genero.id,
      genero: genero.genero,
    };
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
  export const listarGeneros = () => chamarApi("api/generos");

  export const criarGenero= (dados) =>
    chamarApi("api/generos", { method: "POST", body: dados });
   
  export const listarLivros = () => chamarApi("api/livros");
  export const buscarLivro = (id) => chamarApi(`api/livros/${id}`);
  export const criarLivro = (dados) =>
    chamarApi("api/livros", { method: "POST", body: dados });
  export const atualizarLivro = (id, dados) =>
    chamarApi(`api/livros/${id}`, { method: "PUT", body: dados });
  export const excluirLivro = (id) => chamarApi(`api/livros/${id}`, { method: "DELETE" });