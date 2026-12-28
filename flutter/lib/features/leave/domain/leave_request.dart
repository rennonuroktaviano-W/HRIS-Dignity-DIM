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

/// Jenis file dilihat dari isinya: JPG, PNG, atau WebP.
bool isPhoto(Uint8List bytes) {
  bool matches(List<int> signature, [int offset = 0]) =>
      bytes.length >= offset + signature.length &&
      signature.indexed.every((item) => bytes[offset + item.$1] == item.$2);
  return matches([0xFF, 0xD8, 0xFF]) ||
      matches([0x89, 0x50, 0x4E, 0x47]) ||
      (matches('RIFF'.codeUnits) && matches('WEBP'.codeUnits, 8));
}

/// Pengajuan yang belum dikirim.
class LeaveDraft {
  const LeaveDraft({
    required this.type,
    required this.start,
    required this.end,
    required this.reason,
    this.photo,
  });

  final LeaveType type;
  final DateTime start;
  final DateTime end;
  final String reason;
  final Uint8List? photo;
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
