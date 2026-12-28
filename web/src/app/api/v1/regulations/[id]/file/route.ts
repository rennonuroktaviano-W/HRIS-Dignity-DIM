import { parseId } from "@/lib/server/admin/id";
import { findRegulationFile } from "@/lib/server/regulations";
import { expiredLink, userFromLink } from "@/lib/server/signed-link";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  request: Request,
  { params }: RouteContext<"/api/v1/regulations/[id]/file">,
) {
  const id = parseId((await params).id);
  const { searchParams } = new URL(request.url);
  const user = id && (await userFromLink("regulations", id, searchParams));
  if (!user) return expiredLink();
  const regulation = await findRegulationFile(user, id);
  return regulation
    ? uploadResponse(regulation.path, regulation.title)
    : new Response("Dokumen tidak ditemukan", { status: 404 });
}
