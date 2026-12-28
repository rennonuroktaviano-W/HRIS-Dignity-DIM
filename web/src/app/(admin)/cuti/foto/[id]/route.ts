import { leavePhotoPath } from "@/lib/server/admin/leave";
import { parseId } from "@/lib/server/admin/id";
import { findHr } from "@/lib/server/admin/session";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/cuti/foto/[id]">,
) {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const id = parseId((await params).id);
  const path = id && (await leavePhotoPath(user, id));
  return path
    ? uploadResponse(path)
    : new Response("Foto tidak ditemukan", { status: 404 });
}
