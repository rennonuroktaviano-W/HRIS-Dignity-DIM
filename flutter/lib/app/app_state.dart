import 'package:flutter/widgets.dart';

import '../core/utils/formatters.dart';
import '../features/attendance/data/demo_office.dart';
import '../features/attendance/domain/attendance.dart';
import '../features/attendance/domain/attendance_proof.dart';
import '../features/leave/domain/leave_request.dart';
import '../services/location_service.dart';
import '../services/selfie_camera.dart';
import '../shared/models/employee.dart';

/// State aplikasi dengan data contoh sampai API tersedia.
class AppState extends ChangeNotifier {
  AppState({
    DateTime Function()? clock,
    this.locationService = const LocationService(),
    this.createCamera = DeviceSelfieCamera.new,
  }) : _clock = clock ?? DateTime.now;

  static const yearlyLeave = 12;
  static const _usedLeave = 4;

  final LocationService locationService;
  final SelfieCamera Function() createCamera;
  final DateTime Function() _clock;
  DateTime get now => _clock();

  Employee? _employee;
  Employee get employee => _employee!;

  OfficeLocation? _office;

  AttendanceProof? _checkInProof;
  AttendanceProof? _checkOutProof;
  DateTime? get checkIn => _today(_checkInProof?.takenAt);
  DateTime? get checkOut =>
      checkIn == null ? null : _today(_checkOutProof?.takenAt);

  /// Keterangan kerja luar kantor hari ini, kalau ada.
  OutsideWork? get outsideWork => checkIn == null
      ? null
      : (checkOut == null ? null : _checkOutProof?.outside) ??
            _checkInProof?.outside;

  DateTime? _today(DateTime? time) =>
      time != null && isSameDay(time, now) ? time : null;

  late List<LeaveRequest> _leaveRequests = _sampleLeave();
  List<LeaveRequest> get leaveRequests => List.unmodifiable(_leaveRequests);

  int get remainingLeave => yearlyLeave - _usedLeave;

  int get pendingLeave => _leaveRequests
      .where(
        (request) =>
            request.type == LeaveType.annual &&
            request.status == LeaveStatus.pending,
      )
      .fold(0, (total, request) => total + request.days);

  int get availableLeave => remainingLeave - pendingLeave;

  void signIn({required String companyCode, required String name}) {
    final code = companyCode.trim().toUpperCase();
    _employee = Employee(
      name: name.trim(),
      companyCode: code,
      employeeId: '2403017',
      position: 'Staf operasional',
      division: 'Operasional',
      manager: 'Sari Wulandari',
      joinedAt: DateTime(2024, 3, 3),
      canWorkOutside: DemoOffice.allowsOutside(code),
    );
    _office = null;
    _checkInProof = null;
    _checkOutProof = null;
    _leaveRequests = _sampleLeave();
    notifyListeners();
  }

  /// Melempar `DeviceException` kalau lokasi tidak bisa dibaca.
  Future<LocationCheck> checkLocation() async {
    final fix = await locationService.current();
    return LocationCheck(
      fix: fix,
      office: _office ??= DemoOffice.near(fix, employee.companyCode),
      checkedAt: now,
    );
  }

  void recordAttendance(AttendanceProof proof) {
    if (checkIn == null) {
      _checkInProof = proof;
      _checkOutProof = null;
    } else if (checkOut == null) {
      _checkOutProof = proof;
    } else {
      return;
    }
    notifyListeners();
  }

  void submitLeave(LeaveRequest request) {
    _leaveRequests = [request, ..._leaveRequests];
    notifyListeners();
  }

  /// Riwayat bulan berjalan, dari yang terbaru.
  List<AttendanceRecord> get attendanceHistory {
    final today = dateOnly(now);
    final records = <AttendanceRecord>[];
    if (checkIn case final checkIn?) {
      records.add(
        AttendanceRecord(
          date: today,
          status: WorkSchedule.statusFor(checkIn),
          checkIn: checkIn,
          checkOut: checkOut,
          outside: outsideWork,
        ),
      );
    }
    for (var day = today.day - 1; day >= 1; day--) {
      final date = DateTime(today.year, today.month, day);
      if (date.weekday <= DateTime.friday) records.add(_sampleRecord(date));
    }
    return records;
  }

  AttendanceRecord _sampleRecord(DateTime date) {
    if (date.month == DateTime.december && date.day == 25) {
      return AttendanceRecord(
        date: date,
        status: AttendanceStatus.holiday,
        note: 'Libur Natal',
      );
    }
    if (date.day == 21) {
      return AttendanceRecord(
        date: date,
        status: AttendanceStatus.permit,
        note: 'Izin keluarga',
      );
    }
    final checkIn = DateTime(
      date.year,
      date.month,
      date.day,
      7,
      45,
    ).add(Duration(minutes: date.day % 8 == 0 ? 31 : date.day * 7 % 14));
    return AttendanceRecord(
      date: date,
      status: WorkSchedule.statusFor(checkIn),
      checkIn: checkIn,
      checkOut: DateTime(date.year, date.month, date.day, 17, date.day % 11),
    );
  }

  List<LeaveRequest> _sampleLeave() => [
    _approved(LeaveType.permit, DateTime(2026, 12, 21), 1, 'Izin keluarga'),
    _approved(LeaveType.annual, DateTime(2026, 11, 12), 2, 'Acara keluarga'),
    _approved(LeaveType.sick, DateTime(2026, 10, 6), 1, 'Demam'),
  ];

  LeaveRequest _approved(
    LeaveType type,
    DateTime start,
    int days,
    String reason,
  ) => LeaveRequest(
    type: type,
    start: start,
    end: start.add(Duration(days: days - 1)),
    days: days,
    reason: reason,
    submittedAt: start,
    status: LeaveStatus.approved,
  );
}

class AppStateScope extends InheritedNotifier<AppState> {
  const AppStateScope({
    required AppState state,
    required super.child,
    super.key,
  }) : super(notifier: state);

  /// Membaca state dan ikut diperbarui saat state berubah.
  static AppState of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<AppStateScope>()!.notifier!;

  /// Membaca state tanpa ikut diperbarui, misalnya di dalam tombol.
  static AppState read(BuildContext context) =>
      context.getInheritedWidgetOfExactType<AppStateScope>()!.notifier!;
}
