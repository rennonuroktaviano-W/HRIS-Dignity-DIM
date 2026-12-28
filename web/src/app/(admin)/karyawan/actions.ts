"use server";

import { runHrAction } from "@/lib/server/admin/action";
import {
  createEmployee,
  resetPassword,
  setActive,
  setWorkOutside,
  updateEmployee,
} from "@/lib/server/admin/employees";
import { readId } from "@/lib/server/admin/id";

export async function createEmployeeAction(form: FormData) {
  return runHrAction((user) => createEmployee(user, form));
}

export async function updateEmployeeAction(id: number, form: FormData) {
  return runHrAction((user) => updateEmployee(user, readId(id), form));
}

export async function setWorkOutsideAction(id: number, isAllowed: boolean) {
  return runHrAction((user) =>
    setWorkOutside(user, readId(id), isAllowed === true),
  );
}

export async function setActiveAction(id: number, isActive: boolean) {
  return runHrAction((user) => setActive(user, readId(id), isActive === true));
}

export async function resetPasswordAction(id: number) {
  return runHrAction((user) => resetPassword(user, readId(id)));
}
