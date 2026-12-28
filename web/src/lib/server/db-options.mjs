/**
 * Pengaturan koneksi yang dipakai API dan skrip.
 * @param {Record<string, string | undefined>} env
 */
export function connectionOptions(env) {
  const { DB_HOST, DB_NAME, DB_USER, DB_PASSWORD } = env;
  if (!DB_HOST || !DB_NAME || !DB_USER) {
    throw new Error("DB_HOST, DB_NAME, dan DB_USER belum diisi di .env.local.");
  }
  return {
    host: DB_HOST,
    port: Number(env.DB_PORT || 3306),
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD ?? "",
    charset: "utf8mb4",
    // DATETIME disimpan dalam UTC. DATE dibaca sebagai teks YYYY-MM-DD.
    timezone: "Z",
    dateStrings: /** @type {["DATE"]} */ (["DATE"]),
    decimalNumbers: true,
    connectTimeout: 10_000,
    // Mengenkripsi koneksi. Sertifikat server umumnya dibuat sendiri, jadi
    // identitas server tidak diperiksa kecuali DB_SSL=verify.
    ...(env.DB_SSL === "true" || env.DB_SSL === "verify"
      ? { ssl: { rejectUnauthorized: env.DB_SSL === "verify" } }
      : {}),
  };
}
