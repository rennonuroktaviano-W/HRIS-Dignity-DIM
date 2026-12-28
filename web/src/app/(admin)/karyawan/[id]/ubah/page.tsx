import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmployeeForm } from "@/components/employees/employee-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { employeeOptions, findEmployee } from "@/lib/server/admin/employees";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Ubah karyawan" };

export default async function EditEmployeePage({
  params,
}: PageProps<"/karyawan/[id]/ubah">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const employee = id && (await findEmployee(user, id));
  if (!employee) notFound();
  const options = await employeeOptions(user, employee.id);
  // Atasan yang sudah nonaktif tetap ditampilkan, supaya tidak terhapus.
  if (
    employee.managerId &&
    !options.managers.some(({ id }) => id === employee.managerId)
  ) {
    options.managers.push({
      id: employee.managerId,
      name: `${employee.manager} (nonaktif)`,
    });
  }
  return (
    <>
      <PageHeader
        title="Ubah data"
        description={employee.name}
        backHref={`/karyawan/${employee.id}`}
      />
      <FreshOnReturn>
        <EmployeeForm employee={employee} {...options} />
      </FreshOnReturn>
    </>
  );
}
