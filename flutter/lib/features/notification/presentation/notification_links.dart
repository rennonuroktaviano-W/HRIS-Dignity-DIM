import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../announcement/presentation/announcement_detail_page.dart';
import '../../announcement/presentation/announcement_page.dart';
import '../../attendance/presentation/attendance_history_page.dart';
import '../../home/presentation/services_page.dart';
import '../../leave/presentation/leave_page.dart';
import '../../leave/presentation/team_leave_page.dart';
import '../domain/app_notification.dart';

/// Gambar, warna, dan halaman tujuan untuk setiap jenis notifikasi.
extension NotificationLink on NotificationType {
  HomeService? get _service => switch (this) {
    NotificationType.ticket => HomeService.ticket,
    NotificationType.medical => HomeService.medical,
    NotificationType.payslip => HomeService.payslip,
    NotificationType.performance => HomeService.performance,
    NotificationType.resign => HomeService.resign,
    NotificationType.regulation => HomeService.regulation,
    NotificationType.facility => HomeService.facility,
    _ => null,
  };

  IconData get icon => switch (this) {
    NotificationType.announcement => Icons.campaign_outlined,
    NotificationType.attendance => Icons.schedule_rounded,
    NotificationType.leave => Icons.calendar_today_rounded,
    NotificationType.teamLeave => Icons.supervisor_account_outlined,
    _ => _service!.icon,
  };

  Tone get tone => switch (this) {
    NotificationType.announcement => Tone.warning,
    NotificationType.leave || NotificationType.teamLeave => Tone.info,
    NotificationType.medical => Tone.danger,
    NotificationType.payslip || NotificationType.performance => Tone.success,
    _ => Tone.neutral,
  };

  Widget page(AppState state, int? targetId) => switch (this) {
    NotificationType.announcement => switch (state.announcements
        .where((item) => item.id == targetId)
        .firstOrNull) {
      final announcement? => AnnouncementDetailPage(announcement: announcement),
      null => const AnnouncementPage(showBack: true),
    },
    NotificationType.attendance => const AttendanceHistoryPage(),
    NotificationType.leave => const LeavePage(showBack: true),
    NotificationType.teamLeave => const TeamLeavePage(),
    _ => _service!.page,
  };
}
