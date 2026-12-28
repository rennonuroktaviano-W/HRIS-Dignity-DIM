"use server";

import { invalid, readPassword } from "@/lib/server/api";
import { changeOwnerPin, runOwnerAction } from "@/lib/server/owner/session";

export async function changePinAction(form: FormData) {
  return runOwnerAction((owner) => {
    const current = readPassword(form.get("current"), "Isi PIN sekarang");
    const next = readPassword(form.get("next"), "Isi PIN baru");
    if (next !== form.get("repeat")) throw invalid("PIN baru tidak sama");
    return changeOwnerPin(owner, current, next);
  });
}
