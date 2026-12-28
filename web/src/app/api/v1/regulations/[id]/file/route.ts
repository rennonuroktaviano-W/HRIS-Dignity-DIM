import { parseId } from "@/lib/server/admin/id";
import { findRegulation, userFromLink } from "@/lib/server/regulations";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  request: Request,
  { params }: RouteContext<"/api/v1/regulations/[id]/file">,
) {
  const id = parseId((await params).id);
  const user = id && (await userFromLink(id, new URL(request.url).searchParams));
  if (!user) {
    return new Response("Tautan sudah tidak berlaku. Buka lagi dari aplikasi.", {
      status: 403,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const regulation = await findRegulation(user, id);
  return regulation
    ? uploadResponse(regulation.path, regulation.title)
    : new Response("Dokumen tidak ditemukan", { status: 404 });
}
