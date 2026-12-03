"use client";

import { useRouter } from "next/navigation";
import FormGenero from "@/components/FormGenero/FormGenero";
import RotaProtegida from "@/components/RotaProtegida/RotaProtegida";
import { criarGenero } from "@/lib/banco-api";

export default function NovoGenero() {
  const router = useRouter();

  const salvar = async (dados) => {
    await criarGenero(dados);
    router.push("/");
  };

  return (
    <RotaProtegida>
      <h1>Novo Gênero</h1>
      <FormGenero aoSalvar={salvar} />
    </RotaProtegida>
  );
}
