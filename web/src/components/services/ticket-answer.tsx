"use client";

import { useState } from "react";
import {
  answerTicketAction,
  closeTicketAction,
} from "@/app/(admin)/layanan/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextAreaField } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { buttons } from "@/components/ui/styles";
import { useServerAction } from "@/hooks/use-server-action";

export function TicketAnswer({ id }: { id: number }) {
  const [body, setBody] = useState("");
  const [note, setNote] = useState("");
  const [isClosing, setIsClosing] = useState(false);
  const answer = useServerAction(answerTicketAction, () => {
    setBody("");
    setNote("Jawaban terkirim");
  });
  const close = useServerAction(closeTicketAction, () => setIsClosing(false));
  return (
    <form
      className="grid gap-4 border-t border-segment pt-5"
      onSubmit={(event) => {
        event.preventDefault();
        setNote("");
        answer.run(id, body);
      }}
    >
      <TextAreaField
        label="Jawaban"
        name="body"
        rows={3}
        maxLength={2000}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        required
      />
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
          Tandai selesai
        </button>
      </div>
      {isClosing && (
        <ConfirmDialog
          title="Tandai tiket selesai?"
          text="Setelah selesai, tiket ini tidak bisa dibalas lagi."
          confirmLabel="Ya, selesai"
          isPending={close.isPending}
          error={close.error}
          onConfirm={() => close.run(id)}
          onClose={() => setIsClosing(false)}
        />
      )}
    </form>
  );
}
