"use server";

import { revalidatePath } from "next/cache";
import { runAction } from "@/lib/server/admin/action";
import {
  createEmployee,
  resetPassword,
  setActive,
  setWorkOutside,
  updateEmployee,
} from "@/lib/server/admin/employees";
import { readId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import type { CurrentUser } from "@/lib/server/auth";

/** Memeriksa HR, menjalankan perubahan, lalu menyegarkan semua halaman. */
function change<T extends object>(
  action: (user: CurrentUser) => Promise<T | void>,
) {
  return runAction<T>(async () => {
    const result = await action(await requireHr());
    revalidatePath("/", "layout");
    return result;
  });
}

export async function createEmployeeAction(form: FormData) {
  return change((user) => createEmployee(user, form));
}

export async function updateEmployeeAction(id: number, form: FormData) {
  return change((user) => updateEmployee(user, readId(id), form));
}

export async function setWorkOutsideAction(id: number, isAllowed: boolean) {
  return change((user) =>
    setWorkOutside(user, readId(id), isAllowed === true),
  );
}

export async function setActiveAction(id: number, isActive: boolean) {
  return change((user) => setActive(user, readId(id), isActive === true));
}

export async function resetPasswordAction(id: number) {
  return change((user) => resetPassword(user, readId(id)));
}
