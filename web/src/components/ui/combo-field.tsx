"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { changeValue } from "@/utils/native-input";
import { control, Frame, useFieldError, type FieldProps } from "./field";
import { placePopup, popupStyle, reveal, usePopup } from "./popup";

/** Isian bebas dengan saran dari daftar yang sudah ada. */
export function ComboField({
  label,
  name,
  hint,
  suggestions,
  defaultValue,
  maxLength,
  required,
  onText,
}: FieldProps & {
  suggestions: string[];
  defaultValue?: string;
  maxLength?: number;
  required?: boolean;
  /** Dipanggil setiap kali isinya berubah. */
  onText?: (value: string) => void;
}) {
  const id = useId();
  const frame = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const { id: listId, popup, isOpen, setIsOpen } = usePopup(frame);
  const [text, setText] = useState(defaultValue ?? "");
  // Semua saran tampil sampai pengguna mulai mengetik.
  const [isTyping, setIsTyping] = useState(false);
  const [active, setActive] = useState(-1);
  const { error, clearError, showInvalid } = useFieldError();
  const query = isTyping ? text.trim().toLowerCase() : "";
  const shown = suggestions.filter((item) =>
    item.toLowerCase().includes(query),
  );
  const isVisible = isOpen && shown.length > 0;

  useLayoutEffect(() => {
    const { current } = popup;
    if (!current || !frame.current) return;
    if (isVisible && !current.matches(":popover-open")) {
      placePopup(current, frame.current);
      current.showPopover();
    } else if (!isVisible && current.matches(":popover-open")) {
      current.hidePopover();
    }
  }, [isVisible, popup]);

  function open() {
    setIsTyping(false);
    setActive(-1);
    setIsOpen(true);
  }

  function pick(value: string) {
    changeValue(input.current!, value);
    setIsOpen(false);
  }

  function move(index: number) {
    const next = (index + shown.length) % shown.length;
    setActive(next);
    const item = popup.current?.firstElementChild?.children[next];
    if (item instanceof HTMLElement) reveal(item.parentElement!, item);
  }

  return (
    <Frame id={id} label={label} hint={hint} error={error} frameRef={frame}>
      <input
        ref={input}
        id={id}
        name={name}
        value={text}
        required={required}
        maxLength={maxLength}
        autoComplete="off"
        role="combobox"
        aria-expanded={isVisible}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          isVisible && active >= 0 ? `${id}-${active}` : undefined
        }
        aria-describedby={error || hint ? `${id}-hint` : undefined}
        aria-invalid={Boolean(error)}
        className={control}
        onInvalid={showInvalid}
        onFocus={open}
        onClick={() => !isOpen && open()}
        onBlur={() => setIsOpen(false)}
        onChange={(event) => {
          clearError();
          setText(event.target.value);
          onText?.(event.target.value);
          setIsTyping(true);
          setActive(-1);
          setIsOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!isOpen) open();
            else if (shown.length > 0) {
              const isDown = event.key === "ArrowDown";
              move(isDown ? active + 1 : Math.max(active, 0) - 1);
            }
          } else if (event.key === "Enter" && isVisible && shown[active]) {
            event.preventDefault();
            pick(shown[active]);
          } else if (event.key === "Escape" && isVisible) {
            event.preventDefault();
            event.stopPropagation();
            setIsOpen(false);
          }
        }}
      />
      <div ref={popup} popover="manual" className={popupStyle}>
        <ul
          id={listId}
          role="listbox"
          aria-label={`Saran ${label.toLowerCase()}`}
          // Fokus tetap di isian saat saran ditekan.
          onPointerDown={(event) => event.preventDefault()}
          onMouseDown={(event) => event.preventDefault()}
          className="relative thin-scroll max-h-64 min-h-0 overflow-y-auto overscroll-contain"
        >
          {isVisible &&
            shown.map((item, index) => (
              <li
                key={item}
                id={`${id}-${index}`}
                role="option"
                aria-selected={item === text}
                onPointerMove={() => setActive(index)}
                onClick={() => pick(item)}
                className={`flex min-h-11 cursor-pointer items-center rounded-[14px] px-3 py-2 text-[15px] leading-5 wrap-break-word ${
                  index === active ? "bg-tint" : ""
                } ${item === text ? "font-bold" : "font-medium"}`}
              >
                {item}
              </li>
            ))}
        </ul>
      </div>
    </Frame>
  );
}
