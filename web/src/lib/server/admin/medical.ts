import "server-only";
import type { ReviewStatus } from "@/types/admin";
import { MEDICAL_TYPES, type MedicalType } from "@/types/services";
import { rupiah } from "@/utils/format";
import { ApiError, invalid, number } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
import { decided, notify, withNote } from "../notifications";
import { PICTURE } from "../pictures";
import { toLocal } from "../time";
import { type ListInput, listRequests } from "./requests";
import { readDecision } from "./review";

type Status = ReviewStatus | "cancelled";

export async function listAllClaims(user: CurrentUser, input: ListInput) {
  return listRequests<
    ReviewStatus,
    {
      id: number;
      name: string;
      position: string;
      type: MedicalType;
      treatedOn: string;
      amount: number;
      approvedAmount: number | null;
      status: Status;
    }
  >(user, input, {
    table: "medical_claims",
    filters: {
      pending: "r.status = 'pending'",
      approved: "r.status = 'approved'",
      rejected: "r.status = 'rejected'",
    },
    columns: `r.type, r.treated_on AS treatedOn, r.amount,
              r.approved_amount AS approvedAmount, r.status`,
    order: "r.status = 'pending' DESC, r.created_at DESC, r.id DESC",
  });
}

export async function findClaim(user: CurrentUser, id: number) {
  const [row] = await query<{
    id: number;
    employeeId: number;
    name: string;
    picture: string | null;
    number: string;
    position: string;
    type: MedicalType;
    treatedOn: string;
    amount: number;
    description: string;
    status: Status;
    approvedAmount: number | null;
    created_at: Date;
    reviewer: string | null;
    reviewed_at: Date | null;
    reviewNote: string | null;
  }>(
    `SELECT m.id, m.employee_id AS employeeId, e.name, ${PICTURE},
            e.employee_number AS number, e.position, m.type,
            m.treated_on AS treatedOn, m.amount, m.description, m.status,
            m.approved_amount AS approvedAmount, m.created_at,
            COALESCE(ue.name, u.login_name) AS reviewer, m.reviewed_at,
            m.review_note AS reviewNote
     FROM medical_claims m
     JOIN employees e ON e.id = m.employee_id
     LEFT JOIN users u ON u.id = m.reviewed_by
     LEFT JOIN employees ue ON ue.id = u.employee_id
     WHERE m.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (!row) return null;
  const { created_at, reviewed_at, ...claim } = row;
  return {
    ...claim,
    submittedAt: toLocal(created_at, user.timezone),
    reviewedAt: reviewed_at && toLocal(reviewed_at, user.timezone),
  };
}

export async function receiptPath(user: CurrentUser, id: number) {
  const [row] = await query<{ path: string }>(
    `SELECT m.receipt_path AS path FROM medical_claims m
     JOIN employees e ON e.id = m.employee_id
     WHERE m.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  return row?.path ?? null;
}

/** HR boleh menyetujui sebagian dari biaya yang diajukan. */
export async function reviewClaim(
  user: CurrentUser,
  id: number,
  value: unknown,
  noteInput: unknown,
  amountInput: unknown,
) {
  const { decision, note } = readDecision(value, noteInput);
  const claim = await findClaim(user, id);
  if (!claim) throw new ApiError(404, "not_found", "Klaim tidak ditemukan.");
  let approved: number | null = null;
  if (decision === "approved") {
    approved = number(
      amountInput,
      "Biaya yang disetujui tidak boleh melebihi pengajuan",
      1,
      claim.amount,
    );
    if (!Number.isInteger(approved)) throw invalid("Isi rupiah tanpa koma");
  }
  const { affectedRows } = await execute(
    `UPDATE medical_claims
     SET status = ?, approved_amount = ?, reviewed_by = ?, reviewed_at = ?,
         review_note = ?
     WHERE id = ? AND status = 'pending'`,
    [decision, approved, user.userId, new Date(), note, id],
  );
  if (affectedRows === 0) {
    throw new ApiError(
      409,
      "reviewed",
      "Klaim ini sudah diputuskan atau dibatalkan.",
    );
  }
  await notify(
    { employeeId: claim.employeeId },
    {
      type: "medical",
      targetId: id,
      title: `Klaim medical ${decided(decision)}`,
      body: withNote(
        `${MEDICAL_TYPES[claim.type]}, ${rupiah(approved ?? claim.amount)}`,
        note,
      ),
    },
  );
}
