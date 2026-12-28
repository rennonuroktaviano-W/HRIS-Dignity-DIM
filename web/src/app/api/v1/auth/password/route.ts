import { handle, invalid, readJson } from "@/lib/server/api";
import { authenticate, changePassword } from "@/lib/server/auth";
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "@/lib/server/password.mjs";

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const { current, next } = await readJson(request);
  if (
    typeof current !== "string" ||
    !current ||
    current.length > MAX_PASSWORD_LENGTH
  ) {
    throw invalid("Isi password sekarang");
  }
  if (typeof next !== "string" || next.length < MIN_PASSWORD_LENGTH) {
    throw invalid(`Pakai minimal ${MIN_PASSWORD_LENGTH} karakter`);
  }
  if (next.length > MAX_PASSWORD_LENGTH) {
    throw invalid("Password terlalu panjang");
  }
  if (next === current) throw invalid("Password baru harus berbeda");
  await changePassword(user, current, next);
});
