import { choice, handle, invalid, readForm } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { listDocuments, saveOwnDocument } from "@/lib/server/documents";
import { REQUIRED_DOCUMENTS, type DocumentType } from "@/types/services";

const TYPES = [...Object.keys(REQUIRED_DOCUMENTS), "other"] as DocumentType[];

export const GET = handle(async (request) =>
  listDocuments(await authenticate(request)),
);

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  // PDF boleh sampai 8 MB, sisanya untuk isian lain.
  const form = await readForm(request, 9);
  const file = form.get("file");
  if (!(file instanceof File)) throw invalid("Pilih file dokumen");
  return saveOwnDocument(user, {
    type: choice(form.get("type"), TYPES, "Pilih jenis dokumen"),
    title: form.get("title"),
    file,
  });
});
