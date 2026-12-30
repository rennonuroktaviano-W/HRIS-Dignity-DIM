import { handle, invalid, readJson, text } from "@/lib/server/api";
import { authenticate, login, profile } from "@/lib/server/auth";
import { MAX_PASSWORD_LENGTH } from "@/lib/server/password.mjs";

export const POST = handle(async (request) => {
  const body = await readJson(request);
  const code = text(body.companyCode, "Isi kode perusahaan", 20);
  const name = text(body.name, "Isi username", 150);
  const { password } = body;
  if (typeof password !== "string" || !password) throw invalid("Isi password");
  if (password.length > MAX_PASSWORD_LENGTH) {
    throw invalid("Password terlalu panjang");
  }
  const token = await login(code, name, password);
  const user = await authenticate(
    new Request(request.url, { headers: { authorization: `Bearer ${token}` } }),
  );
  return { token, ...(await profile(user)) };
});
