"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type View = { x: number; y: number; scale: number };
type Bounds = { left: number; width: number; height: number };

/** Tampilan awal tidak lebih kecil dari ini, supaya nama tetap terbaca. */
const READABLE_SCALE = 0.62;
const INTRO_MS = 500;
const MIN_SCALE = 0.12;
const MAX_SCALE = 2;
const clamp = (scale: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));

/** Geser, cubit, dan zoom untuk satu bidang gambar. */
export function usePanZoom(bounds: Bounds) {
  const stage = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const [view, setView] = useState<View | null>(null);
  const [isSmooth, setIsSmooth] = useState(false);
  const hasMoved = useRef(false);
  const introTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const fit = useCallback((minScale = MIN_SCALE) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box?.width) return;
    const scale = Math.min(
      1.1,
      Math.max(
        minScale,
        Math.min(
          (box.width - 56) / bounds.width,
          (box.height - 160) / bounds.height,
        ),
      ),
    );
    // Pohon yang lebih lebar dari layar dipusatkan di perusahaannya.
    const isWhole = bounds.width * scale <= box.width;
    const middle = isWhole ? bounds.left + bounds.width / 2 : 0;
    const overview = {
      scale,
      x: box.width / 2 - middle * scale,
      y: Math.max(84, (box.height - bounds.height * scale) / 2),
    };
    clearTimeout(introTimer.current);
    setView((old) => {
      if (old) return overview;
      // Pertama kali dibuka, kamera mulai dari dekat lalu mundur.
      introTimer.current = setTimeout(() => {
        setIsSmooth(true);
        setView(overview);
      }, INTRO_MS);
      return { scale: 1.7, x: box.width / 2, y: box.height / 2 - 90 };
    });
  }, [bounds.left, bounds.width, bounds.height]);

  // Ukuran layar berubah atau cabang dibuka: paskan lagi selama belum digeser.
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      if (!hasMoved.current) fit(READABLE_SCALE);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      clearTimeout(introTimer.current);
    };
  }, [fit]);

  const zoomAt = useCallback((factor: number, x: number, y: number) => {
    clearTimeout(introTimer.current);
    hasMoved.current = true;
    setView((old) => {
      if (!old) return old;
      const scale = clamp(old.scale * factor);
      const ratio = scale / old.scale;
      return { scale, x: x - (x - old.x) * ratio, y: y - (y - old.y) * ratio };
    });
  }, []);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    // React memasang onWheel secara pasif, jadi halaman ikut tergulir.
    const onWheel = (event: WheelEvent) => {
      if ((event.target as Element).closest("[data-fixed]")) return;
      event.preventDefault();
      const box = element.getBoundingClientRect();
      setIsSmooth(false);
      zoomAt(
        Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015)),
        event.clientX - box.left,
        event.clientY - box.top,
      );
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  function onPointerDown(event: React.PointerEvent) {
    if ((event.target as Element).closest("[data-fixed]")) return;
    if (event.button !== 0) return;
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
  }

  function onPointerMove(event: React.PointerEvent) {
    const start = pointers.current.get(event.pointerId);
    if (!start) return;
    const element = event.currentTarget;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!element.hasPointerCapture(event.pointerId)) {
      // Gerakan kecil masih dianggap klik pada kartu.
      if (Math.hypot(dx, dy) < 5) return;
      element.setPointerCapture(event.pointerId);
    }
    setIsSmooth(false);
    clearTimeout(introTimer.current);
    hasMoved.current = true;
    const others = [...pointers.current].filter(
      ([id]) => id !== event.pointerId,
    );
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (others.length > 0) {
      const [, other] = others[0];
      const box = element.getBoundingClientRect();
      const before = Math.hypot(start.x - other.x, start.y - other.y);
      const after = Math.hypot(
        event.clientX - other.x,
        event.clientY - other.y,
      );
      zoomAt(
        after / Math.max(1, before),
        (event.clientX + other.x) / 2 - box.left,
        (event.clientY + other.y) / 2 - box.top,
      );
      return;
    }
    setView((old) => old && { ...old, x: old.x + dx, y: old.y + dy });
  }

  function onPointerEnd(event: React.PointerEvent) {
    pointers.current.delete(event.pointerId);
  }

  return {
    stage,
    view,
    isSmooth,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onPointerLeave: onPointerEnd,
    },
    fitAll() {
      setIsSmooth(true);
      fit();
    },
    zoomBy(factor: number) {
      const box = stage.current!.getBoundingClientRect();
      setIsSmooth(true);
      zoomAt(factor, box.width / 2, box.height / 2);
    },
    /** Membawa satu titik ke tengah bagian yang tidak tertutup panel. */
    centerOn(x: number, y: number, hasPanel: boolean) {
      const box = stage.current!.getBoundingClientRect();
      const isWide = box.width >= 640;
      const width = hasPanel && isWide ? box.width - 356 : box.width;
      const height = hasPanel && !isWide ? box.height * 0.36 : box.height;
      clearTimeout(introTimer.current);
      setIsSmooth(true);
      hasMoved.current = true;
      setView((old) => {
        const scale = Math.max(old?.scale ?? 1, 0.8);
        return {
          scale,
          x: width / 2 - x * scale,
          y: height / 2 - y * scale,
        };
      });
    },
  };
}
