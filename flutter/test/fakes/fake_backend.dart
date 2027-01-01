import 'dart:typed_data';

import 'package:flutter/widgets.dart';
import 'package:hris_dignity_dim/core/utils/formatters.dart';
import 'package:hris_dignity_dim/features/announcement/domain/announcement.dart';
import 'package:hris_dignity_dim/features/announcement/domain/announcement_comment.dart';
import 'package:hris_dignity_dim/features/attendance/domain/attendance.dart';
import 'package:hris_dignity_dim/features/attendance/domain/attendance_proof.dart';
import 'package:hris_dignity_dim/features/company/domain/regulation.dart';
import 'package:hris_dignity_dim/features/leave/domain/leave_request.dart';
import 'package:hris_dignity_dim/features/notification/domain/app_notification.dart';
import 'package:hris_dignity_dim/features/resign/domain/resign_request.dart';
import 'package:hris_dignity_dim/services/api_client.dart';
import 'package:hris_dignity_dim/services/hris_backend.dart';
import 'package:hris_dignity_dim/services/location_service.dart';
import 'package:hris_dignity_dim/shared/models/attachment.dart';
import 'package:hris_dignity_dim/shared/models/avatars.dart';
import 'package:hris_dignity_dim/shared/models/company.dart';
import 'package:hris_dignity_dim/shared/models/employee.dart';

import 'fake_office.dart';
import 'fake_services.dart';
import 'sample_announcements.dart';
import 'sample_notifications.dart';

/// Server palsu di memori, hanya untuk tes.
class FakeBackend implements HrisBackend {
  FakeBackend({DateTime Function()? clock}) : _clock = clock ?? DateTime.now;

  /// Password khusus untuk melihat tampilan login gagal.
  static const wrongPassword = 'salah';

  static const _quota = 12;
  static const _schedule = WorkSchedule();

  final DateTime Function() _clock;

  @override
  late FakeServices services = FakeServices(_clock);

  String _companyCode = '';
  OfficeLocation? _office;
  AttendanceRecord? _today;
  List<LeaveRequest> _requests = [];
  List<TeamLeave> _team = [];
  List<ResignRequest> _resigns = [];
  List<Announcement> _announcements = sampleAnnouncements;
  NotificationOverview _notifications = const NotificationOverview();
  Map<int, List<AnnouncementComment>> _comments = {};
  int _lastCommentId = 100;
  static const _name = 'Budi Santoso';
  ImageProvider? _picture;

  @override
  Future<Session?> restore() async => null;

  @override
  Future<Session> login({
    required String companyCode,
    required String name,
    required String password,
  }) async {
    if (password == wrongPassword) {
      throw const ApiException(
        'Username atau password tidak cocok',
        statusCode: 401,
        code: 'wrong_login',
      );
    }
    _companyCode = companyCode.toUpperCase();
    _office = null;
    _today = null;
    _picture = null;
    _resigns = [];
    _team = [
      TeamLeave(
        id: 1,
        name: 'Rina Marlina',
        position: 'Staf klaim',
        request: LeaveRequest(
          type: LeaveType.annual,
          start: DateTime(2027, 1, 4),
          end: DateTime(2027, 1, 5),
          days: 2,
          reason: 'Acara keluarga di Bandung',
          submittedAt: DateTime(2026, 12, 27, 9, 30),
          status: LeaveStatus.pending,
          sendTo: LeaveApprover.head,
        ),
      ),
    ];
    services = FakeServices(_clock);
    _notifications = sampleNotifications;
    _announcements = sampleAnnouncements;
    _comments = {
      for (final MapEntry(:key, :value) in sampleComments.entries)
        key: List.of(value),
    };
    _requests = [
      _approved(LeaveType.permit, DateTime(2026, 12, 21), 1, 'Izin keluarga'),
      _approved(LeaveType.annual, DateTime(2026, 11, 12), 2, 'Acara keluarga'),
      _approved(LeaveType.sick, DateTime(2026, 10, 6), 1, 'Demam'),
    ];
    return Session(
      employee: Employee(
        name: _name,
        companyCode: _companyCode,
        employeeId: '2403017',
        position: 'Staf operasional',
        division: 'Operasional',
        manager: 'Sari Wulandari',
        joinedAt: DateTime(2024, 3, 3),
        canWorkOutside: FakeOffice.allowsOutside(_companyCode),
      ),
      schedule: _schedule,
      now: _clock(),
    );
  }

  @override
  Future<void> logout() async {}

