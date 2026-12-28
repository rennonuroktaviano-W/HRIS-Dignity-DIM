import "server-only";
import { ApiError, invalid, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, isDuplicate, query, transaction } from "../db";
import { notify } from "../notifications";
import { isDate } from "../time";
import { removeUpload, saveDocument } from "../uploads";

const MAX_CHAPTERS = 40;
const MAX_ARTICLES = 200;
const MAX_BODY = 5000;

const notFound = () =>
  new ApiError(404, "not_found", "Peraturan tidak ditemukan.");

type Article = {
  chapter: number;
  chapterTitle: string;
  title: string;
  body: string;
};

/** Bab dan pasal dari formulir, diurutkan menjadi satu daftar pasal. */
function readArticles(value: unknown): Article[] {
  let chapters: unknown;
  try {
    chapters = JSON.parse(typeof value === "string" ? value : "[]");
  } catch {
    chapters = null;
  }
  if (!Array.isArray(chapters)) throw invalid("Isi peraturan tidak terbaca");
  if (chapters.length > MAX_CHAPTERS) {
    throw invalid(`Paling banyak ${MAX_CHAPTERS} bab`);
  }
  const articles = chapters.flatMap((chapter, index) => {
    const chapterTitle = text(
      chapter?.title,
      `Isi judul bab ${index + 1}`,
      150,
    );
    if (!Array.isArray(chapter.articles) || chapter.articles.length === 0) {
      throw invalid(`Bab ${index + 1} belum punya pasal`);
    }
    return (chapter.articles as Record<string, unknown>[]).map((article) => ({
      chapter: index + 1,
      chapterTitle,
      title: text(
        article?.title,
        `Isi judul semua pasal di bab ${index + 1}`,
        150,
      ),
      body: text(
        article?.body,
        `Isi semua pasal di bab ${index + 1}`,
        MAX_BODY,
      ),
    }));
  });
  if (articles.length > MAX_ARTICLES) {
    throw invalid(`Paling banyak ${MAX_ARTICLES} pasal`);
  }
  return articles;
}

/** Menyimpan peraturan baru atau yang sudah ada. Hasilnya ID-nya. */
export async function saveRegulation(
  user: CurrentUser,
  id: number | null,
  form: FormData,
): Promise<number> {
  const title = text(form.get("title"), "Isi nama peraturan", 150);
  const number = form.get("number")
    ? text(form.get("number"), "Isi nomor", 50)
    : null;
  const effectiveOn = form.get("effectiveOn") || null;
  if (effectiveOn !== null && !isDate(effectiveOn)) {
    throw invalid("Tanggal berlaku tidak dikenal");
  }
  const articles = readArticles(form.get("chapters"));
  const input = form.get("file");
  const file = input instanceof File && input.size > 0 ? input : null;
  const path = file && (await saveDocument(file, "peraturan"));
  try {
    const { savedId, dropped } = await transaction(async (db) => {
      const [old] = id
        ? await query<{ path: string | null; size: number | null }>(
            `SELECT file_path AS path, file_size AS size
             FROM company_regulations WHERE id = ? AND company_id = ? FOR UPDATE`,
            [id, user.companyId],
            db,
          )
        : [{ path: null, size: null }];
      if (!old) throw notFound();
      const isKept = !file && form.get("keepFile") === "1";
      const next = isKept ? old : { path, size: file?.size ?? null };
      if (articles.length === 0 && !next.path) {
        throw invalid("Tulis isi peraturannya atau unggah PDF");
      }
      const values = [title, number, effectiveOn, next.path, next.size];
      const savedId = id
        ? (await execute(
            `UPDATE company_regulations SET title = ?, number = ?,
               effective_on = ?, file_path = ?, file_size = ? WHERE id = ?`,
            [...values, id],
            db,
          ),
          id)
        : (
            await execute(
              `INSERT INTO company_regulations
                 (title, number, effective_on, file_path, file_size, company_id)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [...values, user.companyId],
              db,
            )
          ).insertId;
      await execute(
        "DELETE FROM regulation_articles WHERE regulation_id = ?",
        [savedId],
        db,
      );
      for (const [index, article] of articles.entries()) {
        await execute(
          `INSERT INTO regulation_articles
             (regulation_id, position, chapter, chapter_title, title, body)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            savedId,
            index + 1,
            article.chapter,
            article.chapterTitle,
            article.title,
            article.body,
          ],
          db,
        );
      }
      return { savedId, dropped: isKept ? null : old.path };
    });
    if (dropped) await removeUpload(dropped);
    if (id === null) {
      await notify(
        { companyId: user.companyId },
        {
          type: "regulation",
          targetId: savedId,
          title: "Peraturan baru",
          body: title,
        },
      );
    }
    return savedId;
  } catch (error) {
    if (path) await removeUpload(path);
    throw isDuplicate(error) ? invalid("Nama peraturan itu sudah ada") : error;
  }
}

export async function deleteRegulation(user: CurrentUser, id: number) {
  const [regulation] = await query<{ path: string | null }>(
    `SELECT file_path AS path FROM company_regulations
     WHERE id = ? AND company_id = ?`,
    [id, user.companyId],
  );
  if (!regulation) throw notFound();
  await execute(
    "DELETE FROM company_regulations WHERE id = ? AND company_id = ?",
    [id, user.companyId],
  );
  if (regulation.path) await removeUpload(regulation.path);
}
