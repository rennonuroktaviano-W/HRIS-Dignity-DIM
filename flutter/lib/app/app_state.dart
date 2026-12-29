import 'dart:async';
import 'dart:typed_data';

import 'package:flutter/widgets.dart';

import '../core/config/app_config.dart';
import '../core/theme/app_colors.dart';
import '../core/utils/formatters.dart';
import '../features/announcement/domain/announcement.dart';
import '../features/announcement/domain/announcement_comment.dart';
import '../features/attendance/domain/attendance.dart';
import '../features/attendance/domain/attendance_proof.dart';
import '../features/company/domain/regulation.dart';
import '../features/leave/domain/leave_request.dart';
import '../features/notification/domain/app_notification.dart';
import '../features/resign/domain/resign_request.dart';
import '../services/api_backend.dart';
import '../services/api_client.dart';
import '../services/demo_backend.dart';
import '../services/employee_services.dart';
import '../services/hris_backend.dart';
import '../services/location_service.dart';
import '../services/push/push_service.dart';
import '../services/selfie_camera.dart';
import '../shared/models/attachment.dart';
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
    PushService? push,
  }) : _clock = clock ?? DateTime.now,
       _push = push ?? PushService(),
       _backend =
           backend ??
           (AppConfig.isDemo ? DemoBackend(clock: clock) : ApiBackend()) {
    _push.listen(
      onReceived: checkNotifications,
      onOpened: () => _hasOpenedPush.value = true,
    );
  }

  /// Memakai data contoh, bukan data dari server.
  bool get isDemo => _backend is DemoBackend;

  final LocationService locationService;
  final SelfieCamera Function() createCamera;
  final HrisBackend _backend;
  final DateTime Function() _clock;
  final PushService _push;

  /// Dipanggil saat server meminta pengguna login lagi.
  VoidCallback? onSessionEnded;

  /// Selisih jam HP dengan jam perusahaan di server.
  Duration _clockOffset = Duration.zero;
  DateTime get now => _clock().add(_clockOffset);

  /// Warna perusahaan yang sedang dipakai aplikasi.
  final brand = ValueNotifier(BrandTheme.daun);

  Session? _session;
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

  List<ResignRequest> _resigns = [];

  /// Riwayat pengajuan resign, dari yang terbaru.
  List<ResignRequest> get resigns => _resigns;

  /// Pengajuan resign yang masih berjalan, kalau ada.
  ResignRequest? get activeResign => _resigns
      .where((request) => request.isActiveOn(dateOnly(now)))
      .firstOrNull;

  List<Announcement> _announcements = [];
  List<Announcement> get announcements => _announcements;

  NotificationOverview _notifications = const NotificationOverview();
  NotificationOverview get notifications => _notifications;

  /// Bernilai true setelah notifikasi di luar aplikasi diketuk. Beranda lalu
  /// membuka daftar notifikasi dan mengembalikannya ke false.
  ValueNotifier<bool> get hasOpenedPush => _hasOpenedPush;
  final _hasOpenedPush = ValueNotifier(false);

  /// Kunci pendaftaran perangkat, disiapkan sebelum pengguna menekan tombol
  /// karena browser hanya mau bertanya sesaat setelah ketukan.
  String? _pushKey;

  PushPermission get pushPermission =>
      _pushKey == null ? PushPermission.unavailable : _push.permission;

  /// Versi terbaru dari pengumuman ini.
  Announcement latest(Announcement announcement) => _announcements.firstWhere(
    (item) => item.id == announcement.id,
    orElse: () => announcement,
  );

  /// Pengumuman yang tanda sukanya sedang dikirim ke server.
  final _likesInFlight = <int>{};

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
    _session = session;
    _employee = session.employee;
    brand.value = AppColors.brand = session.brand;
    _company = null;
    _notifications = const NotificationOverview();
    await _load();
    unawaited(_preparePush());
  }

  @override
  void dispose() {
    brand.dispose();
    _hasOpenedPush.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final (attendance, leave, resigns, announcements) =
        await (
          _backend.attendance(),
          _backend.leave(),
          _backend.resigns(),
          _backend.announcements(),
        ).wait.onError<ParallelWaitError<Object?, Object?>>(
          (error, _) => throw _firstError(error.errors),
        );
    _attendance = attendance;
    _leave = leave;
    _resigns = resigns;
    _announcements = announcements;
    notifyListeners();
    unawaited(_loadCompany());
    unawaited(_loadNotifications());
  }

  /// Pelengkap seperti profil perusahaan. Hasilnya false kalau tidak ada yang
  /// baru sejak terakhir dimuat.
  Future<bool> _loadNotifications() async {
    final session = _session;
    try {
      final overview = await _backend.notifications();
      if (session != _session) return false;
      final last = _notifications.items.firstOrNull?.id;
      _notifications = overview;
      notifyListeners();
      return overview.items.firstOrNull?.id != last;
    } on ApiException {
      return false;
    }
  }

  /// Dijalankan berkala. Data lain hanya diambil lagi kalau ada kabar baru.
  Future<void> checkNotifications() async {
    if (_session != null && await _loadNotifications()) await refreshQuietly();
  }

  /// Menghilangkan tanda baru dari fitur yang sedang dibuka.
  Future<void> markSeen(Iterable<NotificationType> types) async {
    if (_notifications.countUnread(types) == 0) return;
    _notifications = _notifications.markRead(types);
    notifyListeners();
    try {
      _notifications = await _guard(() => _backend.readNotifications(types));
      notifyListeners();
    } on ApiException {
      // Tandanya muncul lagi saat data dimuat ulang.
    }
  }

  /// Setiap login punya sesi baru, jadi perangkat yang sudah diizinkan
  /// didaftarkan lagi tanpa bertanya.
  Future<void> _preparePush() async {
    try {
      await _push.prepare();
      _pushKey = await _backend.pushKey(_push.kind);
      if (pushPermission == PushPermission.granted) await enablePush();
      notifyListeners();
    } on ApiException {
      // Dicoba lagi saat aplikasi dibuka berikutnya.
    }
  }

  /// Hasilnya false kalau pengguna tidak mengizinkan.
  Future<bool> enablePush() async {
    final Map<String, Object?>? device;
    try {
      // Browser bisa diam lama kalau layanan notifikasinya tidak menjawab.
      device = await _push
          .subscribe(_pushKey!)
          .timeout(const Duration(seconds: 45));
    } on Object {
      throw const ApiException('Notifikasi belum bisa dinyalakan di sini.');
    }
    if (device != null) await _guard(() => _backend.savePushDevice(device!));
    notifyListeners();
    return device != null;
  }

  /// Logo dan kontak hanya pelengkap, jadi tidak menahan halaman lain.
  Future<void> _loadCompany() async {
    final session = _session;
    try {
      final company = await _backend.company();
      // Pengguna bisa saja sudah berganti akun saat jawabannya datang.
      if (session != _session) return;
      _company = company;
      notifyListeners();
    } on ApiException {
      // Profil terakhir tetap ditampilkan.
    }
  }

  /// Selalu diambil baru karena tautan filenya hanya berlaku sebentar.
  Future<List<Regulation>> regulations() => _guard(_backend.regulations);

  /// Permintaan ke layanan HR, misalnya tiket atau slip gaji.
  Future<T> ask<T>(Future<T> Function(EmployeeServices services) action) =>
      _guard(() => action(_backend.services));

  Object _firstError(Object? errors) {
    final (a, b, c, d) =
        errors! as (AsyncError?, AsyncError?, AsyncError?, AsyncError?);
    return (a ?? b ?? c ?? d)!.error;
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

  Future<void> reviewLeave(
    int id, {
    required bool isApproved,
    required String note,
  }) => _guard(() async {
    _leave = await _backend.reviewLeave(id, isApproved: isApproved, note: note);
    notifyListeners();
  });

  Future<void> submitResign({
    required DateTime lastDay,
    required String reason,
    List<NewFile> files = const [],
  }) => _guard(() async {
    _resigns = await _backend.submitResign(
      lastDay: lastDay,
      reason: reason,
      files: files,
    );
    notifyListeners();
  });

  Future<void> cancelResign() => _guard(() async {
    _resigns = await _backend.cancelResign();
    notifyListeners();
  });

  Future<void> markRead(Announcement announcement) => _guard(() async {
    if (announcement.isRead) return;
    await _backend.markRead(announcement);
    _update(announcement, (item) => item.copyWith(isRead: true));
    // Server ikut menandai notifikasinya, jadi angka di lonceng berkurang.
    unawaited(_loadNotifications());
  });

  void _update(
    Announcement announcement,
    Announcement Function(Announcement item) change,
  ) {
    _announcements = [
      for (final item in _announcements)
        item.id == announcement.id ? change(item) : item,
    ];
    notifyListeners();
  }

  /// Layar langsung berubah. Kalau server menolak, tandanya dikembalikan.
  Future<void> setLiked(
    Announcement announcement, {
    required bool liked,
  }) => _guard(() async {
    var confirmed = latest(announcement);
    _update(announcement, (item) => item.withLiked(liked));
    // Ketukan berikutnya dikirim oleh permintaan yang masih berjalan.
    if (!_likesInFlight.add(announcement.id)) return;
    try {
      while (latest(announcement).isLiked != confirmed.isLiked) {
        final wanted = latest(announcement).isLiked;
        final likes = await _backend.setLiked(announcement, liked: wanted);
        confirmed = confirmed.copyWith(isLiked: wanted, likes: likes);
      }
      _update(announcement, (item) => item.copyWith(likes: confirmed.likes));
    } on ApiException {
      _update(
        announcement,
        (item) =>
            item.copyWith(isLiked: confirmed.isLiked, likes: confirmed.likes),
      );
      rethrow;
    } finally {
      _likesInFlight.remove(announcement.id);
    }
  });

  Future<CommentPage> comments(Announcement announcement, {int? before}) =>
      _comments(
        announcement,
        () => _backend.comments(announcement, before: before),
      );

  Future<CommentPage> addComment(Announcement announcement, String body) =>
      _comments(announcement, () => _backend.addComment(announcement, body));

  Future<CommentPage> deleteComment(
    Announcement announcement,
    AnnouncementComment comment,
  ) => _comments(
    announcement,
    () => _backend.deleteComment(announcement, comment),
  );

  Future<CommentPage> _comments(
    Announcement announcement,
    Future<CommentPage> Function() request,
  ) => _guard(() async {
    final page = await request();
    _update(announcement, (item) => item.copyWith(comments: page.total));
    return page;
  });

  Future<void> changePassword({
    required String current,
    required String next,
  }) => _guard(() => _backend.changePassword(current: current, next: next));

  Future<void> chooseAvatar(String name) =>
      _changePicture(() => _backend.chooseAvatar(name));

  Future<void> uploadPicture(Uint8List photo) =>
      _changePicture(() => _backend.uploadPicture(photo));

  Future<void> removePicture() => _changePicture(() async {
    await _backend.removePicture();
    return null;
  });

  Future<void> _changePicture(Future<ImageProvider?> Function() request) =>
      _guard(() async {
        final picture = await request();
        _employee = employee.withPicture(picture);
        notifyListeners();
      });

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
