import { parseId } from "@/lib/server/admin/id";
import { findHr } from "@/lib/server/admin/session";
import { findRegulationFile } from "@/lib/server/regulations";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/kantor/peraturan/[id]/file">,
) {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const id = parseId((await params).id);
  const regulation = id && (await findRegulationFile(user, id));
  return regulation
    ? uploadResponse(regulation.path, regulation.title)
    : new Response("Dokumen tidak ditemukan", { status: 404 });
}
