// Memindahkan karyawan dari ekspor phpMyAdmin tabel `employees` HRIS lama.
// Jalankan: npm run db:impor -- "lokasi/file.sql"
// Tanpa tanya jawab: tambahkan --kode, --nama, dan --langsung.
//
// Password lama tidak dibaca karena tersimpan sebagai teks biasa. Setiap
// karyawan mendapat password baru yang ditulis ke folder storage/akun.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import mysql from "mysql2/promise";
import { connectionOptions } from "../src/lib/server/db-options.mjs";
import { NO_DIVISION, registerNames } from "../src/lib/server/org-names.mjs";
import { hashPassword, newPassword } from "../src/lib/server/password.mjs";
import { freeUsername } from "../src/lib/server/username.mjs";
import { ask, askCompany, parseYesNo, run, acceptDefaults } from "./tanya.mjs";

const NONE = "tidak ada";
const TRIAL = /\b(tes|test|demo|debug\w*)\b/i;

/** Membaca baris INSERT menjadi objek per kolom. */
function parseDump(sql) {
  const rows = [];
  const inserts =
    /INSERT INTO `employees` \(([^)]+)\) VALUES\s*((?:'(?:[^'\\]|\\.|'')*'|[^;'])+);/g;
  for (const [, names, values] of sql.matchAll(inserts)) {
    const columns = names.split(",").map((name) => name.trim().slice(1, -1));
    for (const [tuple] of values.matchAll(
      /\((?:'(?:[^'\\]|\\.|'')*'|[^)'])*\)/g,
    )) {
      const cells = tuple.slice(1, -1).match(/'(?:[^'\\]|\\.|'')*'|[^,\s]+/g);
      if (cells?.length !== columns.length) {
        throw new Error("Isi file tidak sesuai dengan kolomnya.");
      }
      rows.push(
        Object.fromEntries(columns.map((name, i) => [name, unquote(cells[i])])),
      );
    }
  }
  return rows;
}

function unquote(cell) {
  if (cell === "NULL") return null;
  if (!cell.startsWith("'")) return cell;
  return cell.slice(1, -1).replace(/''|\\(.)/g, (_, char) => char ?? "'");
}

/** Nama yang seluruhnya huruf besar dirapikan, gelar setelah koma tetap. */
function fullName(row) {
  const [name, ...titles] = [row.first_name, row.last_name]
    .filter((part) => part && part !== "-")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .split(",");
  const tidy = name
    .split(" ")
    .map((word) =>
      word.length > 1 && !word.includes(".") && word === word.toUpperCase()
        ? word[0] + word.slice(1).toLowerCase()
        : word,
    )
    .join(" ");
  return [tidy, ...titles].join(",");
}

function convert(row) {
  const listed = row.position_name || row.jabatan || "";
  const position = listed === "Employee" ? "" : listed;
  const isImported = /^(import|system|.*_seed)$/.test(row.create_by ?? "");
  const name = fullName(row);
  return {
    id: Number(row.id),
    companyId: row.company_id,
    isActive: row.status === "1",
    name,
    // Kolom nik lama kadang berisi nama akun, jadi harus mengandung angka.
    number: /\d/.test(row.nik ?? "")
      ? row.nik
      : `KRY-${row.id.padStart(3, "0")}`,
    position: position || "Karyawan",
    joinedOn: row.join_date,
    isHr: /\bHR\b/.test(position),
    looksTrial:
      TRIAL.test(`${name} ${position}`) || (!isImported && !position),
    worksOutside: /\bfield\b|luar kota/i.test(position),
  };
}

const list = (people) => people.map((person) => person.id).join(",") || NONE;

const parseIds = (people) => (value) => {
  if (value === NONE) return new Set();
  const ids = value.split(",").map(Number);
  if (!ids.every((id) => people.some((person) => person.id === id))) {
    throw new Error(`Tulis ID dari daftar, misalnya 10,12, atau: ${NONE}`);
  }
  return new Set(ids);
};

