import "server-only";
import sharp from "sharp";
import { readUpload } from "../uploads";
import type { Picture } from "./document";

/** Logo menjadi JPEG berlatar putih, bentuk yang bisa langsung masuk PDF. */
export async function readLogo(path: string | null): Promise<Picture | null> {
  const file = path && (await readUpload(path));
  if (!file) return null;
  try {
    const { data, info } = await sharp(file.bytes)
      .resize(240, 240, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 90 })
      .toBuffer({ resolveWithObject: true });
    // Logo hitam putih harus tetap tiga warna, sesuai keterangan di PDF-nya.
    if (info.channels !== 3) return null;
    return { jpeg: data, width: info.width, height: info.height };
  } catch (error) {
    console.error("Logo tidak bisa masuk PDF", error);
    return null;
  }
}
