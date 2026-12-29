import 'package:geolocator/geolocator.dart' show Geolocator;
import 'package:hris_dignity_dim/services/location_service.dart';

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

/// Kantor palsu untuk tes.
///
/// Titik kantor mengikuti lokasi pertama pengguna. Kode perusahaan
/// [outsideCode] dan [outsideNotAllowedCode] menaruh kantor lebih jauh supaya
/// alur di luar kantor bisa dicoba.
abstract final class FakeOffice {
  static const outsideCode = 'LUAR';
  static const outsideNotAllowedCode = 'TOLAK';

  static const _metersPerDegree = 111320;
  static const _outsideMeters = 820;

  static bool allowsOutside(String companyCode) =>
      companyCode != outsideNotAllowedCode;

  static OfficeLocation near(LocationFix fix, String companyCode) {
    final isFar =
        companyCode == outsideCode || companyCode == outsideNotAllowedCode;
    final shift = isFar ? _outsideMeters / _metersPerDegree : 0;
    return OfficeLocation(
      name: 'Kantor contoh',
      latitude: fix.latitude + (fix.latitude > 0 ? -shift : shift),
      longitude: fix.longitude,
    );
  }
}
