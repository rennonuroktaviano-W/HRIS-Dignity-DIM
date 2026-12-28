import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { invalid } from "./api";

const MAX_PHOTO_MB = 5;
const MAX_DOCUMENT_MB = 8;

const signatures = {
  jpg: (b: Buffer) => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
  png: (b: Buffer) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  webp: (b: Buffer) =>
    b.toString("latin1", 0, 4) === "RIFF" &&
    b.toString("latin1", 8, 12) === "WEBP",
  pdf: (b: Buffer) => b.toString("latin1", 0, 5) === "%PDF-",
};

type Kind = keyof typeof signatures;

const KINDS = Object.keys(signatures) as Kind[];

const CONTENT_TYPES: Record<Kind, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

// Folder ini berada di luar `public`, jadi file tidak bisa dibuka lewat URL.
const root = () =>
  path.resolve(
    /* turbopackIgnore: true */ process.env.UPLOAD_DIR || "storage/uploads",
  );

/** Menyimpan foto dan mengembalikan lokasi relatifnya untuk database. */
export async function saveUpload(
  file: File,
  folder: "selfie" | "lampiran" | "logo" | "kuitansi" | "profil",
): Promise<string> {
  if (file.size === 0 || file.size > MAX_PHOTO_MB * 1024 * 1024) {
    throw invalid(`Ukuran foto paling besar ${MAX_PHOTO_MB} MB.`, "file_size");
  }
  return store(
    file,
    folder,
    ["jpg", "png", "webp"],
    "File harus berupa foto JPG, PNG, atau WebP.",
  );
}

/** Seperti `saveUpload`, khusus dokumen PDF. */
export async function saveDocument(
  file: File,
  folder: "peraturan" | "slip-gaji",
): Promise<string> {
  if (file.size === 0 || file.size > MAX_DOCUMENT_MB * 1024 * 1024) {
    throw invalid(`Ukuran PDF paling besar ${MAX_DOCUMENT_MB} MB.`, "file_size");
  }
  return store(file, folder, ["pdf"], "File harus berupa PDF.");
}

/** File dari karyawan atau HR, berupa foto atau PDF. */
export async function savePersonalFile(
  file: File,
  folder: "dokumen" | "lampiran",
): Promise<string> {
  if (file.size === 0 || file.size > MAX_DOCUMENT_MB * 1024 * 1024) {
    throw invalid(`Ukuran file paling besar ${MAX_DOCUMENT_MB} MB.`, "file_size");
  }
  return store(file, folder, KINDS, "File harus berupa foto atau PDF.");
}

async function store(
  file: File,
  folder: string,
  kinds: Kind[],
  message: string,
) {
  const bytes = Buffer.from(await file.arrayBuffer());
  // Jenis file dilihat dari isinya, bukan dari namanya.
  const kind = kinds.find((candidate) => signatures[candidate](bytes));
  if (!kind) throw invalid(message, "file_type");

  const month = new Date().toISOString().slice(0, 7);
  const relative = `${folder}/${month}/${randomUUID()}.${kind}`;
  const target = path.join(root(), relative);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, bytes);
  return relative;
}

/** Isi file yang tersimpan, atau null kalau filenya tidak ada. */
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

/** Mengirim file yang tersimpan. Hak aksesnya diperiksa oleh pemanggil. */
export async function uploadResponse(
  relative: string,
  /** Nama file saat diunduh. */
  title?: string,
  isDownload = false,
): Promise<Response> {
  const upload = await readUpload(relative);
  if (!upload) return new Response("File tidak ditemukan", { status: 404 });
  return new Response(new Uint8Array(upload.bytes), {
    headers: {
      "Content-Type": upload.type,
      // Foto karyawan tidak boleh tertinggal di komputer bersama.
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      ...(title && {
        "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(title).replace(/['()*]/g, "")}${path.extname(relative)}`,
      }),
    },
  });
}

export async function removeUpload(relative: string) {
  await rm(path.join(root(), relative), { force: true });
}
