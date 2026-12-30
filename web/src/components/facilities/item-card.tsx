import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { Tag, type Tone } from "@/components/ui/tag";
import type { FacilityItem } from "@/types/facility";
import { CATEGORIES } from "@/utils/facility";
import { ItemPhoto } from "./item-photo";

/** Di atas ini, batang stok digambar utuh tanpa potongan per unit. */
const MAX_PIECES = 12;

/** Keadaan barang secara singkat. Yang belum lengkap disebut lebih dulu. */
function stateOf(item: FacilityItem): [Tone, string] {
  const broken = item.stock - item.usable;
  if (!item.hasUnits) return ["warning", "Unit belum diisi"];
  if (broken > 0) return ["danger", `${broken} unit rusak`];
  if (item.service > 0) return ["warning", `${item.service} perlu servis`];
  return ["success", "Baik"];
}

export function ItemCard({ item }: { item: FacilityItem }) {
  const { id, name, category, brand, model, stock, usable, available } = item;
  const [tone, state] = stateOf(item);
  const pieces = stock > MAX_PIECES ? 1 : stock;
  return (
    <li className="flex flex-col gap-3.5 rounded-[28px] bg-canvas p-4.5">
      <div className="flex items-center gap-3">
        <ItemPhoto
          item={item}
          className="size-14 rounded-[18px]"
          iconSize={28}
          isMuted={available === 0}
        />
        <div className="min-w-0">
          <h2 className="font-bold wrap-break-word">
            <Link
              href={`/peminjaman/barang/${id}`}
              className="underline-offset-2 hover:underline"
            >
              {name}
            </Link>
          </h2>
          <p className="text-[13px] wrap-break-word text-muted">
            {[CATEGORIES[category], [brand, model].filter(Boolean).join(" ")]
              .filter(Boolean)
              .join(", ")}
          </p>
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
            : usable === 0
              ? "Semua unit rusak"
              : "Sedang dipinjam semua"}
        </p>
      </div>
      <div className="flex items-center justify-between gap-2">
        <Tag tone={tone}>{state}</Tag>
        <Link
          href={`/peminjaman/barang/${id}/ubah`}
          aria-label={`Ubah ${name}`}
          className="grid size-11 place-items-center rounded-2xl bg-surface transition hover:bg-highlight-soft"
        >
          <Icon name="edit" size={20} />
        </Link>
      </div>
    </li>
  );
}
