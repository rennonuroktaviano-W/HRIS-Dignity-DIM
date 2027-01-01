import 'dart:convert';

import 'package:file_selector_platform_interface/file_selector_platform_interface.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hris_dignity_dim/app/app.dart';
import 'package:hris_dignity_dim/app/app_state.dart';
import 'package:hris_dignity_dim/core/config/app_config.dart';
import 'package:hris_dignity_dim/features/notification/presentation/widgets/notification_bell.dart';
import 'package:hris_dignity_dim/services/device_problem.dart';
import 'package:hris_dignity_dim/shared/models/avatars.dart';
import 'package:hris_dignity_dim/shared/widgets/person_avatar.dart';
import 'package:hris_dignity_dim/shared/widgets/press_scale.dart';

import 'fake_devices.dart';
import 'fakes/fake_backend.dart';
import 'fakes/sample_announcements.dart';

void main() {
  var now = DateTime(2026, 12, 28, 7, 52);

  setUpAll(() async {
    final font = FontLoader('Plus Jakarta Sans')
      ..addFont(rootBundle.load('assets/fonts/PlusJakartaSans.ttf'));
    final heading = FontLoader('Bricolage Grotesque')
      ..addFont(rootBundle.load('assets/fonts/BricolageGrotesque.ttf'));
    await font.load();
    await heading.load();
  });

  late FakeLocationService location;
  late FakeSelfieCamera camera;

  setUp(() {
    now = DateTime(2026, 12, 28, 7, 52);
    location = FakeLocationService();
    camera = FakeSelfieCamera();
  });

  Future<void> open(
    WidgetTester tester, {
    Size size = const Size(390, 844),
    double textScale = 1,
    bool animated = false,
  }) async {
    tester.view.physicalSize = size;
    tester.view.devicePixelRatio = 1;
    tester.platformDispatcher.textScaleFactorTestValue = textScale;
    tester.platformDispatcher.accessibilityFeaturesTestValue =
        FakeAccessibilityFeatures(disableAnimations: !animated);
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearAllTestValues);
    await tester.pumpWidget(
      HrisApp(
        buildState: () => AppState(
          clock: () => now,
          backend: FakeBackend(clock: () => now),
          locationService: location,
          createCamera: () => camera,
        ),
      ),
    );
    await tester.pump();
  }

  Future<void> tapText(WidgetTester tester, String text) async {
    final finder = find.text(text).last;
    await tester.ensureVisible(finder);
    await tester.pump();
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  Future<void> back(WidgetTester tester) async {
    final button = find.byTooltip('Kembali');
    await tester.ensureVisible(button);
    await tester.pump();
    await tester.tap(button);
    await tester.pumpAndSettle();
  }

  Future<void> fillLogin(
    WidgetTester tester, {
    String password = 'rahasia',
    String code = 'dim01',
  }) async {
    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), code);
    await tester.enterText(fields.at(1), 'budi');
    await tester.enterText(fields.at(2), password);
    await tester.pump();
  }

  Future<void> signIn(WidgetTester tester, {String code = 'dim01'}) async {
    await fillLogin(tester, code: code);
    await tapText(tester, 'Masuk');
    await tapText(tester, 'Buka beranda');
  }

  Future<void> takeSelfie(WidgetTester tester) async {
    await tapText(tester, 'Ambil selfie');
    await tester.tap(find.byTooltip('Ambil foto'));
    await tester.pumpAndSettle();
    expect(find.text('Sudah jelas?'), findsOneWidget);
  }

  Future<void> sendAttendance(WidgetTester tester) async {
    await tester.tap(find.textContaining('Kirim absen'));
    await tester.pumpAndSettle();
  }

  Future<void> openNotifications(WidgetTester tester) async {
    final bell = find.byType(NotificationBell);
    await tester.ensureVisible(bell);
    await tester.pump();
    await tester.tap(bell);
    await tester.pumpAndSettle();
  }

  Future<void> openService(WidgetTester tester, String name) async {
    await tapText(tester, 'Semua');
    await tapText(tester, name);
  }

  /// Kembali dari halaman layanan sampai ke beranda.
  Future<void> closeService(WidgetTester tester) async {
    await back(tester);
    await back(tester);
  }

  testWidgets('login memeriksa isian kosong', (tester) async {
    await open(tester);
    await tapText(tester, 'Masuk');
    expect(find.text('Isi kode perusahaan'), findsOneWidget);
    expect(find.text('Isi username'), findsOneWidget);
    expect(find.text('Isi password'), findsOneWidget);
  });

  testWidgets('kartu mengikuti ketikan dan login gagal terlihat', (
    tester,
  ) async {
    await open(tester);
    expect(find.text('Username kamu'), findsOneWidget);
    await fillLogin(tester, password: 'salah');
    expect(find.text('Username kamu'), findsNothing);
    expect(find.text('DIM01'), findsOneWidget);

    await tapText(tester, 'Masuk');
    expect(find.text('Username atau password tidak cocok'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField).at(2), 'baru');
    await tester.pump();
    expect(find.text('Username atau password tidak cocok'), findsNothing);
  });

  testWidgets('absen masuk dan pulang tercatat di riwayat', (tester) async {
    await open(tester);
    await signIn(tester);
    expect(find.text('Pagi, Budi'), findsOneWidget);
    expect(find.text('Senin, 28 Desember 2026'), findsOneWidget);

    await tapText(tester, 'Geser untuk absen masuk');
    expect(find.text('Kamu di area kantor'), findsOneWidget);
    await takeSelfie(tester);
    expect(find.text('Absen masuk, 07.52'), findsOneWidget);

    // Foto bisa diulang sebelum dikirim.
    await tapText(tester, 'Foto ulang');
    await tester.tap(find.byTooltip('Ambil foto'));
    await tester.pumpAndSettle();
    expect(camera.photosTaken, 2);
    await sendAttendance(tester);
    expect(find.text('Geser untuk absen pulang'), findsOneWidget);
    expect(camera.isRunning, isFalse);

    // Pulang sebelum waktunya harus dikonfirmasi dulu.
    await tapText(tester, 'Geser untuk absen pulang');
    expect(find.text('Absen pulang sekarang?'), findsOneWidget);
    await tapText(tester, 'Batal');
    expect(find.text('Selesai'), findsNothing);

    now = DateTime(2026, 12, 28, 17, 21);
    await tapText(tester, 'Geser untuk absen pulang');
    await takeSelfie(tester);
    await sendAttendance(tester);
    expect(find.text('Selesai'), findsOneWidget);

    await tapText(tester, 'Riwayat');
    expect(find.text('07.52 sampai 17.21'), findsOneWidget);
    expect(find.text('Libur Natal'), findsOneWidget);
  });

  testWidgets('absen lapangan menunggu pemeriksaan HR', (tester) async {
    await open(tester);
    await signIn(tester, code: 'luar');
    await tapText(tester, 'Geser untuk absen masuk');
    expect(find.text('Kamu di luar area kantor'), findsOneWidget);
    expect(find.text('820 meter dari titik kantor'), findsOneWidget);

    await tapText(tester, 'Absen dari luar kantor');
    await tapText(tester, 'Ambil selfie');
    expect(find.text('Isi nama tempat'), findsOneWidget);
    expect(find.text('Isi keperluan'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField).at(0), 'PT Maju');
    await tester.enterText(find.byType(TextFormField).at(1), 'Pasang mesin');
    await takeSelfie(tester);
    await sendAttendance(tester);
    expect(find.text('Absen masuk terkirim'), findsOneWidget);
    expect(find.text('PT Maju'), findsOneWidget);

    await tapText(tester, 'Kembali ke halaman absen');
    await tapText(tester, 'Riwayat');
    expect(
      find.textContaining('Kerja lapangan, menunggu pemeriksaan HR'),
      findsOneWidget,
    );
    await tester.tap(find.byTooltip('Kembali'));
    await tester.pumpAndSettle();

    // Isian absen pulang mengikuti absen masuk, tapi bisa diganti ke WFH.
    now = DateTime(2026, 12, 28, 17, 21);
    await tapText(tester, 'Geser untuk absen pulang');
    await tapText(tester, 'Absen dari luar kantor');
    expect(find.text('PT Maju'), findsOneWidget);
    await tapText(tester, 'Kerja dari rumah');
    expect(find.text('Rencana kerja hari ini'), findsOneWidget);
    expect(find.text('Nama tempat'), findsNothing);
    await takeSelfie(tester);
    await sendAttendance(tester);
    expect(find.text('Absen pulang terkirim'), findsOneWidget);
  });

  testWidgets('tanpa izin HR tidak bisa absen dari luar', (tester) async {
    await open(tester);
    await signIn(tester, code: 'tolak');
    await tapText(tester, 'Geser untuk absen masuk');
    expect(find.text('Kamu di luar area kantor'), findsOneWidget);
    expect(find.text('Absen dari luar kantor'), findsNothing);
    expect(find.text('Ambil selfie'), findsNothing);
    expect(find.text('Cek lokasi lagi'), findsOneWidget);
  });

  testWidgets('izin lokasi dan kamera yang ditolak bisa dicoba lagi', (
    tester,
  ) async {
    await open(tester);
    await signIn(tester);
    location.problem = DeviceProblem.locationBlocked;
    await tapText(tester, 'Geser untuk absen masuk');
    expect(find.text('Aktifkan izin lokasi'), findsOneWidget);
    await tapText(tester, 'Buka pengaturan');
    expect(location.settingsOpened, 1);
    location.problem = null;
    await tapText(tester, 'Coba lagi');

    camera.problem = DeviceProblem.cameraDenied;
    await tapText(tester, 'Ambil selfie');
    expect(find.text('Aktifkan izin kamera'), findsOneWidget);
    camera.problem = null;
    await tapText(tester, 'Coba lagi');
    expect(find.byTooltip('Ambil foto'), findsOneWidget);
    expect(camera.isRunning, isTrue);
  });

  testWidgets('absen ditolak kalau pengecekan lokasi sudah lama', (
    tester,
  ) async {
    await open(tester);
    await signIn(tester);
    await tapText(tester, 'Geser untuk absen masuk');
    await takeSelfie(tester);
    now = now.add(const Duration(minutes: 11));
    await sendAttendance(tester);
    expect(
      find.text('Waktu absen habis. Ulangi dari awal, ya.'),
      findsOneWidget,
    );
    expect(find.text('Geser untuk absen masuk'), findsOneWidget);
  });

  testWidgets('lonceng dan badge hilang setelah notifikasi dibuka', (
    tester,
  ) async {
    await open(tester);
    await signIn(tester);
    Finder badge(String label) => find.descendant(
      of: find.ancestor(
        of: find.text(label).last,
        matching: find.byType(PressScale),
      ),
      matching: find.text('1'),
    );
    expect(badge('Slip gaji'), findsOneWidget);
    expect(badge('Cuti'), findsOneWidget);

    await openNotifications(tester);
    expect(find.text('Baru'), findsOneWidget);
    await tapText(tester, 'Slip gaji Desember 2026');
    await back(tester);
    await tapText(tester, 'Izin disetujui');
    expect(find.text('Cuti dan izin'), findsOneWidget);
    await back(tester);
    await tapText(tester, 'Libur Tahun Baru');
    expect(find.text('Sudah saya baca'), findsOneWidget);
    await back(tester);
    expect(find.text('Baru'), findsNothing);
    expect(find.text('Tandai dibaca'), findsNothing);
    await back(tester);
    expect(badge('Slip gaji'), findsNothing);
    expect(badge('Cuti'), findsNothing);
  });

  testWidgets('pengumuman disaring dan ditandai sudah dibaca', (tester) async {
    await open(tester);
    await signIn(tester);
    await tapText(tester, 'Info');
    final first = sampleAnnouncements.first;
    await tapText(tester, first.summary);
    expect(find.text(first.paragraphs.first), findsOneWidget);
    await tapText(tester, 'Sudah saya baca');
    expect(find.text(first.title), findsOneWidget);
    await tapText(tester, 'Belum dibaca');
    expect(find.text(first.title), findsNothing);
    // Pengumuman berikutnya naik ke kartu besar.
    expect(find.text(sampleAnnouncements[1].summary), findsOneWidget);
  });

  testWidgets('absen terbuka setelah digeser sampai ujung', (tester) async {
    await open(tester);
    await signIn(tester);
    final knob = find.byIcon(Icons.keyboard_double_arrow_right_rounded);
    await tester.drag(knob, const Offset(60, 0));
    await tester.pumpAndSettle();
    expect(find.text('Kamu di area kantor'), findsNothing);
    await tester.drag(knob, const Offset(280, 0));
    await tester.pumpAndSettle();
    expect(find.text('Kamu di area kantor'), findsOneWidget);
  });

  testWidgets('pengumuman bisa disukai dan dikomentari', (tester) async {
    await open(tester);
    await signIn(tester);
    await tapText(tester, 'Info');
    expect(find.text('12'), findsOneWidget);
    expect(find.text('2'), findsOneWidget);
    await tester.tap(find.text(sampleAnnouncements.first.summary));
    await tester.pumpAndSettle();

    await tapText(tester, 'Suka');
    expect(find.text('13'), findsOneWidget);
    await tapText(tester, 'Suka');
    expect(find.text('12'), findsOneWidget);
    // Ketukan ganda memberi suka dan tidak membatalkannya.
    for (var i = 0; i < 2; i++) {
      final paragraph = find.text(sampleAnnouncements.first.paragraphs.first);
      await tester.tap(paragraph);
      await tester.pump(const Duration(milliseconds: 80));
      await tester.tap(paragraph);
      await tester.pumpAndSettle();
      expect(find.text('13'), findsOneWidget);
    }

    await tapText(tester, 'Komentar');
    expect(find.text('2 komentar'), findsOneWidget);
    expect(find.text('12 menit lalu, 07.40'), findsOneWidget);
    expect(find.text('Kemarin, 17.05'), findsOneWidget);
    expect(find.text('Hapus'), findsNothing);
    await tester.enterText(find.byType(TextField), '  Siap, Bu!  ');
    await tester.pump();
    await tester.tap(find.byTooltip('Kirim komentar'));
    await tester.pumpAndSettle();
    expect(find.text('Siap, Bu!'), findsOneWidget);
    expect(find.text('Baru saja, 07.52'), findsOneWidget);
    expect(find.text('3 komentar'), findsOneWidget);

    await tapText(tester, 'Hapus');
    await tapText(tester, 'Hapus');
    expect(find.text('Siap, Bu!'), findsNothing);
    await tester.tap(find.byTooltip('Tutup komentar'));
    await tester.pumpAndSettle();
    await tapText(tester, 'Sudah saya baca');
    expect(find.text('13'), findsOneWidget);

    // HR mematikan komentar di pengumuman kedua dan semuanya di yang ketiga.
    await tapText(tester, sampleAnnouncements[1].title);
    expect(find.text('Suka'), findsOneWidget);
    expect(find.text('Komentar'), findsNothing);
    await tapText(tester, 'Sudah saya baca');
    await tapText(tester, sampleAnnouncements[2].title);
    expect(find.text('Suka'), findsNothing);
  });

  testWidgets('pengajuan cuti diperiksa lalu masuk daftar', (tester) async {
    await open(tester);
    await signIn(tester);
    await tapText(tester, 'Cuti');
    await tapText(tester, 'Ajukan cuti atau izin');
    await tapText(tester, 'Kirim pengajuan');
    expect(find.text('Pilih tanggal mulai dan selesai'), findsOneWidget);
    expect(find.text('Isi alasan'), findsOneWidget);

    await tapText(tester, 'Mulai');
    await tester.tap(find.text('29'));
    await tester.pumpAndSettle();
    await tapText(tester, 'OKE');
    await tapText(tester, 'Selesai');
    await tester.tap(find.text('30'));
    await tester.pumpAndSettle();
    await tapText(tester, 'OKE');
    expect(find.text('Lama cuti: 2 hari kerja'), findsOneWidget);
    expect(find.text('Sisa jadi 6 hari'), findsOneWidget);

    await tester.enterText(find.byType(TextFormField), 'Acara keluarga');
    await tapText(tester, 'Kirim pengajuan');
    expect(find.text('Pengajuan terkirim'), findsOneWidget);
    await tapText(tester, 'Kembali ke halaman cuti');
    expect(find.text('Menunggu'), findsOneWidget);
    expect(find.text('2 hari menunggu persetujuan'), findsOneWidget);
  });

  testWidgets('resign diajukan dari menu lainnya lalu dibatalkan', (
    tester,
  ) async {
    await open(tester);
    await signIn(tester);
    await openService(tester, 'Resign');
    await tapText(tester, 'Ajukan resign');
    await tapText(tester, 'Kirim pengajuan');
    expect(find.text('Pilih hari kerja terakhir'), findsOneWidget);
    expect(find.text('Isi alasan'), findsOneWidget);

    await tapText(tester, 'Hari kerja terakhir');
    await tester.tap(find.text('31'));
    await tester.pumpAndSettle();
    await tapText(tester, 'OKE');
    await tester.enterText(find.byType(TextFormField), 'Pindah kota');
    await tapText(tester, 'Kirim pengajuan');
    await tapText(tester, 'Ya, kirim');
    expect(find.text('Pengajuan terkirim'), findsOneWidget);
    await tapText(tester, 'Kembali');
    expect(find.text('Menunggu'), findsOneWidget);
    expect(find.text('Ajukan resign'), findsNothing);

    await tapText(tester, 'Batalkan pengajuan');
    await tapText(tester, 'Ya, batalkan');
    expect(find.text('Dibatalkan'), findsOneWidget);
    expect(find.text('Ajukan resign'), findsOneWidget);
  });

  testWidgets('layanan HR bisa dipakai dari menu lainnya', (tester) async {
    await open(tester);
    await signIn(tester);

    await openService(tester, 'Tiket HR');
    await tapText(tester, 'Buat tiket');
    await tapText(tester, 'Kirim ke HR');
    expect(find.text('Isi judul'), findsOneWidget);
    await tapText(tester, 'Keluhan');
    await tester.enterText(find.byType(TextFormField).at(0), 'AC rusak');
    await tester.enterText(find.byType(TextFormField).at(1), 'Sejak Senin');
    await tapText(tester, 'Kirim ke HR');
    expect(find.text('Sejak Senin'), findsOneWidget);
    await tester.enterText(find.byType(TextField), 'Tolong ya');
    await tester.tap(find.byTooltip('Kirim balasan'));
    await tester.pumpAndSettle();
    expect(find.text('Tolong ya'), findsOneWidget);
    await back(tester);
    expect(find.text('AC rusak'), findsOneWidget);
    await back(tester);

    await tapText(tester, 'Medical');
    expect(find.text('Gigi, Rp450.000'), findsOneWidget);
    await tapText(tester, 'Ajukan klaim');
    await tester.enterText(find.byType(TextFormField).at(0), '1250000');
    expect(find.text('1.250.000'), findsOneWidget);
    await tapText(tester, 'Kirim klaim');
    expect(find.text('Pilih tanggal berobat'), findsOneWidget);
    expect(find.text('Isi keterangan'), findsOneWidget);
    expect(find.text('Tambahkan foto kuitansi'), findsOneWidget);
    await back(tester);
    await back(tester);

    await tapText(tester, 'Slip gaji');
    expect(find.text('21 Nov sampai 20 Des 2026'), findsOneWidget);
    expect(find.text('Rp 5.280.000'), findsOneWidget);
    await tapText(tester, '21 Okt sampai 20 Nov 2026');
    expect(find.text('Simpan PDF'), findsOneWidget);
  });

  testWidgets('barang kantor diajukan lalu dibatalkan', (tester) async {
    await open(tester);
    await signIn(tester);
    await openService(tester, 'Pinjam barang');
    expect(find.text('Kembalikan besok, 29 Des 2026'), findsOneWidget);

    await tapText(tester, 'Ajukan pinjaman');
    await tapText(tester, 'Kirim pengajuan');
    expect(find.text('Pilih barangnya'), findsOneWidget);
    expect(find.text('Pilih kedua tanggalnya'), findsOneWidget);
    expect(find.text('Isi keperluannya'), findsOneWidget);

    await tapText(tester, 'Pilih barang');
    await tapText(tester, 'Mobil Avanza');
    await tapText(tester, 'Tanggal pinjam');
    await tapText(tester, 'OKE');
    expect(find.textContaining('Dipinjam semua hari ini. '), findsOneWidget);
    // Unitnya cuma satu, jadi tidak bisa ditambah.
    await tester.tap(find.byTooltip('Tambah jumlah'));
    await tester.pumpAndSettle();
    expect(find.text('1 unit'), findsOneWidget);

    await tapText(tester, 'Ganti');
    await tapText(tester, 'Laptop Lenovo');
    for (var i = 0; i < 3; i++) {
      await tester.tap(find.byTooltip('Tambah jumlah'));
      await tester.pumpAndSettle();
    }
    expect(find.text('Hari ini hanya tersisa 3 unit'), findsOneWidget);
    await tester.tap(find.byTooltip('Kurangi jumlah'));
    await tester.pumpAndSettle();
    expect(find.text('3 unit'), findsOneWidget);
    await tapText(tester, 'Rencana kembali');
    await tapText(tester, 'OKE');
    await tester.enterText(find.byType(TextFormField), 'Presentasi klien');
    await tapText(tester, 'Kirim pengajuan');
    expect(find.text('Menunggu'), findsOneWidget);
    // Pesan di bawah layar hilang dulu, karena menutupi tombol.
    await tester.pump(const Duration(seconds: 5));
    await tester.pumpAndSettle();

    await tapText(tester, 'Laptop Lenovo');
    expect(find.text('3 unit, Presentasi klien'), findsOneWidget);
    expect(find.text('Menunggu keputusan HR'), findsOneWidget);
    await tapText(tester, 'Batalkan pinjaman');
    await tapText(tester, 'Ya, batalkan');
    expect(find.text('Riwayat'), findsOneWidget);
    expect(find.text('Dibatalkan'), findsOneWidget);

    await tapText(tester, 'Proyektor Epson');
    expect(find.text('21 Des 2026, 08.05'), findsOneWidget);
    // Barangnya sudah di tangan, jadi tinggal dikembalikan.
    expect(find.text('Batalkan pinjaman'), findsNothing);
  });

  testWidgets('lampiran bisa ditambah dan dilepas di tiket', (tester) async {
    final picker = FileSelectorPlatform.instance;
    FileSelectorPlatform.instance = _FakePdfPicker();
    addTearDown(() => FileSelectorPlatform.instance = picker);
    Future<void> attach() async {
      await tapText(tester, 'Pilih file PDF');
      await tester.pumpAndSettle();
    }

    await open(tester);
    await signIn(tester);
    await openService(tester, 'Tiket HR');
    await tapText(tester, 'Buat tiket');
    await tester.enterText(find.byType(TextFormField).at(0), 'Slip salah');
    await tester.enterText(find.byType(TextFormField).at(1), 'Ini buktinya');
    for (var i = 0; i < 3; i++) {
      await tapText(tester, 'Tambah lampiran');
      await attach();
    }
    expect(find.text('Dokumen.pdf'), findsNWidgets(3));
    // Paling banyak tiga file.
    expect(find.text('Tambah lampiran'), findsNothing);
    await tester.tap(find.byTooltip('Lepas lampiran').first);
    await tester.pumpAndSettle();
    expect(find.text('Dokumen.pdf'), findsNWidgets(2));
    await tapText(tester, 'Kirim ke HR');
    expect(find.text('Dokumen.pdf'), findsNWidgets(2));

    // Balasan boleh berisi lampiran saja.
    await tester.tap(find.byTooltip('Tambah lampiran'));
    await tester.pumpAndSettle();
    await attach();
    await tester.tap(find.byTooltip('Kirim balasan'));
    await tester.pumpAndSettle();
    expect(find.text('Dokumen.pdf'), findsNWidgets(3));
    expect(find.byTooltip('Lepas lampiran'), findsNothing);
  });

  testWidgets('plan route ditambah, diselesaikan, diubah, lalu dihapus', (
    tester,
  ) async {
    await open(tester);
    await signIn(tester);
    await openService(tester, 'Plan route');
    expect(find.text('1 dari 3 selesai'), findsOneWidget);
    expect(find.text('Berikutnya: Ketemu PT Contoh Makmur'), findsOneWidget);

    // Bulatan di jalan langsung menandai selesai.
    final node = find.bySemanticsLabel('Selesai: Rapikan berkas klaim');
    await tester.ensureVisible(node);
    await tester.pumpAndSettle();
    await tester.tap(node);
    await tester.pumpAndSettle();
    expect(find.text('2 dari 3 selesai'), findsOneWidget);

    await tapText(tester, 'Tambah plan');
    await tapText(tester, 'Simpan plan');
    expect(find.text('Isi nama plan'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField).at(0), 'Ketemu Bu Rina');
    await tapText(tester, 'Tanggal');
    await tester.tap(find.text('30'));
    await tester.pumpAndSettle();
    await tapText(tester, 'OKE');
    await tapText(tester, 'Jam (opsional)');
    await tapText(tester, 'OKE');
    expect(find.text('09.00'), findsOneWidget);
    await tapText(tester, 'Simpan plan');
    expect(find.text('Ketemu Bu Rina'), findsNothing);

    await tester.tap(find.bySemanticsLabel('Rabu, 30 Desember 2026, 1 plan'));
    await tester.pumpAndSettle();
    await tapText(tester, 'Ketemu Bu Rina');
    await tapText(tester, 'Ubah plan');
    await tester.enterText(find.byType(TextFormField).at(1), 'Bogor');
    await tapText(tester, 'Simpan plan');
    expect(find.text('Bogor'), findsOneWidget);
    await tapText(tester, 'Ketemu Bu Rina');
    await tester.enterText(find.byType(TextFormField), 'Setuju');
    await tapText(tester, 'Tandai selesai');
    expect(find.text('Setuju'), findsOneWidget);
    expect(find.text('Semua plan selesai, mantap!'), findsOneWidget);
    await tapText(tester, 'Ketemu Bu Rina');
    await tapText(tester, 'Hapus plan');
    await tapText(tester, 'Ya, hapus');
    expect(find.text('Ketemu Bu Rina'), findsNothing);
  });

  testWidgets('hasil kerja dikirim lalu ditarik', (tester) async {
    await open(tester);
    await signIn(tester);
    await openService(tester, 'Kinerja');
    expect(find.text('72%'), findsOneWidget);
    await tapText(tester, 'Kirim hasil kerja');
    await tapText(tester, 'Kirim ke HR');
    expect(find.text('Isi jumlahnya'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField).at(0), '2');
    await tester.enterText(find.byType(TextFormField).at(1), 'Dari Depok');
    await tapText(tester, 'Kirim ke HR');
    expect(find.text('+2 polis'), findsOneWidget);
    expect(find.text('72%'), findsOneWidget);

    await tapText(tester, 'Kirim hasil kerja');
    await tapText(tester, 'Pekerjaan lain');
    await tester.enterText(find.byType(TextFormField).at(0), 'Latih agen');
    await tester.enterText(find.byType(TextFormField).at(1), 'Lima orang');
    await tapText(tester, 'Kirim ke HR');
    expect(find.text('Latih agen'), findsOneWidget);
    await tester.ensureVisible(find.text('Tarik kembali').first);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Tarik kembali').first);
    await tester.pumpAndSettle();
    await tapText(tester, 'Ya, tarik');
    expect(find.text('Latih agen'), findsNothing);

    await tapText(tester, 'November 2026');
    expect(find.text('18 polis dari 20 polis'), findsOneWidget);
  });

  testWidgets('peraturan dibaca per bab dan pasal', (tester) async {
    await open(tester);
    await signIn(tester);
    await openService(tester, 'Peraturan');
    expect(find.text('Kode etik'), findsOneWidget);
    await tapText(tester, 'Peraturan perusahaan');
    expect(find.text('Nomor 01/HR/2026'), findsOneWidget);
    expect(find.text('Pasal 2 sampai 3'), findsOneWidget);
    await tapText(tester, 'Waktu kerja');
    expect(
      find.text('Karyawan wajib absen masuk dan pulang lewat aplikasi.'),
      findsOneWidget,
    );
  });

  testWidgets('cuti dikirim ke head divisi', (tester) async {
    await open(tester);
    await signIn(tester);
    await tapText(tester, 'Cuti');
    await tapText(tester, 'Ajukan cuti atau izin');
    await tapText(tester, 'Head divisi');
    await tapText(tester, 'Mulai');
    await tester.tap(find.text('30'));
    await tester.pumpAndSettle();
    await tapText(tester, 'OKE');
    await tester.enterText(find.byType(TextFormField), 'Acara keluarga');
    await tapText(tester, 'Kirim pengajuan');
    expect(
      find.text('Sari Wulandari akan memeriksa pengajuanmu'),
      findsOneWidget,
    );
    await tapText(tester, 'Kembali ke halaman cuti');
    expect(find.textContaining('Dikirim ke Sari Wulandari'), findsOneWidget);
  });

  testWidgets('head divisi memutuskan cuti anggotanya', (tester) async {
    await open(tester);
    await signIn(tester, code: 'head');
    await tapText(tester, 'Cuti');
    expect(find.text('1 menunggu keputusanmu'), findsOneWidget);
    await tapText(tester, 'Pengajuan divisi Operasional');
    await tapText(tester, 'Rina Marlina');
    await tapText(tester, 'Tolak');
    expect(find.text('Tulis alasan penolakan'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField), 'Lagi ramai');
    await tapText(tester, 'Tolak');
    expect(find.text('Ditolak'), findsOneWidget);
    await back(tester);
    expect(find.text('Tidak ada yang menunggu'), findsOneWidget);
    await tapText(tester, 'Ajukan cuti atau izin');
    expect(find.text('Kamu sendiri'), findsOneWidget);
    expect(find.text('Tono Hidayat'), findsOneWidget);
  });

  /// Mengisi tanggal dan alasan, lalu mengirim.
  Future<void> sendLeave(WidgetTester tester) async {
    await tapText(tester, 'Mulai');
    await tester.tap(find.text('30'));
    await tester.pumpAndSettle();
    await tapText(tester, 'OKE');
    await tester.enterText(find.byType(TextFormField), 'Acara keluarga');
    await tapText(tester, 'Kirim pengajuan');
  }

  testWidgets('cuti dikirim ke head pengganti', (tester) async {
    await open(tester);
    await signIn(tester);
    await tapText(tester, 'Cuti');
    await tapText(tester, 'Ajukan cuti atau izin');
    expect(find.text('HR'), findsNothing);
    expect(find.text('Karyawan'), findsNothing);
    await tapText(tester, 'Head pengganti');
    await sendLeave(tester);
    expect(
      find.text('Tono Hidayat akan memeriksa pengajuanmu'),
      findsOneWidget,
    );
    await tapText(tester, 'Kembali ke halaman cuti');
    expect(find.textContaining('Dikirim ke Tono Hidayat'), findsOneWidget);
  });

  testWidgets('cuti masuk ke HR kalau divisinya belum diatur', (tester) async {
    await open(tester);
    await signIn(tester, code: 'baru');
    await tapText(tester, 'Cuti');
    await tapText(tester, 'Ajukan cuti atau izin');
    expect(find.text('Belum ada'), findsNWidgets(2));
    expect(find.textContaining('diperiksa HR'), findsOneWidget);
    await sendLeave(tester);
    expect(find.text('HR akan memeriksa pengajuanmu'), findsOneWidget);
  });

  testWidgets('foto profil diganti dengan avatar lalu dihapus', (tester) async {
    await open(tester);
    await signIn(tester);
    ImageProvider? shown() =>
        tester.widget<PersonAvatar>(find.byType(PersonAvatar).first).picture;

    await tapText(tester, 'Profil');
    expect(shown(), isNull);
    await tapText(tester, 'Ganti foto profil');
    expect(find.text('Hapus foto profil'), findsNothing);

    final panda = find.bySemanticsLabel('Avatar Panda');
    await tester.ensureVisible(panda);
    await tester.pumpAndSettle();
    await tester.tap(panda);
    await tester.pumpAndSettle();
    expect(shown(), avatarImage('panda'));

    await back(tester);
    expect(shown(), avatarImage('panda'));
    await tapText(tester, 'Ganti foto profil');
    await tapText(tester, 'Hapus foto profil');
    expect(shown(), isNull);
  });

  testWidgets('dokumen bisa diunggah, ditambah, lalu dihapus', (tester) async {
    FileSelectorPlatform.instance = _FakePdfPicker();
    await open(tester);
    await signIn(tester);
    await openService(tester, 'Dokumen');
    expect(find.text('1 dari 7 dokumen sudah ada'), findsOneWidget);

    await tapText(tester, 'KTP');
    await tapText(tester, 'Pilih file PDF');
    expect(find.text('2 dari 7 dokumen sudah ada'), findsOneWidget);

    await tapText(tester, 'Tambah dokumen lain');
    await tapText(tester, 'Simpan dokumen');
    expect(find.text('Isi nama dokumen'), findsOneWidget);
    expect(find.text('Pilih filenya dulu'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField), 'Sertifikat AAJI');
    await tapText(tester, 'Pilih foto atau PDF');
    await tapText(tester, 'Pilih file PDF');
    await tapText(tester, 'Simpan dokumen');
    expect(find.text('Sertifikat AAJI'), findsOneWidget);

    await tapText(tester, 'CV');
    await tapText(tester, 'Hapus');
    await tapText(tester, 'Ya, hapus');
    expect(find.text('1 dari 7 dokumen sudah ada'), findsOneWidget);
  });

  testWidgets('ubah password diperiksa dan keluar kembali ke login', (
    tester,
  ) async {
    await open(tester);
    await signIn(tester);
    await tapText(tester, 'Profil');
    await tapText(tester, 'Ubah password');
    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'passwordlama');
    await tester.enterText(fields.at(1), 'pendek');
    await tester.enterText(fields.at(2), 'beda');
    await tapText(tester, 'Simpan password');
    expect(find.text('Pakai minimal 8 karakter'), findsOneWidget);
    expect(find.text('Password baru tidak sama'), findsOneWidget);

    await tester.tap(find.byTooltip('Kembali'));
    await tester.pumpAndSettle();
    expect(
      find.text('Dignity HRIS versi ${AppConfig.version}'),
      findsOneWidget,
    );
    await tapText(tester, 'Keluar');
    expect(find.text('Username kamu'), findsOneWidget);
  });

  for (final (name, size, scale) in [
    ('layar kecil', const Size(320, 568), 1.0),
    ('teks besar', const Size(360, 740), 1.6),
    ('layar lebar', const Size(1280, 800), 1.0),
  ]) {
    testWidgets('semua halaman muat di $name', (tester) async {
      await open(tester, size: size, textScale: scale);
      await signIn(tester, code: 'luar');
      await tapText(tester, 'Geser untuk absen masuk');
      await tapText(tester, 'Absen dari luar kantor');
      await tester.enterText(find.byType(TextFormField).at(0), 'PT Maju');
      await tester.enterText(find.byType(TextFormField).at(1), 'Survei');
      await takeSelfie(tester);
      await sendAttendance(tester);
      await tapText(tester, 'Kembali ke halaman absen');
      location.problem = DeviceProblem.locationBlocked;
      now = DateTime(2026, 12, 28, 17, 21);
      await tapText(tester, 'Geser untuk absen pulang');
      expect(find.text('Aktifkan izin lokasi'), findsOneWidget);
      await tester.tap(find.byTooltip('Kembali'));
      await tester.pumpAndSettle();
      await openNotifications(tester);
      await back(tester);
      await tapText(tester, 'Riwayat');
      await tester.tap(find.byTooltip('Kembali'));
      await tester.pumpAndSettle();
      for (final (menu, form) in [
        ('Tiket HR', 'Buat tiket'),
        ('Tiket HR', 'Surat keterangan kerja'),
        ('Plan route', 'Tambah plan'),
        ('Plan route', 'Ketemu PT Contoh Makmur'),
        ('Medical', 'Ajukan klaim'),
        ('Pinjam barang', 'Ajukan pinjaman'),
        ('Pinjam barang', 'Proyektor Epson'),
        ('Kinerja', 'Kirim hasil kerja'),
        ('Kinerja', 'November 2026'),
        ('Slip gaji', null),
        ('Dokumen', 'Tambah dokumen lain'),
      ]) {
        await tapText(tester, 'Semua');
        await tapText(tester, menu);
        if (form != null) await tapText(tester, form);
        if (form != null && form != 'November 2026') await back(tester);
        await closeService(tester);
      }
      await tapText(tester, 'Semua');
      await tapText(tester, 'Perusahaan');
      expect(find.text('021 5550100'), findsOneWidget);
      await tester.tap(find.byTooltip('Kembali'));
      await tester.pumpAndSettle();
      await tapText(tester, 'Peraturan');
      await tapText(tester, 'Peraturan perusahaan');
      await back(tester);
      await tester.tap(find.byTooltip('Kembali'));
      await tester.pumpAndSettle();
      await tapText(tester, 'Resign');
      await tapText(tester, 'Ajukan resign');
      await back(tester);
      await closeService(tester);
      await tapText(tester, 'Info');
      await tester.tap(find.text(sampleAnnouncements.first.summary));
      await tester.pumpAndSettle();
      await tapText(tester, 'Suka');
      await tapText(tester, 'Komentar');
      tester.view.viewInsets = FakeViewPadding(bottom: size.height * 0.42);
      await tester.enterText(find.byType(TextField), 'Baris\n' * 6);
      await tester.pump();
      await tester.tap(find.byTooltip('Kirim komentar'));
      await tester.pumpAndSettle();
      tester.view.viewInsets = FakeViewPadding.zero;
      await tester.pumpAndSettle();
      await tester.tap(find.byTooltip('Tutup komentar'));
      await tester.pumpAndSettle();
      await tapText(tester, 'Sudah saya baca');
      await tapText(tester, 'Cuti');
      await tapText(tester, 'Ajukan cuti atau izin');
      await tester.tap(find.byTooltip('Kembali'));
      await tester.pumpAndSettle();
      await tapText(tester, 'Profil');
      await tapText(tester, 'Ganti foto profil');
      await tester.ensureVisible(find.bySemanticsLabel('Avatar Astronot'));
      await tester.pumpAndSettle();
      await back(tester);
      await tapText(tester, 'Ubah password');
      expect(tester.takeException(), isNull);
    });
  }

  testWidgets('alur dengan animasi berjalan tanpa error', (tester) async {
    await open(tester, animated: true);
    Future<void> wait() async {
      for (var i = 0; i < 25; i++) {
        await tester.pump(const Duration(milliseconds: 80));
      }
    }

    await wait();
    await fillLogin(tester);
    await tester.tap(find.widgetWithText(FilledButton, 'Masuk'));
    await wait();
    await tester.tap(find.text('Buka beranda'));
    await wait();
    await tester.tap(find.text('Geser untuk absen masuk'));
    await wait();
    await tester.tap(find.text('Ambil selfie'));
    await wait();
    await tester.tap(find.byTooltip('Ambil foto'));
    await wait();
    await tester.tap(find.text('Kirim absen masuk'));
    await wait();
    expect(find.text('Geser untuk absen pulang'), findsOneWidget);
    await tester.tap(find.text('Info'));
    await wait();
    await tester.tap(find.text(sampleAnnouncements.first.summary));
    await wait();
    await tester.tap(find.text('Suka'));
    await wait();
    final paragraph = find.text(sampleAnnouncements.first.paragraphs.first);
    await tester.tap(paragraph);
    await tester.pump(const Duration(milliseconds: 80));
    await tester.tap(paragraph);
    await wait();
    expect(find.text('13'), findsOneWidget);
    await tester.tap(find.text('Komentar'));
    await wait();
    await tester.enterText(find.byType(TextField), 'Oke');
    await wait();
    await tester.tap(find.byTooltip('Kirim komentar'));
    await wait();
    await tester.tap(find.byTooltip('Tutup komentar'));
    await wait();
    await tester.tap(find.text('Sudah saya baca'));
    await wait();
    for (final tab in ['Info', 'Cuti', 'Profil']) {
      await tester.tap(find.text(tab).last);
      await wait();
    }
    await tester.tap(find.bySemanticsLabel(RegExp('Kartu karyawan')));
    await wait();
    expect(find.text('NIK 2403017'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}

class _FakePdfPicker extends FileSelectorPlatform {
  @override
  Future<XFile?> openFile({
    List<XTypeGroup>? acceptedTypeGroups,
    String? initialDirectory,
    String? confirmButtonText,
  }) async => XFile.fromData(utf8.encode('%PDF-1.4 contoh'));
}
