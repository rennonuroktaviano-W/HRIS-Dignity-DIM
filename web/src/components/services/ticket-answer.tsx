"use client";

import { useState } from "react";
import {
  answerTicketAction,
  closeTicketAction,
} from "@/app/(admin)/layanan/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextAreaField } from "@/components/ui/field";
import { FilesField } from "@/components/ui/files-field";
import { Icon } from "@/components/ui/icon";
import { SaveBar } from "@/components/ui/save-bar";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

export function TicketAnswer({ id }: { id: number }) {
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState("");
  const [isClosing, setIsClosing] = useState(false);
  const answer = useServerAction(answerTicketAction, () => {
    setBody("");
    setFiles([]);
    setNote("Jawaban terkirim");
  });
  const close = useServerAction(closeTicketAction, () => setIsClosing(false));
  return (
    <form
      className="grid gap-4 border-t border-line pt-5"
      onSubmit={(event) => {
        event.preventDefault();
        setNote("");
        const form = new FormData();
        form.set("body", body);
        for (const file of files) form.append("files", file);
        answer.run(id, form);
      }}
    >
      <TextAreaField
        label="Jawaban"
        name="body"
        rows={3}
        maxLength={2000}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        required={files.length === 0}
      />
      <FilesField files={files} onChange={setFiles} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SaveBar
          label="Kirim jawaban"
          savedNote={note}
          isPending={answer.isPending}
          error={answer.error}
        />
        <button
          type="button"
          onClick={() => setIsClosing(true)}
          className={buttons.soft}
        >
          <Icon name="lock" size={20} />
          Kunci percakapan
        </button>
      </div>
      {isClosing && (
        <ConfirmDialog
          title="Kunci percakapan ini?"
          text="Karyawan dan HR tidak bisa membalas lagi, dan kuncinya tidak bisa dibuka. Isi percakapan tetap bisa dibaca."
          confirmLabel="Ya, kunci"
          isPending={close.isPending}
          error={close.error}
          onConfirm={() => close.run(id)}
          onClose={() => setIsClosing(false)}
        />
      )}
    </form>
  );
}
