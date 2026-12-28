import '../../../core/utils/formatters.dart';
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

  /// Terisi kalau absen dari luar kantor.
  final OutsideWork? outside;
}

class WorkSchedule {
  const WorkSchedule({
    this.start = const Duration(hours: 8),
    this.end = const Duration(hours: 17),
  });

  /// Jarak dari pukul 00.00.
  final Duration start;
  final Duration end;

  String get startLabel => _label(start);
  String get endLabel => _label(end);
  String get label => 'Jam kerja $startLabel sampai $endLabel';

  DateTime startOf(DateTime day) => _at(day, start);
  DateTime endOf(DateTime day) => _at(day, end);

  AttendanceStatus statusFor(DateTime checkIn) =>
      // Menit yang sama dengan jam masuk masih dihitung tepat waktu.
      checkIn.isBefore(_at(checkIn, start).add(const Duration(minutes: 1)))
      ? AttendanceStatus.present
      : AttendanceStatus.late;

  static DateTime _at(DateTime day, Duration time) =>
      DateTime(day.year, day.month, day.day, 0, time.inMinutes);

  static String _label(Duration time) => formatTime(_at(DateTime(2000), time));
}
