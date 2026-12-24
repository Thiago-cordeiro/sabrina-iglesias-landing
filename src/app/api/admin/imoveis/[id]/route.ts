import { hasSameOrigin } from "@/lib/request";
import { updateProperty, PropertyError } from "@/modules/properties/property.service";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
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
    const { id } = await params;
    const updatedId = await updateProperty(id, form);
    return Response.json({ id: updatedId, message: "Empreendimento atualizado com sucesso!" });
  } catch (error) {
    if (error instanceof PropertyError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    return Response.json({ error: "Não foi possível atualizar o imóvel. Tente novamente em instantes." }, { status: 500 });
  }
}
