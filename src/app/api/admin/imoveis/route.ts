import { hasSameOrigin } from "@/lib/request";
import { createProperty, PropertyError } from "@/modules/properties/property.service";

export async function POST(request: Request) {
  if (!hasSameOrigin(request.headers)) {
    return Response.json({ error: "Solicitação inválida. Recarregue a página." }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Dados do imóvel inválidos." }, { status: 400 });
  }

  try {
    const id = await createProperty(form);
    return Response.json({ id, message: "Empreendimento cadastrado com sucesso!" }, { status: 201 });
  } catch (error) {
    if (error instanceof PropertyError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    return Response.json({ error: "Não foi possível cadastrar o imóvel. Tente novamente em instantes." }, { status: 500 });
  }
}
