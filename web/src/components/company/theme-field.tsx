import { THEME_NAMES, THEMES, type ThemeName } from "@/utils/themes";

/** Pilihan warna aplikasi, dikirim sebagai `theme`. */
export function ThemeField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: ThemeName;
  onChange: (theme: ThemeName) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-display text-[21px] leading-7 font-bold">
        {label}
      </legend>
      <p className="mb-3.5 text-[15px] text-muted">{hint}</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-2.5">
        {THEME_NAMES.map((name) => (
          <label
            key={name}
            className="grid cursor-pointer justify-items-center gap-2 rounded-[24px] border-3 border-transparent bg-surface p-2.5 text-sm font-semibold transition hover:bg-tint has-checked:border-content has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name="theme"
              value={name}
              checked={value === name}
              onChange={() => onChange(name)}
              className="sr-only"
            />
            <span
              data-theme={name}
              aria-hidden="true"
              className="flex h-13 w-full overflow-hidden rounded-[16px]"
            >
              <span className="flex-1 bg-deep" />
              <span className="flex-1 bg-highlight" />
            </span>
            {THEMES[name]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
