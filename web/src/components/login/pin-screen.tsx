"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { ownerLoginAction } from "@/app/pemilik/masuk/actions";
import { Icon } from "@/components/ui/icon";
import { useServerAction } from "@/hooks/use-server-action";
import { LoginFrame } from "./login-frame";

const LENGTH = 4;
const ERASE = "Backspace";
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", ERASE];

const keyStyle =
  "grid aspect-square w-full touch-manipulation place-items-center rounded-full text-[28px] font-bold transition duration-150 select-none active:scale-90 disabled:opacity-50";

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
    <LoginFrame
      card={{ name: "Dignity", code: "PEMILIK" }}
      title="Masukkan PIN"
      description="Khusus pemilik Dignity"
      help="HR perusahaan masuk lewat halaman admin"
      isCompact
    >
      <div
        className={`flex justify-center gap-5 py-3 ${hasFailed ? "animate-shake" : ""}`}
      >
        {Array.from({ length: LENGTH }, (_, index) => (
          <span
            key={index}
            className={`size-5 rounded-full border-2 transition duration-200 ${
              index < pin.length
                ? "scale-110 border-brand bg-brand"
                : hasFailed
                  ? "border-danger"
                  : "border-[#a9b7d1]"
            } ${isLocked ? "animate-pulse" : ""}`}
          />
        ))}
      </div>
      <p role="status" className="sr-only">
        {isLocked ? "Memeriksa PIN" : `${pin.length} dari ${LENGTH} angka terisi`}
      </p>
      <p
        role="alert"
        className="grid min-h-12 place-items-center text-center text-sm text-danger"
      >
        {hasFailed && error}
      </p>
      <div
        role="group"
        aria-label="Tombol PIN"
        className="mx-auto grid max-w-[288px] grid-cols-3 gap-x-6 gap-y-3.5"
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
                  ? "text-muted hover:bg-field"
                  : typed === key
                    ? "scale-90 bg-brand text-white"
                    : "bg-field hover:bg-pale active:bg-brand active:text-white"
              }`}
            >
              {key === ERASE ? <Icon name="erase" size={28} /> : key}
            </button>
          ),
        )}
      </div>
    </LoginFrame>
  );
}
