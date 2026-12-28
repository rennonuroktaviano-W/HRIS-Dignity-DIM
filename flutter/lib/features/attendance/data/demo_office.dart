import '../../../services/location_service.dart';
import '../domain/attendance_proof.dart';

/// Kantor contoh sampai titik kantor asli tersedia dari API.
///
/// Titik kantor mengikuti lokasi pertama pengguna. Kode perusahaan
/// [outsideCode] dan [outsideNotAllowedCode] menaruh kantor lebih jauh supaya
/// alur di luar kantor bisa dicoba.
abstract final class DemoOffice {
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
