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
  price?: number;
  priceIsIllustrative?: boolean;
  status: string;
};
