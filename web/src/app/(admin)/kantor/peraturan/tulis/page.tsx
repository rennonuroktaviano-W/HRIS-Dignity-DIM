import type { Metadata } from "next";
import { RegulationForm } from "@/components/company/regulation-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Tulis peraturan" };

export default async function NewRegulationPage() {
  await requireHr();
  return (
    <>
      <PageHeader
        title="Tulis peraturan"
        description="Karyawan membacanya di aplikasi, lengkap dengan bab dan pasalnya"
        backHref="/kantor/peraturan"
      />
      <FreshOnReturn>
        <RegulationForm />
      </FreshOnReturn>
    </>
  );
}
