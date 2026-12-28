"use server";

import { revalidatePath } from "next/cache";
import { runAction } from "@/lib/server/admin/action";
import { readId } from "@/lib/server/admin/id";
import { saveOffice } from "@/lib/server/admin/offices";
import { requireHr } from "@/lib/server/admin/session";

export async function saveOfficeAction(id: number | null, form: FormData) {
  return runAction(async () => {
    const user = await requireHr();
    const officeId = await saveOffice(
      user,
      id === null ? null : readId(id),
      form,
    );
    revalidatePath("/", "layout");
    return { officeId };
  });
}
