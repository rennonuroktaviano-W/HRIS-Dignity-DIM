import { BrandArc } from "./brand-arc";

/** Tumpukan kartu yang sama dengan aplikasi karyawan. */
export function IdCard({ name, code }: { name: string; code: string }) {
  return (
    <div className="relative mx-auto h-44 w-[270px]">
      <div className="absolute inset-0 -translate-x-3 translate-y-2.5 -rotate-13 rounded-3xl border border-white/20 bg-steel/30" />
      <div className="absolute inset-0 translate-x-3 translate-y-1 rotate-10 rounded-3xl border border-white/20 bg-silver/30" />
      <div className="absolute inset-0 animate-float overflow-hidden rounded-3xl bg-slate">
        <BrandArc className="-top-9 -right-16 w-56 blur-md" />
        <p className="absolute top-5 left-5 text-sm font-semibold">
          Dignity HRIS
        </p>
        <div className="absolute inset-x-5 bottom-4">
          <p className="line-clamp-2 text-2xl leading-[30px] font-bold tracking-tight wrap-break-word">
            {name}
          </p>
          <p className="mt-0.5 truncate text-[13px] tracking-[0.12em] text-silver">
            {code}
          </p>
        </div>
      </div>
    </div>
  );
}
