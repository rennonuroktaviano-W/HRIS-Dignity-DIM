import type { Metadata } from "next";
import {
  RegulationForm,
  RegulationList,
} from "@/components/company/regulations";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { requireHr } from "@/lib/server/admin/session";
import { listRegulations } from "@/lib/server/regulations";

export const metadata: Metadata = { title: "Peraturan perusahaan" };

export default async function RegulationsPage() {
  const user = await requireHr();
  const regulations = await listRegulations(user);
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <FreshOnReturn>
        <RegulationForm />
      </FreshOnReturn>
      <RegulationList regulations={regulations} />
    </div>
  );
}
