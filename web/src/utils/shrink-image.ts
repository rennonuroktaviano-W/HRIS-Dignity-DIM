/** Mengecilkan foto di browser menjadi WebP, supaya ringan dikirim dan dimuat. */
export async function shrinkImage(file: File, maxSide: number): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas
    .getContext("2d")!
    .drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Kosong"))),
      "image/webp",
      0.92,
    ),
  );
}
