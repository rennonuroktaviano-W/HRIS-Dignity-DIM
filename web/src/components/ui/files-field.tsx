"use client";

import { useRef, useState } from "react";
import type { Attachment } from "@/types/services";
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
  kept = [],
  onKeptChange,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  /** Lampiran yang sudah tersimpan dan tetap dipakai. */
  kept?: Attachment[];
  onKeptChange?: (kept: Attachment[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  function add(picked: File[]) {
    const next = [...files, ...picked];
    if (picked.some((file) => !TYPES.includes(file.type))) {
      setError("File harus berupa foto JPG, PNG, WebP, atau PDF.");
    } else if (picked.some((file) => file.size > MAX_MB * 1024 * 1024)) {
      setError(`Ukuran file paling besar ${MAX_MB} MB.`);
    } else if (kept.length + next.length > MAX_FILES) {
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
        {kept.map((file) => (
          <Chip
            key={`lama-${file.id}`}
            name={file.name ?? (file.isPdf ? "Lampiran" : "Foto")}
            size={file.size}
            href={`/lampiran/${file.id}`}
            onRemove={() => {
              setError("");
              onKeptChange?.(kept.filter(({ id }) => id !== file.id));
            }}
          />
        ))}
        {files.map((file, index) => (
          <Chip
            key={index}
            name={file.name}
            size={file.size}
            onRemove={() => {
              setError("");
              onChange(files.filter((_, other) => other !== index));
            }}
          />
        ))}
        {kept.length + files.length < MAX_FILES && (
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

function Chip({
  name,
  size,
  href,
  onRemove,
}: {
  name: string;
  size: number;
  /** Alamat file yang sudah tersimpan. */
  href?: string;
  onRemove: () => void;
}) {
  return (
    <span className="flex h-12 max-w-full min-w-0 animate-pop items-center gap-2 rounded-full bg-highlight-soft pr-1.5 pl-4 text-sm">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="max-w-48 truncate font-bold underline underline-offset-4"
        >
          {name}
        </a>
      ) : (
        <b className="max-w-48 truncate">{name}</b>
      )}
      <span className="text-muted">{fileSize(size)}</span>
      <button
        type="button"
        aria-label={`Lepas ${name}`}
        onClick={onRemove}
        className="grid size-9 shrink-0 rotate-45 place-items-center rounded-full transition hover:bg-tint"
      >
        <Icon name="plus" size={20} />
      </button>
    </span>
  );
}
