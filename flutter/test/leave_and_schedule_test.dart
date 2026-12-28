import 'package:flutter_test/flutter_test.dart';
import 'package:hris_dignity_dim/app/app_state.dart';
import 'package:hris_dignity_dim/core/utils/formatters.dart';
import 'package:hris_dignity_dim/features/attendance/domain/attendance.dart';

void main() {
  test('hari kerja tidak menghitung Sabtu dan Minggu', () {
    expect(countWorkdays(DateTime(2027, 1, 8), DateTime(2027, 1, 11)), 2);
    expect(countWorkdays(DateTime(2027, 1, 9), DateTime(2027, 1, 10)), 0);
  });

  test('absen setelah pukul 08.00 dihitung terlambat', () {
    expect(
      WorkSchedule.statusFor(DateTime(2026, 12, 28, 8, 0, 40)),
      AttendanceStatus.present,
    );
    expect(
      WorkSchedule.statusFor(DateTime(2026, 12, 28, 8, 1)),
      AttendanceStatus.late,
    );
  });

  test('absen mulai dari awal saat hari berganti', () {
    var now = DateTime(2026, 12, 28, 8);
    final state = AppState(clock: () => now)
      ..signIn(companyCode: 'dim01', name: 'Budi')
      ..recordAttendance();
    expect(state.checkIn, isNotNull);
    now = DateTime(2026, 12, 29, 8);
    expect(state.checkIn, isNull);
    state.recordAttendance();
    expect(state.checkIn, now);
    expect(state.checkOut, isNull);
  });
}
