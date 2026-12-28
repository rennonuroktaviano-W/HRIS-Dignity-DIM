import type { Tone } from "@/components/ui/tag";
import type { LeaveType, ReviewStatus } from "@/types/admin";

export const REVIEW: Record<
  ReviewStatus | "cancelled",
  { label: string; tone: Tone }
> = {
  pending: { label: "Menunggu", tone: "warning" },
  approved: { label: "Disetujui", tone: "success" },
  rejected: { label: "Ditolak", tone: "danger" },
  cancelled: { label: "Dibatalkan", tone: "neutral" },
};

export const LEAVE: Record<LeaveType, string> = {
  annual: "Cuti",
  permit: "Izin",
  sick: "Sakit",
};

export const OUTSIDE = {
  field: "Kerja lapangan",
  home: "Kerja dari rumah",
} as const;
