import { pegarToken } from "@/lib/sessao";

const URL_API = process.env.NEXT_PUBLIC_API_URL;

export async function chamarApi(caminho, opcoes = {}) {
  const token = pegarToken();
  let resposta;
  try {
    resposta = await fetch(URL_API + caminho, {
      method: opcoes.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
    });
  } catch {
    throw new Error("Não foi possível falar com o servidor. Tente de novo.");
  }

  if (resposta.status === 204) return null;

  const texto = await resposta.text();

  console.log("RESPOSTA DA API:", {
    status: resposta.status,
    statusText: resposta.statusText,
    resposta: texto
  });
  
  let dados = {};
  
  try {
    dados = texto ? JSON.parse(texto) : {};
  } catch {
    dados = { erro: texto };
  }
  
  if (!resposta.ok) {
    throw new Error(
      dados.mensagem ||
      dados.message ||
      dados.erro ||
      `Erro HTTP ${resposta.status}`
    );
  }
  
  return dados;
}