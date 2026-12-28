// Tanya jawab yang dipakai skrip database.
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

let hidden = false;
let automatic = false;

/** Memakai semua isian bawaan tanpa bertanya. */
export function acceptDefaults() {
  automatic = true;
}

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
export async function ask(question, { fallback, secret = false, parse = (v) => v } = {}) {
  if (automatic) {
    if (!fallback) throw new Error(`Isian "${question}" belum ada.`);
    console.log(`${question}: ${fallback}`);
    return parse(fallback);
  }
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

const LATER = "nanti";

export const maxLength = (max) => (value) => {
  if (value.length > max) throw new Error(`Paling panjang ${max} huruf.`);
  return value;
};

function parsePoint(value) {
  if (value === LATER) return null;
  const [latitude, longitude, ...rest] = value.split(",").map(Number);
  if (
    rest.length ||
    !(Math.abs(latitude) <= 90) ||
    !(Math.abs(longitude) <= 180)
  ) {
    throw new Error(`Tulis seperti ini: -6.200000, 106.816666, atau: ${LATER}`);
  }
  return { latitude, longitude };
}

export function parseDate(value) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || !date.toISOString().startsWith(value)) {
    throw new Error("Tulis seperti ini: 2024-03-15");
  }
  return value;
}

export function parseYesNo(value) {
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

/** Menyimpan perusahaan baru beserta titik kantornya. */
export async function createCompany(db, code, defaultName) {
  const name = await ask("Nama perusahaan", {
    fallback: defaultName,
    parse: maxLength(150),
  });
  console.log("\nTitik kantor. Di Google Maps, klik kanan lokasi kantor,");
  console.log("lalu klik angka paling atas untuk menyalinnya.");
  const point = await ask("Koordinat kantor", {
    fallback: LATER,
    parse: parsePoint,
  });
  const [company] = await db.execute(
    "INSERT INTO companies (code, name) VALUES (?, ?)",
    [code, name],
  );
  if (!point) {
    console.log("  Absen belum bisa dipakai sampai titik kantor diisi.");
    return company.insertId;
  }
  const office = await ask("Nama kantor", {
    fallback: "Kantor pusat",
    parse: maxLength(100),
  });
  const radius = await ask("Jarak absen paling jauh (meter)", {
    fallback: "100",
    parse: parseRadius,
  });
  await db.execute(
    `INSERT INTO offices (company_id, name, latitude, longitude, radius_m)
     VALUES (?, ?, ?, ?, ?)`,
    [company.insertId, office, point.latitude, point.longitude, radius],
  );
  return company.insertId;
}

/** Menanyakan kode, lalu memakai perusahaan yang ada atau membuat yang baru. */
export async function askCompany(db, defaults = {}) {
  const code = (
    await ask("Kode perusahaan untuk login", {
      fallback: defaults.code ?? "DIM01",
      parse: maxLength(20),
    })
  ).toUpperCase();
  const [[company]] = await db.execute(
    "SELECT id, name FROM companies WHERE code = ?",
    [code],
  );
  if (company) console.log(`  Memakai perusahaan ${company.name}.`);
  return { code, id: company?.id ?? (await createCompany(db, code, defaults.name)) };
}

/** Menjalankan skrip dan menampilkan kesalahan dengan bahasa biasa. */
export async function run(main) {
  try {
    await main();
  } catch (error) {
    console.error(`\nGagal: ${error.message}`);
    console.error("Tidak ada data karyawan yang disimpan.");
    process.exitCode = 1;
  } finally {
    input.close();
  }
}
