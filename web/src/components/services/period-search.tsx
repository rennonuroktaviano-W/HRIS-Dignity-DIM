import Form from "next/form";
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
}: {
  path: string;
  period: string;
  periods: string[];
  search?: string;
}) {
  return (
    <Form action={path} className="mb-4 flex flex-wrap items-center gap-2">
      <div className="w-52">
        <SelectField
          key={period}
          label="Bulan"
          name="bulan"
          defaultValue={period}
          options={periods.map((value) => ({
            value,
            label: longMonth(value),
          }))}
        />
      </div>
      {search !== undefined && (
        <div className="flex min-w-60 flex-1">
          <SearchField label="Cari nama" value={search} />
        </div>
      )}
      <button type="submit" className={buttons.soft}>
        Tampilkan
      </button>
    </Form>
  );
}
