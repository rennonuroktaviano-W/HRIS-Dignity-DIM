enum VisitStatus {
  planned('Direncanakan'),
  done('Selesai'),
  cancelled('Batal');

  const VisitStatus(this.label);

  final String label;
}

/// Kunjungan ke nasabah.
class Visit {
  const Visit({
    required this.id,
    required this.date,
    required this.client,
    required this.address,
    required this.purpose,
    required this.status,
    this.result,
  });

  final int id;
  final DateTime date;
  final String client;
  final String address;
  final String purpose;
  final VisitStatus status;

  /// Hasil kunjungan, atau alasan kalau batal.
  final String? result;
}

class VisitDraft {
  const VisitDraft({
    required this.date,
    required this.client,
    required this.address,
    required this.purpose,
  });

  final DateTime date;
  final String client;
  final String address;
  final String purpose;
}
