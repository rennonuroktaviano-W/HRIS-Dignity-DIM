import { CountUp } from "@/components/ui/count-up";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import type { servicesOverview } from "@/lib/server/admin/services";
import { longMonth } from "@/utils/format";
import { SERVICES, type ServiceKey } from "@/utils/services";
import { ProgressBar } from "./progress-bar";

type Overview = Awaited<ReturnType<typeof servicesOverview>>;
type Fact = {
  value: number;
  /** Penjelasan angkanya. */
  text: string;
  /** Perlu dikerjakan HR, jadi kartunya menonjol. */
  isWaiting?: boolean;
  /** Bagian yang sudah selesai, dalam persen. */
  percent?: number;
};

function factsOf({
  today,
  pending,
  counts,
}: Overview): Record<ServiceKey, Fact> {
  const { employees, payslips, documents, plans } = counts;
  const share = (done: number) =>
    employees ? Math.round((done / employees) * 100) : 0;
  const waiting = (value: number, some: string, none: string): Fact => ({
    value,
    text: value > 0 ? some : none,
    isWaiting: value > 0,
  });
  return {
    ticket: waiting(pending.ticket, "perlu dijawab", "semua sudah dijawab"),
    medical: waiting(
      pending.medical,
      "klaim menunggu",
      "tidak ada yang menunggu",
    ),
    payslip: {
      value: payslips,
      text: `dari ${employees} slip ${longMonth(today.slice(0, 7))} sudah terbit`,
      percent: share(payslips),
    },
    document: {
      value: documents,
      text: `dari ${employees} karyawan sudah lengkap`,
      percent: share(documents),
    },
    plan: { value: plans, text: "plan untuk hari ini" },
    performance: waiting(
      pending.performance,
      "hasil kerja menunggu",
      "tidak ada yang menunggu",
    ),
  };
}

/** Pintu ke semua layanan, dengan angka yang perlu diketahui HR. */
export function ServiceCards({ overview }: { overview: Overview }) {
  const facts = factsOf(overview);
  return (
    <ul className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {SERVICES.map(({ key, href, label, icon, about }) => {
        const { value, text, isWaiting, percent } = facts[key];
        return (
          <li key={key}>
            <Link
              href={href}
              className={`group flex h-full flex-col gap-6 rounded-[28px] p-5 transition active:scale-[0.98] ${
                isWaiting
                  ? "bg-deep text-white hover:bg-deep-light"
                  : "bg-canvas hover:bg-tint"
              }`}
            >
              <span className="flex items-start gap-3.5">
                <span
                  className={`grid size-13 shrink-0 place-items-center rounded-[18px] ${
                    isWaiting
                      ? "bg-highlight text-content"
                      : "bg-surface text-primary"
                  }`}
                >
                  <Icon name={icon} size={26} />
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block font-display text-[21px] leading-7">
                    {label}
                  </b>
                  <span
                    className={`block text-[14px] leading-5 ${isWaiting ? "text-on-deep" : "text-muted"}`}
                  >
                    {about}
                  </span>
                </span>
                <span
                  className={`transition-transform group-hover:translate-x-1 ${isWaiting ? "text-highlight" : "text-muted"}`}
                >
                  <Icon name="arrow" size={20} />
                </span>
              </span>
              <span className="mt-auto grid gap-3">
                <span className="flex items-baseline gap-2.5">
                  <span className="font-display text-[40px] leading-none font-bold">
                    <CountUp value={value} />
                  </span>
                  <span
                    className={`text-[15px] ${isWaiting ? "text-on-deep" : "text-muted"}`}
                  >
                    {text}
                  </span>
                </span>
                {percent !== undefined && <ProgressBar percent={percent} />}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
