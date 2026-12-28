import "server-only";
import type { Regulation, RegulationChapter } from "@/types/admin";
import type { CurrentUser } from "./auth";
import { query } from "./db";
import { toLocal } from "./time";

/** Semua peraturan perusahaan beserta isinya, atau satu saja. */
export async function listRegulations(
  user: CurrentUser,
  id: number | null = null,
): Promise<Regulation[]> {
  const values = [user.companyId, id, id];
  const [rows, articles] = await Promise.all([
    query<{
      id: number;
      title: string;
      number: string | null;
      effectiveOn: string | null;
      size: number | null;
      created_at: Date;
    }>(
      `SELECT id, title, number, effective_on AS effectiveOn,
              file_size AS size, created_at
       FROM company_regulations
       WHERE company_id = ? AND (? IS NULL OR id = ?) ORDER BY title`,
      values,
    ),
    query<{
      regulation_id: number;
      number: number;
      chapter: number;
      chapter_title: string;
      title: string;
      body: string;
    }>(
      `SELECT a.regulation_id, a.position AS number, a.chapter, a.chapter_title,
              a.title, a.body
       FROM regulation_articles a
       JOIN company_regulations r ON r.id = a.regulation_id
       WHERE r.company_id = ? AND (? IS NULL OR r.id = ?)
       ORDER BY a.regulation_id, a.position`,
      values,
    ),
  ]);
  return rows.map(({ created_at, ...row }) => {
    const chapters: RegulationChapter[] = [];
    for (const article of articles) {
      if (article.regulation_id !== row.id) continue;
      const { chapter, chapter_title, number, title, body } = article;
      chapters[chapter - 1] ??= { title: chapter_title, articles: [] };
      chapters[chapter - 1].articles.push({ number, title, body });
    }
    return {
      ...row,
      addedAt: toLocal(created_at, user.timezone),
      chapters,
    };
  });
}

/** File PDF peraturan, atau null kalau tidak ada. */
export async function findRegulationFile(user: CurrentUser, id: number) {
  const [row] = await query<{ title: string; path: string }>(
    `SELECT title, file_path AS path FROM company_regulations
     WHERE id = ? AND company_id = ? AND file_path IS NOT NULL`,
    [id, user.companyId],
  );
  return row ?? null;
}
