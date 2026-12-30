"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";

/** Nomor pribadi yang ditutup, supaya tidak terbaca orang di sekitar layar. */
export function SecretValue({ label, value }: { label: string; value: string }) {
  const [isShown, setIsShown] = useState(false);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="tabular-nums">
        {isShown ? value : `••••${value.slice(-4)}`}
      </span>
      <button
        type="button"
        aria-pressed={isShown}
        aria-label={`${isShown ? "Tutup" : "Lihat"} ${label}`}
        onClick={() => setIsShown(!isShown)}
        className={`-my-1.5 grid size-9 place-items-center rounded-full transition hover:bg-tint ${isShown ? "text-primary" : "text-muted"}`}
      >
        <Icon name="eye" size={18} />
      </button>
    </span>
  );
}
