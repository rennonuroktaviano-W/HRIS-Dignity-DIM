import type { Tone } from "@/components/ui/tag";
import type { PlanStatus, TicketStatus } from "@/types/services";

type Label = { label: string; tone: Tone };

export const TICKET: Record<TicketStatus, Label> = {
  open: { label: "Perlu dijawab", tone: "warning" },
  answered: { label: "Sudah dijawab", tone: "success" },
  closed: { label: "Selesai", tone: "neutral" },
};

export const PLAN: Record<PlanStatus, Label> = {
  planned: { label: "Direncanakan", tone: "brand" },
  done: { label: "Selesai", tone: "success" },
};
