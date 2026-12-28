import "server-only";
import type { PoolConnection } from "mysql2/promise";
import { REQUIRED_DOCUMENTS, type DocumentType } from "@/types/services";
import { ApiError, invalid, text } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query, transaction } from "./db";
import { fileLink } from "./signed-link";
import { toLocal } from "./time";
import { removeUpload, savePersonalFile } from "./uploads";

const MAX_OTHERS = 20;

type DocumentRow = {
  id: number;
  type: DocumentType;
  title: string | null;
  size: number;
  path: string;
  created_at: Date;
};

export const documentName = (row: Pick<DocumentRow, "type" | "title">) =>
  row.type === "other" ? (row.title ?? "Dokumen") : REQUIRED_DOCUMENTS[row.type];

/** Dokumen satu karyawan. Hak aksesnya diperiksa oleh pemanggil. */
export async function documentsOf(employeeId: number, timezone: string) {
  const rows = await query<DocumentRow>(
    `SELECT id, type, title, file_size AS size, file_path AS path, created_at
     FROM employee_documents WHERE employee_id = ? ORDER BY type, id`,
    [employeeId],
  );
  return rows.map(({ created_at, path, ...row }) => ({
    ...row,
    isPdf: path.endsWith(".pdf"),
    addedAt: toLocal(created_at, timezone),
  }));
}

export async function listDocuments(user: CurrentUser) {
  const documents = await documentsOf(user.employeeId, user.timezone);
  return {
    documents: documents.map((document) => ({
      ...document,
      file: fileLink(user, "documents", document.id),
    })),
  };
}

export async function findOwnDocument(user: CurrentUser, id: number) {
  const [row] = await query<DocumentRow>(
    `SELECT type, title, file_path AS path FROM employee_documents
     WHERE id = ? AND employee_id = ?`,
    [id, user.employeeId],
  );
  return row ?? null;
}

/** Mengunggah dokumen. Selain dokumen lain, file lama di jenis itu diganti. */
export async function saveOwnDocument(
  user: CurrentUser,
  input: { type: DocumentType; title: unknown; file: File },
) {
  const title =
    input.type === "other" ? text(input.title, "Isi nama dokumen", 100) : null;
  const path = await savePersonalFile(input.file, "dokumen");
  try {
    const old = await transaction(async (db) => {
      // Mengunci karyawannya, supaya dua unggahan serentak tidak dobel.
      await query(
        "SELECT id FROM employees WHERE id = ? FOR UPDATE",
        [user.employeeId],
        db,
      );
      const replaced = await currentFiles(user, input.type, db);
      if (input.type === "other" && replaced.length >= MAX_OTHERS) {
        throw invalid(`Dokumen lain paling banyak ${MAX_OTHERS}`);
      }
      if (input.type !== "other") {
        await execute(
          "DELETE FROM employee_documents WHERE employee_id = ? AND type = ?",
          [user.employeeId, input.type],
          db,
        );
      }
      await execute(
        `INSERT INTO employee_documents
           (employee_id, type, title, file_path, file_size)
         VALUES (?, ?, ?, ?, ?)`,
        [user.employeeId, input.type, title, path, input.file.size],
        db,
      );
      return input.type === "other" ? [] : replaced;
    });
    for (const file of old) await removeUpload(file.path);
  } catch (error) {
    await removeUpload(path);
    throw error;
  }
  return listDocuments(user);
}

const currentFiles = (
  user: CurrentUser,
  type: DocumentType,
  db: PoolConnection,
) =>
  query<{ path: string }>(
    `SELECT file_path AS path FROM employee_documents
     WHERE employee_id = ? AND type = ?`,
    [user.employeeId, type],
    db,
  );

export async function deleteOwnDocument(user: CurrentUser, id: number) {
  const document = await findOwnDocument(user, id);
  if (!document) {
    throw new ApiError(404, "not_found", "Dokumen tidak ditemukan.");
  }
  await execute(
    "DELETE FROM employee_documents WHERE id = ? AND employee_id = ?",
    [id, user.employeeId],
  );
  await removeUpload(document.path);
  return listDocuments(user);
}
