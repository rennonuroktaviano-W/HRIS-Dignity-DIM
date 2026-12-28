import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";

/** Peta dari OpenStreetMap. Titik lokasi dikirim ke sana saat peta tampil. */
export function LocationMap({
  point: { latitude, longitude },
  title,
}: {
  point: { latitude: number; longitude: number };
  title: string;
}) {
  const box = [
    longitude - 0.004,
    latitude - 0.0025,
    longitude + 0.004,
    latitude + 0.0025,
  ].map((value) => value.toFixed(6));

  return (
    <div className="grid justify-items-start gap-3">
      <iframe
        title={title}
        loading="lazy"
        src={`https://www.openstreetmap.org/export/embed.html?${new URLSearchParams({ bbox: box.join(","), layer: "mapnik", marker: `${latitude},${longitude}` })}`}
        className="h-64 w-full rounded-[20px] border-0 bg-field"
      />
      <a
        href={`https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: `${latitude},${longitude}` })}`}
        target="_blank"
        rel="noreferrer"
        className={buttons.soft}
      >
        <Icon name="pin" size={20} />
        Buka Google Maps
      </a>
    </div>
  );
}
