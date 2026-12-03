import type { AccordionGalleryItem } from "../components/accordion-gallery";

// Illustrative selection for design review. Replace with the verified catalog.
export const developments: AccordionGalleryItem[] = [
  {
    id: "villa-horizonte",
    image: "/images/luxury-villa.webp",
    alt: "Villa contemporânea com jardim tropical, piscina e grandes janelas de vidro.",
    label: "Villa Horizonte",
    category: "Casas contemporâneas",
    description: "Arquitetura que impressiona. Espaços que acolhem. Um novo jeito de viver, com a natureza sempre por perto.",
    features: ["Jardim privativo", "Piscina", "Ambientes integrados"],
  },
  {
    id: "residencial-essencia",
    image: "/images/about-interior.webp",
    alt: "Living amplo com tons naturais, escada escultural e vista para o mar.",
    label: "Residencial Essência",
    category: "Residências exclusivas",
    description: "Luz natural, linhas leves e espaço para desacelerar. Cada detalhe pensado para transformar o cotidiano.",
    features: ["Living amplo", "Luz natural", "Vista para o mar"],
  },
  {
    id: "reserva-do-mar",
    image: "/images/about-pool.webp",
    alt: "Piscina de borda infinita em um terraço claro de frente para o oceano.",
    label: "Reserva do Mar",
    category: "Refúgios à beira-mar",
    description: "O horizonte como parte da casa. Um refúgio onde o azul do mar encontra o conforto de estar no seu lugar.",
    features: ["Borda infinita", "Terraço", "Integração com a natureza"],
  },
];
