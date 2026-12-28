"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";

const GAP = 6;
const EDGE = 12;

/** Menempel di bawah isian, atau di atasnya kalau ruang di bawah sempit. */
export function placePopup(
  popup: HTMLElement,
  anchor: HTMLElement,
  width?: number,
) {
  const rect = anchor.getBoundingClientRect();
  const size = Math.min(width ?? rect.width, window.innerWidth - EDGE * 2);
  const below = window.innerHeight - rect.bottom - GAP - EDGE;
  const above = rect.top - GAP - EDGE;
  const isAbove = below < 340 && above > below;
  Object.assign(popup.style, {
    width: `${size}px`,
    left: `${Math.max(EDGE, Math.min(rect.left, window.innerWidth - size - EDGE))}px`,
    top: isAbove ? "auto" : `${rect.bottom + GAP}px`,
    bottom: isAbove ? `${window.innerHeight - rect.top + GAP}px` : "auto",
    maxHeight: `${isAbove ? above : below}px`,
  });
}

export const popupStyle =
  "fixed inset-auto m-0 overflow-hidden rounded-[22px] border border-segment bg-white p-2 text-brand-navy shadow-[0_18px_44px_-12px_rgb(0_28_79/0.28)] open:flex open:flex-col open:animate-drop";

export function usePopup(anchor: RefObject<HTMLElement | null>, width?: number) {
  const id = useId();
  const popup = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const follow = (event: Event) => {
      const { current } = popup;
      if (!current || !anchor.current) return;
      // Menggulir daftar di dalamnya tidak memindahkan kotaknya.
      if (event.target instanceof Node && current.contains(event.target)) return;
      placePopup(current, anchor.current, width);
    };
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  }, [isOpen, anchor, width]);

  return { id, popup, isOpen, setIsOpen, close: () => popup.current?.hidePopover() };
}

/**
 * Kotak yang terbuka dari tombol dengan `popoverTarget`. Browser yang mengurus
 * klik di luar, tombol Escape, dan mengembalikan fokus.
 */
export function Popup({
  state,
  anchor,
  width,
  label,
  onShown,
  children,
}: {
  state: ReturnType<typeof usePopup>;
  anchor: RefObject<HTMLElement | null>;
  width?: number;
  label: string;
  /** Dipanggil setelah kotaknya terlihat, misalnya untuk memindahkan fokus. */
  onShown: (popup: HTMLElement) => void;
  children: ReactNode;
}) {
  const { id, popup, isOpen, setIsOpen } = state;
  return (
    <div
      ref={popup}
      id={id}
      popover="auto"
      role="dialog"
      aria-label={label}
      className={popupStyle}
      onBeforeToggle={(event) => {
        if (event.newState !== "open" || !anchor.current) return;
        placePopup(event.currentTarget, anchor.current, width);
        // Isinya harus sudah ada saat kotaknya mulai terlihat.
        flushSync(() => setIsOpen(true));
      }}
      onToggle={(event) => {
        if (event.newState === "open") onShown(event.currentTarget);
        else setIsOpen(false);
      }}
      onKeyDown={(event) => {
        // Escape hanya menutup kotak ini, bukan panel di belakangnya.
        if (event.key === "Escape") event.stopPropagation();
      }}
    >
      {isOpen && children}
    </div>
  );
}

/** Menggulir daftar tanpa ikut menggulir halaman. */
export function reveal(list: HTMLElement, item: HTMLElement, isCentered = false) {
  const top = item.offsetTop;
  const bottom = top + item.offsetHeight;
  if (isCentered) {
    list.scrollTop = top - (list.clientHeight - item.offsetHeight) / 2;
  } else if (top < list.scrollTop) {
    list.scrollTop = top;
  } else if (bottom > list.scrollTop + list.clientHeight) {
    list.scrollTop = bottom - list.clientHeight;
  }
}
