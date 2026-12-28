export default function Loading() {
  return (
    <div role="status" className="grid gap-6">
      <span className="sr-only">Memuat</span>
      <div className="h-10 w-56 animate-pulse rounded-2xl bg-segment" />
      <div className="h-96 animate-pulse rounded-[26px] bg-white" />
    </div>
  );
}
