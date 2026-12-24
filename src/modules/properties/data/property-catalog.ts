import type { Property, PropertyPhoto } from "../property.types";

const illustrativePhotos: PropertyPhoto[] = [
  { src: "/images/luxury-villa.webp", alt: "Fachada de uma villa contemporânea com jardim tropical." },
  { src: "/images/about-interior.webp", alt: "Living de tons naturais com uma ampla vista para o mar." },
  { src: "/images/about-pool.webp", alt: "Piscina de borda infinita voltada para o oceano." },
];

// Catálogo ilustrativo para apresentação. Substituir pelos dados oficiais.
const catalog: Property[] = [
  {
    id: "villa-horizonte",
    name: "Villa Horizonte",
    image: "/images/luxury-villa.webp",
    alt: "Villa contemporânea com jardim tropical, piscina e grandes janelas de vidro.",
    description: "Arquitetura que impressiona. Espaços que acolhem. Um novo jeito de viver, com a natureza sempre por perto.",
    features: ["Jardim privativo", "Piscina", "Ambientes integrados"],
    city: "São Paulo",
    neighborhood: "Alto de Pinheiros",
    type: "Casa",
    bedrooms: 4,
    area: 320,
    parking: 3,
    price: 3850000,
    priceIsIllustrative: true,
    status: "Pronto para morar"
  },
  {
    id: "residencial-essencia",
    name: "Residencial Essência",
    image: "/images/about-interior.webp",
    alt: "Living amplo com tons naturais, escada escultural e vista para o mar.",
    description: "Luz natural, linhas leves e espaço para desacelerar. Cada detalhe pensado para transformar o cotidiano.",
    features: ["Living amplo", "Luz natural", "Vista para o mar"],
    city: "Santos",
    neighborhood: "Ponta da Praia",
    type: "Apartamento",
    bedrooms: 3,
    area: 180,
    parking: 2,
    price: 1890000,
    priceIsIllustrative: true,
    status: "Lançamento"
  },
  {
    id: "reserva-do-mar",
    name: "Reserva do Mar",
    image: "/images/about-pool.webp",
    alt: "Piscina de borda infinita em um terraço claro de frente para o oceano.",
    description: "O horizonte como parte da casa. Um refúgio onde o azul do mar encontra o conforto de estar no seu lugar.",
    features: ["Borda infinita", "Terraço", "Integração com a natureza"],
    city: "Guarujá",
    neighborhood: "Praia da Enseada",
    type: "Casa",
    bedrooms: 5,
    area: 450,
    parking: 4,
    price: 5200000,
    priceIsIllustrative: true,
    status: "Pronto para morar"
  },
  {
    id: "jardins-do-cambui",
    name: "Jardins do Cambuí",
    image: "/images/about-interior.webp",
    alt: "Sala de estar clara com mobiliário contemporâneo e ambientes integrados.",
    description: "Um apartamento pensado para quem quer viver perto de tudo. Ambientes funcionais, iluminação natural e espaços de convivência para aproveitar cada momento.",
    features: [
      "Varanda gourmet",
      "Academia",
      "Coworking"
    ],
    city: "Campinas",
    neighborhood: "Cambuí",
    type: "Apartamento",
    bedrooms: 2,
    area: 92,
    parking: 1,
    price: 890000,
    priceIsIllustrative: true,
    status: "Em construção"
  },
  {
    id: "casa-brisa",
    name: "Casa Brisa",
    image: "/images/luxury-villa.webp",
    alt: "Casa contemporânea com fachada clara, amplas janelas e jardim tropical.",
    description: "Uma casa para desacelerar, com espaço para receber e uma área externa integrada ao dia a dia. Conforto e natureza em uma região tranquila do litoral.",
    features: [
      "Jardim privativo",
      "Espaço gourmet",
      "Suíte com varanda"
    ],
    city: "São Sebastião",
    neighborhood: "Maresias",
    type: "Casa",
    bedrooms: 3,
    area: 210,
    parking: 2,
    price: 2450000,
    priceIsIllustrative: true,
    status: "Pronto para morar"
  },
  {
    id: "vista-do-itagua",
    name: "Vista do Itaguá",
    image: "/images/about-pool.webp",
    alt: "Área de lazer com piscina e terraço voltado para o horizonte do mar.",
    description: "Praticidade para morar e tranquilidade para descansar. Um apartamento com lazer completo, perto da orla e dos encontros que fazem parte da vida no litoral.",
    features: [
      "Piscina",
      "Varanda",
      "Bicicletário"
    ],
    city: "Ubatuba",
    neighborhood: "Itaguá",
    type: "Apartamento",
    bedrooms: 2,
    area: 78,
    parking: 1,
    price: 690000,
    priceIsIllustrative: true,
    status: "Lançamento"
  },
  {
    id: "studio-alameda",
    name: "Studio Alameda",
    image: "/images/about-interior.webp",
    alt: "Ambiente residencial com tons claros, luz natural e mobiliário de linhas simples.",
    description: "Um endereço para uma rotina dinâmica, com espaços bem aproveitados e serviços por perto. Ideal para quem valoriza mobilidade e uma casa fácil de cuidar.",
    features: [
      "Planta integrada",
      "Lavanderia compartilhada",
      "Coworking"
    ],
    city: "São Paulo",
    neighborhood: "Vila Mariana",
    type: "Apartamento",
    bedrooms: 1,
    area: 46,
    parking: 1,
    price: 540000,
    priceIsIllustrative: true,
    status: "Pronto para morar"
  },
  {
    id: "residencial-orla",
    name: "Residencial Orla",
    image: "/images/about-pool.webp",
    alt: "Terraço de lazer com piscina, revestimentos claros e vista aberta para o mar.",
    description: "Uma nova perspectiva para o cotidiano, a poucos passos da praia. Ambientes acolhedores e uma área de lazer para aproveitar os dias com mais leveza.",
    features: [
      "Piscina na cobertura",
      "Salão de festas",
      "Portaria 24 horas"
    ],
    city: "Santos",
    neighborhood: "Gonzaga",
    type: "Apartamento",
    bedrooms: 2,
    area: 86,
    parking: 1,
    price: 850000,
    priceIsIllustrative: true,
    status: "Em construção"
  },
  {
    id: "solar-das-palmeiras",
    name: "Solar das Palmeiras",
    image: "/images/luxury-villa.webp",
    alt: "Residência de arquitetura contemporânea cercada por palmeiras e jardim.",
    description: "Espaço para a família crescer e para reunir quem faz parte da sua história. Uma casa com ambientes amplos, área de lazer e integração entre interior e jardim.",
    features: [
      "Quatro suítes",
      "Piscina privativa",
      "Escritório"
    ],
    city: "Campinas",
    neighborhood: "Taquaral",
    type: "Casa",
    bedrooms: 4,
    area: 285,
    parking: 3,
    price: 2800000,
    priceIsIllustrative: true,
    status: "Pronto para morar"
  },
  {
    id: "mirante-das-asturias",
    name: "Mirante das Astúrias",
    image: "/images/about-interior.webp",
    alt: "Living amplo com decoração em tons naturais e abertura para uma paisagem litorânea.",
    description: "Conforto para viver o litoral em qualquer estação. Uma planta generosa, espaços integrados e uma varanda para transformar pequenas pausas em bons momentos.",
    features: [
      "Varanda panorâmica",
      "Suíte principal",
      "Lazer completo"
    ],
    city: "Guarujá",
    neighborhood: "Astúrias",
    type: "Apartamento",
    bedrooms: 3,
    area: 145,
    parking: 2,
    price: 1650000,
    priceIsIllustrative: true,
    status: "Lançamento"
  },
  {
    id: "casa-das-ondas",
    name: "Casa das Ondas",
    image: "/images/about-pool.webp",
    alt: "Área externa de uma casa com piscina de borda infinita e terraço à beira-mar.",
    description: "Um refúgio para reunir a família e receber com liberdade. A área externa se conecta aos ambientes sociais, com muito espaço para aproveitar a paisagem e os dias de sol.",
    features: [
      "Cinco suítes",
      "Piscina de borda infinita",
      "Terraço gourmet"
    ],
    city: "São Sebastião",
    neighborhood: "Juquehy",
    type: "Casa",
    bedrooms: 5,
    area: 520,
    parking: 4,
    price: 7500000,
    priceIsIllustrative: true,
    status: "Pronto para morar"
  },
  {
    id: "refugio-do-felix",
    name: "Refúgio do Félix",
    image: "/images/luxury-villa.webp",
    alt: "Casa de linhas contemporâneas com janelas amplas, piscina e vegetação tropical.",
    description: "Arquitetura aberta para o verde e ambientes pensados para viver sem pressa. Um lugar para descansar, receber amigos e encontrar uma nova conexão com a natureza.",
    features: [
      "Jardim arborizado",
      "Piscina",
      "Espaço para hóspedes"
    ],
    city: "Ubatuba",
    neighborhood: "Praia do Félix",
    type: "Casa",
    bedrooms: 4,
    area: 260,
    parking: 2,
    price: 3100000,
    priceIsIllustrative: true,
    status: "Em construção"
  }
];

export const propertyCatalog = catalog.map((property) => ({
  ...property,
  gallery: illustrativePhotos.filter((photo) => photo.src !== property.image),
}));
