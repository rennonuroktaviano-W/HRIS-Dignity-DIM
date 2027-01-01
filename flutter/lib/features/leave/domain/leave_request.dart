import 'dart:typed_data';

import 'package:flutter/widgets.dart';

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

/// Yang memutuskan pengajuan cuti.
enum LeaveApprover {
  head('Head divisi'),
  deputy('Head pengganti'),

  /// Hanya kalau divisinya belum punya head dan head pengganti.
  hr('HR');

  const LeaveApprover(this.label);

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
    this.sendTo = LeaveApprover.hr,
    this.approver,
    this.reviewer,
    this.reviewNote,
  });

  final LeaveType type;
  final DateTime start;
  final DateTime end;
  final int days;
  final String reason;
  final DateTime submittedAt;
  final LeaveStatus status;

  final LeaveApprover sendTo;

  /// Nama head divisi atau head pengganti yang diminta memutuskan.
  final String? approver;

  /// Nama yang memutuskan pengajuan.
  final String? reviewer;
  final String? reviewNote;
}

/// Pengajuan orang lain yang dikirim ke pengguna untuk diputuskan.
class TeamLeave {
  const TeamLeave({
    required this.id,
    required this.name,
    required this.position,
    required this.request,
    this.picture,
    this.photo,
  });

  final int id;
  final String name;
  final String position;
  final ImageProvider? picture;
  final LeaveRequest request;

  /// Foto lampiran.
  final ImageProvider? photo;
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
    this.sendTo = LeaveApprover.hr,
    this.photo,
  });

  final LeaveType type;
  final DateTime start;
  final DateTime end;
  final String reason;
  final LeaveApprover sendTo;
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

typedef LeaveApproverPerson = ({String name, String position});

class LeaveOverview {
  const LeaveOverview({
    this.balances = const {},
    this.holidays = const {},
    this.requests = const [],
    this.head,
    this.deputy,
    this.ownRole,
    this.team,
  });

  /// Jatah cuti per tahun.
  final Map<int, LeaveBalance> balances;
  final Set<DateTime> holidays;

  /// Dari yang terbaru.
  final List<LeaveRequest> requests;

  /// Kosong kalau divisinya belum punya head, atau ia sendiri head-nya.
  final LeaveApproverPerson? head;

  /// Kosong kalau HR belum memilih head pengganti, atau ia sendiri orangnya.
  final LeaveApproverPerson? deputy;

  /// Peran pengguna di divisinya sendiri, kalau ia head atau penggantinya.
  final LeaveApprover? ownRole;

  /// Kosong kalau tidak ada yang perlu ia putuskan. `division` berisi teks
  /// kosong kalau ia bukan head divisi.
  final ({String division, List<TeamLeave> requests})? team;

  /// Nama orang yang dituju.
  String? approverName(LeaveApprover approver) => switch (approver) {
    LeaveApprover.head => head?.name,
    LeaveApprover.deputy => deputy?.name,
    LeaveApprover.hr => null,
  };

  int workdays(DateTime start, DateTime end) =>
      countWorkdays(start, end, holidays: holidays);
}
