"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { changeValue } from "@/utils/native-input";
import { control, Frame, useFieldError, type FieldProps } from "./field";
import { Icon } from "./icon";
import { Popup, reveal, usePopup } from "./popup";

export type SelectOption = { value: string | number; label: string };

/** Daftar sepanjang ini mendapat kotak pencarian. */
const SEARCHABLE = 8;

/**
 * Pilihan dengan tampilan Dignity. Kolom `select` aslinya tetap ada di
 * belakang, jadi formulir dan pemeriksaan wajib isi bekerja seperti biasa.
 */
export function SelectField({
  label,
  name,
  hint,
  options,
  placeholder,
  value,
  defaultValue,
  required,
  hasSearch,
  onChange,
}: FieldProps & {
  options: SelectOption[];
  /** Tampil selama belum ada yang dipilih. */
  placeholder?: string;
  value?: string | number;
  defaultValue?: string | number;
  required?: boolean;
  /** Kotak pencariannya selalu ada, juga di daftar pendek. */
  hasSearch?: boolean;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
}) {
  const id = useId();
  const frame = useRef<HTMLDivElement>(null);
  const select = useRef<HTMLSelectElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = usePopup(frame);
  const [inner, setInner] = useState(
    String(defaultValue ?? (placeholder ? "" : (options[0]?.value ?? ""))),
  );
  const { error, clearError, showInvalid } = useFieldError();
  const current = value === undefined ? inner : String(value);
  const selected = options.find((option) => String(option.value) === current);

  return (
    <Frame
      id={id}
      label={label}
      hint={hint}
      error={error}
      frameRef={frame}
      action={
        <span
          className={`text-primary transition-transform ${popup.isOpen ? "rotate-180" : ""}`}
        >
          <Icon name="chevron" size={20} />
        </span>
      }
    >
      <select
        ref={select}
        name={name}
        value={current}
        required={required}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-0"
        onInvalid={(event) => showInvalid(event, trigger.current)}
        onChange={(event) => {
          clearError();
          setInner(event.target.value);
          onChange?.(event);
        }}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button
        ref={trigger}
        id={id}
        type="button"
        popoverTarget={popup.id}
        aria-haspopup="listbox"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-describedby={error || hint ? `${id}-hint` : undefined}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          event.currentTarget.click();
        }}
        // Seluruh kotak bisa ditekan, bukan hanya tulisannya.
        className={`${control} cursor-pointer after:absolute after:inset-0`}
      >
        <span
          id={`${id}-value`}
          className={`block truncate ${selected ? "" : "font-normal text-muted"}`}
        >
          {selected?.label ?? placeholder ?? "Pilih"}
        </span>
      </button>
      <Popup
        state={popup}
        anchor={frame}
        label={label}
        onShown={(element) => {
          const list = element.querySelector<HTMLElement>("[role=listbox]")!;
          const item = list.querySelector<HTMLElement>("[aria-selected=true]");
          if (item) reveal(list, item, true);
          // Di HP, papan ketik tidak langsung menutupi daftarnya.
          const isTouch = window.matchMedia("(pointer: coarse)").matches;
          const search = element.querySelector("input");
          (search && !isTouch ? search : list).focus();
        }}
      >
        <Options
          label={label}
          options={options}
          current={current}
          hasSearch={hasSearch ?? options.length > SEARCHABLE}
          onPick={(picked) => {
            if (picked !== current) changeValue(select.current!, picked);
            popup.close();
          }}
        />
      </Popup>
    </Frame>
  );
}

function Options({
  label,
  options,
  current,
  hasSearch,
  onPick,
}: {
  label: string;
  options: SelectOption[];
  current: string;
  hasSearch: boolean;
  onPick: (value: string) => void;
}) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [search, setSearch] = useState("");
  const [active, setActive] = useState(() =>
    Math.max(
      0,
      options.findIndex((option) => String(option.value) === current),
    ),
  );
  const query = search.trim().toLowerCase();
  const shown = options.filter((option) =>
    option.label.toLowerCase().includes(query),
  );
  const activeId = shown[active] && `${id}-${active}`;

  function move(index: number) {
    const next = Math.max(0, Math.min(shown.length - 1, index));
    setActive(next);
    const item = list.current?.children[next];
    if (item instanceof HTMLElement) reveal(list.current!, item);
  }

  /** Mengetik huruf langsung melompat, seperti pilihan bawaan. */
  function jump(event: KeyboardEvent) {
    const isContinued = event.timeStamp - typed.current.at < 700;
    const text = (isContinued ? typed.current.text : "") + event.key;
    typed.current = { text, at: event.timeStamp };
    const index = shown.findIndex((option) =>
      option.label.toLowerCase().startsWith(text.toLowerCase()),
    );
    if (index >= 0) move(index);
  }

  function onKeyDown(event: KeyboardEvent) {
    const isSearching = event.target instanceof HTMLInputElement;
    const steps: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowUp: active - 1,
      PageDown: active + 6,
      PageUp: active - 6,
      ...(!isSearching && { Home: 0, End: shown.length - 1 }),
    };
    if (event.key in steps) {
      event.preventDefault();
      move(steps[event.key]);
    } else if (event.key === "Enter" || (event.key === " " && !isSearching)) {
      event.preventDefault();
      if (shown[active]) onPick(String(shown[active].value));
    } else if (!isSearching && event.key.length === 1) {
      jump(event);
    }
  }

  return (
    <div onKeyDown={onKeyDown} className="flex min-h-0 flex-col">
      {hasSearch && (
        <label className="mb-2 flex h-11 shrink-0 items-center gap-2.5 rounded-[14px] bg-field px-3 text-muted focus-within:ring-2 focus-within:ring-primary">
          <Icon name="search" size={18} />
          <input
            type="search"
            role="combobox"
            aria-label={`Cari ${label.toLowerCase()}`}
            aria-expanded="true"
            aria-controls={id}
            aria-activedescendant={activeId}
            placeholder="Cari"
            autoComplete="off"
            value={search}
            onChange={(event) => {
              // Mencari belum mengubah isi formulir.
              event.stopPropagation();
              setSearch(event.target.value);
              setActive(0);
            }}
            className="min-w-0 flex-1 bg-transparent text-[15px] text-content outline-none placeholder:text-muted"
          />
        </label>
      )}
      <ul
        ref={list}
        id={id}
        role="listbox"
        tabIndex={-1}
        aria-label={label}
        aria-activedescendant={activeId}
        className="relative thin-scroll max-h-72 min-h-0 overflow-y-auto overscroll-contain outline-none"
      >
        {shown.map((option, index) => {
          const isSelected = String(option.value) === current;
          return (
            <li
              key={option.value}
              id={`${id}-${index}`}
              role="option"
              aria-selected={isSelected}
              onPointerMove={() => setActive(index)}
              onClick={() => onPick(String(option.value))}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-[14px] px-3 py-2 text-[15px] leading-5 ${
                index === active ? "bg-tint" : ""
              } ${isSelected ? "font-bold" : "font-medium"}`}
            >
              <span className="min-w-0 flex-1 wrap-break-word">
                {option.label}
              </span>
              {isSelected && <Icon name="check" size={18} />}
            </li>
          );
        })}
      </ul>
      {shown.length === 0 && (
        <p className="px-3 py-3 text-sm text-muted">Tidak ada yang cocok.</p>
      )}
    </div>
  );
}
