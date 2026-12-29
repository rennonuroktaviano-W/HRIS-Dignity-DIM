/// Penambah atau pengurang gaji, misalnya tunjangan transport.
typedef PayComponent = ({String name, int amount});

/// Slip gaji satu periode, dari tanggal 21 sampai tanggal 20.
class Payslip {
  const Payslip({
    required this.start,
    required this.end,
    required this.company,
    required this.name,
    required this.number,
    required this.account,
    required this.salary,
    required this.additions,
    required this.deductions,
    required this.added,
    required this.deducted,
    required this.takeHome,
    required this.file,
  });

  final DateTime start;
  final DateTime end;
  final String company;
  final String name;

  /// NIK karyawan.
  final String number;

  /// Nama bank dan nomor rekeningnya.
  final String account;
  final int salary;
  final List<PayComponent> additions;
  final List<PayComponent> deductions;

  /// Jumlah semua penambah.
  final int added;

  /// Jumlah semua pengurang.
  final int deducted;

  /// Gaji bersih yang diterima.
  final int takeHome;

  /// Tautan sementara untuk membuka PDF-nya.
  final Uri file;
}
