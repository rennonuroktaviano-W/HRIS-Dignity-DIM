enum LeaveType {
  annual('Cuti'),
  permit('Izin'),
  sick('Sakit');

  const LeaveType(this.label);

  final String label;
}

enum LeaveStatus {
  pending('Menunggu'),
  approved('Disetujui');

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
  });

  final LeaveType type;
  final DateTime start;
  final DateTime end;
  final int days;
  final String reason;
  final DateTime submittedAt;
  final LeaveStatus status;
}
