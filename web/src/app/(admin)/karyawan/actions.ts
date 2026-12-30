"use server";

import { runHrAction } from "@/lib/server/admin/action";
import {
  deleteContract,
  saveContract,
  saveSection,
} from "@/lib/server/admin/employee-record";
import {
  createEmployee,
  resetPassword,
  setActive,
  setWorkOutside,
  updateEmployee,
} from "@/lib/server/admin/employees";
import { ApiError } from "@/lib/server/api";
import { readId } from "@/lib/server/admin/id";
import { isSection } from "@/utils/employee-record";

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

export async function saveSectionAction(
  id: number,
  section: string,
  form: FormData,
) {
  return runHrAction((user) => {
    if (typeof section !== "string" || !isSection(section)) {
      throw new ApiError(404, "not_found", "Bagian ini tidak dikenal.");
    }
    return saveSection(user, readId(id), section, form);
  });
}

export async function saveContractAction(
  id: number,
  contractId: number | null,
  form: FormData,
) {
  return runHrAction((user) =>
    saveContract(
      user,
      readId(id),
      contractId === null ? null : readId(contractId),
      form,
    ),
  );
}

export async function deleteContractAction(id: number, contractId: number) {
  return runHrAction((user) =>
    deleteContract(user, readId(id), readId(contractId)),
  );
}
