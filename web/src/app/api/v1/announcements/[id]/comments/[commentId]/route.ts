import { deleteOwnComment } from "@/lib/server/announcement-social";
import { handle, number } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";

export const DELETE = handle<
  RouteContext<"/api/v1/announcements/[id]/comments/[commentId]">
>(async (request, { params }) => {
  const user = await authenticate(request);
  const { id, commentId } = await params;
  return deleteOwnComment(
    user,
    number(id, "Pengumuman tidak dikenal", 1, 4294967295),
    number(commentId, "Komentar tidak dikenal", 1, 4294967295),
  );
});
