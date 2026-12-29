import Form from "next/form";
import type { ReactNode } from "react";
import { SearchField } from "@/components/ui/search-field";
import { SelectField } from "@/components/ui/select-field";
import { buttons } from "@/components/ui/styles";
import { longMonth } from "@/utils/format";

/** Pilihan bulan, dengan pencarian nama kalau `search` diisi. */
export function PeriodSearch({
  path,
  period,
  periods,
  search,
  label = "Bulan",
  describe = longMonth,
  children,
}: {
  path: string;
  period: string;
  periods: string[];
  search?: string;
  label?: string;
  /** Nama setiap pilihan. */
  describe?: (period: string) => string;
  /** Isian tersembunyi yang ikut dikirim. */
  children?: ReactNode;
}) {
  return (
    <Form action={path} className="mb-4 flex flex-wrap items-center gap-2">
      <div className={describe === longMonth ? "w-52" : "w-full sm:w-80"}>
        <SelectField
          key={period}
          label={label}
          name="bulan"
          defaultValue={period}
          options={periods.map((value) => ({
            value,
            label: describe(value),
          }))}
        />
      </div>
      {search !== undefined && (
        <div className="flex min-w-60 flex-1">
          <SearchField label="Cari nama" value={search} />
        </div>
      )}
      {children}
      <button type="submit" className={buttons.soft}>
        Tampilkan
      </button>
    </Form>
  );
}
