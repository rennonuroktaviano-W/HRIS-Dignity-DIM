import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { invalid } from "./api";

const MAX_BYTES = 5 * 1024 * 1024;

const signatures = {
  jpg: (b: Buffer) => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
  png: (b: Buffer) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  webp: (b: Buffer) =>
    b.toString("latin1", 0, 4) === "RIFF" &&
    b.toString("latin1", 8, 12) === "WEBP",
};

type Kind = keyof typeof signatures;

const KINDS = Object.keys(signatures) as Kind[];

const CONTENT_TYPES: Record<Kind, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

// Folder ini berada di luar `public`, jadi file tidak bisa dibuka lewat URL.
const root = () =>
  path.resolve(
    /* turbopackIgnore: true */ process.env.UPLOAD_DIR || "storage/uploads",
  );

/** Menyimpan foto dan mengembalikan lokasi relatifnya untuk database. */
export async function saveUpload(
  file: File,
  folder: "selfie" | "lampiran" | "logo",
): Promise<string> {
  if (file.size === 0 || file.size > MAX_BYTES) {
    throw invalid("Ukuran foto paling besar 5 MB.", "file_size");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  // Jenis file dilihat dari isinya, bukan dari namanya.
  const kind = KINDS.find((candidate) => signatures[candidate](bytes));
  if (!kind) {
    throw invalid("File harus berupa foto JPG, PNG, atau WebP.", "file_type");
  };

  const month = new Date().toISOString().slice(0, 7);
  const relative = `${folder}/${month}/${randomUUID()}.${kind}`;
  const target = path.join(root(), relative);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, bytes);
  return relative;
}

/** Isi foto yang tersimpan, atau null kalau filenya tidak ada. */
export async function readUpload(relative: string) {
  const kind = KINDS.find((candidate) => relative.endsWith(`.${candidate}`));
  const target = path.resolve(root(), relative);
  if (!kind || !target.startsWith(root() + path.sep)) return null;
  try {
    return { bytes: await readFile(target), type: CONTENT_TYPES[kind] };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** Mengirim foto yang tersimpan. Hak aksesnya diperiksa oleh pemanggil. */
export async function uploadResponse(relative: string): Promise<Response> {
  const upload = await readUpload(relative);
  if (!upload) return new Response("Foto tidak ditemukan", { status: 404 });
  return new Response(new Uint8Array(upload.bytes), {
    headers: {
      "Content-Type": upload.type,
      // Foto karyawan tidak boleh tertinggal di komputer bersama.
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function removeUpload(relative: string) {
  await rm(path.join(root(), relative), { force: true });
}
