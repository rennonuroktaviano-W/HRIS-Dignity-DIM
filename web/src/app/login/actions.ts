"use server";

import { runAction } from "@/lib/server/admin/action";
import { endSession, startSession } from "@/lib/server/admin/session";
import { invalid, text } from "@/lib/server/api";
import { MAX_PASSWORD_LENGTH } from "@/lib/server/password.mjs";

export async function loginAction(form: FormData) {
  return runAction(async () => {
    const code = text(form.get("companyCode"), "Isi kode perusahaan", 20);
    const name = text(form.get("name"), "Isi nama", 150);
    const password = form.get("password");
    if (typeof password !== "string" || !password) throw invalid("Isi password");
    if (password.length > MAX_PASSWORD_LENGTH) {
      throw invalid("Password terlalu panjang");
    }
    await startSession(code, name, password);
  });
}

export async function logoutAction() {
  return runAction(endSession);
}
