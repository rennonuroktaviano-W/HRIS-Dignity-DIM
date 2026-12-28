import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { reviewClaimAction } from "@/app/(admin)/layanan/actions";
import { REVIEW } from "@/components/reviews/labels";
import { ReviewButtons } from "@/components/reviews/review-buttons";
import { Facts } from "@/components/ui/facts";
import { TextField } from "@/components/ui/field";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { Photo } from "@/components/ui/photo";
import { panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { parseId } from "@/lib/server/admin/id";
import { findClaim } from "@/lib/server/admin/medical";
import { requireHr } from "@/lib/server/admin/session";
import { MEDICAL_TYPES } from "@/types/services";
import { dateTime, longDate, rupiah } from "@/utils/format";

export const metadata: Metadata = { title: "Klaim medical" };

export default async function ClaimPage({
  params,
}: PageProps<"/layanan/medical/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const claim = id && (await findClaim(user, id));
  if (!claim) notFound();
  return (
    <>
      <PageHeader
        title={claim.name}
        description={`${MEDICAL_TYPES[claim.type]}, ${rupiah(claim.amount)}`}
        backHref="/layanan/medical"
        person={claim}
      >
        <Tag tone={REVIEW[claim.status].tone}>{REVIEW[claim.status].label}</Tag>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className={`${panel} grid gap-5`}>
          <h2 className="font-display text-[21px] leading-7 font-bold">Klaim</h2>
          <Facts
            rows={[
              ["Jenis", MEDICAL_TYPES[claim.type]],
              ["Tanggal berobat", longDate(claim.treatedOn)],
              ["Biaya", rupiah(claim.amount)],
              ["Keterangan", claim.description],
              ["Diajukan", dateTime(claim.submittedAt)],
              ["Jabatan", claim.position],
              ["NIK", claim.number],
              [
                "Biaya disetujui",
                claim.approvedAmount && rupiah(claim.approvedAmount),
              ],
              ["Diputuskan oleh", claim.reviewer],
              ["Waktu keputusan", claim.reviewedAt && dateTime(claim.reviewedAt)],
              ["Catatan HR", claim.reviewNote],
            ]}
          />
          {claim.status === "pending" && (
            <FreshOnReturn>
              <ReviewButtons
                id={claim.id}
                subject={`klaim ${claim.name}`}
                action={reviewClaimAction}
                approvalField={
                  <TextField
                    label="Biaya yang disetujui (Rp)"
                    name="amount"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={claim.amount}
                    defaultValue={claim.amount}
                    hint={`Paling besar ${rupiah(claim.amount)}`}
                    required
                  />
                }
              />
            </FreshOnReturn>
          )}
        </section>
        <section className={`${panel} grid gap-5`}>
          <h2 className="font-display text-[21px] leading-7 font-bold">Foto kuitansi</h2>
          <Photo
            src={`/layanan/medical/kuitansi/${claim.id}`}
            alt={`Kuitansi ${claim.name}`}
            className="max-h-[560px] min-h-40 w-full object-contain"
          />
        </section>
      </div>
    </>
  );
}
