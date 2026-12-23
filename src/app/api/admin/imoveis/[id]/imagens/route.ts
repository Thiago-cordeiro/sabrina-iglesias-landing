import { hasSameOrigin } from "@/lib/request";
import { addPropertyImage, getPropertyImages, MAX_IMAGE_SIZE, updatePropertyImage } from "@/modules/properties/property-image.service";
import { PropertyError } from "@/modules/properties/property.service";

type Context = { params: Promise<{ id: string }> };

function errorResponse(error: unknown) {
  if (error instanceof PropertyError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  return Response.json({ error: "Não foi possível concluir a operação com as imagens. Tente novamente." }, { status: 500 });
}

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    return Response.json({ images: await getPropertyImages(id) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, { params }: Context) {
  if (!hasSameOrigin(request.headers)) {
    return Response.json({ error: "Solicitação inválida. Recarregue a página." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > MAX_IMAGE_SIZE + 64 * 1024) {
    return Response.json({ error: "Selecione uma imagem de até 10 MB." }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await request.formData();
    if (form.getAll("imagem").length !== 1) throw new Error();
  } catch {
    return Response.json({ error: "Envie uma imagem por solicitação." }, { status: 400 });
  }

  try {
    const { id } = await params;
    return Response.json({ images: await addPropertyImage(id, form.get("imagem")) }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  if (!hasSameOrigin(request.headers)) {
    return Response.json({ error: "Solicitação inválida. Recarregue a página." }, { status: 403 });
  }

  let data: { imageId?: unknown; action?: unknown };
  try {
    data = await request.json();
    if (!data || typeof data !== "object") throw new Error();
  } catch {
    return Response.json({ error: "Dados da imagem inválidos." }, { status: 400 });
  }

  try {
    const { id } = await params;
    return Response.json({ images: await updatePropertyImage(id, data.imageId, data.action) });
  } catch (error) {
    return errorResponse(error);
  }
}
