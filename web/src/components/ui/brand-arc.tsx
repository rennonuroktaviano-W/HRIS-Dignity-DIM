/** Bentuk huruf D dari logo. Hanya hiasan. */
export function BrandArc({
  className,
  light = "#0771d7",
  dark = "#0a4fc0",
}: {
  className: string;
  light?: string;
  dark?: string;
}) {
  return (
    <svg
      viewBox="0 0 252 218"
      aria-hidden="true"
      className={`pointer-events-none absolute ${className}`}
    >
      <path fill="#feac25" d="M42 2H120Q190 5 203 84Q170 35 30 56Z" />
      <path fill={light} d="M30 62Q55 56 87 56L64 183Q25 186 0 215Z" />
      <path
        fill={dark}
        d="M155 1Q252 0 252 90Q248 215 130 218L0 215Q25 186 64 184L130 183Q205 175 210 85Q205 30 155 1Z"
      />
    </svg>
  );
}
