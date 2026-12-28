/** Kerangka abu-abu selama halaman pertama dimuat. */
export const Loading = () => (
  <div role="status" className="grid gap-6">
    <span className="sr-only">Memuat</span>
    <div className="h-11 w-56 animate-pulse rounded-full bg-tint" />
    <div className="h-96 animate-pulse rounded-[28px] bg-canvas" />
  </div>
);
