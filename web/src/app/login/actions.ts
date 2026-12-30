"use server";

import { runAction } from "@/lib/server/admin/action";
import { endSession, startSession } from "@/lib/server/admin/session";
import { readPassword, text } from "@/lib/server/api";

export async function loginAction(form: FormData) {
  return runAction(async () => {
    const code = text(form.get("companyCode"), "Isi kode perusahaan", 20);
    await startSession(
      code,
      text(form.get("name"), "Isi username", 150),
      readPassword(form.get("password")),
    );
  });
}

export async function logoutAction() {
  return runAction(endSession);
}
