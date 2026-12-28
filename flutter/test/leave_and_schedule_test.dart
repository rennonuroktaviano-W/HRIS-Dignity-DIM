import 'package:flutter_test/flutter_test.dart';
import 'package:hris_dignity_dim/app/app_state.dart';
import 'package:hris_dignity_dim/core/utils/formatters.dart';
import 'package:hris_dignity_dim/features/attendance/domain/attendance.dart';
import 'package:hris_dignity_dim/features/attendance/domain/attendance_proof.dart';
import 'package:hris_dignity_dim/services/location_service.dart';

import 'fake_devices.dart';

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

  test('area kantor mengikuti jarak paling jauh', () {
    const office = OfficeLocation(name: 'A', latitude: -6.2, longitude: 106.8);
    LocationCheck check(double latitude) => LocationCheck(
      fix: LocationFix(latitude: latitude, longitude: 106.8, accuracy: 5),
      office: office,
      checkedAt: DateTime(2026),
    );
    // Selisih 0,0008 derajat sekitar 89 meter, 0,001 sekitar 111 meter.
    expect(check(-6.2008).isInside, isTrue);
    expect(check(-6.201).isInside, isFalse);
  });

  test('absen mulai dari awal saat hari berganti', () {
    var now = DateTime(2026, 12, 28, 8);
    final state = AppState(clock: () => now)
      ..signIn(companyCode: 'dim01', name: 'Budi')
      ..recordAttendance(proofAt(now));
    expect(state.checkIn, isNotNull);
    now = DateTime(2026, 12, 29, 8);
    expect(state.checkIn, isNull);
    state.recordAttendance(proofAt(now));
    expect(state.checkIn, now);
    expect(state.checkOut, isNull);
  });
}
