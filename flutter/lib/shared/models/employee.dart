class Employee {
  const Employee({
    required this.name,
    required this.companyCode,
    required this.employeeId,
    required this.position,
    required this.division,
    required this.manager,
    required this.joinedAt,
    this.canWorkOutside = false,
  });

  final String name;
  final String companyCode;
  final String employeeId;
  final String position;
  final String division;
  final String manager;
  final DateTime joinedAt;

  /// Izin dari HR untuk absen di luar kantor.
  final bool canWorkOutside;

  String get firstName => name.trim().split(RegExp(r'\s+')).first;
}
