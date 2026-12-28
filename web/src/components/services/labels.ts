import type { Tone } from "@/components/ui/tag";
import type { TicketStatus, VisitStatus } from "@/types/services";

type Label = { label: string; tone: Tone };

export const TICKET: Record<TicketStatus, Label> = {
  open: { label: "Perlu dijawab", tone: "warning" },
  answered: { label: "Sudah dijawab", tone: "success" },
  closed: { label: "Selesai", tone: "neutral" },
};

const VISIT: Record<VisitStatus, Label> = {
  planned: { label: "Direncanakan", tone: "brand" },
  done: { label: "Selesai", tone: "success" },
  cancelled: { label: "Batal", tone: "neutral" },
};

export const visitLabel = (visit: {
  status: VisitStatus;
  isLate: boolean;
}): Label =>
  visit.isLate
    ? { label: "Belum dilaporkan", tone: "warning" }
    : VISIT[visit.status];
