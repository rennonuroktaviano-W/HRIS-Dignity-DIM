import type { OrgPerson } from "@/types/structure";

/** Nama yang melayang di atas wajah yang disorot atau dipilih. */
export function NameTip({
  person,
  at,
}: {
  person: OrgPerson | undefined;
  at: { x: number; y: number } | undefined;
}) {
  if (!person || !at) return null;
  return (
    <span
      key={person.id}
      aria-hidden="true"
      style={{ left: at.x, top: at.y - 24 }}
      className="pointer-events-none absolute z-10 w-max max-w-56 -translate-x-1/2 -translate-y-full rounded-2xl bg-content px-3.5 py-2 text-center text-white"
    >
      <b className="block text-sm leading-[18px]">{person.name}</b>
      <span className="block text-xs">{person.position}</span>
    </span>
  );
}
