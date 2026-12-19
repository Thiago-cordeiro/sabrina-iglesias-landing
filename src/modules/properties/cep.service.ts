export type PropertyAddress = {
  cidade: string;
  bairro: string;
  rua: string;
};

export async function lookupCep(cep: string, signal: AbortSignal): Promise<PropertyAddress | null> {
  if (!/^\d{8}$/.test(cep)) throw new Error("CEP inválido.");

  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
  });
  if (!response.ok) throw new Error("Falha na consulta do CEP.");

  const data: { erro?: unknown; localidade?: unknown; bairro?: unknown; logradouro?: unknown } | null = await response.json();
  if (data?.erro === true || data?.erro === "true") return null;
  if (typeof data?.localidade !== "string" || !data.localidade) {
    throw new Error("Resposta inválida na consulta do CEP.");
  }

  return {
    cidade: data.localidade,
    bairro: typeof data.bairro === "string" ? data.bairro : "",
    rua: typeof data.logradouro === "string" ? data.logradouro : "",
  };
}
