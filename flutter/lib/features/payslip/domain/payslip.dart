class Payslip {
  const Payslip({required this.period, required this.size, required this.file});

  /// Tanggal 1 di bulan gajinya.
  final DateTime period;

  /// Ukuran file dalam byte.
  final int size;

  /// Tautan sementara untuk membuka filenya.
  final Uri file;
}
