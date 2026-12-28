import type { Metadata } from "next";
import { PLAN } from "@/components/services/labels";
import { RequestListPage } from "@/components/services/request-list-page";
import { Tag } from "@/components/ui/tag";
import { listAllPlans } from "@/lib/server/admin/plans";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { PLAN_CATEGORIES } from "@/types/services";
import { longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Plan route" };

export default async function PlansPage({
  searchParams,
}: PageProps<"/layanan/plan-route">) {
  const user = await requireHr();
  const result = await listAllPlans(user, readListInput(await searchParams));
  return (
    <RequestListPage
      title="Plan route"
      description="Catatan rencana karyawan. Kamu hanya bisa melihatnya."
      path="/layanan/plan-route"
      searchLabel="Cari nama, plan, atau tempat"
      empty="Belum ada karyawan yang membuat plan."
      filters={{ today: "Hari ini", next: "Berikutnya", done: "Selesai" }}
      headings={["Nama", "Plan", "Waktu", "Status"]}
      result={result}
      rows={result.rows.map((row) => ({
        ...row,
        cells: [
          <span key="plan">
            {row.title}
            <span className="block text-[13px] text-muted">
              {PLAN_CATEGORIES[row.category]}
            </span>
          </span>,
          `${longDate(row.date)}${row.time ? `, ${row.time.replace(":", ".")}` : ""}`,
          <Tag key="status" tone={PLAN[row.status].tone}>
            {PLAN[row.status].label}
          </Tag>,
        ],
      }))}
    />
  );
}
