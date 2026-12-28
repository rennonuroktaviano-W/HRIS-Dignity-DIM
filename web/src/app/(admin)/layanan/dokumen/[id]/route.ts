import { findCompanyDocument } from "@/lib/server/admin/documents";
import { parseId } from "@/lib/server/admin/id";
import { findHr } from "@/lib/server/admin/session";
import { documentName } from "@/lib/server/documents";
import { uploadResponse } from "@/lib/server/uploads";

/** `?unduh` menyimpan filenya, tanpa itu filenya langsung dibuka. */
export async function GET(
  request: Request,
  { params }: RouteContext<"/layanan/dokumen/[id]">,
) {
  const user = await findHr();
  if (!user) return new Response("Masuk dulu", { status: 401 });
  const id = parseId((await params).id);
  const document = id && (await findCompanyDocument(user, id));
  return document
    ? uploadResponse(
        document.path,
        `${documentName(document)} ${document.name}`,
        new URL(request.url).searchParams.has("unduh"),
      )
    : new Response("Dokumen tidak ditemukan", { status: 404 });
}
