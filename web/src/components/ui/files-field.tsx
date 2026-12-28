"use client";

import { useRef, useState } from "react";
import { fileSize } from "@/utils/format";
import { Icon } from "./icon";
import { buttons } from "./styles";

const MAX_FILES = 3;
const MAX_MB = 8;
const TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

/** Memilih beberapa foto atau PDF sebagai lampiran. */
export function FilesField({
  files,
  onChange,
}: {
  files: File[];
  onChange: (files: File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  function add(picked: File[]) {
    const next = [...files, ...picked];
    if (picked.some((file) => !TYPES.includes(file.type))) {
      setError("File harus berupa foto JPG, PNG, WebP, atau PDF.");
    } else if (picked.some((file) => file.size > MAX_MB * 1024 * 1024)) {
      setError(`Ukuran file paling besar ${MAX_MB} MB.`);
    } else if (next.length > MAX_FILES) {
      setError(`Lampiran paling banyak ${MAX_FILES} file.`);
    } else {
      setError("");
      onChange(next);
    }
  }

  return (
    <div className="grid gap-2">
      <input
        ref={input}
        type="file"
        multiple
        accept={TYPES.join(",")}
        aria-label="File lampiran"
        className="hidden"
        onChange={(event) => {
          const picked = [...(event.target.files ?? [])];
          event.target.value = "";
          add(picked);
        }}
      />
      <div className="flex flex-wrap gap-2">
        {files.map((file, index) => (
          <span
            key={index}
            className="flex h-12 max-w-full min-w-0 animate-pop items-center gap-2 rounded-full bg-highlight-soft pr-1.5 pl-4 text-sm"
          >
            <b className="max-w-48 truncate">{file.name}</b>
            <span className="text-muted">{fileSize(file.size)}</span>
            <button
              type="button"
              aria-label={`Lepas ${file.name}`}
              onClick={() => {
                setError("");
                onChange(files.filter((_, other) => other !== index));
              }}
              className="grid size-9 shrink-0 rotate-45 place-items-center rounded-full transition hover:bg-tint"
            >
              <Icon name="plus" size={20} />
            </button>
          </span>
        ))}
        {files.length < MAX_FILES && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className={buttons.soft}
          >
            <Icon name="clip" size={20} />
            Lampirkan file
          </button>
        )}
      </div>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}
