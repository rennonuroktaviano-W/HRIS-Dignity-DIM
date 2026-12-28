import { Icon } from "@/components/ui/icon";

/** Logo perusahaan di atas kotak putih, atau ikon kalau belum diisi. */
export function CompanyLogo({
  src,
  name,
  className,
}: {
  src: string | null;
  name: string;
  className: string;
}) {
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden bg-white p-1 text-primary ${className}`}
    >
      {src ? (
        // Logo butuh sesi HR, jadi tidak lewat pengolah gambar Next.js.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`Logo ${name}`}
          className="size-full object-contain"
        />
      ) : (
        <Icon name="building" />
      )}
    </span>
  );
}
