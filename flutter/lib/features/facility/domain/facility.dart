enum LoanStatus {
  pending('Menunggu'),
  approved('Disetujui'),
  borrowed('Dipinjam'),
  returned('Dikembalikan'),
  rejected('Ditolak'),
  cancelled('Dibatalkan');

  const LoanStatus(this.label);

  final String label;

  /// Belum selesai, jadi masih tampil di atas riwayat.
  bool get isActive => index <= borrowed.index;

  /// Barangnya belum diterima, jadi masih bisa dibatalkan sendiri.
  bool get canCancel => index <= approved.index;
}

/// Barang atau fasilitas kantor yang bisa dipinjam.
class FacilityItem {
  const FacilityItem({
    required this.id,
    required this.name,
    required this.category,
    required this.icon,
    required this.stock,
    required this.available,
  });

  final int id;
  final String name;
  final String category;

  /// Nama gambarnya dari server.
  final String icon;

  /// Jumlah asli, termasuk yang sedang dipinjam.
  final int stock;

  /// Unit yang bisa dipinjam hari ini.
  final int available;
}

class FacilityLoan {
  const FacilityLoan({
    required this.id,
    required this.name,
    required this.icon,
    required this.quantity,
    required this.borrowOn,
    required this.returnOn,
    required this.purpose,
    required this.status,
    required this.submittedAt,
    this.isLate = false,
    this.reviewNote,
    this.reviewedAt,
    this.handedAt,
    this.returnedAt,
  });

  final int id;
  final String name;
  final String icon;
  final int quantity;
  final DateTime borrowOn;
  final DateTime returnOn;
  final String purpose;
  final LoanStatus status;

  /// Belum kembali padahal tanggalnya sudah lewat.
  final bool isLate;
  final String? reviewNote;
  final DateTime submittedAt;
  final DateTime? reviewedAt;
  final DateTime? handedAt;
  final DateTime? returnedAt;
}

class FacilityOverview {
  const FacilityOverview({required this.items, required this.loans});

  final List<FacilityItem> items;

  /// Peminjaman sendiri, dari yang terbaru.
  final List<FacilityLoan> loans;
}

class LoanDraft {
  const LoanDraft({
    required this.itemId,
    required this.quantity,
    required this.borrowOn,
    required this.returnOn,
    required this.purpose,
  });

  final int itemId;
  final int quantity;
  final DateTime borrowOn;
  final DateTime returnOn;
  final String purpose;
}
