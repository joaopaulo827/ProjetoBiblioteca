
"use client";

import { useState } from "react";
import Campo from "@/components/Campo/Campo";
import Botao from "@/components/Botao/Botao";
import Mensagem from "@/components/Mensagem/Mensagem";
import styles from "./FormGenero.module.css";

const VAZIO = { nome: "" };

export default function FormGenero({ GeneroInicial = VAZIO, aoSalvar }) {
  const [dados, setDados] = useState(GeneroInicial);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);

  const mudar = (event) => {
    const { name, value } = event.target;
    setDados({ ...dados, [name]: value });
  };

  const validar = () => {
    const novos = {};

    if (dados.nome.trim().length < 3) {
      novos.nome = "Informe um gênero com pelo menos 3 letras.";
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
      await aoSalvar(dados);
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
        rotulo="Gênero"
        id="nome"
        name="nome"
        value={dados.nome}
        onChange={mudar}
        erro={erros.nome}
      />

      <Botao type="submit" disabled={salvando}>
        {salvando ? "Salvando..." : "Salvar"}
      </Botao>
    </form>
  );
}

