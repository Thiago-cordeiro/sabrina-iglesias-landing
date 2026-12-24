import type { PropertySummary } from "../property.types";
import PropertyCard from "./property-card";

export default function PropertyAdminCard({ property }: { property: PropertySummary }) {
  return (
    <PropertyCard
      variant="admin"
      editHref={`/admin/imoveis/${property.id}/editar`}
      property={{
        name: property.nome,
        type: property.tipo_nome,
        city: property.cidade,
        neighborhood: property.bairro,
        photos: property.photos,
        bedrooms: property.quartos,
        area: property.metros_quadrados,
        parking: property.vagas_garagem,
        bathrooms: property.banheiros,
        price: property.valor_centavos / 100,
        active: property.ativo,
      }}
    />
  );
}
