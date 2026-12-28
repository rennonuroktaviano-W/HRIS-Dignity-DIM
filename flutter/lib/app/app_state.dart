import 'dart:async';

import 'package:flutter/widgets.dart';

import '../core/config/app_config.dart';
import '../core/utils/formatters.dart';
import '../features/announcement/domain/announcement.dart';
import '../features/attendance/domain/attendance.dart';
import '../features/attendance/domain/attendance_proof.dart';
import '../features/leave/domain/leave_request.dart';
import '../services/api_backend.dart';
import '../services/api_client.dart';
import '../services/demo_backend.dart';
import '../services/hris_backend.dart';
import '../services/location_service.dart';
import '../services/selfie_camera.dart';
import '../shared/models/company.dart';
import '../shared/models/employee.dart';

/// State aplikasi. Datanya berasal dari [HrisBackend].
///
/// Fungsi yang menghubungi server melempar `ApiException` kalau gagal.
class AppState extends ChangeNotifier {
  AppState({
    DateTime Function()? clock,
    HrisBackend? backend,
    this.locationService = const LocationService(),
    this.createCamera = DeviceSelfieCamera.new,
  }) : _clock = clock ?? DateTime.now,
       _backend =
           backend ??
           (AppConfig.isDemo ? DemoBackend(clock: clock) : ApiBackend());

  final LocationService locationService;
  final SelfieCamera Function() createCamera;
  final HrisBackend _backend;
  final DateTime Function() _clock;

  /// Dipanggil saat server meminta pengguna login lagi.
  VoidCallback? onSessionEnded;

  /// Selisih jam HP dengan jam perusahaan di server.
  Duration _clockOffset = Duration.zero;
  DateTime get now => _clock().add(_clockOffset);

  Employee? _employee;
  Employee get employee => _employee!;

  Company? _company;

  /// Kosong kalau profil perusahaan belum termuat.
  Company? get company => _company;

  WorkSchedule _schedule = const WorkSchedule();
  WorkSchedule get schedule => _schedule;

  List<AttendanceRecord> _attendance = [];

  /// Riwayat bulan berjalan, dari yang terbaru.
  List<AttendanceRecord> get attendanceHistory => _attendance;

  LeaveOverview _leave = const LeaveOverview();
  LeaveOverview get leave => _leave;

  List<Announcement> _announcements = [];
  List<Announcement> get announcements => _announcements;

  AttendanceRecord? get _today => _attendance
      .where((record) => record.checkIn != null && isSameDay(record.date, now))
      .firstOrNull;

  DateTime? get checkIn => _today?.checkIn;
  DateTime? get checkOut => _today?.checkOut;

  /// Keterangan kerja luar kantor hari ini, kalau ada.
  OutsideWork? get outsideWork => _today?.outside;

  /// Melanjutkan login sebelumnya. Hasilnya false kalau perlu login lagi.
  Future<bool> restoreSession() async {
    final session = await _backend.restore();
    if (session == null) return false;
    await _start(session);
    return true;
  }

  Future<void> signIn({
    required String companyCode,
    required String name,
    required String password,
  }) async => _start(
    await _backend.login(
      companyCode: companyCode.trim(),
      name: name.trim(),
      password: password,
    ),
  );

  Future<void> _start(Session session) async {
    _clockOffset = session.now.difference(_clock());
    _schedule = session.schedule;
    _employee = session.employee;
    _company = null;
    await _load();
  }

  Future<void> _load() async {
    final (attendance, leave, announcements) =
        await (
          _backend.attendance(),
          _backend.leave(),
          _backend.announcements(),
        ).wait.onError<ParallelWaitError<Object?, Object?>>(
          (error, _) => throw _firstError(error.errors),
        );
    _attendance = attendance;
    _leave = leave;
    _announcements = announcements;
    notifyListeners();
    unawaited(_loadCompany());
  }

  /// Logo dan kontak hanya pelengkap, jadi tidak menahan halaman lain.
  Future<void> _loadCompany() async {
    final employee = _employee;
    try {
      final company = await _backend.company();
      // Pengguna bisa saja sudah berganti akun saat jawabannya datang.
      if (employee != _employee) return;
      _company = company;
      notifyListeners();
    } on ApiException {
      // Profil terakhir tetap ditampilkan.
    }
  }

  Object _firstError(Object? errors) {
    final (a, b, c) = errors! as (AsyncError?, AsyncError?, AsyncError?);
    return (a ?? b ?? c)!.error;
  }

  /// Mengambil data terbaru dari server.
  Future<void> refresh() => _guard(_load);

  /// Seperti [refresh], tapi diam saja kalau gagal.
  Future<void> refreshQuietly() async {
    try {
      await refresh();
    } on ApiException {
      // Data terakhir tetap ditampilkan.
    }
  }

  Future<void> signOut() => _backend.logout();

  /// Juga melempar `DeviceException` kalau lokasi tidak bisa dibaca.
  Future<LocationCheck> checkLocation() async {
    final fix = await locationService.current();
    return _guard(() => _backend.checkLocation(fix, now));
  }

  Future<void> recordAttendance(AttendanceProof proof) => _guard(() async {
    _attendance = await _backend.recordAttendance(
      proof,
      isCheckOut: checkIn != null,
      now: now,
    );
    notifyListeners();
  });

  Future<void> submitLeave(LeaveDraft draft) => _guard(() async {
    _leave = await _backend.submitLeave(draft);
    notifyListeners();
  });

  Future<void> markRead(Announcement announcement) => _guard(() async {
    if (announcement.isRead) return;
    await _backend.markRead(announcement);
    _announcements = [
      for (final item in _announcements)
        item.id == announcement.id ? item.asRead() : item,
    ];
    notifyListeners();
  });

  Future<void> changePassword({
    required String current,
    required String next,
  }) => _guard(() => _backend.changePassword(current: current, next: next));

  Future<T> _guard<T>(Future<T> Function() action) async {
    try {
      return await action();
    } on ApiException catch (error) {
      if (error.isSessionEnded) {
        await _backend.forget();
        onSessionEnded?.call();
      }
      rethrow;
    }
  }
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
