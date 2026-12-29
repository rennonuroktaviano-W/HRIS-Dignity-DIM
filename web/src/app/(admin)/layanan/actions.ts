"use server";

import { runHrAction } from "@/lib/server/admin/action";
import { readId } from "@/lib/server/admin/id";
import { reviewClaim } from "@/lib/server/admin/medical";
import {
  copyPayrolls,
  deletePayroll,
  publishPayrolls,
  savePayroll,
} from "@/lib/server/admin/payroll";
import {
  addTarget,
  copyTargets,
  deleteTarget,
  reviewReport,
  saveTarget,
} from "@/lib/server/admin/performance";
import {
  answerTicket,
  closeTicket,
  reopenTicket,
} from "@/lib/server/admin/tickets";
import type { Decision } from "@/types/admin";
import type { Payroll } from "@/utils/payroll";

export async function answerTicketAction(id: number, form: FormData) {
  return runHrAction((user) => answerTicket(user, readId(id), form));
}

export async function closeTicketAction(id: number) {
  return runHrAction((user) => closeTicket(user, readId(id)));
}

export async function reopenTicketAction(id: number) {
  return runHrAction((user) => reopenTicket(user, readId(id)));
}

export async function reviewClaimAction(
  id: number,
  decision: Decision,
  note: string,
  form: FormData,
) {
  return runHrAction((user) =>
    reviewClaim(user, readId(id), decision, note, form.get("amount")),
  );
}

export async function savePayrollAction(
  employeeId: number,
  input: { period: string; payroll: Payroll; publish: boolean },
) {
  return runHrAction((user) => savePayroll(user, readId(employeeId), input));
}

/** Tanpa `employeeId`, semua slip di periode itu yang diterbitkan. */
export async function publishPayrollsAction(
  period: string,
  employeeId?: number,
) {
  return runHrAction((user) =>
    publishPayrolls(
      user,
      period,
      employeeId === undefined ? undefined : readId(employeeId),
    ),
  );
}

export async function copyPayrollsAction(period: string) {
  return runHrAction((user) => copyPayrolls(user, period));
}

export async function deletePayrollAction(id: number) {
  return runHrAction((user) => deletePayroll(user, readId(id)));
}

export async function addTargetAction(
  employeeId: number,
  period: string,
  form: FormData,
) {
  return runHrAction((user) =>
    addTarget(user, readId(employeeId), period, form),
  );
}

export async function saveTargetAction(
  id: number,
  target: number,
  actual: number,
) {
  return runHrAction((user) =>
    saveTarget(user, readId(id), { target, actual }),
  );
}

export async function deleteTargetAction(id: number) {
  return runHrAction((user) => deleteTarget(user, readId(id)));
}

export async function reviewReportAction(
  id: number,
  decision: Decision,
  note: string,
) {
  return runHrAction((user) => reviewReport(user, readId(id), decision, note));
}

export async function copyTargetsAction(period: string) {
  return runHrAction((user) => copyTargets(user, period));
}
