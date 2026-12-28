import "server-only";
import { ApiError, invalid, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, isDuplicate } from "../db";
import { findRegulation } from "../regulations";
import { removeUpload, saveDocument } from "../uploads";

export async function addRegulation(user: CurrentUser, form: FormData) {
  const title = text(form.get("title"), "Isi nama dokumen", 150);
  const file = form.get("file");
  if (!(file instanceof File)) throw invalid("Pilih file PDF");
  const path = await saveDocument(file, "peraturan");
  try {
    await execute(
      `INSERT INTO company_regulations (company_id, title, file_path, file_size)
       VALUES (?, ?, ?, ?)`,
      [user.companyId, title, path, file.size],
    );
  } catch (error) {
    await removeUpload(path);
    throw isDuplicate(error) ? invalid("Nama dokumen itu sudah ada") : error;
  }
}

export async function deleteRegulation(user: CurrentUser, id: number) {
  const regulation = await findRegulation(user, id);
  if (!regulation) {
    throw new ApiError(404, "not_found", "Dokumen tidak ditemukan.");
  }
  await execute(
    "DELETE FROM company_regulations WHERE id = ? AND company_id = ?",
    [id, user.companyId],
  );
  await removeUpload(regulation.path);
}
