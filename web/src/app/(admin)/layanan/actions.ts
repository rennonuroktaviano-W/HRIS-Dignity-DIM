"use server";

import { runHrAction } from "@/lib/server/admin/action";
import { readId } from "@/lib/server/admin/id";
import { reviewClaim } from "@/lib/server/admin/medical";
import { deletePayslip, savePayslip } from "@/lib/server/admin/payslips";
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

export async function savePayslipAction(form: FormData) {
  return runHrAction((user) => savePayslip(user, form));
}

export async function deletePayslipAction(id: number) {
  return runHrAction((user) => deletePayslip(user, readId(id)));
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
