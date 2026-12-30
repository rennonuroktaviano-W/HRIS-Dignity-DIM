import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContractForm } from "@/components/employees/contract-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { employeeRecord } from "@/lib/server/admin/employee-record";
import { findEmployee } from "@/lib/server/admin/employees";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { localDate } from "@/lib/server/time";
import { contractName } from "@/utils/employee-record";

export const metadata: Metadata = { title: "Kontrak karyawan" };

/** `kontrak` berisi ID, atau `baru` untuk menambah. */
export default async function ContractPage({
  params,
  searchParams,
}: PageProps<"/karyawan/[id]/kontrak/[kontrak]">) {
  const user = await requireHr();
  const [{ id: rawId, kontrak }, { addendum }] = await Promise.all([
    params,
    searchParams,
  ]);
  const id = parseId(rawId);
  const employee = id && (await findEmployee(user, id));
  if (!employee) notFound();
  const { contracts } = await employeeRecord(employee.id);
  const find = (value: unknown) =>
    contracts.find((contract) => contract.id === parseId(value));

  const contract = kontrak === "baru" ? null : find(kontrak);
  if (contract === undefined) notFound();
  const parent = find(contract ? contract.addendumOf : addendum);
  if (!contract && addendum && (!parent || parent.addendumOf !== null)) {
    notFound();
  }
  const action = contract ? "Ubah" : "Tambah";
  const name = parent
    ? `addendum ${contractName(parent)}`
    : contract
      ? contractName(contract)
      : "kontrak";

  return (
    <>
      <PageHeader
        title={`${action} ${name}`}
        description={employee.name}
        backHref={`/karyawan/${employee.id}?bagian=kontrak`}
      />
      <FreshOnReturn>
        <ContractForm
          employeeId={employee.id}
          contract={contract}
          addendumOf={parent?.id ?? null}
          nextSequence={
            Math.max(0, ...contracts.map(({ sequence }) => sequence ?? 0)) + 1
          }
          today={localDate(new Date(), user.timezone)}
        />
      </FreshOnReturn>
    </>
  );
}
