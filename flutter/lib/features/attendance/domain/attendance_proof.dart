import 'dart:typed_data';

import 'package:geolocator/geolocator.dart' show Geolocator;

import '../../../services/location_service.dart';

class OfficeLocation {
  const OfficeLocation({
    required this.name,
    required this.latitude,
    required this.longitude,
    this.radius = 100,
  });

  final String name;
  final double latitude;
  final double longitude;

  /// Jarak absen paling jauh dalam meter.
  final double radius;

  double distanceTo(LocationFix fix) => Geolocator.distanceBetween(
    latitude,
    longitude,
    fix.latitude,
    fix.longitude,
  );
}

enum OutsideWorkType {
  field('Kerja lapangan'),
  home('Kerja dari rumah');

  const OutsideWorkType(this.label);

  final String label;
}

class OutsideWork {
  const OutsideWork({required this.type, required this.note, this.place});

  final OutsideWorkType type;

  /// Keperluan di lapangan atau rencana kerja dari rumah.
  final String note;
  final String? place;

  String get summary => place ?? note;
}

/// Hasil pengecekan lokasi sebelum selfie.
class LocationCheck {
  const LocationCheck({
    required this.fix,
    required this.office,
    required this.checkedAt,
  });

  /// Lama hasil pengecekan boleh dipakai sampai absen dikirim.
  static const validity = Duration(minutes: 10);

  final LocationFix fix;
  final OfficeLocation office;
  final DateTime checkedAt;

  double get distance => office.distanceTo(fix);
  bool get isInside => distance <= office.radius;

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
