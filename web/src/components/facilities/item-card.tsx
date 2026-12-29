import { Icon } from "@/components/ui/icon";
import { Tag } from "@/components/ui/tag";
import type { FacilityItem } from "@/types/facility";
import { CATEGORIES, CONDITIONS, facilityIcon } from "@/utils/facility";
import { ItemButton } from "./item-dialog";

/** Di atas ini, batang stok digambar utuh tanpa potongan per unit. */
const MAX_PIECES = 12;

export function ItemCard({ item }: { item: FacilityItem }) {
  const { name, category, stock, available, condition } = item;
  const pieces = stock > MAX_PIECES ? 1 : stock;
  return (
    <li className="flex flex-col gap-3.5 rounded-[28px] bg-canvas p-4.5">
      <div className="flex items-center gap-3">
        <span
          className={`grid size-14 shrink-0 place-items-center rounded-[18px] text-deep ${available > 0 ? "bg-highlight" : "bg-tint"}`}
        >
          <Icon name={facilityIcon(name, category)} size={28} />
        </span>
        <div className="min-w-0">
          <h2 className="font-bold wrap-break-word">{name}</h2>
          <p className="text-[13px] text-muted">{CATEGORIES[category]}</p>
        </div>
      </div>
      <div className="mt-auto grid gap-2">
        <div aria-hidden="true" className="flex gap-1">
          {Array.from({ length: pieces }, (_, index) => (
            <span
              key={index}
              className="h-2.5 flex-1 overflow-hidden rounded-full bg-line"
            >
              <span
                style={{
                  width:
                    pieces === stock
                      ? index < available
                        ? "100%"
                        : 0
                      : `${(available / stock) * 100}%`,
                }}
                className="block h-full rounded-full bg-primary"
              />
            </span>
          ))}
        </div>
        <p className="text-[15px] font-semibold">
          {available > 0
            ? `${available} dari ${stock} tersedia`
            : "Sedang dipinjam semua"}
        </p>
      </div>
      <div className="flex items-center justify-between gap-2">
        <Tag tone={CONDITIONS[condition].tone}>
          {CONDITIONS[condition].label}
        </Tag>
        <ItemButton item={item} />
      </div>
    </li>
  );
}
