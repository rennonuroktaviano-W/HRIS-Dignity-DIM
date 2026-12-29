"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { ownerLoginAction } from "@/app/pemilik/masuk/actions";
import { DignityMark } from "@/components/layout/dignity-mark";
import { BrandPattern } from "@/components/ui/brand-pattern";
import { Icon } from "@/components/ui/icon";
import { useServerAction } from "@/hooks/use-server-action";

const LENGTH = 4;
const ERASE = "Backspace";
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", ERASE];

const keyStyle =
  "grid h-17 w-full touch-manipulation place-items-center rounded-[24px] font-display text-[28px] font-bold transition duration-150 select-none active:scale-90 disabled:opacity-50";

/** Login pemilik: PIN langsung dikirim begitu angka keempat ditekan. */
export function PinScreen() {
  const [pin, setPin] = useState("");
  // Tombol di layar ikut menyala saat angka diketik lewat keyboard.
  const [typed, setTyped] = useState("");
  const { run, isPending, error } = useServerAction(
    async (value: string) => {
      const form = new FormData();
      form.set("password", value);
      let isRight = false;
      try {
        const result = await ownerLoginAction(form);
        isRight = result.ok;
        return result;
      } finally {
        if (!isRight) setPin("");
      }
    },
    () => {
      // Muat ulang penuh, supaya PIN tidak tersisa di halaman.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/pemilik/klien");
    },
  );
  const isLocked = isPending || pin.length === LENGTH;
  const hasFailed = error !== "" && pin === "";

  function press(key: string) {
    if (isLocked) return;
    if (key === ERASE) {
      setPin(pin.slice(0, -1));
      return;
    }
    const next = pin + key;
    setPin(next);
    if (next.length === LENGTH) run(next);
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (!event.key || !KEYS.includes(event.key)) return;
    event.preventDefault();
    setTyped(event.key);
    press(event.key);
  });

  useEffect(() => {
    const down = (event: KeyboardEvent) => onKeyDown(event);
    const up = () => setTyped("");
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  return (
    <main className="relative grid flex-1 place-items-center overflow-hidden bg-deep p-4 text-white">
      <BrandPattern seed={5} columns={24} rows={16} gaps={0.12} isQuiet />
      <div className="relative w-full max-w-[360px] animate-rise rounded-[40px] bg-deep px-7 py-9 text-center">
        <span className="mx-auto mb-5 grid size-16 place-items-center rounded-[22px] bg-surface">
          <DignityMark className="size-11" />
        </span>
        <h1 className="font-display text-[32px] leading-10 font-bold tracking-tight">
          Masukkan PIN
        </h1>
        <p className="text-[15px] text-on-deep">Empat angka untuk membuka panel</p>
        <div
          className={`flex justify-center gap-5 py-3 ${hasFailed ? "animate-shake" : ""}`}
        >
          {Array.from({ length: LENGTH }, (_, index) => (
            <span
              key={index}
              className={`size-5 rounded-full border-2 transition duration-200 ${
                index < pin.length
                  ? "scale-110 border-highlight bg-highlight"
                  : hasFailed
                    ? "border-danger-soft"
                    : "border-on-deep"
              } ${isLocked ? "animate-pulse" : ""}`}
            />
          ))}
        </div>
        <p role="status" className="sr-only">
          {isLocked ? "Memeriksa PIN" : `${pin.length} dari ${LENGTH} angka terisi`}
        </p>
        <p
          role="alert"
          className="grid min-h-12 place-items-center text-center text-sm font-semibold text-danger-soft"
        >
          {hasFailed && error}
        </p>
        <div
          role="group"
          aria-label="Tombol PIN"
          className="mx-auto grid grid-cols-3 gap-3"
        >
          {KEYS.map((key) =>
            key === "" ? (
              <span key="kosong" />
            ) : (
              <button
                key={key}
                type="button"
                disabled={isLocked || (key === ERASE && pin === "")}
                aria-label={key === ERASE ? "Hapus angka terakhir" : undefined}
                onClick={() => press(key)}
                className={`${keyStyle} ${
                  key === ERASE
                    ? "text-on-deep hover:bg-deep-light"
                    : typed === key
                      ? "scale-90 bg-highlight text-content"
                      : "bg-deep-light hover:bg-primary active:bg-highlight active:text-content"
                }`}
              >
                {key === ERASE ? <Icon name="erase" size={28} /> : key}
              </button>
            ),
          )}
        </div>
      </div>
    </main>
  );
}
