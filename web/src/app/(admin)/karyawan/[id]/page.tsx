import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { DocumentList } from "@/components/employees/document-list";
import {
  ActiveButton,
  ResetPasswordButton,
  WorkOutsideSwitch,
} from "@/components/employees/employee-actions";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { Icon } from "@/components/ui/icon";
import { IdCard } from "@/components/ui/id-card";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { findEmployee, monthSummary } from "@/lib/server/admin/employees";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { documentsOf } from "@/lib/server/documents";
import { longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Detail karyawan" };

export default async function EmployeePage({
  params,
}: PageProps<"/karyawan/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const employee = id && (await findEmployee(user, id));
  if (!employee) notFound();
  const [summary, documents] = await Promise.all([
    monthSummary(user, employee.id),
    documentsOf(employee.id, user.timezone),
  ]);
  const hasAccount = employee.loginName !== null;
  const isSelf = employee.id === user.employeeId;

  const facts = [
    ["Nama login", employee.loginName ?? "Belum punya akun"],
    ["NIK", employee.number],
    ["Divisi", employee.division],
    ["Departemen", employee.department ?? "Belum diatur"],
    ["Kantor", employee.office ?? "Kantor terdekat"],
    ["Atasan", employee.head ?? employee.manager ?? "Belum diatur"],
    ["Bergabung", employee.joinedOn ? longDate(employee.joinedOn) : "Belum diisi"],
  ];

  return (
    <>
      <PageHeader
        title={employee.name}
        description={`NIK ${employee.number}`}
        backHref="/karyawan"
      >
        <Link
          href={`/karyawan/${employee.id}/ubah`}
          className={buttons.primary}
        >
          <Icon name="edit" size={20} />
          Ubah data
        </Link>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[334px_minmax(0,1fr)]">
        <section className="grid gap-4">
          <IdCard
            name={employee.name}
            text={employee.position}
            photo={employee.picture}
          >
            {employee.isHr && <Tag tone="info">HR</Tag>}
            <Tag tone={employee.isActive ? "brand" : "neutral"}>
              {employee.isActive ? "Aktif" : "Nonaktif"}
            </Tag>
          </IdCard>
          <dl className={`${panel} grid gap-3 text-[15px]`}>
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="shrink-0 text-muted">{label}</dt>
                <dd className="min-w-0 text-right font-semibold wrap-break-word">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="grid gap-4">
          {isSelf ? (
            <Row
              title="Password"
              text="Ini akunmu sendiri. Ubah password lewat aplikasi karyawan."
            />
          ) : (
            employee.isActive && (
              <Row
                title={hasAccount ? "Password" : "Belum punya akun"}
                text={
                  hasAccount
                    ? "Karyawan lupa password? Buat yang baru di sini."
                    : "Karyawan ini belum bisa masuk ke aplikasi."
                }
              >
                <FreshOnReturn>
                  <ResetPasswordButton
                    id={employee.id}
                    name={employee.name}
                    hasAccount={hasAccount}
                  />
                </FreshOnReturn>
              </Row>
            )
          )}
          <Row
            title="Boleh absen dari luar kantor"
            text="Untuk kerja lapangan atau dari rumah. Tetap diperiksa HR."
          >
            <WorkOutsideSwitch
              id={employee.id}
              isAllowed={employee.canWorkOutside}
            />
          </Row>
          <section className={panel}>
            <h2 className="font-display text-[21px] leading-7 font-bold">Bulan ini</h2>
            <dl className="mt-3.5 grid grid-cols-3 gap-3">
              <Stat label="Hadir" value={summary.present} tone="bg-highlight text-content" />
              <Stat label="Terlambat" value={summary.late} tone="bg-warning-soft text-warning" />
              <Stat label="Sisa cuti" value={summary.leaveLeft} tone="bg-surface" />
            </dl>
          </section>
          <DocumentList documents={documents} />
          {!isSelf && (
            <Row
              title={employee.isActive ? "Karyawan keluar" : "Akun ditutup"}
              text="Riwayat absen dan cutinya tetap tersimpan."
            >
              <ActiveButton
                id={employee.id}
                name={employee.name}
                isActive={employee.isActive}
              />
            </Row>
          )}
        </div>
      </div>
    </>
  );
}

function Row({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <section
      className={`${panel} flex flex-wrap items-center justify-between gap-x-5 gap-y-4`}
    >
      <div className="min-w-0 flex-1 basis-52">
        <h2 className="font-display text-[21px] leading-7 font-bold">{title}</h2>
        <p className="mt-0.5 text-[15px] text-muted">{text}</p>
      </div>
      {children}
    </section>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className={`flex flex-col-reverse rounded-3xl px-4 py-4 sm:px-5 ${tone}`}>
      <dt className="text-sm sm:text-[15px]">{label}</dt>
      <dd className="font-display text-[34px] leading-10 font-bold tracking-tight sm:text-[40px] sm:leading-[46px]">
        {value}
      </dd>
    </div>
  );
}
