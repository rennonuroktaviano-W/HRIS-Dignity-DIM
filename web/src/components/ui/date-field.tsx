"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { flushSync } from "react-dom";
import {
  addDays,
  addMonths,
  clampDate,
  localToday,
  monthGrid,
  weekday,
} from "@/utils/calendar";
import { longDate, longMonth } from "@/utils/format";
import { changeValue } from "@/utils/native-input";
import { control, Frame, useFieldError, type FieldProps } from "./field";
import { Icon } from "./icon";
import { Popup, usePopup } from "./popup";

const WIDTH = 328;
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const YEARS_SHOWN = 12;

type DateProps = {
  label: string;
  name: string;
  value?: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  required?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

function useDate({ value, defaultValue, onChange }: DateProps) {
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [inner, setInner] = useState(defaultValue ?? "");
  const { error, clearError, showInvalid } = useFieldError();
  return {
    input,
    trigger,
    error,
    current: value ?? inner,
    native: {
      onInvalid: (event: React.InvalidEvent<HTMLInputElement>) =>
        showInvalid(event, trigger.current),
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        clearError();
        setInner(event.target.value);
        onChange?.(event);
      },
    },
  };
}

/** Tanggal dengan kalender sendiri. Nilainya tetap YYYY-MM-DD. */
export function DateField({
  hint,
  isCompact = false,
  ...props
}: DateProps &
  FieldProps & {
    /** Satu baris tanpa label, untuk saringan di atas daftar. */
    isCompact?: boolean;
  }) {
  const { label, name, min, max, required } = props;
  const id = useId();
  const frame = useRef<HTMLDivElement>(null);
  const popup = usePopup(frame, WIDTH);
  const { input, trigger, error, current, native } = useDate(props);

  const content = (
    <>
      <input
        ref={input}
        type="date"
        name={name}
        value={current}
        min={min}
        max={max}
        required={required}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-0"
        {...native}
      />
      <button
        ref={trigger}
        id={id}
        type="button"
        popoverTarget={popup.id}
        aria-haspopup="dialog"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-describedby={error || hint ? `${id}-hint` : undefined}
        className={`${control} cursor-pointer after:absolute after:inset-0`}
      >
        <span
          id={`${id}-value`}
          className={`block truncate ${current ? "" : "font-normal text-muted"}`}
        >
          {current ? longDate(current) : "Pilih tanggal"}
        </span>
      </button>
      <Popup
        state={popup}
        anchor={frame}
        width={WIDTH}
        label={label}
        onShown={(element) =>
          element
            .querySelector<HTMLElement>("[data-date][tabindex='0']")
            ?.focus()
        }
      >
        <Calendar
          current={current}
          min={min}
          max={max}
          canClear={!required && current !== ""}
          onPick={(date) => {
            if (date !== current) changeValue(input.current!, date);
            popup.close();
          }}
        />
      </Popup>
    </>
  );

  if (isCompact) {
    return (
      <div
        ref={frame}
        className="relative flex h-12 items-center gap-2.5 rounded-2xl bg-field px-4 focus-within:ring-2 focus-within:ring-primary"
      >
        <span className="text-primary">
          <Icon name="calendar" size={20} />
        </span>
        <span id={`${id}-label`} className="sr-only">
          {label}
        </span>
        <div>{content}</div>
      </div>
    );
  }
  return (
    <Frame
      id={id}
      label={label}
      hint={hint}
      error={error}
      frameRef={frame}
      action={
        <span className="text-primary">
          <Icon name="calendar" size={20} />
        </span>
      }
    >
      {content}
    </Frame>
  );
}

const cell =
  "grid h-10 place-items-center rounded-xl text-[15px] transition-colors disabled:cursor-not-allowed disabled:opacity-30";
const arrow =
  "grid size-10 place-items-center rounded-xl text-primary hover:bg-tint disabled:opacity-30";
const footer =
  "h-10 rounded-xl px-3 text-sm font-semibold text-primary hover:bg-tint disabled:opacity-30";

