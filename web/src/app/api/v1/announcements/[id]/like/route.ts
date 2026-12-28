import { setLiked } from "@/lib/server/announcement-social";
import { handle, invalid, number, readJson } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";

export const POST = handle<
  RouteContext<"/api/v1/announcements/[id]/like">
>(async (request, { params }) => {
  const user = await authenticate(request);
  const { id } = await params;
  const { liked } = await readJson(request);
  if (typeof liked !== "boolean") throw invalid("Like tidak dikenal");
  return setLiked(
    user,
    number(id, "Pengumuman tidak dikenal", 1, 4294967295),
    liked,
  );
});
