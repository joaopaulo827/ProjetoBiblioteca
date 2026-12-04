
import { chamarApi } from "@/lib/api";

export const listarGeneros = () => chamarApi("/generos");

export const criarGenero = (dados) =>
  chamarApi("/generos", { method: "POST", body: dados });

export const listarLivros = () => chamarApi("/livros");

export const buscarLivro = (id) =>
  chamarApi(`/livros/${id}`);

export const criarLivro = (dados) =>
  chamarApi("/livros", { method: "POST", body: dados });

export const atualizarLivro = (id, dados) =>
  chamarApi(`/livros/${id}`, { method: "PUT", body: dados });

export const excluirLivro = (id) =>
  chamarApi(`/livros/${id}`, { method: "DELETE" });

export const cadastrarUsuario = (dados) =>
  chamarApi("/auth/cadastro", { method: "POST", body: dados });

export const fazerLogin = (dados) =>
  chamarApi("/auth/login", { method: "POST", body: dados });
