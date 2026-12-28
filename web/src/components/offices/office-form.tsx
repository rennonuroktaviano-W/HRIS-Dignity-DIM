"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveOfficeAction } from "@/app/(admin)/kantor/actions";
import { TextField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { buttons, panel } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";
import type { Office } from "@/types/admin";

export function OfficeForm({ office }: { office?: Office }) {
  const router = useRouter();
  const [coordinates, setCoordinates] = useState(
    office ? `${office.latitude}, ${office.longitude}` : "",
  );
  const [radius, setRadius] = useState(String(office?.radius ?? 100));
  const [locationNote, setLocationNote] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const { run, isPending, error } = useServerAction(
    saveOfficeAction.bind(null, office?.id ?? null),
    ({ officeId }) => {
      setIsSaved(true);
      if (!office) router.replace(`/kantor?id=${officeId}`);
    },
  );

  function fillMyLocation() {
    if (!navigator.geolocation) {
      setLocationNote("Browser ini tidak bisa membaca lokasi.");
      return;
    }
    setLocationNote("Mencari lokasi...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoordinates(
          `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`,
        );
        setLocationNote(
          `Akurat sampai ${Math.round(coords.accuracy)} meter. Cek dulu di Google Maps, ya.`,
        );
      },
      () => setLocationNote("Lokasi tidak terbaca. Tempel dari Google Maps."),
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  }

  return (
    <form
      method="post"
      onChange={() => setIsSaved(false)}
      onSubmit={(event) => {
        event.preventDefault();
        run(new FormData(event.currentTarget));
      }}
      className={`${panel} grid gap-4`}
    >
      <OfficeArea radius={Number(radius)} />
      <div className="grid items-start gap-3 sm:grid-cols-2">
        <TextField
          label="Nama kantor"
          name="name"
          defaultValue={office?.name}
          placeholder="Contoh: Kantor Pusat"
          maxLength={100}
          required
        />
        <TextField
          label="Jarak absen paling jauh (meter)"
          name="radius"
          type="number"
          min={20}
          max={5000}
          value={radius}
          onChange={(event) => setRadius(event.target.value)}
          required
        />
        <TextField
          label="Koordinat dari Google Maps"
          name="coordinates"
          value={coordinates}
          onChange={(event) => setCoordinates(event.target.value)}
          placeholder="-6.200000, 106.816666"
          hint="Di Google Maps, klik kanan lokasi kantor, lalu klik angka paling atas untuk menyalinnya."
          required
        />
        <div className="flex flex-wrap items-center gap-3 sm:pt-2">
          <button type="button" onClick={fillMyLocation} className={buttons.soft}>
            <Icon name="pin" size={20} />
            Pakai lokasi saya
          </button>
          {coordinates.trim() && (
            <a
              href={`https://www.google.com/maps?q=${encodeURIComponent(coordinates)}`}
              target="_blank"
              rel="noreferrer"
              className="py-3 text-[15px] font-semibold text-brand underline"
            >
              Cek di Google Maps
            </a>
          )}
          <p role="status" className="w-full text-sm text-muted empty:hidden">
            {locationNote}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={isPending} className={buttons.primary}>
          {isPending ? "Menyimpan..." : "Simpan kantor"}
        </button>
        {error ? (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        ) : (
          <p role="status" className="text-sm font-semibold text-success">
            {isSaved && "Kantor tersimpan"}
          </p>
        )}
      </div>
    </form>
  );
}

/** Gambaran luas area absen, bukan peta sungguhan. */
function OfficeArea({ radius }: { radius: number }) {
  const ratio = Math.log(Math.min(5000, Math.max(20, radius || 20)) / 20);
  const size = 110 + (ratio / Math.log(250)) * 130;
  return (
    <div
      role="img"
      aria-label={`Karyawan bisa absen sampai ${radius} meter dari titik kantor`}
      className="relative grid h-64 place-items-center overflow-hidden rounded-3xl bg-brand text-white"
    >
      <div className="absolute size-[420px] rounded-full bg-[#1c66d6]" />
      <div
        style={{ width: size, height: size }}
        className="absolute rounded-full border-3 border-dashed border-white bg-[#3b86df] transition-all duration-500"
      />
      <div className="relative grid size-14 place-items-center rounded-[18px] bg-brand-navy">
        <Icon name="building" size={28} />
      </div>
      <p className="absolute bottom-4 left-5 text-sm font-semibold">
        Sampai {radius} meter
      </p>
    </div>
  );
}
