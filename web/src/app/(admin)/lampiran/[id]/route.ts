import { findAttachment } from "@/lib/server/attachments";
import { parseId } from "@/lib/server/admin/id";
import { findHr } from "@/lib/server/admin/session";
import { uploadResponse } from "@/lib/server/uploads";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/lampiran/[id]">,
) {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const id = parseId((await params).id);
  const attachment = id && (await findAttachment(user, id, true));
  return attachment
    ? uploadResponse(attachment.path, attachment.name ?? "Lampiran")
    : new Response("Lampiran tidak ditemukan", { status: 404 });
}
