import { parseId } from "@/lib/server/admin/id";
import { findAttachment } from "@/lib/server/attachments";
import { expiredLink, userFromLink } from "@/lib/server/signed-link";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  request: Request,
  { params }: RouteContext<"/api/v1/attachments/[id]/file">,
) {
  const id = parseId((await params).id);
  const { searchParams } = new URL(request.url);
  const user = id && (await userFromLink("attachments", id, searchParams));
  if (!user) return expiredLink();
  const attachment = await findAttachment(user, id, false);
  return attachment
    ? uploadResponse(attachment.path, attachment.name ?? "Lampiran")
    : new Response("Lampiran tidak ditemukan", { status: 404 });
}
