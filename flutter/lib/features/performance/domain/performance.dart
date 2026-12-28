import '../../../core/utils/formatters.dart';
import '../../../shared/models/attachment.dart';
import '../../leave/domain/leave_request.dart';

class PerformanceTarget {
  const PerformanceTarget({
    required this.id,
    required this.name,
    required this.unit,
    required this.target,
    required this.actual,
  });

  final int id;
  final String name;
  final String unit;
  final int target;
  final int actual;

  /// Bisa lebih dari 100.
  int get percent => (actual / target * 100).round();

  String get progressLabel =>
      '${_formatAmount(actual, unit)} dari ${_formatAmount(target, unit)}';
}

String _formatAmount(int value, String unit) => unit.toLowerCase() == 'rupiah'
    ? formatRupiah(value)
    : '${formatNumber(value)} $unit';

class PerformanceMonth {
  const PerformanceMonth({
    required this.period,
    required this.score,
    required this.targets,
  });

  /// Tanggal 1 di bulan targetnya.
  final DateTime period;

  /// Rata-rata pencapaian, 0 sampai 100.
  final int score;
  final List<PerformanceTarget> targets;
}

/// Hasil kerja yang dikirim karyawan untuk diperiksa HR.
class PerformanceReport {
  const PerformanceReport({
    required this.id,
    required this.title,
    required this.note,
    required this.status,
    required this.submittedAt,
    this.unit,
    this.amount,
    this.reviewNote,
    this.files = const [],
  });

  final int id;

  /// Nama target atau pekerjaannya.
  final String title;
  final String note;
  final LeaveStatus status;
  final DateTime submittedAt;
  final String? unit;

  /// Jumlah yang ditambahkan ke target setelah disetujui.
  final int? amount;
  final String? reviewNote;
  final List<Attachment> files;

  String? get amountLabel => switch (amount) {
    final amount? => '+${_formatAmount(amount, unit ?? '')}'.trim(),
    null => null,
  };
}

class PerformanceReportDraft {
  /// Untuk salah satu target dari HR.
  const PerformanceReportDraft.forTarget({
    required PerformanceTarget this.target,
    required int this.amount,
    required this.note,
    this.files = const [],
  }) : title = null;

  /// Untuk pekerjaan di luar target.
  const PerformanceReportDraft.other({
    required String this.title,
    required this.note,
    this.files = const [],
  }) : target = null,
       amount = null;

  final PerformanceTarget? target;
  final int? amount;
  final String? title;
  final String note;
  final List<NewFile> files;
}

class PerformanceOverview {
  const PerformanceOverview({required this.months, required this.reports});

  /// Dari bulan terbaru.
  final List<PerformanceMonth> months;

  /// Dari yang terakhir dikirim.
  final List<PerformanceReport> reports;
}
