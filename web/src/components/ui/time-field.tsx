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
import { buttons } from "./styles";

const WIDTH = 232;
const pad = (value: number) => String(value).padStart(2, "0");

/** Jam dan menit dari dua daftar. Nilainya tetap HH:MM. */
export function TimeField({
  label,
  name,
  hint,
  value,
  defaultValue,
  required,
  onChange,
}: FieldProps & {
  value?: string;
  defaultValue?: string;
  required?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  const id = useId();
  const frame = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = usePopup(frame, WIDTH);
  const [inner, setInner] = useState(defaultValue?.slice(0, 5) ?? "");
  const { error, clearError, showInvalid } = useFieldError();
  const current = value ?? inner;
  const [hour, minute] = (current || "08:00").split(":").map(Number);
  const pick = (nextHour: number, nextMinute: number) =>
    changeValue(input.current!, `${pad(nextHour)}:${pad(nextMinute)}`);

  return (
    <Frame
      id={id}
      label={label}
      hint={hint}
      error={error}
      frameRef={frame}
      action={
        <span className="text-primary">
          <Icon name="clock" size={20} />
        </span>
      }
    >
      <input
        ref={input}
        type="time"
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
          className={current ? "" : "font-normal text-muted"}
        >
          {current ? current.replace(":", ".") : "Pilih jam"}
        </span>
      </button>
      <Popup
        state={popup}
        anchor={frame}
        width={WIDTH}
        label={label}
        onShown={(element) => {
          const lists = element.querySelectorAll<HTMLElement>("[role=listbox]");
          for (const list of lists) {
            reveal(
              list,
              list.querySelector<HTMLElement>("[aria-selected=true]")!,
              true,
            );
          }
          lists[0]?.focus();
        }}
      >
        <div className="flex min-h-0 gap-2">
          <Column
            label="Jam"
            count={24}
            value={hour}
            onPick={(next) => pick(next, minute)}
            onDone={popup.close}
          />
          <Column
            label="Menit"
            count={60}
            value={minute}
            onPick={(next) => pick(hour, next)}
            onDone={popup.close}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            if (!current) pick(hour, minute);
            popup.close();
          }}
          className={`${buttons.primary} mt-2 shrink-0`}
        >
          Pilih {pad(hour)}.{pad(minute)}
        </button>
      </Popup>
    </Frame>
  );
}

function Column({
  label,
  count,
  value,
  onPick,
  onDone,
}: {
  label: string;
  count: number;
  value: number;
  onPick: (value: number) => void;
  onDone: () => void;
}) {
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  function choose(next: number) {
    const wrapped = (next + count) % count;
    onPick(wrapped);
    reveal(list.current!, list.current!.children[wrapped] as HTMLElement, true);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      choose(value + (event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      onPick(value);
      onDone();
    } else if (/^\d$/.test(event.key)) {
      // Angka bisa langsung diketik, misalnya 3 lalu 0.
      const isContinued = event.timeStamp - typed.current.at < 900;
      const joined = (isContinued ? typed.current.text : "") + event.key;
      const text = Number(joined) < count ? joined.slice(-2) : event.key;
      typed.current = { text, at: event.timeStamp };
      choose(Number(text));
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p aria-hidden="true" className="py-1 text-center text-xs text-muted">
        {label}
      </p>
      <ul
        ref={list}
        role="listbox"
        tabIndex={0}
        aria-label={label}
        aria-activedescendant={`${id}-${value}`}
        onKeyDown={onKeyDown}
        className="relative thin-scroll max-h-56 min-h-0 overflow-y-auto overscroll-contain rounded-[14px] bg-field p-1 outline-none focus:ring-2 focus:ring-primary focus:ring-inset"
      >
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === value}
            onClick={() => choose(index)}
            className={`grid h-10 cursor-pointer place-items-center rounded-xl text-base ${
              index === value
                ? "bg-highlight font-bold text-content"
                : "font-medium hover:bg-tint"
            }`}
          >
            {pad(index)}
          </li>
        ))}
      </ul>
    </div>
  );
}
