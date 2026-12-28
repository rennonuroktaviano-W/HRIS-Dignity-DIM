import { markRead } from "@/lib/server/announcements";
import { handle, number } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";

export const POST = handle<
  RouteContext<"/api/v1/announcements/[id]/read">
>(async (request, { params }) => {
  const user = await authenticate(request);
  const { id } = await params;
  await markRead(user, number(id, "Pengumuman tidak dikenal", 1, 4294967295));
});
