import type { Metadata } from "next";
import { ImportForm } from "@/components/employees/import-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Impor Excel" };

export default async function ImportEmployeesPage() {
  await requireHr();
  return (
    <>
      <PageHeader
        title="Impor Excel"
        description="Mengisi data karyawan dari Excel HR"
        backHref="/karyawan"
      />
      <FreshOnReturn>
        <ImportForm />
      </FreshOnReturn>
    </>
  );
}
