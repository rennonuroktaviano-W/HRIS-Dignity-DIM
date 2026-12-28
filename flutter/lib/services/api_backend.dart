import 'dart:convert';

import '../features/announcement/domain/announcement.dart';
import '../features/announcement/domain/announcement_comment.dart';
import '../features/attendance/domain/attendance.dart';
import '../features/attendance/domain/attendance_proof.dart';
import '../features/company/domain/regulation.dart';
import '../features/leave/domain/leave_request.dart';
import '../features/resign/domain/resign_request.dart';
import '../shared/models/company.dart';
import '../shared/models/employee.dart';
import 'api_client.dart';
import 'hris_backend.dart';
import 'location_service.dart';
import 'token_store.dart';

typedef _Json = Map<String, Object?>;

/// Data dari API di folder `web`.
class ApiBackend implements HrisBackend {
  ApiBackend({ApiClient? api, this.tokenStore = const SecureTokenStore()})
    : _api = api ?? ApiClient();

  final ApiClient _api;
  final TokenStore tokenStore;

  @override
  Future<Session?> restore() async {
    final token = await tokenStore.read();
    if (token == null) return null;
    _api.token = token;
    try {
      return _session(await _api.request('GET', 'me') as _Json);
    } on ApiException catch (error) {
      if (!error.isSessionEnded) rethrow;
      await forget();
      return null;
    }
  }

  @override
  Future<Session> login({
    required String companyCode,
    required String name,
    required String password,
  }) async {
    _api.token = null;
    final json = await _api.request(
      'POST',
      'auth/login',
      body: {'companyCode': companyCode, 'name': name, 'password': password},
    ) as _Json;
    final token = json['token']! as String;
    _api.token = token;
    await tokenStore.write(token);
    return _session(json);
  }

  @override
  Future<void> logout() async {
    // Tanpa internet pun pengguna tetap bisa keluar dari perangkat ini.
    final request = _api
        .request('POST', 'auth/logout')
        .then<void>((_) {}, onError: (_) {});
    await forget();
    await request;
  }

  @override
  Future<void> forget() async {
    _api.token = null;
    await tokenStore.clear();
  }

  @override
  Future<Company> company() async {
    final json = await _api.request('GET', 'company') as _Json;
    return Company(
      name: json['name']! as String,
      phone: json['phone'] as String?,
      email: json['email'] as String?,
      website: json['website'] as String?,
      address: json['address'] as String?,
      logo: switch (json['logo']) {
        final String logo => base64Decode(logo),
        _ => null,
      },
    );
  }

  @override
  Future<List<Regulation>> regulations() async => [
    for (final json in _list(
      await _api.request('GET', 'regulations'),
      'regulations',
    ))
      Regulation(
        title: json['title']! as String,
        size: json['size']! as int,
        addedAt: _time(json['addedAt']),
        file: _api.resolve(json['file']! as String),
      ),
  ];

  @override
  Future<void> changePassword({
    required String current,
    required String next,
  }) => _api.request(
    'POST',
    'auth/password',
    body: {'current': current, 'next': next},
  );

  @override
  Future<LocationCheck> checkLocation(LocationFix fix, DateTime now) async {
    final json = await _api.request(
      'POST',
      'attendance/location',
      body: {'latitude': fix.latitude, 'longitude': fix.longitude},
    ) as _Json;
    return LocationCheck(
      fix: fix,
      officeName: json['office']! as String,
      distance: (json['distance']! as num).toDouble(),
      radius: (json['radius']! as num).toDouble(),
      checkedAt: now,
    );
  }

  @override
  Future<List<AttendanceRecord>> attendance() async =>
      _records(await _api.request('GET', 'attendance'));

  @override
  Future<List<AttendanceRecord>> recordAttendance(
    AttendanceProof proof, {
    required bool isCheckOut,
    required DateTime now,
  }) async {
    final fix = proof.location.fix;
    final outside = proof.outside;
    final age = now.difference(proof.takenAt).inSeconds;
    return _records(
      await _api.upload(
        'attendance',
        fields: {
          'type': isCheckOut ? 'out' : 'in',
          'latitude': '${fix.latitude}',
          'longitude': '${fix.longitude}',
          'accuracy': '${fix.accuracy}',
          'photoAge': '${age < 0 ? 0 : age}',
          if (outside != null) ...{
            'outsideType': outside.type.name,
            'note': outside.note,
            'place': ?outside.place,
          },
        },
        files: {'photo': proof.photo},
      ),
    );
  }

  @override
  Future<LeaveOverview> leave() async =>
      _leave(await _api.request('GET', 'leave'));

  @override
  Future<LeaveOverview> submitLeave(LeaveDraft draft) async => _leave(
    await _api.upload(
      'leave',
      fields: {
        'type': draft.type.name,
        'start': _date(draft.start),
        'end': _date(draft.end),
        'reason': draft.reason,
      },
      files: {'attachment': ?draft.photo},
    ),
  );

  @override
  Future<List<ResignRequest>> resigns() async =>
      _resigns(await _api.request('GET', 'resign'));

  @override
  Future<List<ResignRequest>> submitResign({
    required DateTime lastDay,
    required String reason,
  }) async => _resigns(
    await _api.request(
      'POST',
      'resign',
      body: {'lastDay': _date(lastDay), 'reason': reason},
    ),
  );

  @override
  Future<List<ResignRequest>> cancelResign() async =>
      _resigns(await _api.request('DELETE', 'resign'));

  List<ResignRequest> _resigns(Object? response) => [
    for (final json in _list(response, 'requests'))
      ResignRequest(
        lastDay: _time(json['lastDay']),
        reason: json['reason']! as String,
        submittedAt: _time(json['submittedAt']),
        status: LeaveStatus.values.byName(json['status']! as String),
        reviewNote: json['reviewNote'] as String?,
      ),
  ];

