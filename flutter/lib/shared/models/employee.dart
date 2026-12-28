import 'package:flutter/widgets.dart';

class Employee {
  const Employee({
    required this.name,
    required this.companyCode,
    required this.employeeId,
    required this.position,
    required this.division,
    this.joinedAt,
    this.manager,
    this.canWorkOutside = false,
    this.picture,
  });

  final String name;
  final String companyCode;
  final String employeeId;
  final String position;
  final String division;
  final String? manager;
  final DateTime? joinedAt;

  /// Izin dari HR untuk absen di luar kantor.
  final bool canWorkOutside;

  /// Foto profil. Kosong kalau masih memakai wajah bawaan.
  final ImageProvider? picture;

  Employee withPicture(ImageProvider? picture) => Employee(
    name: name,
    companyCode: companyCode,
    employeeId: employeeId,
    position: position,
    division: division,
    joinedAt: joinedAt,
    manager: manager,
    canWorkOutside: canWorkOutside,
    picture: picture,
  );

  String get firstName => name.trim().split(RegExp(r'\s+')).first;
}
