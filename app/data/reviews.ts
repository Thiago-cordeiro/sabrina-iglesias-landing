export type Review = {
  name: string;
  experience: string;
  quote: string;
  avatar: string;
  rating: number;
};

// Presentation content: replace with verified customer reviews before publishing.
export const reviews: Review[] = [
  {
    name: "Mariana Costa",
    experience: "Compra do primeiro imóvel",
    quote:
      "Encontrar nosso primeiro apartamento parecia complicado, mas a HOFIN tornou tudo mais leve. Entenderam o que buscávamos e estiveram ao nosso lado em cada etapa. Hoje, estamos exatamente onde queríamos estar.",
    avatar: "/images/avatar-1.jpg",
    rating: 5,
  },
  {
    name: "Rafael Almeida",
    experience: "Venda de imóvel",
    quote:
      "Do primeiro contato à entrega das chaves, tive um atendimento próximo e transparente. Meu imóvel foi apresentado com muito cuidado e encontrei a segurança que precisava para dar o próximo passo.",
    avatar: "/images/avatar-2.jpg",
    rating: 5,
  },
  {
    name: "Camila Santos",
    experience: "Um novo lugar para viver",
    quote:
      "Mais do que mostrar imóveis, a equipe soube ouvir. Encontraram um lugar que combina com a nossa rotina e com os nossos planos. Foi uma experiência acolhedora, do começo ao fim.",
    avatar: "/images/avatar-3.jpg",
    rating: 5,
  },
];
