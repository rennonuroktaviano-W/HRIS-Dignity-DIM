"use client";

import { useState } from "react";
import { handOverLoanAction } from "@/app/(admin)/peminjaman/actions";
import { Dialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { FacilityUnit } from "@/types/facility";
import { CONDITIONS } from "@/utils/facility";

/** Menyerahkan barang dengan memilih unit mana yang dibawa karyawan. */
export function HandOverButton({
  loan,
  units,
}: {
  loan: {
    id: number;
    name: string;
    itemId: number;
    itemName: string;
    quantity: number;
  };
  /** Unit yang sedang ada di kantor dan tidak rusak. */
  units: FacilityUnit[];
}) {
  const [isAsking, setIsAsking] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className={buttons.primary}
      >
        <Icon name="arrow" size={18} />
        Serahkan barang
      </button>
      {isAsking && (
        <Dialog title="Serahkan barang?" onClose={() => setIsAsking(false)}>
          {units.length < loan.quantity ? (
            <>
              <p className="text-muted">
                {units.length === 0
                  ? `Belum ada unit ${loan.itemName} yang bisa diserahkan.`
                  : `Baru ada ${units.length} unit ${loan.itemName} yang bisa diserahkan.`}{" "}
                Lengkapi data unitnya, atau terima kembali yang masih dipinjam.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Link
                  href={`/peminjaman/barang/${loan.itemId}`}
                  className={buttons.primary}
                >
                  Lihat barang
                </Link>
                <button
                  type="button"
                  onClick={() => setIsAsking(false)}
                  className={buttons.soft}
                >
                  Batal
                </button>
              </div>
            </>
          ) : (
            <UnitPicker
              loan={loan}
              units={units}
              onClose={() => setIsAsking(false)}
            />
          )}
        </Dialog>
      )}
    </>
  );
}

function UnitPicker({
  loan,
  units,
  onClose,
}: {
  loan: { id: number; name: string; itemName: string; quantity: number };
  units: FacilityUnit[];
  onClose: () => void;
}) {
  // Langsung terpilih kalau memang tidak ada pilihan lain.
  const [chosen, setChosen] = useState<number[]>(() =>
    units.length === loan.quantity ? units.map(({ id }) => id) : [],
  );
  const { run, isPending, error } = useServerAction(
    handOverLoanAction,
    onClose,
  );
  const isFull = chosen.length === loan.quantity;
  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        run(loan.id, chosen);
      }}
    >
      <p className="text-muted">
        Pilih {loan.quantity} unit {loan.itemName} untuk {loan.name}.
      </p>
      <ul className="grid max-h-[45vh] thin-scroll gap-2 overflow-y-auto">
        {units.map((unit) => {
          const isChosen = chosen.includes(unit.id);
          return (
            <li key={unit.id}>
              <label className="flex cursor-pointer items-center gap-4 rounded-[20px] border-2 border-transparent bg-field px-4 py-2.5 transition hover:border-line has-checked:border-primary has-disabled:cursor-not-allowed has-disabled:opacity-60">
                <input
                  type="checkbox"
                  className="size-6 shrink-0"
                  checked={isChosen}
                  disabled={!isChosen && isFull && loan.quantity > 1}
                  onChange={() =>
                    setChosen((current) =>
                      isChosen
                        ? current.filter((id) => id !== unit.id)
                        : loan.quantity === 1
                          ? [unit.id]
                          : [...current, unit.id],
                    )
                  }
                />
                <span className="min-w-0 wrap-break-word">
                  <b className="block text-[15px]">{unit.number}</b>
                  <span className="block text-[13px] text-muted">
                    {[
                      unit.serial && `SN ${unit.serial}`,
                      unit.color,
                      unit.condition !== "good" &&
                        CONDITIONS[unit.condition].label,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="submit"
          disabled={isPending || !isFull}
          className={buttons.primary}
        >
          {isPending
            ? "Sebentar..."
            : isFull
              ? "Ya, serahkan"
              : `Terpilih ${chosen.length} dari ${loan.quantity}`}
        </button>
        <button type="button" onClick={onClose} className={buttons.soft}>
          Batal
        </button>
      </div>
    </form>
  );
}
