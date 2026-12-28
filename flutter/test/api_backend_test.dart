import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hris_dignity_dim/app/app.dart';
import 'package:hris_dignity_dim/app/app_state.dart';
import 'package:hris_dignity_dim/features/attendance/domain/attendance.dart';
import 'package:hris_dignity_dim/features/attendance/domain/attendance_proof.dart';
import 'package:hris_dignity_dim/services/api_backend.dart';
import 'package:hris_dignity_dim/services/api_client.dart';
import 'package:hris_dignity_dim/services/token_store.dart';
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

const _profile = {
  'now': '2026-12-28T07:52:00',
  'workStart': '09:00',
  'workEnd': '18:00',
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

void main() {
  late MemoryTokenStore tokens;
  late List<http.Request> requests;
  late bool sessionEnded;

  setUp(() {
    tokens = MemoryTokenStore();
    requests = [];
    sessionEnded = false;
  });

  AppState buildState() => AppState(
    clock: () => DateTime(2026, 12, 28, 3),
    locationService: FakeLocationService(),
    createCamera: FakeSelfieCamera.new,
    backend: ApiBackend(
      tokenStore: tokens,
      api: ApiClient(
        baseUrl: 'https://api.test',
        client: MockClient((request) async {
          requests.add(request);
          if (sessionEnded) {
            return http.Response(
              '{"error":{"code":"session_ended","message":"Sesi berakhir."}}',
              401,
            );
          }
          final isPost = request.method == 'POST';
          final body = switch (request.url.path) {
            '/auth/login' => {'token': 'abc', ..._profile},
            '/me' => _profile,
            '/attendance' => isPost ? _records : {'records': <Object>[]},
            '/leave' => {
              'balances': [
                {'year': 2026, 'quota': 12, 'used': 3, 'pending': 2},
              ],
              'holidays': ['2027-01-01'],
              'requests': <Object>[],
            },
            '/company' => {
              'name': 'PT Uji',
              'phone': '021 555',
              'email': null,
              'website': null,
              'address': 'Jalan Uji 1',
              'logo': _pixel,
            },
            '/announcements' => {'announcements': <Object>[]},
            _ => null,
          };
          return body == null
              ? http.Response('', 204)
              : http.Response(jsonEncode(body), 200);
        }),
      ),
    ),
  );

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
    expect(state.schedule.label, 'Jadwal 09.00 sampai 18.00');
    expect(state.leave.balances[2026]!.available, 7);
    expect(state.leave.workdays(DateTime(2027), DateTime(2027, 1, 4)), 1);

    await state.signOut();
    expect(requests.last.headers['Authorization'], 'Bearer abc');
    expect(tokens.token, isNull);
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
    expect(find.text('Halo, Budi'), findsOneWidget);

    await tester.tap(find.text('Info'));
    await tester.pumpAndSettle();
    expect(find.text('Belum ada pengumuman'), findsOneWidget);

    // Data yang belum diisi HR tetap bisa ditampilkan.
    await tester.tap(find.text('Profil'));
    await tester.pumpAndSettle();
    expect(find.text('Belum diatur'), findsNWidgets(2));
    expect(find.text('PT Uji'), findsOneWidget);
    expect(find.text('Jalan Uji 1'), findsOneWidget);
    expect(find.text('Email'), findsNothing);
    expect(find.bySemanticsLabel('Logo perusahaan'), findsWidgets);

    // Sesi yang dicabut server mengembalikan pengguna ke login.
    sessionEnded = true;
    await tester.tap(find.text('Cuti'));
    await tester.pumpAndSettle();
    expect(find.text('Sesi berakhir. Silakan masuk lagi.'), findsOneWidget);
    expect(find.text('Masuk'), findsOneWidget);
    expect(tokens.token, isNull);
  });

  testWidgets('token kedaluwarsa membuka halaman login', (tester) async {
    tokens.token = 'lama';
    sessionEnded = true;
    await open(tester);
    expect(find.text('Masuk'), findsOneWidget);
    expect(tokens.token, isNull);
  });
}
