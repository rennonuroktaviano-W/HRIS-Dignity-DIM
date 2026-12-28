import 'dart:typed_data';

import '../../leave/domain/leave_request.dart';

enum MedicalType {
  outpatient('Rawat jalan'),
  inpatient('Rawat inap'),
  medicine('Obat'),
  dental('Gigi'),
  glasses('Kacamata'),
  maternity('Melahirkan'),
  other('Lainnya');

  const MedicalType(this.label);

  final String label;
}

/// Klaim biaya berobat. Semua biaya dalam rupiah.
class MedicalClaim {
  const MedicalClaim({
    required this.id,
    required this.type,
    required this.treatedOn,
    required this.amount,
    required this.description,
    required this.status,
    this.approvedAmount,
    this.reviewNote,
  });

  final int id;
  final MedicalType type;
  final DateTime treatedOn;
  final int amount;
  final String description;
  final LeaveStatus status;
  final int? approvedAmount;
  final String? reviewNote;
}

class MedicalDraft {
  const MedicalDraft({
    required this.type,
    required this.treatedOn,
    required this.amount,
    required this.description,
    required this.receipt,
  });

  final MedicalType type;
  final DateTime treatedOn;
  final int amount;
  final String description;
  final Uint8List receipt;
}
