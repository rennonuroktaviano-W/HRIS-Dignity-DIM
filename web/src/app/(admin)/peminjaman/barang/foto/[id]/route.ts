import { itemPhotoPath } from "@/lib/server/admin/facility-items";
import { parseId } from "@/lib/server/admin/id";
import { findHr } from "@/lib/server/admin/session";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/peminjaman/barang/foto/[id]">,
) {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const id = parseId((await params).id);
  const path = id && (await itemPhotoPath(user, id));
  return path
    ? uploadResponse(path)
    : new Response("Foto tidak ditemukan", { status: 404 });
}