function Calendar({
  current,
  min,
  max,
  canClear,
  onPick,
}: {
  current: string;
  min?: string;
  max?: string;
  canClear: boolean;
  onPick: (date: string) => void;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const [today] = useState(localToday);
  // Tanggal yang sedang disorot. Bulan yang tampil mengikutinya.
  const [active, setActive] = useState(() =>
    clampDate(current || today, min, max),
  );
  const [view, setView] = useState<"days" | "months" | "years">("days");
  const month = active.slice(0, 7);
  const year = Number(active.slice(0, 4));
  const firstYear = year - (year % YEARS_SHOWN);
  const isOut = (date: string) => clampDate(date, min, max) !== date;
  const go = (date: string) => setActive(clampDate(date, min, max));

  // Satu langkah panah: sebulan, setahun, atau satu halaman tahun.
  const step = { days: 1, months: 12, years: 12 * YEARS_SHOWN }[view];
  const start = {
    days: `${month}-01`,
    months: `${year}-01-01`,
    years: `${firstYear}-01-01`,
  }[view];
  const title = {
    days: longMonth(month),
    months: String(year),
    years: `${firstYear} sampai ${firstYear + YEARS_SHOWN - 1}`,
  }[view];

  function onKeyDown(event: KeyboardEvent) {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(active, -1),
      ArrowRight: () => addDays(active, 1),
      ArrowUp: () => addDays(active, -7),
      ArrowDown: () => addDays(active, 7),
      Home: () => addDays(active, -weekday(active)),
      End: () => addDays(active, 6 - weekday(active)),
      PageUp: () => addMonths(active, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(active, event.shiftKey ? 12 : 1),
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    flushSync(() => go(next()));
    grid.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus();
  }

  return (
    <div className="grid gap-1 overflow-y-auto p-1">
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Sebelumnya"
          disabled={isOut(addDays(start, -1))}
          onClick={() => go(addMonths(active, -step))}
          className={arrow}
        >
          <Icon name="back" size={18} />
        </button>
        <button
          type="button"
          aria-live="polite"
          disabled={view === "years"}
          onClick={() => setView(view === "days" ? "months" : "years")}
          className="h-10 flex-1 rounded-xl font-bold enabled:hover:bg-tint"
        >
          {title}
        </button>
        <button
          type="button"
          aria-label="Berikutnya"
          disabled={isOut(addMonths(start, step))}
          onClick={() => go(addMonths(active, step))}
          className={`${arrow} rotate-180`}
        >
          <Icon name="back" size={18} />
        </button>
      </div>

      {view === "days" && (
        <>
          <div
            aria-hidden="true"
            className="grid grid-cols-7 text-center text-xs leading-7 text-muted"
          >
            {DAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div
            ref={grid}
            role="group"
            aria-label={title}
            onKeyDown={onKeyDown}
            className="grid grid-cols-7"
          >
            {monthGrid(active).map((date, index) => {
              const isSelected = date === current;
              const isOther = !date.startsWith(month);
              return (
                <button
                  key={date}
                  type="button"
                  data-date={date}
                  tabIndex={date === active ? 0 : -1}
                  aria-label={longDate(date, true)}
                  aria-pressed={isSelected}
                  aria-current={date === today ? "date" : undefined}
                  disabled={isOut(date)}
                  onClick={() => onPick(date)}
                  className={`${cell} ${
                    isSelected
                      ? "bg-highlight font-bold text-content"
                      : `enabled:hover:bg-tint ${date === today ? "font-bold ring-2 ring-primary ring-inset" : "font-medium"} ${
                          isOther
                            ? "text-muted opacity-50"
                            : index % 7 === 6
                              ? "text-danger"
                              : ""
                        }`
                  }`}
                >
                  {Number(date.slice(8))}
                </button>
              );
            })}
          </div>
        </>
      )}

      {view !== "days" && (
        <div role="group" aria-label={title} className="grid grid-cols-3 gap-1">
          {Array.from({ length: 12 }, (_, index) => {
            const isMonths = view === "months";
            const date = isMonths
              ? addMonths(active, index + 1 - Number(active.slice(5, 7)))
              : addMonths(active, (firstYear + index - year) * 12);
            const size = isMonths ? 7 : 4;
            const text = date.slice(0, size);
            const isEmpty =
              (min !== undefined && text < min.slice(0, size)) ||
              (max !== undefined && text > max.slice(0, size));
            const isSelected = current.slice(0, size) === text;
            return (
              <button
                key={text}
                type="button"
                disabled={isEmpty}
                aria-pressed={isSelected}
                onClick={() => {
                  go(date);
                  setView(isMonths ? "days" : "months");
                }}
                className={`${cell} h-14 ${
                  isSelected
                    ? "bg-highlight font-bold text-content"
                    : "font-semibold enabled:hover:bg-tint"
                }`}
              >
                {isMonths ? longMonth(text).split(" ")[0] : text}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex justify-between border-t border-line pt-1">
        <button
          type="button"
          disabled={isOut(today)}
          onClick={() => onPick(today)}
          className={footer}
        >
          Hari ini
        </button>
        {canClear && (
          <button type="button" onClick={() => onPick("")} className={footer}>
            Kosongkan
          </button>
        )}
      </div>
    </div>
  );
}