  @override
  Future<List<Announcement>> announcements() async => [
    for (final json in _list(
      await _api.request('GET', 'announcements'),
      'announcements',
    ))
      Announcement(
        id: json['id']! as int,
        title: json['title']! as String,
        summary: json['summary']! as String,
        paragraphs: (json['body']! as String)
            .split(RegExp(r'\s*\n\s*'))
            .where((paragraph) => paragraph.isNotEmpty)
            .toList(),
        sender: json['sender']! as String,
        date: _time(json['publishedAt']),
        isRead: json['isRead']! as bool,
        allowLikes: json['allowLikes']! as bool,
        allowComments: json['allowComments']! as bool,
        likes: json['likes']! as int,
        isLiked: json['isLiked']! as bool,
        comments: json['comments']! as int,
      ),
  ];

  @override
  Future<void> markRead(Announcement announcement) =>
      _api.request('POST', 'announcements/${announcement.id}/read');

  @override
  Future<int> setLiked(Announcement announcement, {required bool liked}) async {
    final json = await _api.request(
      'POST',
      'announcements/${announcement.id}/like',
      body: {'liked': liked},
    ) as _Json;
    return json['likes']! as int;
  }

  @override
  Future<CommentPage> comments(Announcement announcement, {int? before}) async {
    final path = _commentPath(announcement);
    return _comments(
      await _api.request('GET', before == null ? path : '$path?before=$before'),
    );
  }

  @override
  Future<CommentPage> addComment(
    Announcement announcement,
    String body,
  ) async => _comments(
    await _api.request(
      'POST',
      _commentPath(announcement),
      body: {'body': body},
    ),
  );

  @override
  Future<CommentPage> deleteComment(
    Announcement announcement,
    AnnouncementComment comment,
  ) async => _comments(
    await _api.request('DELETE', '${_commentPath(announcement)}/${comment.id}'),
  );

  String _commentPath(Announcement announcement) =>
      'announcements/${announcement.id}/comments';

  CommentPage _comments(Object? response) {
    final page = response! as _Json;
    return CommentPage(
      total: page['total']! as int,
      hasMore: page['hasMore']! as bool,
      comments: [
        for (final json in _list(response, 'comments'))
          AnnouncementComment(
            id: json['id']! as int,
            name: json['name']! as String,
            position: json['position'] as String?,
            isHr: json['isHr']! as bool,
            isMine: json['isMine']! as bool,
            body: json['body']! as String,
            sentAt: _time(json['sentAt']),
          ),
      ],
    );
  }

  Session _session(_Json json) {
    final employee = json['employee']! as _Json;
    return Session(
      now: _time(json['now']),
      schedule: WorkSchedule(
        start: _duration(json['workStart']! as String),
        end: _duration(json['workEnd']! as String),
      ),
      employee: Employee(
        name: employee['name']! as String,
        companyCode: employee['companyCode']! as String,
        employeeId: employee['employeeNumber']! as String,
        position: employee['position']! as String,
        division: employee['division']! as String,
        manager: employee['manager'] as String?,
        joinedAt: _optionalTime(employee['joinedOn']),
        canWorkOutside: employee['canWorkOutside']! as bool,
      ),
    );
  }

  List<AttendanceRecord> _records(Object? response) => [
    for (final json in _list(response, 'records'))
      AttendanceRecord(
        date: _time(json['date']),
        status: AttendanceStatus.values.byName(json['status']! as String),
        checkIn: _optionalTime(json['checkIn']),
        checkOut: _optionalTime(json['checkOut']),
        note: switch (json['leaveType']) {
          final String type => LeaveType.values.byName(type).label,
          _ => json['note'] as String?,
        },
        outside: switch (json['outside']) {
          final _Json outside => OutsideWork(
            type: OutsideWorkType.values.byName(outside['type']! as String),
            note: outside['note']! as String,
            place: outside['place'] as String?,
            review: OutsideReview.values.byName(outside['review']! as String),
          ),
          _ => null,
        },
      ),
  ];

  LeaveOverview _leave(Object? response) => LeaveOverview(
    balances: {
      for (final json in _list(response, 'balances'))
        json['year']! as int: LeaveBalance(
          quota: json['quota']! as int,
          used: json['used']! as int,
          pending: json['pending']! as int,
        ),
    },
    holidays: {
      for (final date in (response! as _Json)['holidays']! as List) _time(date),
    },
    requests: [
      for (final json in _list(response, 'requests'))
        LeaveRequest(
          type: LeaveType.values.byName(json['type']! as String),
          start: _time(json['start']),
          end: _time(json['end']),
          days: json['days']! as int,
          reason: json['reason']! as String,
          submittedAt: _time(json['submittedAt']),
          status: LeaveStatus.values.byName(json['status']! as String),
          reviewNote: json['reviewNote'] as String?,
        ),
    ],
  );

  static List<_Json> _list(Object? response, String key) =>
      ((response! as _Json)[key]! as List).cast<_Json>();

  // Server mengirim jam perusahaan tanpa zona waktu, jadi jam yang tampil
  // sama walaupun zona waktu HP berbeda.
  static DateTime _time(Object? value) => DateTime.parse(value! as String);
  static DateTime? _optionalTime(Object? value) =>
      value == null ? null : _time(value);

  static String _date(DateTime date) => date.toIso8601String().substring(0, 10);

  static Duration _duration(String time) {
    final [hours, minutes] = time.split(':').map(int.parse).toList();
    return Duration(hours: hours, minutes: minutes);
  }
}
