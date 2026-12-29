import { useEffect, useRef } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import Link from "@/components/ui/link";

export type NavChild = {
  href: string;
  label: string;
  icon: IconName;
  waiting?: number;
};

/** Halaman itu sendiri atau halaman di dalamnya. */
export const isOnPage = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

/** Jarak antara munculnya satu akar dan akar berikutnya. */
const STEP_MS = 55;

/** Isi satu menu, tergantung di akar yang tumbuh dari menu itu. */
export function NavRoots({
  items,
  isOpen,
  pathname,
}: {
  items: NavChild[];
  isOpen: boolean;
  pathname: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const isFirst = useRef(true);

  useEffect(() => {
    const wasFirst = isFirst.current;
    isFirst.current = false;
    if (!isOpen || wasFirst) return;
    // Di layar pendek, akar paling bawah bisa berada di luar menu.
    const timer = setTimeout(
      () =>
        box.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
      240,
    );
    return () => clearTimeout(timer);
  }, [isOpen]);

  return (
    <div
      ref={box}
      inert={!isOpen}
      className={`hidden transition-[grid-template-rows] duration-300 lg:grid ${
        isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      }`}
    >
      <ul className="overflow-hidden">
        {items.map(({ href, label, icon, waiting = 0 }, index) => {
          const isActive = isOnPage(pathname, href);
          const delay = { animationDelay: `${index * STEP_MS}ms` };
          return (
            <li key={href} className="relative pl-12">
              <Root
                isLast={index === items.length - 1}
                isActive={isActive}
                className={isOpen ? "animate-root" : ""}
                delay={delay}
              />
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                style={isOpen ? delay : undefined}
                className={`flex h-10 items-center gap-2.5 rounded-[14px] px-2.5 text-[14px] transition ${
                  isOpen ? "animate-rise" : ""
                } ${
                  isActive
                    ? "bg-highlight font-bold text-content"
                    : "font-semibold text-muted hover:bg-tint hover:text-content"
                }`}
              >
                <Icon name={icon} size={18} />
                <span className="truncate">{label}</span>
                {waiting > 0 && (
                  <span
                    className={`ml-auto min-w-5 rounded-full px-1.5 text-center text-xs leading-5 font-bold ${
                      isActive
                        ? "bg-deep text-white"
                        : "bg-highlight text-content"
                    }`}
                  >
                    {waiting}
                    <span className="sr-only"> menunggu keputusan</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Satu akar: batangnya terus ke bawah, cabangnya melengkung ke menu. */
function Root({
  isLast,
  isActive,
  className,
  delay,
}: {
  isLast: boolean;
  isActive: boolean;
  className: string;
  delay: { animationDelay: string };
}) {
  return (
    <svg
      viewBox="0 0 28 40"
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      className="absolute top-0 left-6 h-10 w-7"
    >
      {!isLast && (
        <path
          d="M1 0V40"
          pathLength={1}
          className={`stroke-line ${className}`}
          style={delay}
        />
      )}
      <path
        d="M1 0V8C1 16 6 20 13 20H18"
        pathLength={1}
        className={`${isActive ? "stroke-primary" : "stroke-line"} ${className}`}
        style={delay}
      />
      <circle
        cx={21}
        cy={20}
        r={3}
        className={isActive ? "fill-primary" : "fill-line"}
      />
    </svg>
  );
}
