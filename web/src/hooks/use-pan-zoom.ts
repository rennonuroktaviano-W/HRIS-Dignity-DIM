"use client";

import { useCallback, useEffect, useRef } from "react";

type View = { x: number; y: number; scale: number };
type Bounds = { left: number; width: number; height: number };

const MIN_SCALE = 0.12;
const MAX_SCALE = 2;
const REST_MS = 180;
const SMOOTH = "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)";
const clamp = (scale: number) =>
  Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));

/**
 * Geser, cubit, dan zoom untuk satu bidang gambar. Posisinya ditulis langsung
 * ke elemen tanpa render ulang React, supaya tetap lancar di pohon besar.
 * Tampilan awal tidak lebih kecil dari `readableScale`, supaya tetap terbaca.
 */
export function usePanZoom(bounds: Bounds, readableScale = 0.62) {
  const stage = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ x: 0, y: 0, scale: 1 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const hasMoved = useRef(false);
  const restTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback((next: View, isSmooth: boolean) => {
    const element = layer.current;
    if (!element) return;
    view.current = next;
    element.style.transition = isSmooth ? SMOOTH : "none";
    element.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`;
    element.style.visibility = "visible";
    // Selama bergerak cukup menggeser gambarnya. Setelah diam, digambar tajam.
    element.style.willChange = "transform";
    clearTimeout(restTimer.current);
    restTimer.current = setTimeout(
      () => {
        element.style.willChange = "auto";
      },
      isSmooth ? 450 + REST_MS : REST_MS,
    );
  }, []);

  /** Posisi yang sedang terlihat, juga saat gerakan halus belum selesai. */
  const current = useCallback((): View => {
    const element = layer.current;
    if (!element || element.style.transition === "none") return view.current;
    const matrix = new DOMMatrix(getComputedStyle(element).transform);
    return { x: matrix.e, y: matrix.f, scale: matrix.a };
  }, []);

  const fit = useCallback(
    (minScale: number, isSmooth: boolean) => {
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
      show(
        {
          scale,
          x: box.width / 2 - middle * scale,
          y: Math.max(84, (box.height - bounds.height * scale) / 2),
        },
        isSmooth,
      );
    },
    [bounds.left, bounds.width, bounds.height, show],
  );

  // Ukuran layar atau pohon berubah: paskan lagi selama belum digeser.
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      if (!hasMoved.current) fit(readableScale, false);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [fit, readableScale]);

  useEffect(() => () => clearTimeout(restTimer.current), []);

  const zoomAt = useCallback(
    (factor: number, x: number, y: number, isSmooth: boolean) => {
      hasMoved.current = true;
      const old = current();
      const scale = clamp(old.scale * factor);
      const ratio = scale / old.scale;
      show(
        { scale, x: x - (x - old.x) * ratio, y: y - (y - old.y) * ratio },
        isSmooth,
      );
    },
    [current, show],
  );

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    // React memasang onWheel secara pasif, jadi halaman ikut tergulir.
    const onWheel = (event: WheelEvent) => {
      if ((event.target as Element).closest("[data-fixed]")) return;
      event.preventDefault();
      const box = element.getBoundingClientRect();
      zoomAt(
        Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015)),
        event.clientX - box.left,
        event.clientY - box.top,
        false,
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
    hasMoved.current = true;
    const other = [...pointers.current].find(
      ([id]) => id !== event.pointerId,
    )?.[1];
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (other) {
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
        false,
      );
      return;
    }
    const old = current();
    show({ ...old, x: old.x + dx, y: old.y + dy }, false);
  }

  function onPointerEnd(event: React.PointerEvent) {
    pointers.current.delete(event.pointerId);
  }

  /** Membawa satu titik ke tengah bagian yang tidak tertutup panel. */
  const centerOn = useCallback(
    (x: number, y: number, hasPanel: boolean, minScale = 0.8) => {
      const box = stage.current?.getBoundingClientRect();
      if (!box) return;
      const isWide = box.width >= 640;
      const width = hasPanel && isWide ? box.width - 356 : box.width;
      const height = hasPanel && !isWide ? box.height * 0.36 : box.height;
      const scale = Math.max(view.current.scale, minScale);
      hasMoved.current = true;
      show(
        { scale, x: width / 2 - x * scale, y: height / 2 - y * scale },
        true,
      );
    },
    [show],
  );

  return {
    stage,
    layer,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onPointerLeave: onPointerEnd,
    },
    fitAll: () => fit(MIN_SCALE, true),
    zoomBy(factor: number) {
      const box = stage.current!.getBoundingClientRect();
      zoomAt(factor, box.width / 2, box.height / 2, true);
    },
    centerOn,
  };
}
