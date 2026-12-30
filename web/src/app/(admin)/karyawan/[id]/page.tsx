import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ContractList, SectionView, type Extra } from "@/components/employees/record-view";
import { DocumentList } from "@/components/employees/document-list";
import {
  ActiveButton,
  ResetPasswordButton,
  WorkOutsideSwitch,
} from "@/components/employees/employee-actions";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { Icon } from "@/components/ui/icon";
import { IdCard } from "@/components/ui/id-card";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { employeeRecord } from "@/lib/server/admin/employee-record";
import { findEmployee, monthSummary } from "@/lib/server/admin/employees";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { documentsOf } from "@/lib/server/documents";
import { localDate } from "@/lib/server/time";
import {
  ageOf,
  duration,
  EMPLOYMENT,
  recordProgress,
  sectionsOfTab,
  TABS,
  type ContractType,
  type SectionKey,
  type TabKey,
} from "@/utils/employee-record";
import { longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Detail karyawan" };

export default async function EmployeePage({
  params,
  searchParams,
}: PageProps<"/karyawan/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const employee = id && (await findEmployee(user, id));
  if (!employee) notFound();
  const { bagian } = await searchParams;
  const tab: TabKey =
    typeof bagian === "string" && Object.hasOwn(TABS, bagian)
      ? (bagian as TabKey)
      : "ringkasan";
  const [record, summary, documents] = await Promise.all([
    employeeRecord(employee.id),
    tab === "ringkasan" ? monthSummary(user, employee.id) : null,
    tab === "dokumen" ? documentsOf(employee.id, user.timezone) : null,
  ]);
  const today = localDate(new Date(), user.timezone);
  const progress = recordProgress(record);
  const status = record.groups.profile.employment_status as ContractType | null;
  const bornOn = record.groups.profile.born_on;
  const extras: Partial<Record<SectionKey, Extra[]>> = {
    ...(employee.joinedOn && {
      kepegawaian: [["Lama bekerja", duration(employee.joinedOn, today)]],
    }),
    ...(bornOn && { pribadi: [["Umur", `${ageOf(String(bornOn), today)} tahun`]] }),
  };
  const hasAccount = employee.loginName !== null;
  const isSelf = employee.id === user.employeeId;

  const facts = [
    ["Nama login", employee.loginName ?? "Belum punya akun"],
    ["NIK", employee.number],
    ["Divisi", employee.division],
    ["Departemen", employee.department ?? "Belum diatur"],
    ["Kantor", employee.office ?? "Kantor terdekat"],
    ["Atasan", employee.head ?? employee.manager ?? "Belum diatur"],
    ["Status", status ? EMPLOYMENT[status] : "Belum diisi"],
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
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-5 gap-y-4 xl:grid-cols-[334px_minmax(0,1fr)] xl:grid-rows-[auto_1fr]">
        <div className="xl:col-start-2">
          <FilterTabs
            label="Bagian data karyawan"
            items={(Object.keys(TABS) as TabKey[]).map((key) => ({
              label: TABS[key],
              href: `/karyawan/${employee.id}${key === "ringkasan" ? "" : `?bagian=${key}`}`,
              isActive: key === tab,
            }))}
          />
        </div>
        <section
          // Di layar sempit, kartu ini tidak menutupi isi bagian yang dibuka.
          className={`grid gap-4 xl:col-start-1 xl:row-span-2 xl:row-start-1 ${tab === "ringkasan" ? "" : "max-xl:hidden"}`}
        >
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
          <Completeness {...progress} />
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
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:col-start-2">
          {tab === "kontrak" && (
            <ContractList
              employeeId={employee.id}
              contracts={record.contracts}
              today={today}
            />
          )}
          {sectionsOfTab(tab).map((section) => (
            <SectionView
              key={section}
              employeeId={employee.id}
              section={section}
              record={record}
              extras={extras[section]}
            />
          ))}
          {documents && <DocumentList documents={documents} />}
          {summary && (
            <>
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
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Completeness({ filled, total }: { filled: number; total: number }) {
  const percent = Math.round((filled / total) * 100);
  return (
    <section className={`${panel} grid gap-2.5 text-[15px]`}>
      <div className="flex justify-between gap-4">
        <h2 className="text-muted">Kelengkapan data</h2>
        <b>{`${filled} dari ${total}`}</b>
      </div>
      <div
        role="progressbar"
        aria-label="Kelengkapan data"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 overflow-hidden rounded-full bg-line"
      >
        <div
          className="h-full origin-left animate-fill rounded-full bg-primary"
          style={{ width: `${percent}%` }}
        />
      </div>
    </section>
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
