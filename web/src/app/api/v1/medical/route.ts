import { choice, handle, invalid, number, readForm, text } from "@/lib/server/api";
import { authenticate } from "@/lib/server/auth";
import { listClaims, MAX_CLAIM, submitClaim } from "@/lib/server/medical";
import { MEDICAL_TYPES, type MedicalType } from "@/types/services";

export const GET = handle(async (request) =>
  listClaims(await authenticate(request)),
);

export const POST = handle(async (request) => {
  const user = await authenticate(request);
  const form = await readForm(request);
  const receipt = form.get("receipt");
  if (!(receipt instanceof File)) throw invalid("Tambahkan foto kuitansi");
  return submitClaim(user, {
    type: choice(
      form.get("type"),
      Object.keys(MEDICAL_TYPES) as MedicalType[],
      "Pilih jenis klaim",
    ),
    treatedOn: form.get("treatedOn"),
    amount: Math.round(
      number(form.get("amount"), "Isi biaya yang benar", 1, MAX_CLAIM),
    ),
    description: text(form.get("description"), "Isi keterangan", 500),
    receipt,
  });
});
