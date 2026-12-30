import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionForm } from "@/components/employees/section-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { employeeRecord } from "@/lib/server/admin/employee-record";
import { findEmployee } from "@/lib/server/admin/employees";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { localDate } from "@/lib/server/time";
import {
  isSameAddress,
  isSection,
  sectionOf,
  type Row,
} from "@/utils/employee-record";

export const metadata: Metadata = { title: "Ubah data karyawan" };

export default async function EditSectionPage({
  params,
}: PageProps<"/karyawan/[id]/ubah/[bagian]">) {
  const user = await requireHr();
  const { id: rawId, bagian } = await params;
  const id = parseId(rawId);
  const employee = id && isSection(bagian) && (await findEmployee(user, id));
  if (!employee || !isSection(bagian)) notFound();
  const record = await employeeRecord(employee.id);
  const { title, tab, groups, lists } = sectionOf(bagian);

  // Hanya isian bagian ini yang dikirim ke browser.
  const pick = (values: Row, fields: { name: string }[]) =>
    Object.fromEntries(fields.map(({ name }) => [name, values[name] ?? null]));
  const groupValues = Object.fromEntries(
    groups.map(({ key }) => [
      key,
      pick(
        record.groups[key],
        groups.filter((group) => group.key === key).flatMap(({ fields }) => fields),
      ),
    ]),
  );
  const listValues = Object.fromEntries(
    lists.map(({ key, fields }) => [
      key,
      record.lists[key].map((row) => pick(row, fields)),
    ]),
  );

  return (
    <>
      <PageHeader
        title={title}
        description={employee.name}
        backHref={`/karyawan/${employee.id}?bagian=${tab}`}
      />
      <FreshOnReturn>
        <SectionForm
          employeeId={employee.id}
          section={bagian}
          groups={groupValues}
          lists={listValues}
          hasSameAddress={isSameAddress(record.groups)}
          today={localDate(new Date(), user.timezone)}
        />
      </FreshOnReturn>
    </>
  );
}
