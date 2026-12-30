"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  deleteContractAction,
  saveContractAction,
} from "@/app/(admin)/karyawan/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { SelectField } from "@/components/ui/select-field";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import {
  CONTRACT_FIELDS,
  EMPLOYMENT,
  type Contract,
} from "@/utils/employee-record";
import { FieldInputs } from "./field-input";
import { FormFooter } from "./form-footer";

const TYPES = Object.entries(EMPLOYMENT).map(([value, label]) => ({
  value,
  label,
}));

/** Menambah atau mengubah satu kontrak maupun addendumnya. */
export function ContractForm({
  employeeId,
  contract,
  addendumOf,
  nextSequence,
  today,
}: {
  employeeId: number;
  /** Kosong untuk kontrak baru. */
  contract: Contract | null;
  /** Kontrak yang diubah, khusus addendum. */
  addendumOf: number | null;
  nextSequence: number;
  today: string;
}) {
  const router = useRouter();
  const back = `/karyawan/${employeeId}?bagian=kontrak`;
  const [type, setType] = useState<string>(contract?.type ?? "contract");
  const [isDeleting, setIsDeleting] = useState(false);
  const close = () => router.replace(back);
  const save = useServerAction(
    (form: FormData) =>
      saveContractAction(employeeId, contract?.id ?? null, form),
    close,
  );
  const remove = useServerAction(deleteContractAction, close);
  const isAddendum = addendumOf !== null;
  return (
    <form
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        save.run(new FormData(event.currentTarget));
      }}
      className="grid gap-4"
    >
      <section className={`${panel} grid gap-3`}>
        {isAddendum ? (
          <input type="hidden" name="addendumOf" value={addendumOf} />
        ) : (
          <div className="grid items-start gap-3 md:grid-cols-2">
            <SelectField
              label="Jenis"
              name="type"
              value={type}
              options={TYPES}
              hint="Status karyawan mengikuti kontrak terbaru yang sudah mulai."
              onChange={(event) => setType(event.target.value)}
            />
            {type === "contract" && (
              <TextField
                label="Kontrak ke berapa"
                name="sequence"
                type="number"
                inputMode="numeric"
                min={1}
                max={99}
                defaultValue={contract ? (contract.sequence ?? "") : nextSequence}
              />
            )}
          </div>
        )}
        <FieldInputs
          prefix="contract"
          fields={CONTRACT_FIELDS}
          values={contract?.values ?? {}}
          today={today}
        />
      </section>
      <FormFooter backHref={back} isPending={save.isPending} error={save.error}>
        {contract && (
          <button
            type="button"
            onClick={() => setIsDeleting(true)}
            className={`${buttons.danger} ml-auto`}
          >
            <Icon name="trash" size={18} />
            Hapus
          </button>
        )}
      </FormFooter>
      {isDeleting && contract && (
        <ConfirmDialog
          title={isAddendum ? "Hapus addendum ini?" : "Hapus kontrak ini?"}
          text={
            isAddendum
              ? "Kontraknya tetap ada. Addendum yang dihapus tidak bisa dikembalikan."
              : "Addendumnya ikut terhapus dan tidak bisa dikembalikan."
          }
          confirmLabel="Hapus"
          isPending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.run(employeeId, contract.id)}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </form>
  );
}
