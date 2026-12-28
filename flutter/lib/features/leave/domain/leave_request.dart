import 'dart:typed_data';

import '../../../core/utils/formatters.dart';

enum LeaveType {
  annual('Cuti'),
  permit('Izin'),
  sick('Sakit');

  const LeaveType(this.label);

  final String label;
}

enum LeaveStatus {
  pending('Menunggu'),
  approved('Disetujui'),
  rejected('Ditolak'),
  cancelled('Dibatalkan');

  const LeaveStatus(this.label);

  final String label;
}

class LeaveRequest {
  const LeaveRequest({
    required this.type,
    required this.start,
    required this.end,
    required this.days,
    required this.reason,
    required this.submittedAt,
    required this.status,
    this.reviewNote,
  });

  final LeaveType type;
  final DateTime start;
  final DateTime end;
  final int days;
  final String reason;
  final DateTime submittedAt;
  final LeaveStatus status;

  /// Catatan HR saat memeriksa pengajuan.
  final String? reviewNote;
}

typedef LeaveAttachment = ({String name, Uint8List bytes});

/// Pengajuan yang belum dikirim.
class LeaveDraft {
  const LeaveDraft({
    required this.type,
    required this.start,
    required this.end,
    required this.reason,
    this.attachment,
  });

  final LeaveType type;
  final DateTime start;
  final DateTime end;
  final String reason;
  final LeaveAttachment? attachment;
}

class LeaveBalance {
  const LeaveBalance({
    required this.quota,
    required this.used,
    required this.pending,
  });

  final int quota;
  final int used;
  final int pending;

  int get remaining => (quota - used).clamp(0, quota);
  int get available => (remaining - pending).clamp(0, quota);
}

class LeaveOverview {
  const LeaveOverview({
    this.balances = const {},
    this.holidays = const {},
    this.requests = const [],
  });

  /// Jatah cuti per tahun.
  final Map<int, LeaveBalance> balances;
  final Set<DateTime> holidays;

  /// Dari yang terbaru.
  final List<LeaveRequest> requests;

  int workdays(DateTime start, DateTime end) =>
      countWorkdays(start, end, holidays: holidays);
}
