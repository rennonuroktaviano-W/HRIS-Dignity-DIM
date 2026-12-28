const MAX_MB = 8;

/** Pesan kalau file tidak bisa diunggah, atau teks kosong kalau bisa. */
export function pdfProblem(file: File): string {
  if (file.type !== "application/pdf") return "File harus berupa PDF.";
  if (file.size > MAX_MB * 1024 * 1024) {
    return `Ukuran PDF paling besar ${MAX_MB} MB.`;
  }
  return "";
}
