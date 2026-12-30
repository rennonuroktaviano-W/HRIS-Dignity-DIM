import { Icon } from "@/components/ui/icon";
import { Picture } from "@/components/ui/picture";
import type { FacilityCategory } from "@/types/facility";
import { facilityIcon } from "@/utils/facility";

/** Foto barang, atau gambarnya kalau belum ada foto. */
export function ItemPhoto({
  item: { name, category, photo },
  className,
  iconSize,
  isMuted = false,
}: {
  item: { name: string; category: FacilityCategory; photo: string | null };
  className: string;
  iconSize: number;
  /** Tidak ada unit yang tersedia. */
  isMuted?: boolean;
}) {
  const icon = (
    <span
      className={`grid shrink-0 place-items-center text-deep ${isMuted ? "bg-tint" : "bg-highlight"} ${className}`}
    >
      <Icon name={facilityIcon(name, category)} size={iconSize} />
    </span>
  );
  return photo ? (
    <Picture
      src={photo}
      alt=""
      className={`shrink-0 bg-surface object-cover ${className}`}
      fallback={icon}
    />
  ) : (
    icon
  );
}
