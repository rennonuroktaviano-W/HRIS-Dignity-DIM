import 'dart:typed_data';

import '../../../services/location_service.dart';

enum OutsideWorkType {
  field('Kerja lapangan'),
  home('Kerja dari rumah');

  const OutsideWorkType(this.label);

  final String label;
}

enum OutsideReview {
  pending('menunggu pemeriksaan HR'),
  approved('disetujui HR'),
  rejected('ditolak HR');

  const OutsideReview(this.label);

  final String label;
}

class OutsideWork {
  const OutsideWork({
    required this.type,
    required this.note,
    this.place,
    this.review = OutsideReview.pending,
  });

  final OutsideWorkType type;

  /// Keperluan di lapangan atau rencana kerja dari rumah.
  final String note;
  final String? place;
  final OutsideReview review;

  String get summary => place ?? note;
}

typedef MapPoint = ({double latitude, double longitude});

/// Hasil pengecekan lokasi sebelum selfie.
class LocationCheck {
  const LocationCheck({
    required this.fix,
    required this.officeName,
    required this.distance,
    required this.radius,
    required this.checkedAt,
    this.office,
  });

  /// Lama hasil pengecekan boleh dipakai sampai absen dikirim.
  static const validity = Duration(minutes: 10);

  final LocationFix fix;
  final String officeName;

  /// Jarak ke titik kantor dan batas absennya, dalam meter.
  final double distance;
  final double radius;
  final DateTime checkedAt;

  /// Titik kantor untuk peta. Kosong kalau server tidak mengirimnya.
  final MapPoint? office;

  bool get isInside => distance <= radius;

  bool isExpired(DateTime now) => now.difference(checkedAt) > validity;
}

class AttendanceProof {
  const AttendanceProof({
    required this.location,
    required this.photo,
    required this.takenAt,
    this.outside,
  });

  final LocationCheck location;
  final Uint8List photo;

  /// Waktu selfie diambil, dipakai sebagai jam absen.
  final DateTime takenAt;
  final OutsideWork? outside;
}
