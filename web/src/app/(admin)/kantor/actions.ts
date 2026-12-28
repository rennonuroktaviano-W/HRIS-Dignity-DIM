"use server";

import { runHrAction } from "@/lib/server/admin/action";
import { readId } from "@/lib/server/admin/id";
import { saveOffice } from "@/lib/server/admin/offices";

export async function saveOfficeAction(id: number | null, form: FormData) {
  return runHrAction(async (user) => {
    const officeId = await saveOffice(
      user,
      id === null ? null : readId(id),
      form,
    );
    return { officeId };
  });
}
