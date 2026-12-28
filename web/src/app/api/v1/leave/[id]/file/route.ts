import { parseId } from "@/lib/server/admin/id";
import { expiredLink, userFromLink } from "@/lib/server/signed-link";
import { teamLeavePhoto } from "@/lib/server/team-leave";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  request: Request,
  { params }: RouteContext<"/api/v1/leave/[id]/file">,
) {
  const id = parseId((await params).id);
  const { searchParams } = new URL(request.url);
  const user = id && (await userFromLink("leave", id, searchParams));
  if (!user) return expiredLink();
  const path = await teamLeavePhoto(user, id);
  return path
    ? uploadResponse(path, "Lampiran")
    : new Response("Foto tidak ditemukan", { status: 404 });
}
