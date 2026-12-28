// Membuat perusahaan, titik kantor, dan akun karyawan lewat tanya jawab.
// Jalankan dengan `npm run db:akun`. Bisa diulang untuk menambah karyawan.
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import mysql from "mysql2/promise";
import { connectionOptions } from "../src/lib/server/db-options.mjs";
import {
  hashPassword,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "../src/lib/server/password.mjs";

let hidden = false;
const input = createInterface({
  input: process.stdin,
  output: new Writable({
    write(chunk, _, done) {
      if (!hidden) process.stdout.write(chunk);
      done();
    },
  }),
  terminal: process.stdin.isTTY,
});
const lines = input[Symbol.asyncIterator]();

/** Bertanya sampai jawabannya benar. `parse` melempar pesan kalau salah. */
async function ask(question, { fallback, secret = false, parse = (v) => v } = {}) {
  for (;;) {
    process.stdout.write(`${question}${fallback ? ` [${fallback}]` : ""}: `);
    hidden = secret;
    const { value, done } = await lines.next();
    hidden = false;
    if (secret && process.stdin.isTTY) process.stdout.write("\n");
    if (done) throw new Error("Dibatalkan.");
    const answer = secret ? value : value.trim() || fallback || "";
    if (!answer) {
      console.log("  Wajib diisi.");
      continue;
    }
    try {
      return parse(answer);
    } catch (error) {
      console.log(`  ${error.message}`);
    }
  }
}

const maxLength = (max) => (value) => {
  if (value.length > max) throw new Error(`Paling panjang ${max} huruf.`);
  return value;
};

function parsePoint(value) {
  const [latitude, longitude, ...rest] = value.split(",").map(Number);
  if (
    rest.length ||
    !(Math.abs(latitude) <= 90) ||
    !(Math.abs(longitude) <= 180)
  ) {
    throw new Error("Tulis seperti ini: -6.200000, 106.816666");
  }
  return { latitude, longitude };
}

function parseDate(value) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || !date.toISOString().startsWith(value)) {
    throw new Error("Tulis seperti ini: 2024-03-15");
  }
  return value;
}

function parseYesNo(value) {
  if (!/^[yt]$/i.test(value)) throw new Error("Jawab y atau t.");
  return value.toLowerCase() === "y";
}

function parseRadius(value) {
  const radius = Number(value);
  if (!Number.isInteger(radius) || radius < 20 || radius > 5000) {
    throw new Error("Isi angka 20 sampai 5000.");
  }
  return radius;
}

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

    const code = (
      await ask("Kode perusahaan untuk login", {
        fallback: "DIM01",
        parse: maxLength(20),
      })
    ).toUpperCase();
    const [[company]] = await db.execute(
      "SELECT id, name FROM companies WHERE code = ?",
      [code],
    );
    const companyId = company?.id ?? (await createCompany(db, code));
    if (company) console.log(`  Memakai perusahaan ${company.name}.`);

    console.log("\nData karyawan");
    const name = await ask("Nama lengkap, dipakai untuk login", {
      parse: maxLength(150),
    });
    const [[taken]] = await db.execute(
      "SELECT id FROM users WHERE company_id = ? AND login_name = ?",
      [companyId, name],
    );
    if (taken) throw new Error(`Akun ${name} sudah ada di ${code}.`);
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
      `INSERT INTO users (company_id, employee_id, login_name, password_hash,
         role) VALUES (?, ?, ?, ?, ?)`,
      [
        companyId,
        employee.insertId,
        name,
        await hashPassword(password),
        isHr ? "hr" : "employee",
      ],
    );
    await db.commit();
    console.log(`\nSelesai. Masuk dengan kode ${code} dan nama ${name}.`);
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

async function createCompany(db, code) {
  const name = await ask("Nama perusahaan", { parse: maxLength(150) });
  console.log("\nTitik kantor. Di Google Maps, klik kanan lokasi kantor,");
  console.log("lalu klik angka paling atas untuk menyalinnya.");
  const office = await ask("Nama kantor", {
    fallback: "Kantor pusat",
    parse: maxLength(100),
  });
  const { latitude, longitude } = await ask("Koordinat kantor", {
    parse: parsePoint,
  });
  const radius = await ask("Jarak absen paling jauh (meter)", {
    fallback: "100",
    parse: parseRadius,
  });
  const [company] = await db.execute(
    "INSERT INTO companies (code, name) VALUES (?, ?)",
    [code, name],
  );
  await db.execute(
    `INSERT INTO offices (company_id, name, latitude, longitude, radius_m)
     VALUES (?, ?, ?, ?, ?)`,
    [company.insertId, office, latitude, longitude, radius],
  );
  return company.insertId;
}

try {
  await main();
} catch (error) {
  console.error(`\nGagal: ${error.message}`);
  console.error("Tidak ada data yang disimpan.");
  process.exitCode = 1;
} finally {
  input.close();
}
