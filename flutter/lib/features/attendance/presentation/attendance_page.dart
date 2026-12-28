import 'dart:async';

import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/person_avatar.dart';
import '../../../shared/widgets/refresh.dart';
import '../../announcement/presentation/announcement_detail_page.dart';
import '../../home/presentation/services_page.dart';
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
      Navigator.of(context).push(AppRoutes.slide<void>(page));

  Future<void> _record() async {
    final state = AppStateScope.read(context);
    final leavingEarly =
        state.checkIn != null &&
        state.now.isBefore(state.schedule.endOf(state.now));
    if (leavingEarly) {
      final confirmed = await _confirmEarlyLeave(state.schedule.endLabel);
      if (!confirmed) return;
    }
    if (mounted) await _push(const LocationCheckPage());
  }

  Future<bool> _confirmEarlyLeave(String endLabel) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Absen pulang sekarang?'),
        content: Text('Jadwal kerja kamu selesai pukul $endLabel.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Batal'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Absen pulang'),
          ),
        ],
      ),
    );
    return confirmed ?? false;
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
      trailing: Semantics(
        button: true,
        label: 'Buka profil',
        child: PressScale(
          child: GestureDetector(
            onTap: widget.onOpenProfile,
            child: PersonAvatar(name: state.employee.name, size: 50),
          ),
        ),
      ),
      children: [
        AttendanceCard(state: state, onRecord: _record),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 8,
          children: [
            for (final service in [
              HomeService.ticket,
              HomeService.medical,
              HomeService.payslip,
            ])
              Expanded(
                child: _Shortcut(
                  label: service.label,
                  icon: service.icon,
                  onTap: () => service.open(context),
                ),
              ),
            Expanded(
              child: _Shortcut(
                label: 'Semua',
                icon: Icons.grid_view_rounded,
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
                TextButton(
                  onPressed: () => _push(const AttendanceHistoryPage()),
                  child: const Text('Riwayat'),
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
    required this.onTap,
    this.color,
  });

  final String label;
  final IconData icon;
  final VoidCallback onTap;
  final Color? color;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    child: PressScale(
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: Column(
          spacing: 8,
          children: [
            Container(
              width: 62,
              height: 62,
              decoration: BoxDecoration(
                color: color ?? AppColors.surface,
                borderRadius: BorderRadius.circular(22),
              ),
              child: Icon(icon, size: 27, color: AppColors.deep),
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
