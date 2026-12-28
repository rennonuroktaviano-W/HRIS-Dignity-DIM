import { handle, invalid, readForm } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { clearPicture, savePhoto } from "@/lib/server/pictures";

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const photo = (await readForm(request)).get("photo");
  if (!(photo instanceof File)) throw invalid("Pilih foto dulu");
  return savePhoto(user, photo);
});

/** Kembali ke wajah bawaan. */
export const DELETE = handle(async (request) =>
  clearPicture(await authenticate(request)),
);
