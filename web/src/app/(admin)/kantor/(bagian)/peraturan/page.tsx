import type { Metadata } from "next";
import { RegulationShelf } from "@/components/company/regulation-shelf";
import { requireHr } from "@/lib/server/admin/session";
import { listRegulations } from "@/lib/server/regulations";

export const metadata: Metadata = { title: "Peraturan perusahaan" };

export default async function RegulationsPage() {
  const user = await requireHr();
  return <RegulationShelf regulations={await listRegulations(user)} />;
}
