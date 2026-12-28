/** Letak di dalam lembar halaman, dihitung dari sudut kiri atasnya. */
type Box = { top: number; right: number; bottom: number; left: number };

/** Asal setiap halaman yang pernah dibuka, supaya bisa ditutup ke sana lagi. */
const origins = new Map<string, Box>();

const PICTURE = "opened-picture";

/** Mencatat tautan yang diklik untuk animasi `page-open` dan `page-close`. */
export function rememberOrigin(link: HTMLAnchorElement, isClosing: boolean) {
  const stage = document.querySelector("[data-stage]");
  if (!stage) return;
  const frame = stage.getBoundingClientRect();
  if (isClosing) {
    const box = origins.get(location.pathname) ?? middle(frame);
    apply({
      ...box,
      // Lembar lama tetap di posisi gulirnya saat halaman baru mulai dari atas.
      top: box.top + window.scrollY,
      bottom: box.bottom + window.scrollY,
    });
    return;
  }
  const rect = link.getBoundingClientRect();
  const clampX = (x: number) => Math.min(frame.width, Math.max(0, x));
  // Halaman baru selalu mulai dari atas, jadi dihitung terhadap layar.
  const top = frame.top + window.scrollY;
  const box = {
    top: Math.max(0, rect.top - top),
    right: clampX(rect.right - frame.left),
    bottom: Math.max(0, rect.bottom - top),
    left: clampX(rect.left - frame.left),
  };
  origins.set(new URL(link.href).pathname, box);
  apply(box);

  // Foto di baris ini berpindah ke foto besar di halaman tujuan.
  for (const old of document.querySelectorAll<HTMLElement>("[data-picture]")) {
    old.style.viewTransitionName = "";
  }
  const picture = link.querySelector<HTMLElement>("[data-picture]");
  if (picture) picture.style.viewTransitionName = PICTURE;
}

const middle = (frame: DOMRect): Box => ({
  top: 120,
  right: frame.width / 2 + 60,
  bottom: 200,
  left: frame.width / 2 - 60,
});

function apply(box: Box) {
  const { style } = document.documentElement;
  for (const [side, value] of Object.entries(box)) {
    style.setProperty(`--from-${side}`, `${value}px`);
  }
  style.setProperty("--old-scroll", `${-window.scrollY}px`);
}
