"use client";

import { useEffect } from "react";

const COUNT = 9;
const SHAPES = [
  "inset(0 round 28%)",
  "circle(100% at 0 0)",
  "polygon(0 0, 100% 0, 100% 100%)",
];
const COLORS = ["var(--highlight)", "var(--primary)", "var(--deep-light)"];

/** Potongan pola perusahaan terlempar dari tombol dan tautan yang diklik. */
export function ClickSparks() {
  useEffect(() => {
    const stillness = matchMedia("(prefers-reduced-motion: reduce)");
    const spark = (event: PointerEvent) => {
      const { style } = document.documentElement;
      // Dialog membesar dari titik ini.
      style.setProperty("--tap-x", `${event.clientX}px`);
      style.setProperty("--tap-y", `${event.clientY}px`);
      const target =
        event.target instanceof Element &&
        event.target.closest("button, a[href], label:has(input)");
      if (!target || stillness.matches) return;
      burst(event.clientX, event.clientY);
    };
    document.addEventListener("pointerup", spark);
    return () => document.removeEventListener("pointerup", spark);
  }, []);
  return null;
}

function burst(x: number, y: number) {
  const box = document.createElement("span");
  box.ariaHidden = "true";
  // Popover tampil di atas dialog tanpa mengubah ukuran isinya.
  box.popover = "manual";
  Object.assign(box.style, {
    position: "fixed",
    inset: `${y}px auto auto ${x}px`,
    margin: "0",
    padding: "0",
    border: "0",
    width: "0",
    height: "0",
    overflow: "visible",
    pointerEvents: "none",
  });
  const turn = Math.random() * 360;
  for (let index = 0; index < COUNT; index++) {
    const piece = document.createElement("i");
    const size = 9 + (index % 3) * 2;
    Object.assign(piece.style, {
      position: "absolute",
      width: `${size}px`,
      height: `${size}px`,
      background: COLORS[index % COLORS.length],
      clipPath: SHAPES[index % SHAPES.length],
    });
    box.append(piece);
    const angle = turn + (index / COUNT) * 360;
    const distance = 34 + ((index * 7) % 23);
    // Urutan fungsinya harus sama di awal dan akhir supaya bergerak mulus.
    const at = (swing: number, far: number, spin: number, scale: number) => ({
      transform: `rotate(${angle + swing}deg) translateX(${far}px) rotate(${spin}deg) scale(${scale})`,
    });
    piece.animate(
      [
        { ...at(0, 10, 0, 1), easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
        { ...at(18, distance * 0.85, 110, 1), easing: "ease-in" },
        at(24, distance, 160, 0),
      ],
      { duration: 560, fill: "forwards" },
    );
  }
  document.body.append(box);
  box.showPopover();
  setTimeout(() => box.remove(), 600);
}
