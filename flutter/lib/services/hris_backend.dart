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
import '../shared/models/attachment.dart';
import '../shared/models/company.dart';
import '../shared/models/employee.dart';
import 'employee_services.dart';
import 'location_service.dart';

/// Data karyawan dan jadwal kerjanya setelah login.
class Session {
  const Session({
    required this.employee,
    required this.schedule,
    required this.now,
    this.brand = BrandTheme.daun,
  });

  final Employee employee;
  final WorkSchedule schedule;

  /// Jam perusahaan menurut server.
  final DateTime now;

  /// Warna aplikasi yang dipilih HR.
  final BrandTheme brand;
}

/// Sumber data aplikasi. Tes memakai server palsu di `test/fakes`.
///
/// Semua fungsi melempar `ApiException` kalau gagal.
abstract interface class HrisBackend {
  /// Tiket, klaim, slip gaji, plan route, dan kinerja.
  EmployeeServices get services;

  /// Melanjutkan login sebelumnya. Kosong kalau perlu login lagi.
  Future<Session?> restore();

  Future<Session> login({
    required String companyCode,
    required String name,
    required String password,
  });

  Future<void> logout();

  Future<Company> company();

  Future<List<Regulation>> regulations();

  /// Melupakan login di perangkat ini tanpa menghubungi server.
  Future<void> forget();

  Future<void> changePassword({required String current, required String next});

  /// Memakai salah satu avatar bawaan. Hasilnya gambar yang baru.
  Future<ImageProvider?> chooseAvatar(String name);

  Future<ImageProvider?> uploadPicture(Uint8List photo);

  /// Kembali ke wajah bawaan.
  Future<void> removePicture();

  Future<LocationCheck> checkLocation(LocationFix fix, DateTime now);

  /// Riwayat bulan berjalan, dari yang terbaru.
  Future<List<AttendanceRecord>> attendance();

  Future<List<AttendanceRecord>> recordAttendance(
    AttendanceProof proof, {
    required bool isCheckOut,
    required DateTime now,
  });

  Future<LeaveOverview> leave();

  Future<LeaveOverview> submitLeave(LeaveDraft draft);

  /// Rekan kerja yang bisa dipilih untuk menyetujui.
  Future<List<Colleague>> leaveApprovers();

  /// Keputusan untuk pengajuan yang dikirim ke pengguna.
  Future<LeaveOverview> reviewLeave(
    int id, {
    required bool isApproved,
    required String note,
  });

  /// Riwayat pengajuan resign, dari yang terbaru.
  Future<List<ResignRequest>> resigns();

  Future<List<ResignRequest>> submitResign({
    required DateTime lastDay,
    required String reason,
    List<NewFile> files = const [],
  });

  /// Membatalkan pengajuan yang belum diputuskan HR.
  Future<List<ResignRequest>> cancelResign();

  Future<NotificationOverview> notifications();

  Future<NotificationOverview> readNotifications(
    Iterable<NotificationType> types,
  );

  /// Kunci untuk mendaftarkan perangkat berjenis [kind]. Kosong kalau server
  /// belum disiapkan untuk jenis itu.
  Future<String?> pushKey(String kind);

  Future<void> savePushDevice(Map<String, Object?> device);

  Future<List<Announcement>> announcements();

  Future<void> markRead(Announcement announcement);

  /// Hasilnya jumlah suka terbaru.
  Future<int> setLiked(Announcement announcement, {required bool liked});

  /// Komentar terbaru, atau yang lebih lama dari komentar [before].
  Future<CommentPage> comments(Announcement announcement, {int? before});

  /// Hasilnya halaman komentar terbaru.
  Future<CommentPage> addComment(Announcement announcement, String body);

  /// Hasilnya halaman komentar terbaru.
  Future<CommentPage> deleteComment(
    Announcement announcement,
    AnnouncementComment comment,
  );
}
