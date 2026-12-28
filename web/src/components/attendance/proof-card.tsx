import { reviewAttendanceAction } from "@/app/(admin)/absen/actions";
import { OUTSIDE, REVIEW } from "@/components/reviews/labels";
import { ReviewButtons } from "@/components/reviews/review-buttons";
import { Facts } from "@/components/ui/facts";
import { Photo } from "@/components/ui/photo";
import { panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import type { AttendanceProof } from "@/types/admin";
import { clock, dateTime, meters } from "@/utils/format";
import { LocationMap } from "./location-map";

export function ProofCard({
  proof,
  name,
}: {
  proof: AttendanceProof;
  name: string;
}) {
  const { office, outside, distance } = proof;
  const title = proof.type === "in" ? "Absen masuk" : "Absen pulang";
  return (
    <section className={`${panel} grid content-start gap-5`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[21px] leading-7 font-bold">{title}</h2>
        {outside ? (
          <Tag tone={REVIEW[outside.review].tone}>
            {REVIEW[outside.review].label}
          </Tag>
        ) : (
          <Tag tone="success">Di kantor</Tag>
        )}
      </div>
      <Photo
        src={`/absen/foto/${proof.id}`}
        alt={`Selfie ${name} saat ${title.toLowerCase()}`}
        className="h-80 w-full object-contain"
      />
      <Facts
        rows={[
          ["Jam", clock(proof.takenAt, true)],
          ["Diterima server", dateTime(proof.receivedAt)],
          ["Jenis", outside ? OUTSIDE[outside.type] : "Dari kantor"],
          ["Tempat", outside?.place],
          ["Catatan karyawan", outside?.note],
          ["Kantor terdekat", office?.name],
          [
            "Jarak ke kantor",
            office && distance !== null
              ? `${meters(distance)} (batas ${office.radius} meter)`
              : null,
          ],
          ["Koordinat", `${proof.latitude}, ${proof.longitude}`],
          ["Akurasi GPS", `Sekitar ${meters(proof.accuracy)}`],
          ["Diputuskan oleh", outside?.reviewer],
          [
            "Waktu keputusan",
            outside?.reviewedAt ? dateTime(outside.reviewedAt) : null,
          ],
          ["Catatan HR", outside?.reviewNote],
        ]}
      />
      <LocationMap point={proof} title={`Lokasi ${title.toLowerCase()} ${name}`} />
      {outside?.review === "pending" && (
        <ReviewButtons
          id={proof.id}
          subject={`${title.toLowerCase()} ${name}`}
          action={reviewAttendanceAction}
        />
      )}
    </section>
  );
}
