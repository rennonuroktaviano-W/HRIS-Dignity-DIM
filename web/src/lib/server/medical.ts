import "server-only";
import type { ReviewStatus } from "@/types/admin";
import type { MedicalType } from "@/types/services";
import { ApiError, invalid } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query } from "./db";
import { addDays, isDate, localDate, toLocal } from "./time";
import { removeUpload, saveUpload } from "./uploads";

const BACKDATE_DAYS = 365;
export const MAX_CLAIM = 1_000_000_000;

/** Klaim milik sendiri, dari yang terbaru. */
export async function listClaims(user: CurrentUser) {
  const rows = await query<{
    id: number;
    type: MedicalType;
    treatedOn: string;
    amount: number;
    description: string;
    status: ReviewStatus | "cancelled";
    approvedAmount: number | null;
    reviewNote: string | null;
    created_at: Date;
  }>(
    `SELECT id, type, treated_on AS treatedOn, amount, description, status,
            approved_amount AS approvedAmount, review_note AS reviewNote,
            created_at
     FROM medical_claims WHERE employee_id = ?
     ORDER BY created_at DESC, id DESC LIMIT 50`,
    [user.employeeId],
  );
  return {
    claims: rows.map(({ created_at, ...row }) => ({
      ...row,
      submittedAt: toLocal(created_at, user.timezone),
    })),
  };
}

export async function submitClaim(
  user: CurrentUser,
  input: {
    type: MedicalType;
    treatedOn: unknown;
    amount: number;
    description: string;
    receipt: File;
  },
) {
  const now = new Date();
  const today = localDate(now, user.timezone);
  const { treatedOn } = input;
  if (!isDate(treatedOn)) throw invalid("Pilih tanggal berobat");
  if (treatedOn > today) throw invalid("Tanggal berobat belum lewat");
  if (treatedOn < addDays(today, -BACKDATE_DAYS)) {
    throw invalid("Tanggal berobat paling lama setahun lalu");
  }
  const receipt = await saveUpload(input.receipt, "kuitansi");
  try {
    await execute(
      `INSERT INTO medical_claims
         (employee_id, type, treated_on, amount, description, receipt_path,
          created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        user.employeeId,
        input.type,
        treatedOn,
        input.amount,
        input.description,
        receipt,
        now,
      ],
    );
  } catch (error) {
    await removeUpload(receipt);
    throw error;
  }
  return listClaims(user);
}

/** Hanya bisa selama HR belum memutuskan. */
export async function cancelClaim(user: CurrentUser, id: number) {
  const { affectedRows } = await execute(
    `UPDATE medical_claims SET status = 'cancelled'
     WHERE id = ? AND employee_id = ? AND status = 'pending'`,
    [id, user.employeeId],
  );
  if (affectedRows === 0) {
    throw new ApiError(409, "reviewed", "Klaim ini sudah diputuskan HR");
  }
  return listClaims(user);
}
