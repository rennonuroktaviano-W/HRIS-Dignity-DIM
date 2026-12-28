import '../../../core/utils/formatters.dart';

class PerformanceTarget {
  const PerformanceTarget({
    required this.name,
    required this.unit,
    required this.target,
    required this.actual,
  });

  final String name;
  final String unit;
  final int target;
  final int actual;

  /// Bisa lebih dari 100.
  int get percent => (actual / target * 100).round();

  String get progressLabel => '${_format(actual)} dari ${_format(target)}';

  String _format(int value) => unit.toLowerCase() == 'rupiah'
      ? formatRupiah(value)
      : '${formatNumber(value)} $unit';
}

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
