import { Icon, type IconName } from "@/components/ui/icon";
import { STRUCTURE_MODES, type StructureMode } from "@/utils/structure-mode";

const LOOKS: Record<StructureMode, { label: string; icon: IconName }> = {
  pohon: { label: "Pohon", icon: "leaf" },
  kota: { label: "Kota", icon: "building" },
  orbit: { label: "Orbit", icon: "orbit" },
};

export function ModeSwitch({
  value,
  onChange,
}: {
  value: StructureMode;
  onChange: (mode: StructureMode) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Mode tampilan struktur"
      className="flex w-full rounded-full bg-canvas p-1 sm:w-auto"
    >
      {STRUCTURE_MODES.map((mode) => (
        <button
          key={mode}
          type="button"
          aria-pressed={mode === value}
          onClick={() => onChange(mode)}
          className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[15px] transition active:scale-[0.94] sm:flex-none ${
            mode === value
              ? "animate-pill bg-highlight font-bold"
              : "font-semibold text-muted hover:text-content"
          }`}
        >
          <Icon name={LOOKS[mode].icon} size={20} />
          {LOOKS[mode].label}
        </button>
      ))}
    </div>
  );
}
