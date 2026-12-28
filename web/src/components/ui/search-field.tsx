import { Icon } from "./icon";

export function SearchField({ label, value }: { label: string; value: string }) {
  return (
    <label className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-field px-4 text-muted focus-within:ring-2 focus-within:ring-primary sm:max-w-sm">
      <Icon name="search" size={20} />
      <input
        key={value}
        type="search"
        name="cari"
        defaultValue={value}
        aria-label={label}
        placeholder={label}
        className="min-w-0 flex-1 bg-transparent text-base text-content outline-none placeholder:text-muted"
      />
    </label>
  );
}
