import 'dart:async';

import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/popups.dart';
import '../../../shared/widgets/press_scale.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/count_badge.dart';
import '../../../shared/widgets/person_avatar.dart';
import '../../../shared/widgets/refresh.dart';
import '../../announcement/presentation/announcement_detail_page.dart';
import '../../home/presentation/services_page.dart';
import '../../notification/domain/app_notification.dart';
import '../../notification/presentation/notification_page.dart';
import '../../notification/presentation/widgets/notification_bell.dart';
import 'attendance_history_page.dart';
import 'location_check_page.dart';
import 'widgets/attendance_card.dart';
import 'widgets/week_strip.dart';

/// Beranda: absen hari ini, layanan, minggu ini, dan kabar terbaru.
class AttendancePage extends StatefulWidget {
  const AttendancePage({required this.onOpenProfile, super.key});

  final VoidCallback onOpenProfile;

  @override
  State<AttendancePage> createState() => _AttendancePageState();
}

class _AttendancePageState extends State<AttendancePage> {
  static const _shortcuts = [
    HomeService.ticket,
    HomeService.medical,
    HomeService.payslip,
  ];

  late final Timer _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) => setState(() {}));
  }

  @override
  void dispose() {
    _timer.cancel();
    super.dispose();
  }

  Future<void> _push(Widget page) =>
      Navigator.of(context).push(AppRoutes.open<void>(page));

  Future<void> _record() async {
    final state = AppStateScope.read(context);
    final leavingEarly =
        state.checkIn != null &&
        state.now.isBefore(state.schedule.endOf(state.now));
    if (leavingEarly) {
      final confirmed = await confirm(
        context,
        title: 'Absen pulang sekarang?',
        message: 'Jadwal kerja kamu selesai pukul ${state.schedule.endLabel}.',
        action: 'Absen pulang',
        cancel: 'Batal',
      );
      if (!confirmed) return;
    }
    if (mounted) await _push(const LocationCheckPage());
  }

  String _greeting(AppState state) {
    if (state.checkOut != null) return 'Makasih';
    if (state.checkIn != null) return 'Semangat';
    return switch (state.now.hour) {
      < 11 => 'Pagi',
      < 15 => 'Siang',
      < 18 => 'Sore',
      _ => 'Malam',
    };
  }

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final latest = state.announcements.firstOrNull;
    return AppPage(
      title: '${_greeting(state)}, ${state.employee.firstName}',
      caption: formatDayDate(state.now),
      onRefresh: () => refreshPage(context),
      spacing: 16,
      trailing: Row(
        spacing: 10,
        children: [
          NotificationBell(
            count: state.notifications.totalUnread,
            onTap: () => _push(const NotificationPage()),
          ),
          Semantics(
            button: true,
            label: 'Buka profil',
            child: PressScale(
              radius: 17,
              child: GestureDetector(
                onTap: widget.onOpenProfile,
                child: PersonAvatar(
                  name: state.employee.name,
                  picture: state.employee.picture,
                  size: 50,
                ),
              ),
            ),
          ),
        ],
      ),
      children: [
        AttendanceCard(state: state, onRecord: _record),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 8,
          children: [
            for (final service in _shortcuts)
              Expanded(
                child: _Shortcut(
                  label: service.label,
                  icon: service.icon,
                  count: state.notifications.countUnread(service.notifications),
                  onTap: () => service.open(context),
                ),
              ),
            Expanded(
              child: _Shortcut(
                label: 'Semua',
                icon: Icons.grid_view_rounded,
                // Kabar dari layanan yang tidak punya pintasan di sini.
                count: state.notifications.countUnread([
                  for (final service in HomeService.values)
                    if (!_shortcuts.contains(service)) ...service.notifications,
                ]),
                color: AppColors.highlightSoft,
                onTap: () => _push(const ServicesPage()),
              ),
            ),
          ],
        ),
        Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                const Expanded(
                  child: Text('Minggu ini', style: AppText.section),
                ),
                CountBadge(
                  count: state.notifications.countUnread(const [
                    NotificationType.attendance,
                  ]),
                  offset: const Offset(4, -2),
                  child: PressScale(
                    radius: 20,
                    child: TextButton(
                      onPressed: () {
                        state.markSeen(const [NotificationType.attendance]);
                        _push(const AttendanceHistoryPage());
                      },
                      child: const Text('Riwayat'),
                    ),
                  ),
                ),
              ],
            ),
            WeekStrip(today: state.now, records: state.attendanceHistory),
          ],
        ),
        if (latest != null)
          AppTile(
            icon: Icons.campaign_outlined,
            tone: Tone.warning,
            title: latest.title,
            subtitle: '${latest.sender}, ${formatDate(latest.date)}',
            trailing: const Icon(Icons.chevron_right_rounded),
            onTap: () => _push(AnnouncementDetailPage(announcement: latest)),
          ),
      ],
    );
  }
}

class _Shortcut extends StatelessWidget {
  const _Shortcut({
    required this.label,
    required this.icon,
    required this.count,
    required this.onTap,
    this.color,
  });

  final String label;
  final IconData icon;

  /// Kabar yang belum dilihat.
  final int count;
  final VoidCallback onTap;
  final Color? color;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    child: PressScale(
      scale: 0.9,
      radius: 22,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: Column(
          spacing: 8,
          children: [
            CountBadge(
              count: count,
              child: Container(
                width: 62,
                height: 62,
                decoration: BoxDecoration(
                  color: color ?? AppColors.surface,
                  borderRadius: BorderRadius.circular(22),
                ),
                child: PressTilt(
                  child: Icon(icon, size: 27, color: AppColors.deep),
                ),
              ),
            ),
            Text(
              label,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              textAlign: TextAlign.center,
              style: AppText.item.copyWith(fontSize: 13),
            ),
          ],
        ),
      ),
    ),
  );
}
