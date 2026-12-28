import { parseId } from "@/lib/server/admin/id";
import { documentName, findOwnDocument } from "@/lib/server/documents";
import { expiredLink, userFromLink } from "@/lib/server/signed-link";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  request: Request,
  { params }: RouteContext<"/api/v1/documents/[id]/file">,
) {
  const id = parseId((await params).id);
  const { searchParams } = new URL(request.url);
  const user = id && (await userFromLink("documents", id, searchParams));
  if (!user) return expiredLink();
  const document = await findOwnDocument(user, id);
  return document
    ? uploadResponse(document.path, documentName(document))
    : new Response("Dokumen tidak ditemukan", { status: 404 });
}
