import 'dart:typed_data';

/// Profil perusahaan yang diisi HR di web admin.
class Company {
  const Company({
    required this.name,
    this.phone,
    this.email,
    this.website,
    this.address,
    this.logo,
  });

  final String name;
  final String? phone;
  final String? email;
  final String? website;
  final String? address;

  /// Isi file gambar logo.
  final Uint8List? logo;
}
