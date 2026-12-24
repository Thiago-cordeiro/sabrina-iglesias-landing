export type PropertyPhoto = { src: string; alt: string };

export type PropertyCardData = {
  name: string;
  type: string;
  city: string;
  neighborhood: string;
  photos: PropertyPhoto[];
  bedrooms?: number;
  area?: number;
  parking?: number;
  bathrooms?: number;
  price?: number;
  priceIsIllustrative?: boolean;
  description?: string;
  features?: string[];
  status?: string;
  active?: boolean;
};

export type Property = {
  id: string;
  name: string;
  image: string;
  alt: string;
  gallery?: PropertyPhoto[];
  description: string;
  features: string[];
  city: string;
  neighborhood: string;
  type: "Casa" | "Apartamento";
  bedrooms: number;
  area: number;
  parking: number;
  price?: number;
  priceIsIllustrative?: boolean;
  status: string;
};

export type PropertyType = {
  id: number;
  nome: string;
};

export type NewProperty = {
  tipo_id: number;
  nome: string;
  descricao: string | null;
  cidade: string;
  bairro: string;
  rua: string | null;
  numero: string | null;
  metros_quadrados: number;
  vagas_garagem: number;
  quartos: number;
  andar: number | null;
  pavimentos: number | null;
  banheiros: number;
  tem_piscina: boolean;
  tem_churrasqueira: boolean;
  tem_quadra: boolean;
  tem_parquinho: boolean;
  permite_animais: boolean;
  valor_centavos: number;
  ativo: boolean;
};

export type AdminProperty = NewProperty & { id: string };

export type PropertyImage = {
  id: string;
  storage_key: string;
  ordem: number;
  principal: boolean;
  url: string;
};

export type PropertySummary = Pick<AdminProperty,
  "id" | "tipo_id" | "nome" | "cidade" | "bairro" | "metros_quadrados" |
  "vagas_garagem" | "quartos" | "banheiros" | "valor_centavos" | "ativo"
> & { tipo_nome: string; photos: PropertyPhoto[] };

export type PropertyFilters = {
  busca: string;
  tipo: string;
  situacao: "" | "ativo" | "inativo";
};
