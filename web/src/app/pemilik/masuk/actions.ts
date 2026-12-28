"use server";

import { runAction } from "@/lib/server/admin/action";
import { readPassword } from "@/lib/server/api";
import { endOwnerSession, startOwnerSession } from "@/lib/server/owner/session";

export async function ownerLoginAction(form: FormData) {
  return runAction(() =>
    startOwnerSession(readPassword(form.get("password"), "Isi PIN")),
  );
}

export async function ownerLogoutAction() {
  return runAction(endOwnerSession);
}
