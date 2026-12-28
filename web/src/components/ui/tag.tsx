const TONES = {
  success: "bg-success-soft text-success",
  neutral: "bg-neutral-soft text-neutral",
  brand: "bg-pale text-brand",
};

export function Tag({
  tone,
  children,
}: {
  tone: keyof typeof TONES;
  children: string;
}) {
  return (
    <span
      className={`inline-block rounded-[10px] px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
