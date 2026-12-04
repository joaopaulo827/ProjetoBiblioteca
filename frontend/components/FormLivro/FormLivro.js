"use client";

import { useState } from "react";
import Campo from "@/components/Campo/Campo";
import Botao from "@/components/Botao/Botao";
import Mensagem from "@/components/Mensagem/Mensagem";
import styles from "./FormLivro.module.css";

const VAZIO = { titulo: "", autor: "", ano: "", isbn: "", disponivel: "true", generoId: "", genero: "" };

export default function FormLivro({ generos, LivroInicial = VAZIO, aoSalvar }) {
  const [dados, setDados] = useState(LivroInicial);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);

  const mudar = (event) => {
    const { name, value } = event.target;
    setDados({ ...dados, [name]: value });
  };

  const validar = () => {
    const novos = {};
    if (dados.titulo.trim().length < 3)
      novos.titulo = "O título precisa de pelo menos 3 letras.";
    if (dados.autor.trim() === "") novos.autor = "Informe o autor.";
    if (!dados.ano || Number(dados.ano) < 1500) {
      novos.ano = "Informe um ano válido.";
    }
    if (dados.generoId === "") novos.generoId = "Escolha uma Genero.";
    if (!/^(?:\d{10}|\d{13})$/.test(dados.isbn)) {
      novos.isbn = "Informe um ISBN válido com 10 ou 13 dígitos.";
    }
    return novos;
  };

const enviar = async (event) => {
  event.preventDefault();

  const novos = validar();
  setErros(novos);

  if (Object.keys(novos).length > 0) return;

  setSalvando(true);
  setMensagem("");

  try {
    await aoSalvar({
      ...dados,
      ano: Number(dados.ano),
      generoId: Number(dados.generoId),
      disponivel: dados.disponivel === "true",
    });
  } catch (erro) {
    setMensagem(erro.message);
  } finally {
    setSalvando(false);
  }
};

  return (
    <form className={styles.formulario} onSubmit={enviar} noValidate>
      <Mensagem tipo="erro">{mensagem}</Mensagem>
      <Campo
        rotulo="Título"
        id="titulo"
        name="titulo"
        value={dados.titulo}
        onChange={mudar}
        erro={erros.titulo}
      />
      <div className={styles.linha}>
        <Campo
          rotulo="Autor"
          id="autor"
          name="autor"
          type="autor"
          value={dados.autor}
          onChange={mudar}
          erro={erros.autor}
        />
        <Campo
          rotulo="Ano"
          id="ano"
          name="ano"
          type="number"
          value={dados.ano}
          onChange={mudar}
          erro={erros.ano}
        />
      <Campo
        rotulo="Isbn (10 digitos)"
        id="isbn"
        name="isbn"
        value={dados.isbn}
        onChange={mudar}
        erro={erros.isbn}
      />        
      </div>
      <Campo
        rotulo="Gênero"
        id="generoId"
        name="generoId"
        value={dados.generoId}
        onChange={mudar}
        erro={erros.generoId}
      >
        <option value="">Escolha...</option>
      {generos.map((genero) => (
      <option key={genero.id} value={genero.id}>
        {genero.nome}
      </option>
      ))}
      </Campo>
      <Campo
      rotulo="Disponível"
      id="disponivel"
      name="disponivel"
      value={dados.disponivel}
      onChange={mudar}
    >
      <option value="true">Sim</option>
      <option value="false">Não</option>
    </Campo>
      <Botao type="submit" disabled={salvando}>
        {salvando ? "Salvando..." : "Salvar"}
      </Botao>
    </form>
  );
}