  @override
  Future<Company> company() async => const Company(
    name: 'PT Contoh Sejahtera',
    phone: '021 5550100',
    email: 'hr@contoh.test',
    address: 'Jalan Contoh 1, Jakarta',
  );

  @override
  Future<List<Regulation>> regulations() async => [
    Regulation(
      title: 'Peraturan perusahaan',
      number: '01/HR/2026',
      effectiveOn: DateTime(2026),
      chapters: const [
        RegulationChapter(
          title: 'Ketentuan umum',
          articles: [
            RegulationArticle(
              number: 1,
              title: 'Ruang lingkup',
              body:
                  '(1) Peraturan ini berlaku untuk semua karyawan.\n'
                  '(2) Karyawan wajib membaca dan mematuhinya.',
            ),
          ],
        ),
        RegulationChapter(
          title: 'Waktu kerja',
          articles: [
            RegulationArticle(
              number: 2,
              title: 'Hari dan jam kerja',
              body:
                  '(1) Hari kerja adalah Senin sampai Jumat.\n'
                  '(2) Jam kerja mulai pukul 08.00 sampai 17.00.',
            ),
            RegulationArticle(
              number: 3,
              title: 'Absensi',
              body: 'Karyawan wajib absen masuk dan pulang lewat aplikasi.',
            ),
          ],
        ),
      ],
      size: 420000,
      file: Uri.parse('https://contoh.test/peraturan.pdf'),
    ),
    Regulation(
      title: 'Kode etik',
      size: 180000,
      file: Uri.parse('https://contoh.test/kode-etik.pdf'),
    ),
  ];

  @override
  Future<void> forget() async {}

  @override
  Future<void> changePassword({
    required String current,
    required String next,
  }) async => throw const ApiException('Password tidak bisa diubah di tes.');

  @override
  Future<ImageProvider?> chooseAvatar(String name) async =>
      _picture = avatarImage(name);

  @override
  Future<ImageProvider?> uploadPicture(Uint8List photo) async =>
      _picture = MemoryImage(photo);

  @override
  Future<void> removePicture() async => _picture = null;

  @override
  Future<LocationCheck> checkLocation(LocationFix fix, DateTime now) async {
    final office = _office ??= FakeOffice.near(fix, _companyCode);
    return LocationCheck(
      fix: fix,
      officeName: office.name,
      distance: office.distanceTo(fix),
      radius: office.radius,
      checkedAt: now,
    );
  }

  @override
  Future<List<AttendanceRecord>> attendance() async {
    final today = dateOnly(_clock());
    return [
      if (_today case final record? when record.date == today) record,
      for (var day = today.day - 1; day >= 1; day--)
        if (DateTime(today.year, today.month, day) case final date
            when date.weekday <= DateTime.friday)
          _sampleRecord(date),
    ];
  }

