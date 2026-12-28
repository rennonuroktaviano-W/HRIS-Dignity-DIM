// Membuat akun pemilik Dignity, atau mengganti PIN-nya kalau sudah ada.
// Jalankan dengan `npm run db:superadmin`. PIN bisa diisi lewat SUPERADMIN_PIN.
import mysql from "mysql2/promise";
import { connectionOptions } from "../src/lib/server/db-options.mjs";
import { hashPassword, isPin } from "../src/lib/server/password.mjs";
import { ask, run } from "./tanya.mjs";

function parsePin(value) {
  if (!isPin(value)) throw new Error("PIN harus 4 angka.");
  return value;
}

await run(async () => {
  const pin = process.env.SUPERADMIN_PIN
    ? parsePin(process.env.SUPERADMIN_PIN)
    : await ask("PIN baru, 4 angka", { secret: true, parse: parsePin });
  const db = await mysql.createConnection(connectionOptions(process.env));
  try {
    await db.beginTransaction();
    await db.execute(
      `INSERT INTO superadmin (name, login_name, password_hash)
       VALUES ('Pemilik Dignity', 'superadmin', ?)
       ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash),
         failed_attempts = 0, locked_until = NULL`,
      [await hashPassword(pin)],
    );
    // Semua komputer harus masuk lagi dengan PIN baru.
    await db.execute("DELETE FROM superadmin_sessions");
    await db.commit();
    console.log("PIN pemilik Dignity tersimpan. Masuk lewat /pemilik.");
  } catch (error) {
    await db.rollback();
    throw error;
  } finally {
    await db.end();
  }
});
