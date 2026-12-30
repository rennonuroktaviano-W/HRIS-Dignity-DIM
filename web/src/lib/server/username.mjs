/** Kata pertama yang lebih dari satu huruf, supaya "M. Rizki" menjadi rizki. */
function wordsOf(name) {
  const words = name
    .split(",")[0]
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9\s.-]/g, "")
    .split(/[\s.-]+/)
    .filter(Boolean);
  const start = words.findIndex((word) => word.length > 1);
  return words.slice(Math.max(0, start));
}

/** @param {string} value */
export const isUsername = (value) => /^[a-z0-9]+([._-][a-z0-9]+)*$/.test(value);

/**
 * Username dari nama depan. Kalau sudah dipakai, ditambah nama belakang, lalu
 * angka.
 * @param {string} name
 * @param {(username: string) => boolean} isTaken
 */
export function usernameFor(name, isTaken) {
  const words = wordsOf(name);
  const first = words[0] ?? "karyawan";
  if (!isTaken(first)) return first;
  const full = words.length > 1 ? `${first}.${words.at(-1)}` : first;
  if (!isTaken(full)) return full;
  let number = 2;
  while (isTaken(`${full}${number}`)) number++;
  return `${full}${number}`;
}

/**
 * Username yang belum dipakai di perusahaan itu.
 * @param {import("mysql2/promise").Connection} db
 * @param {number} companyId
 * @param {string} name
 * @returns {Promise<string>}
 */
export async function freeUsername(db, companyId, name) {
  const [rows] = await db.execute(
    "SELECT login_name AS username FROM users WHERE company_id = ?",
    [companyId],
  );
  const taken = new Set(
    /** @type {{ username: string }[]} */ (rows).map(({ username }) =>
      username.toLowerCase(),
    ),
  );
  return usernameFor(name, (username) => taken.has(username));
}
