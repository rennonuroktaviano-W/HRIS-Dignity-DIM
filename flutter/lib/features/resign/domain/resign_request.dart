import '../../leave/domain/leave_request.dart';

class ResignRequest {
  const ResignRequest({
    required this.lastDay,
    required this.reason,
    required this.submittedAt,
    required this.status,
    this.reviewNote,
  });

  /// Hari kerja terakhir.
  final DateTime lastDay;
  final String reason;
  final DateTime submittedAt;
  final LeaveStatus status;

  /// Catatan HR saat memeriksa pengajuan.
  final String? reviewNote;

  /// Selama ini masih berjalan, pengajuan baru belum bisa dikirim.
  bool isActiveOn(DateTime today) => switch (status) {
    LeaveStatus.pending => true,
    LeaveStatus.approved => !lastDay.isBefore(today),
    _ => false,
  };
}
