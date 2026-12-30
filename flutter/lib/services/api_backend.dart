import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/widgets.dart';

import '../core/theme/app_colors.dart';
import '../features/announcement/domain/announcement.dart';
import '../features/announcement/domain/announcement_comment.dart';
import '../features/attendance/domain/attendance.dart';
import '../features/attendance/domain/attendance_proof.dart';
import '../features/company/domain/regulation.dart';
import '../features/leave/domain/leave_request.dart';
import '../features/notification/domain/app_notification.dart';
import '../features/resign/domain/resign_request.dart';
import '../shared/models/avatars.dart';
import '../shared/models/attachment.dart';
import '../shared/models/company.dart';
import '../shared/models/employee.dart';
import 'api_client.dart';
import 'api_services.dart';
import 'employee_services.dart';
import 'hris_backend.dart';
import 'json.dart';
import 'location_service.dart';
import 'token_store.dart';

/// Data dari API di folder `web`.
class ApiBackend implements HrisBackend {
  ApiBackend({ApiClient? api, this.tokenStore = const SecureTokenStore()})
    : _api = api ?? ApiClient();

  final ApiClient _api;
  final TokenStore tokenStore;

  @override
  late final EmployeeServices services = ApiServices(_api);

  @override
  Future<Session?> restore() async {
    final token = await tokenStore.read();
    if (token == null) return null;
    _api.token = token;
    try {
      return _session(await _api.request('GET', 'me') as Json);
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
    ) as Json;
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
    final json = await _api.request('GET', 'company') as Json;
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
    for (final json in jsonList(
      await _api.request('GET', 'regulations'),
      'regulations',
    ))
      Regulation(
        title: json['title']! as String,
        number: json['number'] as String?,
        effectiveOn: jsonOptionalTime(json['effectiveOn']),
        size: json['size'] as int?,
        file: switch (json['file']) {
          final String path => _api.resolve(path),
          _ => null,
        },
        chapters: [
          for (final chapter in jsonList(json, 'chapters'))
            RegulationChapter(
              title: chapter['title']! as String,
              articles: [
                for (final article in jsonList(chapter, 'articles'))
                  RegulationArticle(
                    number: article['number']! as int,
                    title: article['title']! as String,
                    body: article['body']! as String,
                  ),
              ],
            ),
        ],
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
  Future<ImageProvider?> chooseAvatar(String name) async => _picture(
    await _api.request('POST', 'me/avatar', body: {'avatar': name}) as Json,
  );

  @override
  Future<ImageProvider?> uploadPicture(Uint8List photo) async => _picture(
    await _api.upload('me/photo', fields: {}, files: {'photo': photo}) as Json,
  );

  @override
  Future<void> removePicture() => _api.request('DELETE', 'me/photo');

  /// Isinya `avatar/nama` atau `photo/id?v=versi`.
  ImageProvider? _picture(Json json) => switch (json['picture']) {
    final String path when path.startsWith('avatar/') => avatarImage(
      path.substring('avatar/'.length),
    ),
    final String path => NetworkImage(
      _api.resolve(path).toString(),
      headers: {'Authorization': 'Bearer ${_api.token}'},
    ),
    _ => null,
  };

  @override
  Future<LocationCheck> checkLocation(LocationFix fix, DateTime now) async {
    final json = await _api.request(
      'POST',
      'attendance/location',
      body: {'latitude': fix.latitude, 'longitude': fix.longitude},
    ) as Json;
    return LocationCheck(
      fix: fix,
      officeName: json['office']! as String,
      distance: (json['distance']! as num).toDouble(),
      radius: (json['radius']! as num).toDouble(),
      checkedAt: now,
      office: switch (json) {
        {'latitude': final num latitude, 'longitude': final num longitude} => (
          latitude: latitude.toDouble(),
          longitude: longitude.toDouble(),
        ),
        _ => null,
      },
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
        'start': jsonDate(draft.start),
        'end': jsonDate(draft.end),
        'reason': draft.reason,
        'sendTo': draft.sendTo.name,
        if (draft.approver case final approver?) 'approverId': '${approver.id}',
      },
      files: {'attachment': ?draft.photo},
    ),
  );

  @override
  Future<List<Colleague>> leaveApprovers() async => [
    for (final json in jsonList(
      await _api.request('GET', 'leave/approvers') as Json,
      'employees',
    ))
      Colleague(
        id: json['id']! as int,
        name: json['name']! as String,
        position: json['position']! as String,
        picture: _picture(json),
      ),
  ];

  @override
  Future<LeaveOverview> reviewLeave(
    int id, {
    required bool isApproved,
    required String note,
  }) async => _leave(
    await _api.request(
      'POST',
      'leave/team/$id',
      body: {'decision': isApproved ? 'approved' : 'rejected', 'note': note},
    ),
  );

  @override
  Future<List<ResignRequest>> resigns() async =>
      _resigns(await _api.request('GET', 'resign'));

  @override
  Future<List<ResignRequest>> submitResign({
    required DateTime lastDay,
    required String reason,
    List<NewFile> files = const [],
  }) async => _resigns(
    await _api.upload(
      'resign',
      fields: {'lastDay': jsonDate(lastDay), 'reason': reason},
      attachments: files,
    ),
  );

  @override
  Future<List<ResignRequest>> cancelResign() async =>
      _resigns(await _api.request('DELETE', 'resign'));

  List<ResignRequest> _resigns(Object? response) => [
    for (final json in jsonList(response, 'requests'))
      ResignRequest(
        lastDay: jsonTime(json['lastDay']),
        reason: json['reason']! as String,
        submittedAt: jsonTime(json['submittedAt']),
        status: LeaveStatus.values.byName(json['status']! as String),
        reviewNote: json['reviewNote'] as String?,
        files: jsonAttachments(json, _api),
      ),
  ];

  @override
  Future<NotificationOverview> notifications() async =>
      _notifications(await _api.request('GET', 'notifications'));

  @override
  Future<NotificationOverview> readNotifications(
    Iterable<NotificationType> types,
  ) async => _notifications(
    await _api.request(
      'POST',
      'notifications/read',
      body: {
        'types': [for (final type in types) type.code],
      },
    ),
  );

  NotificationOverview _notifications(Object? response) => NotificationOverview(
    items: [
      for (final json in jsonList(response, 'notifications'))
        if (NotificationType.fromCode(json['type']) case final type?)
          AppNotification(
            id: json['id']! as int,
            type: type,
            targetId: json['targetId'] as int?,
            title: json['title']! as String,
            body: json['body']! as String,
            sentAt: jsonTime(json['sentAt']),
            isRead: json['isRead']! as bool,
          ),
    ],
    unread: {
      for (final MapEntry(:key, :value)
          in ((response! as Json)['unread']! as Json).entries)
        ?NotificationType.fromCode(key): value! as int,
    },
  );

  @override
  Future<String?> pushKey(String kind) async {
    final options = await _api.request('GET', 'push') as Json;
    if (kind == 'web') return options['webKey'] as String?;
    // Firebase di Android tidak memerlukan kunci dari server.
    return options[kind] == true ? '' : null;
  }

  @override
  Future<void> savePushDevice(Map<String, Object?> device) =>
      _api.request('POST', 'push', body: device);

  @override
  Future<List<Announcement>> announcements() async => [
    for (final json in jsonList(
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
        date: jsonTime(json['publishedAt']),
        isRead: json['isRead']! as bool,
        allowLikes: json['allowLikes']! as bool,
        allowComments: json['allowComments']! as bool,
        likes: json['likes']! as int,
        isLiked: json['isLiked']! as bool,
        comments: json['comments']! as int,
        files: jsonAttachments(json, _api),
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
    ) as Json;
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
    final page = response! as Json;
    return CommentPage(
      total: page['total']! as int,
      hasMore: page['hasMore']! as bool,
      comments: [
        for (final json in jsonList(response, 'comments'))
          AnnouncementComment(
            id: json['id']! as int,
            name: json['name']! as String,
            position: json['position'] as String?,
            picture: _picture(json),
            isHr: json['isHr']! as bool,
            isMine: json['isMine']! as bool,
            body: json['body']! as String,
            sentAt: jsonTime(json['sentAt']),
          ),
      ],
    );
  }

  Session _session(Json json) {
    final employee = json['employee']! as Json;
    return Session(
      now: jsonTime(json['now']),
      brand: BrandTheme.fromName(json['theme'] as String?),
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
        joinedAt: jsonOptionalTime(employee['joinedOn']),
        canWorkOutside: employee['canWorkOutside']! as bool,
        picture: _picture(employee),
      ),
    );
  }

  List<AttendanceRecord> _records(Object? response) => [
    for (final json in jsonList(response, 'records'))
      AttendanceRecord(
        date: jsonTime(json['date']),
        status:
            AttendanceStatus.values.asNameMap()[json['status']] ??
            AttendanceStatus.present,
        checkIn: jsonOptionalTime(json['checkIn']),
        checkOut: jsonOptionalTime(json['checkOut']),
        note: switch (json['leaveType']) {
          final String type => LeaveType.values.byName(type).label,
          _ => json['note'] as String?,
        },
        outside: switch (json['outside']) {
          final Json outside => OutsideWork(
            type: OutsideWorkType.values.byName(outside['type']! as String),
            note: outside['note']! as String,
            place: outside['place'] as String?,
            review: OutsideReview.values.byName(outside['review']! as String),
          ),
          _ => null,
        },
      ),
  ];

  LeaveOverview _leave(Object? body) {
    final response = body! as Json;
    return LeaveOverview(
      balances: {
        for (final json in jsonList(response, 'balances'))
          json['year']! as int: LeaveBalance(
            quota: json['quota']! as int,
            used: json['used']! as int,
            pending: json['pending']! as int,
          ),
      },
      holidays: {
        for (final date in response['holidays']! as List) jsonTime(date),
      },
      requests: jsonList(response, 'requests').map(_leaveRequest).toList(),
      head: switch (response['head']) {
        final Json head => (
          name: head['name']! as String,
          position: head['position']! as String,
        ),
        _ => null,
      },
      team: switch (response['team']) {
        final Json team => (
          division: team['division']! as String,
          requests: [
            for (final json in jsonList(team, 'requests'))
              TeamLeave(
                id: json['id']! as int,
                name: json['name']! as String,
                position: json['position']! as String,
                picture: _picture(json),
                request: _leaveRequest(json),
                photo: switch (json['photo']) {
                  final String path => NetworkImage('${_api.resolve(path)}'),
                  _ => null,
                },
              ),
          ],
        ),
        _ => null,
      },
    );
  }

  LeaveRequest _leaveRequest(Json json) => LeaveRequest(
    type: LeaveType.values.byName(json['type']! as String),
    start: jsonTime(json['start']),
    end: jsonTime(json['end']),
    days: json['days']! as int,
    reason: json['reason']! as String,
    submittedAt: jsonTime(json['submittedAt']),
    status: LeaveStatus.values.byName(json['status']! as String),
    sendTo: LeaveApprover.values.byName(json['sendTo'] as String? ?? 'head'),
    approver: json['approver'] as String?,
    reviewer: json['reviewer'] as String?,
    reviewNote: json['reviewNote'] as String?,
  );

  static Duration _duration(String time) {
    final [hours, minutes] = time.split(':').map(int.parse).toList();
    return Duration(hours: hours, minutes: minutes);
  }
}
