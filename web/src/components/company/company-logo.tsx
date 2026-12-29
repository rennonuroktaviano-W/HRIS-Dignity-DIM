import { Icon } from "@/components/ui/icon";
import { Picture } from "@/components/ui/picture";

/** Logo perusahaan di atas kotak putih, atau ikon kalau logonya tidak ada. */
export function CompanyLogo({
  src,
  name,
  className,
}: {
  src: string | null;
  name: string;
  className: string;
}) {
  const icon = <Icon name="building" />;
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden bg-white p-1 text-primary ${className}`}
    >
      {src ? (
        <Picture
          src={src}
          alt={`Logo ${name}`}
          className="size-full object-contain"
          fallback={icon}
        />
      ) : (
        icon
      )}
    </span>
  );
}