/** Tanpa tanda kutip kalau tidak perlu, supaya isinya mudah disalin. */
const csvCell = (value) =>
  /[";\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;

async function main() {
  const { values: options, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      kode: { type: "string" },
      nama: { type: "string" },
      langsung: { type: "boolean" },
    },
  });
  if (options.langsung) acceptDefaults();
  const [file] = positionals;
  if (!file) throw new Error("Tulis lokasi file SQL setelah perintahnya.");
  const everyone = parseDump(await readFile(file, "utf8")).map(convert);
  if (everyone.length === 0) throw new Error("Tidak ada karyawan di file itu.");

  const db = await mysql.createConnection(connectionOptions(process.env));
  let accountFile;
  try {
    console.log(`Tersambung ke database ${process.env.DB_NAME}.\n`);
    console.log("Perusahaan di file:");
    for (const [id, people] of Map.groupBy(everyone, (p) => p.companyId)) {
      const real = people.filter((p) => p.isActive && !p.looksTrial);
      const sample = (real[0] ?? people[0]).name;
      console.log(`  ${id}: ${real.length} karyawan aktif, misalnya ${sample}`);
    }
    const oldCompany = await ask("Nomor perusahaan yang dipindahkan", {
      fallback: "1",
      parse(value) {
        if (!everyone.some((p) => p.companyId === value)) {
          throw new Error("Nomor itu tidak ada di file.");
        }
        return value;
      },
    });
    const active = everyone.filter(
      (p) => p.companyId === oldCompany && p.isActive,
    );
    console.log("\nKaryawan aktif:");
    for (const p of active) {
      const marks = [p.isHr && "akun HR", p.looksTrial && "mirip akun percobaan"]
        .filter(Boolean)
        .join(", ");
      console.log(
        `  ${p.id}  ${p.name}, ${p.position}${marks ? ` (${marks})` : ""}`,
      );
    }
    const skipped = await ask("ID yang tidak ikut", {
      fallback: list(active.filter((p) => p.looksTrial)),
      parse: parseIds(active),
    });
    const people = active.filter((p) => !skipped.has(p.id));
    if (people.length === 0) throw new Error("Tidak ada karyawan yang dipilih.");
    const outside = await ask("ID yang boleh absen dari luar kantor", {
      fallback: list(people.filter((p) => p.worksOutside)),
      parse: parseIds(people),
    });
    console.log("");

    await allowMissingJoinDate(db, people);
    await db.beginTransaction();
    const company = await askCompany(db, {
      code: options.kode,
      name: options.nama,
    });
    const accounts = [];
    for (const person of people) {
      const password = newPassword();
      const username = await freeUsername(db, company.id, person.name);
      const [employee] = await db.execute(
        `INSERT INTO employees (company_id, employee_number, name, position,
           division, joined_on, can_work_outside)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          company.id,
          person.number,
          person.name,
          person.position,
          NO_DIVISION,
          person.joinedOn,
          outside.has(person.id),
        ],
      );
      await db.execute(
        `INSERT INTO users (company_id, employee_id, login_name, password_hash)
         VALUES (?, ?, ?, ?)`,
        [
          company.id,
          employee.insertId,
          username,
          await hashPassword(password),
        ],
      );
      if (person.isHr) {
        await db.execute(
          "INSERT INTO admins (company_id, login_name) VALUES (?, ?)",
          [company.id, username],
        );
      }
      accounts.push([company.code, username, password]);
    }
    await registerNames(db, company.id);
    const isSure = await ask(
      `Simpan ${people.length} karyawan ke ${process.env.DB_NAME}? (y/t)`,
      { fallback: options.langsung ? "y" : undefined, parse: parseYesNo },
    );
    if (!isSure) throw new Error("Dibatalkan.");

    // Ditulis sebelum commit, supaya password tidak hilang kalau file gagal.
    const folder = path.resolve("storage/akun");
    const time = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
    accountFile = path.join(folder, `${time}.csv`);
    await mkdir(folder, { recursive: true });
    await writeFile(
      accountFile,
      `\uFEFF${[["Kode perusahaan", "Username", "Password"], ...accounts]
        .map((cells) => cells.map(csvCell).join(";"))
        .join("\r\n")}\r\n`,
    );
    await db.commit();
    console.log(`\nSelesai. ${people.length} karyawan tersimpan.`);
    console.log(`Password baru ada di ${accountFile}`);
    console.log("Bagikan satu per satu, lalu hapus file itu.");
  } catch (error) {
    await db.rollback();
    if (accountFile) await rm(accountFile, { force: true });
    throw error.code === "ER_DUP_ENTRY"
      ? new Error("Ada karyawan di daftar itu yang sudah tersimpan.")
      : error;
  } finally {
    await db.end();
  }
}

async function allowMissingJoinDate(db, people) {
  if (people.every((person) => person.joinedOn)) return;
  const [[column]] = await db.execute(
    `SELECT IS_NULLABLE AS nullable FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'employees'
       AND COLUMN_NAME = 'joined_on'`,
  );
  if (column.nullable === "YES") return;
  const isSure = await ask(
    "Sebagian tanggal bergabung kosong. Izinkan kolom itu kosong? (y/t)",
    { fallback: "y", parse: parseYesNo },
  );
  if (!isSure) throw new Error("Dibatalkan.");
  await db.query("ALTER TABLE employees MODIFY joined_on DATE NULL");
}

await run(main);
