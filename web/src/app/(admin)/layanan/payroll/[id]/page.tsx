import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PayrollForm } from "@/components/payroll/payroll-form";
import { PeriodSearch } from "@/components/services/period-search";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { findEmployee } from "@/lib/server/admin/employees";
import { parseId } from "@/lib/server/admin/id";
import { findPayroll } from "@/lib/server/admin/payroll";
import { requireHr } from "@/lib/server/admin/session";
import { findCompanyProfile } from "@/lib/server/company";
import { periodOptions, pickPeriod } from "@/lib/server/periods";
import { payPeriod, type Payroll } from "@/utils/payroll";

export const metadata: Metadata = { title: "Atur gaji" };

const EMPTY: Payroll = {
  bank: "",
  account: "",
  salary: 0,
  additions: [],
  deductions: [],
};

export default async function EmployeePayrollPage({
  params,
  searchParams,
}: PageProps<"/layanan/payroll/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const employee = id && (await findEmployee(user, id));
  if (!employee) notFound();
  const period = pickPeriod(user, (await searchParams).bulan);
  const [found, company] = await Promise.all([
    findPayroll(user, employee.id, period),
    findCompanyProfile(user.companyId),
  ]);
  const isCopied = found !== null && found.id === null;
  return (
    <>
      <PageHeader
        title={`Gaji ${employee.name}`}
        description={`Periode ${payPeriod(period)}`}
        backHref={`/layanan/payroll?bulan=${period}`}
        person={employee}
      />
      <PeriodSearch
        path={`/layanan/payroll/${employee.id}`}
        period={period}
        periods={periodOptions(user)}
        label="Periode"
        describe={payPeriod}
      />
      {isCopied && (
        <p className="rounded-[20px] bg-warning-soft px-5 py-3 text-[15px] text-warning">
          Belum disimpan. Isinya mengikuti periode {payPeriod(found.source)},
          jadi periksa lagi komponen yang hanya sekali, misalnya claim medical
          dan denda.
        </p>
      )}
      <FreshOnReturn>
        <PayrollForm
          key={`${employee.id}-${period}`}
          employee={{
            id: employee.id,
            name: employee.name,
            number: employee.number,
          }}
          company={company.name}
          period={period}
          initial={found?.payroll ?? EMPTY}
          payrollId={found?.id ?? null}
          isPublished={found?.isPublished ?? false}
        />
      </FreshOnReturn>
    </>
  );
}
