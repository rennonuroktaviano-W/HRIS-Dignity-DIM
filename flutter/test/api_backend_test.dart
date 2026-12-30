import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hris_dignity_dim/app/app.dart';
import 'package:hris_dignity_dim/app/app_state.dart';
import 'package:hris_dignity_dim/core/theme/app_colors.dart';
import 'package:hris_dignity_dim/core/utils/formatters.dart';
import 'package:hris_dignity_dim/features/attendance/domain/attendance.dart';
import 'package:hris_dignity_dim/features/attendance/domain/attendance_proof.dart';
import 'package:hris_dignity_dim/features/attendance/presentation/location_check_page.dart';
import 'package:hris_dignity_dim/features/attendance/presentation/widgets/location_radar.dart';
import 'package:hris_dignity_dim/features/attendance/presentation/widgets/office_map.dart';
import 'package:hris_dignity_dim/features/document/domain/employee_document.dart';
import 'package:hris_dignity_dim/features/leave/domain/leave_request.dart';
import 'package:hris_dignity_dim/features/facility/domain/facility.dart';
import 'package:hris_dignity_dim/features/medical/domain/medical_claim.dart';
import 'package:hris_dignity_dim/features/notification/domain/app_notification.dart';
import 'package:hris_dignity_dim/features/performance/domain/performance.dart';
import 'package:hris_dignity_dim/features/plan/domain/plan.dart';
import 'package:hris_dignity_dim/features/ticket/domain/ticket.dart';
import 'package:hris_dignity_dim/features/ticket/presentation/ticket_detail_page.dart';
import 'package:hris_dignity_dim/services/api_backend.dart';
import 'package:hris_dignity_dim/services/api_client.dart';
import 'package:hris_dignity_dim/services/push/push_service.dart';
import 'package:hris_dignity_dim/services/token_store.dart';
import 'package:hris_dignity_dim/shared/models/attachment.dart';
import 'package:hris_dignity_dim/shared/models/avatars.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'fake_devices.dart';

class MemoryTokenStore implements TokenStore {
  MemoryTokenStore([this.token]);

  String? token;

  @override
  Future<String?> read() async => token;

  @override
  Future<void> write(String token) async => this.token = token;

  @override
  Future<void> clear() async => token = null;
}

class FakePush implements PushService {
  bool isAllowed = false;

  @override
  String kind = 'web';

  @override
  Future<void> prepare() async {}

  @override
  PushPermission get permission =>
      isAllowed ? PushPermission.granted : PushPermission.ask;

  @override
  Future<Map<String, Object?>?> subscribe(String key) async =>
      isAllowed ? {'endpoint': 'https://push.test/$key'} : null;

  @override
  void listen({
    required void Function() onReceived,
    required void Function() onOpened,
  }) {}
}

const _profile = {
  'now': '2026-12-28T07:52:00',
  'workStart': '09:00',
  'workEnd': '18:00',
  'theme': 'laut',
  'employee': {
    'name': 'Budi Santoso',
    'companyCode': 'DIM01',
    'employeeNumber': '2403017',
    'position': 'Staf',
    'division': 'Operasional',
    'manager': null,
    'joinedOn': null,
    'canWorkOutside': true,
  },
};

const _records = {
  'records': [
    {
      'date': '2026-12-28',
      'status': 'present',
      'checkIn': '2026-12-28T07:52:00',
      'checkOut': null,
      'outside': {
        'type': 'home',
        'place': null,
        'note': 'Laporan',
        'review': 'approved',
      },
    },
    {'date': '2026-12-21', 'status': 'permit', 'leaveType': 'sick'},
  ],
};

/// Gambar PNG 1x1.
const _pixel =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk'
    '+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

Map<String, Object?> _comment(int id) => {
  'id': id,
  'name': 'Sari',
  'position': null,
  'isHr': true,
  'isMine': false,
  'body': 'Komentar $id',
  'sentAt': '2026-12-28T07:40:00',
};

