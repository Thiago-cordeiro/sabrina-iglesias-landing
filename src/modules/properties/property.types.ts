export type Property = {
  id: string;
  name: string;
  image: string;
  alt: string;
  description: string;
  features: string[];
  city: string;
  neighborhood: string;
  type: "Casa" | "Apartamento";
  bedrooms: number;
  area: number;
  parking: number;
  status: string;
};

export type Development = {
  id: string;
  image: string;
  alt: string;
  label: string;
  category: string;
  description: string;
  features: string[];
};
