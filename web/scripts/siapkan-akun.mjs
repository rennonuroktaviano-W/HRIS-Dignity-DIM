// Membuat perusahaan, titik kantor, dan akun karyawan lewat tanya jawab.
// Jalankan dengan `npm run db:akun`. Bisa diulang untuk menambah karyawan.
import mysql from "mysql2/promise";
import { connectionOptions } from "../src/lib/server/db-options.mjs";
import { registerNames } from "../src/lib/server/org-names.mjs";
import {
  hashPassword,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "../src/lib/server/password.mjs";
import { freeUsername, isUsername } from "../src/lib/server/username.mjs";
import {
  ask,
  askCompany,
  maxLength,
  parseDate,
  parseYesNo,
  run,
} from "./tanya.mjs";

async function askPassword() {
  for (;;) {
    const password = await ask("Password untuk login aplikasi", {
      secret: true,
      parse(value) {
        if (value.length < MIN_PASSWORD_LENGTH) {
          throw new Error(`Pakai minimal ${MIN_PASSWORD_LENGTH} karakter.`);
        }
        return maxLength(MAX_PASSWORD_LENGTH)(value);
      },
    });
    if (password === (await ask("Ulangi password", { secret: true }))) {
      return password;
    }
    console.log("  Password tidak sama. Coba lagi.");
  }
}

async function main() {
  const db = await mysql.createConnection(connectionOptions(process.env));
  try {
    console.log(`Tersambung ke database ${process.env.DB_NAME}.\n`);
    await db.beginTransaction();

    const { code, id: companyId } = await askCompany(db);

    console.log("\nData karyawan");
    const name = await ask("Nama lengkap", {
      parse: maxLength(150),
    });
    const username = await ask("Username untuk login", {
      fallback: await freeUsername(db, companyId, name),
      parse(value) {
        const username = maxLength(150)(value).toLowerCase();
        if (!isUsername(username)) {
          throw new Error("Pakai huruf, angka, titik, atau strip, tanpa spasi.");
        }
        return username;
      },
    });
    const [[taken]] = await db.execute(
      "SELECT id FROM users WHERE company_id = ? AND login_name = ?",
      [companyId, username],
    );
    if (taken) throw new Error(`Username ${username} sudah ada di ${code}.`);
    const number = await ask("NIK karyawan (bukan NIK KTP)", {
      parse: maxLength(30),
    });
    const position = await ask("Jabatan", { parse: maxLength(100) });
    const division = await ask("Divisi", { parse: maxLength(100) });
    const joinedOn = await ask("Tanggal bergabung (tahun-bulan-tanggal)", {
      parse: parseDate,
    });
    const outside = await ask("Boleh absen dari luar kantor? (y/t)", {
      fallback: "t",
      parse: parseYesNo,
    });
    const isHr = await ask("Akun ini untuk HR? (y/t)", {
      fallback: "t",
      parse: parseYesNo,
    });
    const password = await askPassword();

    const [employee] = await db.execute(
      `INSERT INTO employees (company_id, employee_number, name, position,
         division, joined_on, can_work_outside) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [companyId, number, name, position, division, joinedOn, outside],
    );
    await db.execute(
      `INSERT INTO users (company_id, employee_id, login_name, password_hash)
       VALUES (?, ?, ?, ?)`,
      [companyId, employee.insertId, username, await hashPassword(password)],
    );
    if (isHr) {
      await db.execute(
        "INSERT INTO admins (company_id, login_name) VALUES (?, ?)",
        [companyId, username],
      );
    }
    await registerNames(db, companyId);
    await db.commit();
    console.log(`\nSelesai. Masuk dengan kode ${code} dan username ${username}.`);
  } catch (error) {
    // Semua isian dibatalkan, jadi tidak ada data setengah jadi.
    await db.rollback();
    throw error.code === "ER_DUP_ENTRY"
      ? new Error("NIK karyawan itu sudah dipakai.")
      : error;
  } finally {
    await db.end();
  }
}

await run(main);