  @override
  Future<List<AttendanceRecord>> recordAttendance(
    AttendanceProof proof, {
    required bool isCheckOut,
    required DateTime now,
  }) {
    final checkIn = isCheckOut ? _today!.checkIn! : proof.takenAt;
    _today = AttendanceRecord(
      date: dateOnly(proof.takenAt),
      status: AttendanceStatus.present,
      checkIn: checkIn,
      checkOut: isCheckOut ? proof.takenAt : null,
      outside: proof.outside ?? (isCheckOut ? _today!.outside : null),
    );
    return attendance();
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
      status: AttendanceStatus.present,
      checkIn: checkIn,
      checkOut: DateTime(date.year, date.month, date.day, 17, date.day % 11),
    );
  }

  @override
  Future<LeaveOverview> leave() async {
    final year = _clock().year;
    return LeaveOverview(
      balances: {year: _balance(year, 4), year + 1: _balance(year + 1, 0)},
      requests: List.of(_requests),
      head: _leadsDivision || _hasNoDivision
          ? null
          : (name: 'Sari Wulandari', position: 'Head operasional'),
      deputy: _hasNoDivision
          ? null
          : (name: 'Tono Hidayat', position: 'Staf lapangan'),
      ownRole: _leadsDivision ? LeaveApprover.head : null,
      team: _leadsDivision ? (division: 'Operasional', requests: _team) : null,
    );
  }

  /// Kode perusahaan "head" membuka layar persetujuan head divisi.
  bool get _leadsDivision => _companyCode == 'HEAD';

  /// Kode perusahaan "baru" belum mengatur divisi karyawannya.
  bool get _hasNoDivision => _companyCode == 'BARU';

  @override
  Future<LeaveOverview> reviewLeave(
    int id, {
    required bool isApproved,
    required String note,
  }) {
    _team = [
      for (final item in _team)
        item.id == id
            ? TeamLeave(
                id: id,
                name: item.name,
                position: item.position,
                request: LeaveRequest(
                  type: item.request.type,
                  start: item.request.start,
                  end: item.request.end,
                  days: item.request.days,
                  reason: item.request.reason,
                  submittedAt: item.request.submittedAt,
                  status: isApproved
                      ? LeaveStatus.approved
                      : LeaveStatus.rejected,
                  sendTo: LeaveApprover.head,
                  reviewNote: note.isEmpty ? null : note,
                ),
              )
            : item,
    ];
    return leave();
  }

  LeaveBalance _balance(int year, int used) => LeaveBalance(
    quota: _quota,
    used: used,
    pending: _requests
        .where(
          (request) =>
              request.type == LeaveType.annual &&
              request.status == LeaveStatus.pending &&
              request.start.year == year,
        )
        .fold(0, (total, request) => total + request.days),
  );

  @override
  Future<LeaveOverview> submitLeave(LeaveDraft draft) {
    _requests.insert(
      0,
      LeaveRequest(
        type: draft.type,
        start: draft.start,
        end: draft.end,
        days: countWorkdays(draft.start, draft.end),
        reason: draft.reason,
        submittedAt: _clock(),
        status: LeaveStatus.pending,
        sendTo: draft.sendTo,
        approver: switch (draft.sendTo) {
          LeaveApprover.head => 'Sari Wulandari',
          LeaveApprover.deputy => 'Tono Hidayat',
          LeaveApprover.hr => null,
        },
      ),
    );
    return leave();
  }

  @override
  Future<List<ResignRequest>> resigns() async => _resigns;

  @override
  Future<List<ResignRequest>> submitResign({
    required DateTime lastDay,
    required String reason,
    List<NewFile> files = const [],
  }) async => _resigns = [
    ResignRequest(
      lastDay: lastDay,
      reason: reason,
      submittedAt: _clock(),
      status: LeaveStatus.pending,
      files: fakeAttachments(files),
    ),
    ..._resigns,
  ];

  @override
  Future<List<ResignRequest>> cancelResign() async => _resigns = [
    for (final item in _resigns)
      item.status == LeaveStatus.pending
          ? ResignRequest(
              lastDay: item.lastDay,
              reason: item.reason,
              submittedAt: item.submittedAt,
              status: LeaveStatus.cancelled,
              files: item.files,
            )
          : item,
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

  @override
  Future<NotificationOverview> notifications() async => _notifications;

  @override
  Future<NotificationOverview> readNotifications(
    Iterable<NotificationType> types,
  ) async => _notifications = _notifications.markRead(types);

  @override
  Future<String?> pushKey(String kind) async => null;

  @override
  Future<void> savePushDevice(Map<String, Object?> device) async {}

  @override
  Future<List<Announcement>> announcements() async => [
    for (final announcement in _announcements)
      announcement.copyWith(comments: _comments[announcement.id]?.length),
  ];

  @override
  Future<void> markRead(Announcement announcement) async =>
      _update(announcement, (item) => item.copyWith(isRead: true));

  @override
  Future<int> setLiked(
    Announcement announcement, {
    required bool liked,
  }) async => _update(announcement, (item) => item.withLiked(liked)).likes;

  Announcement _update(
    Announcement announcement,
    Announcement Function(Announcement item) change,
  ) {
    _announcements = [
      for (final item in _announcements)
        item.id == announcement.id ? change(item) : item,
    ];
    return _announcements.firstWhere((item) => item.id == announcement.id);
  }

  @override
  Future<CommentPage> comments(Announcement announcement, {int? before}) async {
    final comments = _comments[announcement.id] ?? const [];
    return CommentPage(comments: List.of(comments), total: comments.length);
  }

  @override
  Future<CommentPage> addComment(Announcement announcement, String body) {
    _comments
        .putIfAbsent(announcement.id, () => [])
        .insert(
          0,
          AnnouncementComment(
            id: ++_lastCommentId,
            name: _name,
            picture: _picture,
            body: body,
            sentAt: _clock(),
            isMine: true,
          ),
        );
    return comments(announcement);
  }

  @override
  Future<CommentPage> deleteComment(
    Announcement announcement,
    AnnouncementComment comment,
  ) {
    _comments[announcement.id]?.removeWhere((item) => item.id == comment.id);
    return comments(announcement);
  }
}
