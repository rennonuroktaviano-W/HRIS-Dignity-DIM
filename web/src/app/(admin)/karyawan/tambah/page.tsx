import type { Metadata } from "next";
import { EmployeeForm } from "@/components/employees/employee-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { employeeOptions } from "@/lib/server/admin/employees";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Tambah karyawan" };

export default async function NewEmployeePage() {
  const user = await requireHr();
  return (
    <>
      <PageHeader
        title="Tambah karyawan"
        description="Password dibuat otomatis setelah disimpan"
        backHref="/karyawan"
      />
      <FreshOnReturn>
        <EmployeeForm {...await employeeOptions(user)} />
      </FreshOnReturn>
    </>
  );
}
