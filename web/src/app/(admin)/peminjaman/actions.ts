"use server";

import { runHrAction } from "@/lib/server/admin/action";
import {
  deleteItem,
  handOverLoan,
  returnLoan,
  reviewLoan,
  saveItem,
} from "@/lib/server/admin/facilities";
import { readId } from "@/lib/server/admin/id";
import type { Decision } from "@/types/admin";

export async function saveItemAction(id: number | null, form: FormData) {
  return runHrAction((user) =>
    saveItem(user, id === null ? null : readId(id), form),
  );
}

export async function deleteItemAction(id: number) {
  return runHrAction((user) => deleteItem(user, readId(id)));
}

export async function reviewLoanAction(
  id: number,
  decision: Decision,
  note: string,
) {
  return runHrAction((user) => reviewLoan(user, readId(id), decision, note));
}

export async function handOverLoanAction(id: number) {
  return runHrAction((user) => handOverLoan(user, readId(id)));
}

export async function returnLoanAction(id: number) {
  return runHrAction((user) => returnLoan(user, readId(id)));
}
