import 'attendance_proof.dart';

enum AttendanceStatus {
  present('Hadir'),
  late('Terlambat'),
  permit('Izin'),
  holiday('Libur');

  const AttendanceStatus(this.label);

  final String label;
}

class AttendanceRecord {
  const AttendanceRecord({
    required this.date,
    required this.status,
    this.checkIn,
    this.checkOut,
    this.note,
    this.outside,
  });

  final DateTime date;
  final AttendanceStatus status;
  final DateTime? checkIn;
  final DateTime? checkOut;
  final String? note;

  /// Terisi kalau absen dari luar kantor dan perlu diperiksa HR.
  final OutsideWork? outside;
}

abstract final class WorkSchedule {
  static const startHour = 8;
  static const endHour = 17;
  static const label = 'Jadwal 08.00 sampai 17.00';

  static DateTime endOf(DateTime day) =>
      DateTime(day.year, day.month, day.day, endHour);

  static AttendanceStatus statusFor(DateTime checkIn) {
    final start = DateTime(checkIn.year, checkIn.month, checkIn.day, startHour);
    // Pukul 08.00 masih dihitung tepat waktu.
    return checkIn.isBefore(start.add(const Duration(minutes: 1)))
        ? AttendanceStatus.present
        : AttendanceStatus.late;
  }
}