/// Empat komentar, dua per halaman. Komentar 5 muncul setelah dikirim.
Map<String, Object?> _comments(http.Request request) {
  final isPost = request.method == 'POST';
  final isOlder = request.url.queryParameters['before'] == '3';
  return {
    'total': isPost ? 5 : 4,
    'hasMore': !isOlder,
    'comments': [
      for (final id in isPost ? [5, 4] : (isOlder ? [2, 1] : [4, 3]))
        _comment(id),
    ],
  };
}

void main() {
  late MemoryTokenStore tokens;
  late List<http.Request> requests;
  late bool sessionEnded;
  late bool ticketLocked;
  late int officeDistance;
  late List<Map<String, Object?>> announcements;
  Future<void>? likeDelay;
  late FakePush push;

  setUp(() {
    push = FakePush();
    tokens = MemoryTokenStore();
    requests = [];
    sessionEnded = false;
    ticketLocked = false;
    officeDistance = 40;
    announcements = [];
    likeDelay = null;
  });

  AppState buildState() => AppState(
    clock: () => DateTime(2026, 12, 28, 3),
    locationService: FakeLocationService(),
    createCamera: FakeSelfieCamera.new,
    push: push,
    backend: ApiBackend(
      tokenStore: tokens,
      api: ApiClient(
        baseUrl: 'https://api.test',
        client: MockClient((request) async {
          // Berjalan di latar setelah login, jadi urutannya tidak tetap.
          if (request.url.path != '/push' || request.method != 'GET') {
            requests.add(request);
          }
          if (sessionEnded) {
            return http.Response(
              '{"error":{"code":"session_ended","message":"Sesi berakhir."}}',
              401,
            );
          }
          final isPost = request.method == 'POST';
          if (request.url.path == '/tickets/4/messages' && ticketLocked) {
            return http.Response(
              '{"error":{"code":"closed","message":"Sudah dikunci."}}',
              409,
            );
          }
          if (request.url.path == '/announcements/7/like') {
            await likeDelay;
            final liked = (jsonDecode(request.body) as Map)['liked'] as bool;
            return http.Response('{"likes":${liked ? 9 : 8}}', 200);
          }
          final body = switch (request.url.path) {
            '/auth/login' => {'token': 'abc', ..._profile},
            '/me' => _profile,
            '/me/avatar' => {'picture': 'avatar/panda'},
            '/me/photo' => {'picture': isPost ? 'photo/5?v=1a2b3c4d' : null},
            '/attendance' => isPost ? _records : {'records': <Object>[]},
            '/leave' => {
              'balances': [
                {'year': 2026, 'quota': 12, 'used': 3, 'pending': 2},
              ],
              'holidays': ['2027-01-01'],
              'requests': <Object>[],
              'head': {'name': 'Sari', 'position': 'Head'},
              'team': null,
            },
            '/leave/approvers' => {
              'employees': [
                {'id': 8, 'name': 'Rina', 'position': 'Staf', 'picture': null},
              ],
            },
            '/leave/team/3' => {
              'balances': <Object>[],
              'holidays': <Object>[],
              'requests': <Object>[],
              'head': null,
              'team': {
                'division': 'Operasional',
                'requests': [
                  {
                    'id': 3,
                    'name': 'Rina',
                    'picture': null,
                    'position': 'Staf',
                    'type': 'annual',
                    'start': '2027-01-04',
                    'end': '2027-01-05',
                    'days': 2,
                    'reason': 'Acara',
                    'status': 'approved',
                    'reviewNote': null,
                    'photo': 'leave/3/file?s=x',
                    'submittedAt': '2026-12-28T07:52:00',
                  },
                ],
              },
            },
            '/resign' => {
              'requests': [
                if (request.method != 'GET')
                  {
                    'id': 1,
                    'lastDay': '2027-01-29',
                    'reason': 'Pindah kota',
                    'status': isPost ? 'pending' : 'cancelled',
                    'reviewNote': null,
                    'submittedAt': '2026-12-28T07:52:00',
                    'files': <Object>[],
                  },
              ],
            },
            '/attendance/location' => {
              'office': 'Kantor Uji',
              'latitude': -6.2,
              'longitude': 106.8,
              'distance': officeDistance,
              'radius': 100,
              'isInside': officeDistance <= 100,
            },
            '/tickets' || '/tickets/4' || '/tickets/4/messages' => {
              'id': 4,
              'category': 'payroll',
              'subject': 'Slip gaji',
              'status': ticketLocked ? 'closed' : 'open',
              'updatedAt': '2026-12-28T07:52:00',
              'messages': [
                {
                  ..._comment(9),
                  'files': [
                    {
                      'id': 5,
                      'name': 'slip.pdf',
                      'size': 2048,
                      'isPdf': true,
                      'file': 'attachments/5/file?s=x',
                    },
                  ],
                },
              ],
            },
            '/medical' || '/medical/6' => {
              'claims': [
                {
                  'id': 6,
                  'type': 'dental',
                  'treatedOn': '2026-12-20',
                  'amount': 450000,
                  'description': 'Tambal',
                  'status': isPost ? 'pending' : 'cancelled',
                  'approvedAmount': null,
                  'reviewNote': null,
                },
              ],
            },
            '/facilities' || '/facilities/loans' || '/facilities/loans/8' => {
              'items': [
                {
                  'id': 3,
                  'name': 'Laptop',
                  'category': 'Elektronik',
                  'icon': 'laptop',
                  'stock': 5,
                  'available': 3,
                },
              ],
              'loans': [
                {
                  'id': 8,
                  'name': 'Laptop',
                  'icon': 'laptop',
                  'quantity': 2,
                  'borrowOn': '2026-12-30',
                  'returnOn': '2027-01-02',
                  'purpose': 'Presentasi',
                  'status': isPost ? 'pending' : 'cancelled',
                  'reviewNote': null,
                  'isLate': false,
                  'submittedAt': '2026-12-28T09:12:00',
                  'reviewedAt': null,
                  'handedAt': null,
                  'returnedAt': null,
                },
              ],
            },
            '/payslips' => {
              'payslips': [
                {
                  'start': '2026-12-21',
                  'end': '2027-01-20',
                  'company': 'PT Uji',
                  'name': 'Budi',
                  'number': '20202020',
                  'bank': 'BCA',
                  'account': '20105779',
                  'salary': 1000000,
                  'additions': [
                    {'name': 'Tunjangan Transport', 'amount': 400000},
                  ],
                  'deductions': [
                    {'name': 'Potongan Pajak', 'amount': 220000},
                  ],
                  'added': 400000,
                  'deducted': 220000,
                  'takeHome': 1180000,
                  'file': 'payslips/2/file?s=x',
                },
              ],
            },
            '/documents' || '/documents/9' => {
              'documents': [
                {
                  'id': 9,
                  'type': 'other',
                  'title': 'Sertifikat',
                  'size': 2048,
                  'isPdf': true,
                  'addedAt': '2026-12-28T09:00:00',
                  'file': 'documents/9/file?s=x',
                },
              ],
            },
            '/plans' || '/plans/8' || '/plans/8/status' => {
              'plans': [
                {
                  'id': 8,
                  'date': '2026-12-28',
                  'time': '09:30',
                  'category': 'visit',
                  'title': 'Ketemu PT Uji',
                  'place': 'Jalan Uji',
                  'note': null,
                  'status': 'done',
                  'result': 'Setuju',
                  'files': <Object>[],
                },
              ],
            },
            '/performance' ||
            '/performance/reports' ||
            '/performance/reports/2' => {
              'months': [
                {
                  'period': '2026-12',
                  'score': 50,
                  'targets': [
                    {
                      'id': 4,
                      'name': 'Premi',
                      'unit': 'rupiah',
                      'target': 2000000,
                      'actual': 1000000,
                    },
                  ],
                },
              ],
              'reports': [
                {
                  'id': 2,
                  'title': 'Premi',
                  'unit': 'rupiah',
                  'amount': 500000,
                  'note': 'Dari Bogor',
                  'status': 'pending',
                  'reviewNote': null,
                  'submittedAt': '2026-12-28T07:52:00',
                  'files': <Object>[],
                },
              ],
            },
            '/regulations' => {
              'regulations': [
                {
                  'title': 'Jam kerja',
                  'number': null,
                  'effectiveOn': '2026-01-01',
                  'size': 1572864,
                  'file': 'regulations/3/file?u=1&s=abc',
                  'chapters': [
                    {
                      'title': 'Umum',
                      'articles': [
                        {'number': 1, 'title': 'Isi', 'body': '(1) Uji.'},
                      ],
                    },
                  ],
                },
              ],
            },
            '/company' => {
              'name': 'PT Uji',
              'phone': '021 555',
              'email': null,
              'website': null,
              'address': 'Jalan Uji 1',
              'logo': _pixel,
            },
            '/notifications' || '/notifications/read' => {
              'notifications': [
                {
                  'id': 21,
                  'type': 'team_leave',
                  'targetId': 3,
                  'title': 'Rina mengajukan cuti',
                  'body': '4 Januari 2027',
                  'sentAt': '2026-12-28T07:40:00',
                  'isRead': isPost,
                },
                {
                  'id': 20,
                  'type': 'jenis_baru',
                  'targetId': null,
                  'title': 'Belum dikenal',
                  'body': '-',
                  'sentAt': '2026-12-28T07:30:00',
                  'isRead': false,
                },
              ],
              'unread': isPost ? <String, int>{} : {'team_leave': 1},
            },
            '/push' => isPost ? null : {'webKey': 'kunci', 'android': true},
            '/announcements' => {'announcements': announcements},
            '/announcements/7/comments' => _comments(request),
            _ => null,
          };
          return body == null
              ? http.Response('', 204)
              : http.Response(jsonEncode(body), 200);
        }),
      ),
    ),
  );

  test('notifikasi dibaca per fitur dan perangkat didaftarkan', () async {
    final state = buildState();
    await state.signIn(companyCode: 'DIM01', name: 'Budi', password: 'x');
    await pumpEventQueue();
    // Jenis yang belum dikenal aplikasi versi ini dilewati.
    expect(state.notifications.items.single.type, NotificationType.teamLeave);
    expect(state.notifications.totalUnread, 1);
    expect(state.pushPermission, PushPermission.ask);

    await state.markSeen([NotificationType.ticket]);
    expect(requests.any((item) => item.url.path.endsWith('read')), isFalse);
    await state.markSeen([NotificationType.teamLeave]);
    expect(requests.last.body, '{"types":["team_leave"]}');
    expect(state.notifications.totalUnread, 0);

    expect(await state.enablePush(), isFalse);
    push.isAllowed = true;
    expect(await state.enablePush(), isTrue);
    expect(requests.last.url.path, '/push');
    expect(requests.last.body, '{"endpoint":"https://push.test/kunci"}');

    final backend = ApiBackend(
      api: ApiClient(
        baseUrl: 'https://api.test',
        client: MockClient(
          (_) async => http.Response('{"webKey":null,"android":true}', 200),
        ),
      ),
    );
    expect(await backend.pushKey('web'), isNull);
    expect(await backend.pushKey('android'), isEmpty);

    // Login berikutnya mendaftarkan perangkat lagi tanpa bertanya.
    requests.clear();
    await state.signIn(companyCode: 'DIM01', name: 'Budi', password: 'x');
    await pumpEventQueue();
    expect(
      requests.where((item) => item.url.path == '/push' && item.body != ''),
      hasLength(1),
    );
  });

  test('foto profil diganti dan dihapus', () async {
    final state = buildState();
    await state.signIn(companyCode: 'DIM01', name: 'Budi', password: 'x');
    expect(state.employee.picture, isNull);

    await state.chooseAvatar('panda');
    expect(state.employee.picture, avatarImage('panda'));

    await state.uploadPicture(base64Decode(_pixel));
    expect(requests.last.headers['content-type'], contains('multipart'));
    final photo = state.employee.picture! as NetworkImage;
    expect(photo.url, 'https://api.test/photo/5?v=1a2b3c4d');
    expect(photo.headers, {'Authorization': 'Bearer abc'});

    await state.removePicture();
    expect(requests.last.method, 'DELETE');
    expect(state.employee.picture, isNull);
  });

  test('login menyimpan token dan memakai jam serta jadwal server', () async {
    final state = buildState();
    await state.signIn(companyCode: ' dim01 ', name: 'Budi ', password: ' p ');
    expect(jsonDecode(requests.first.body), {
      'companyCode': 'dim01',
      'name': 'Budi',
      'password': ' p ',
    });
    expect(tokens.token, 'abc');
    expect(state.now, DateTime(2026, 12, 28, 7, 52));
    expect(state.schedule.label, 'Jam kerja 09.00 sampai 18.00');
    expect(state.leave.balances[2026]!.available, 7);
    expect(state.leave.workdays(DateTime(2027), DateTime(2027, 1, 4)), 1);

    await state.signOut();
    expect(requests.last.headers['Authorization'], 'Bearer abc');
    expect(tokens.token, isNull);
  });

  test('peraturan membawa tautan lengkap', () async {
    final state = buildState();
    await state.signIn(companyCode: 'dim01', name: 'Budi', password: 'p');
    final regulation = (await state.regulations()).single;
    expect(
      '${regulation.file}',
      'https://api.test/regulations/3/file?u=1&s=abc',
    );
    expect(regulation.effectiveOn, DateTime(2026));
    expect(regulation.chapters.single.articles.single.body, '(1) Uji.');
  });

  test('layanan HR mengirim dan membaca data server', () async {
    final state = buildState();
    await state.signIn(companyCode: 'dim01', name: 'Budi', password: 'p');
    final ticket = await state.ask(
      (services) => services.createTicket(
        category: TicketCategory.payroll,
        subject: 'Slip gaji',
        body: 'Belum muncul',
        files: [
          for (final name in ['satu.pdf', 'dua.pdf'])
            NewFile(name: name, bytes: utf8.encode('%PDF-1.4'), isPdf: true),
        ],
      ),
    );
    final sent = latin1.decode(requests.last.bodyBytes);
    expect(sent, contains('name="category"\r\n\r\npayroll'));
    expect(sent, contains('name="files"; filename="satu.pdf"'));
    expect(sent, contains('name="files"; filename="dua.pdf"'));
    final message = ticket.messages.single;
    expect(message.isHr, isTrue);
    expect(message.files.single.name, 'slip.pdf');
    expect(message.files.single.photo, isNull);
    await state.ask((services) => services.replyTicket(4, 'Halo'));
    expect(requests.last.url.path, '/tickets/4/messages');

    final claims = await state.ask(
      (services) => services.submitClaim(
        MedicalDraft(
          type: MedicalType.dental,
          treatedOn: DateTime(2026, 12, 20),
          amount: 450000,
          description: 'Tambal',
          receipt: base64Decode(_pixel),
        ),
      ),
    );
    final body = latin1.decode(requests.last.bodyBytes);
    expect(body, contains('name="treatedOn"\r\n\r\n2026-12-20'));
    expect(body, contains('name="receipt"; filename='));
    expect(claims.single.status, LeaveStatus.pending);
    await state.ask((services) => services.cancelClaim(6));
    expect(requests.last.method, 'DELETE');

    expect(
      (await state.ask((services) => services.facilities())).items.single.stock,
      5,
    );
    final facilities = await state.ask(
      (services) => services.requestLoan(
        LoanDraft(
          itemId: 3,
          quantity: 2,
          borrowOn: DateTime(2026, 12, 30),
          returnOn: DateTime(2027, 1, 2),
          purpose: 'Presentasi',
        ),
      ),
    );
    expect(jsonDecode(requests.last.body), {
      'itemId': 3,
      'quantity': 2,
      'borrowOn': '2026-12-30',
      'returnOn': '2027-01-02',
      'purpose': 'Presentasi',
    });
    expect(facilities.loans.single.status, LoanStatus.pending);
    await state.ask((services) => services.cancelLoan(8));
    expect(requests.last.method, 'DELETE');
    expect(requests.last.url.path, '/facilities/loans/8');

    final payslip = (await state.ask((services) => services.payslips())).single;
    expect(
      formatPayPeriod(payslip.start, payslip.end),
      '21 Des 2026 sampai 20 Jan 2027',
    );
    expect(payslip.account, 'BCA 20105779');
    expect(payslip.additions.single.name, 'Tunjangan Transport');
    expect(payslip.takeHome, 1180000);
    expect('${payslip.file}', 'https://api.test/payslips/2/file?s=x');

    final document = (await state.ask(
      (services) => services.saveDocument(
        DocumentDraft(
          type: DocumentType.other,
          title: 'Sertifikat',
          bytes: utf8.encode('%PDF-1.4'),
        ),
      ),
    )).single;
    final upload = latin1.decode(requests.last.bodyBytes);
    expect(upload, contains('name="type"\r\n\r\nother'));
    expect(upload, contains('name="title"\r\n\r\nSertifikat'));
    expect(upload, contains('name="file"; filename='));
    expect(document.name, 'Sertifikat');
    expect('${document.file}', 'https://api.test/documents/9/file?s=x');
    await state.ask((services) => services.deleteDocument(9));
    expect(requests.last.method, 'DELETE');

    final plans = await state.ask(
      (services) => services.savePlan(
        PlanDraft(
          date: DateTime(2026, 12, 28),
          time: '09:30',
          category: PlanCategory.visit,
          title: 'Ketemu PT Uji',
          kept: [Attachment(id: 5, size: 1, file: Uri())],
        ),
        id: 8,
      ),
    );
    expect(requests.last.url.path, '/plans/8');
    final plan = latin1.decode(requests.last.bodyBytes);
    expect(plan, contains('name="time"\r\n\r\n09:30'));
    expect(plan, contains('name="keep"\r\n\r\n5'));
    expect(plan, isNot(contains('name="place"')));
    expect(plans.single.timeLabel, '09.30');
    expect(plans.single.isDone, isTrue);
    await state.ask((services) => services.setPlanDone(8, isDone: false));
    expect(jsonDecode(requests.last.body), {
      'status': 'planned',
      'result': null,
    });

    final overview = await state.ask((services) => services.performance());
    final target = overview.months.single.targets.single;
    expect(target.percent, 50);
    expect(target.progressLabel, 'Rp1.000.000 dari Rp2.000.000');
    expect(overview.reports.single.amountLabel, '+Rp500.000');
    await state.ask(
      (services) => services.sendReport(
        PerformanceReportDraft.forTarget(target: target, amount: 7, note: 'x'),
      ),
    );
    final report = latin1.decode(requests.last.bodyBytes);
    expect(report, contains('name="targetId"\r\n\r\n4'));
    expect(report, contains('name="amount"\r\n\r\n7'));
    await state.ask((services) => services.withdrawReport(2));
    expect(requests.last.method, 'DELETE');
  });

  test('cuti dikirim ke rekan pilihan', () async {
    final state = buildState();
    await state.signIn(companyCode: 'dim01', name: 'Budi', password: 'p');
    final [colleague] = await state.leaveApprovers();
    expect(colleague.name, 'Rina');
    await state.submitLeave(
      LeaveDraft(
        type: LeaveType.annual,
        start: DateTime(2027, 1, 4),
        end: DateTime(2027, 1, 4),
        reason: 'Acara',
        sendTo: LeaveApprover.employee,
        approver: colleague,
      ),
    );
    final body = latin1.decode(requests.last.bodyBytes);
    expect(body, contains('name="sendTo"\r\n\r\nemployee'));
    expect(body, contains('name="approverId"\r\n\r\n8'));
  });

  test('head divisi memutuskan cuti anggotanya', () async {
    final state = buildState();
    await state.signIn(companyCode: 'dim01', name: 'Budi', password: 'p');
    expect(state.leave.head?.name, 'Sari');
    expect(state.leave.team, isNull);
    await state.reviewLeave(3, isApproved: true, note: '');
    expect(jsonDecode(requests.last.body), {
      'decision': 'approved',
      'note': '',
    });
    final item = state.leave.team!.requests.single;
    expect(item.name, 'Rina');
    expect(item.request.status, LeaveStatus.approved);
    expect(item.photo, isNotNull);
  });

  test('resign dikirim lalu dibatalkan', () async {
    final state = buildState();
    await state.signIn(companyCode: 'dim01', name: 'Budi', password: 'p');
    expect(state.activeResign, isNull);
    await state.submitResign(
      lastDay: DateTime(2027, 1, 29),
      reason: 'Pindah kota',
    );
    expect(
      latin1.decode(requests.last.bodyBytes),
      contains('name="lastDay"\r\n\r\n2027-01-29'),
    );
    expect(state.activeResign!.lastDay, DateTime(2027, 1, 29));
    await state.cancelResign();
    expect(requests.last.method, 'DELETE');
    expect(state.activeResign, isNull);
    expect(state.resigns, hasLength(1));
  });

  test('absen mengirim bukti dan membaca hasil server', () async {
    final state = buildState();
    await state.signIn(companyCode: 'dim01', name: 'Budi', password: 'p');
    expect(state.checkIn, isNull);
    await state.recordAttendance(
      proofAt(state.now.subtract(const Duration(seconds: 40))),
    );
    final body = latin1.decode(requests.last.bodyBytes);
    expect(body, contains('name="type"\r\n\r\nin'));
    expect(body, contains('name="photoAge"\r\n\r\n40'));
    expect(body, contains('name="photo"; filename='));

    expect(state.checkIn, DateTime(2026, 12, 28, 7, 52));
    expect(state.outsideWork!.review, OutsideReview.approved);
    expect(state.attendanceHistory.last.status, AttendanceStatus.permit);
    expect(state.attendanceHistory.last.note, 'Sakit');
  });

  test('suka dan komentar mengikuti jawaban server', () async {
    announcements = [
      {
        'id': 7,
        'title': 'Judul',
        'summary': 'Ringkas',
        'body': 'Isi',
        'sender': 'HR',
        'publishedAt': '2026-12-28T07:00:00',
        'isRead': false,
        'allowLikes': true,
        'allowComments': true,
        'likes': 4,
        'isLiked': false,
        'comments': 4,
        'files': <Object>[],
      },
    ];
    final state = buildState();
    await state.signIn(companyCode: 'dim01', name: 'Budi', password: 'p');
    final item = state.announcements.single;

    // Layar berubah sebelum server menjawab. Ketukan cepat tidak saling salip.
    final gate = Completer<void>();
    likeDelay = gate.future;
    final first = state.setLiked(item, liked: true);
    expect(state.latest(item).likes, 5);
    final second = state.setLiked(item, liked: false);
    expect(state.latest(item).likes, 4);
    gate.complete();
    await Future.wait([first, second]);
    expect(state.latest(item).isLiked, isFalse);
    expect(state.latest(item).likes, 8);
    final sent = requests.where((request) => request.url.path.endsWith('like'));
    expect(sent.map((request) => request.body), [
      '{"liked":true}',
      '{"liked":false}',
    ]);

    // Server yang menolak mengembalikan tanda suka.
    likeDelay = Future.error(Exception('putus'))..ignore();
    await expectLater(
      state.setLiked(item, liked: true),
      throwsA(isA<ApiException>()),
    );
    expect(state.latest(item).isLiked, isFalse);
    expect(state.latest(item).likes, 8);

    var page = await state.comments(item);
    page = page.followedBy(
      await state.comments(item, before: page.comments.last.id),
    );
    page = (await state.addComment(item, 'Halo')).continuedBy(page);
    expect(page.comments.map((comment) => comment.id), [5, 4, 3, 2, 1]);
    expect(page.hasMore, isFalse);
    expect(page.comments.first.sentAt, DateTime(2026, 12, 28, 7, 40));
    expect(state.latest(item).comments, 5);
  });

  Future<void> open(WidgetTester tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1;
    tester.platformDispatcher.accessibilityFeaturesTestValue =
        const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearAllTestValues);
    await tester.pumpWidget(HrisApp(buildState: buildState));
    await tester.pumpAndSettle();
  }

  testWidgets('token tersimpan langsung membuka beranda', (tester) async {
    tokens.token = 'abc';
    await open(tester);
    expect(find.text('Pagi, Budi'), findsOneWidget);
    expect(AppColors.brand, BrandTheme.laut);
    addTearDown(() => AppColors.brand = BrandTheme.daun);

    await tester.tap(find.text('Info'));
    await tester.pumpAndSettle();
    expect(find.text('Belum ada pengumuman'), findsOneWidget);

    // Data yang belum diisi HR tetap bisa ditampilkan.
    await tester.tap(find.text('Profil'));
    await tester.pumpAndSettle();
    expect(find.text('Belum diatur'), findsNWidgets(2));
    expect(find.text('PT Uji'), findsOneWidget);
    await tester.ensureVisible(find.text('Tentang perusahaan'));
    await tester.tap(find.text('Tentang perusahaan'));
    await tester.pumpAndSettle();
    expect(find.text('Jalan Uji 1'), findsOneWidget);
    expect(find.text('Email'), findsNothing);
    expect(find.bySemanticsLabel('Logo perusahaan'), findsWidgets);
    await tester.tap(find.byTooltip('Kembali'));
    await tester.pumpAndSettle();

    // Sesi yang dicabut server mengembalikan pengguna ke login.
    sessionEnded = true;
    await tester.tap(find.text('Cuti'));
    await tester.pumpAndSettle();
    expect(find.text('Sesi berakhir. Silakan masuk lagi.'), findsOneWidget);
    expect(find.text('Masuk'), findsOneWidget);
    expect(tokens.token, isNull);
  });

  testWidgets('peta tampil hanya di dalam area kantor', (tester) async {
    tokens.token = 'abc';
    await open(tester);
    addTearDown(() => AppColors.brand = BrandTheme.daun);
    final navigator = tester.state<NavigatorState>(find.byType(Navigator).last);
    Future<void> check() async {
      unawaited(
        navigator.push(
          MaterialPageRoute<void>(builder: (_) => const LocationCheckPage()),
        ),
      );
      await tester.pumpAndSettle();
    }

    await check();
    expect(find.text('Kamu di area kantor'), findsOneWidget);
    expect(find.byType(OfficeMap), findsOneWidget);
    navigator.pop();
    await tester.pumpAndSettle();

    officeDistance = 4400;
    await check();
    expect(find.text('Kamu di luar area kantor'), findsOneWidget);
    expect(find.byType(OfficeMap), findsNothing);
    expect(find.byType(LocationRadar), findsOneWidget);
  });

  testWidgets('percakapan yang dikunci HR tidak bisa dibalas', (tester) async {
    tokens.token = 'abc';
    await open(tester);
    addTearDown(() => AppColors.brand = BrandTheme.daun);
    unawaited(
      tester
          .state<NavigatorState>(find.byType(Navigator).last)
          .push(
            MaterialPageRoute<void>(
              builder: (_) => const TicketDetailPage(id: 4),
            ),
          ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Percakapan dikunci HR'), findsNothing);

    // HR mengunci saat karyawan masih menulis balasan.
    ticketLocked = true;
    await tester.enterText(find.byType(TextField), 'Halo');
    await tester.tap(find.byTooltip('Kirim balasan'));
    await tester.pumpAndSettle();
    expect(find.text('Sudah dikunci.'), findsOneWidget);
    expect(find.text('Percakapan dikunci HR'), findsOneWidget);
    expect(find.byType(TextField), findsNothing);
  });

  testWidgets('token kedaluwarsa membuka halaman login', (tester) async {
    tokens.token = 'lama';
    sessionEnded = true;
    await open(tester);
    expect(find.text('Masuk'), findsOneWidget);
    expect(tokens.token, isNull);
  });
}
