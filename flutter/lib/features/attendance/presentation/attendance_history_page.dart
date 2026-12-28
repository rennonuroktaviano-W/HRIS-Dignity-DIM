import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/count_up.dart';
import '../../../shared/widgets/refresh.dart';
import '../domain/attendance.dart';

class AttendanceHistoryPage extends StatelessWidget {
  const AttendanceHistoryPage({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final records = state.attendanceHistory;
    int count(AttendanceStatus status) =>
        records.where((record) => record.status == status).length;
    return AppPage(
      title: 'Riwayat absen',
      showBack: true,
      onRefresh: () => refreshPage(context),
      spacing: 10,
      children: [
        Padding(
          padding: const EdgeInsets.only(top: 8, bottom: 2),
          child: Text(formatMonth(state.now), style: AppText.section),
        ),
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Row(
            spacing: 10,
            children: [
              _Stat(
                count(AttendanceStatus.present),
                'Hadir',
                AppColors.accent,
                AppColors.ink,
              ),
              _Stat(
                count(AttendanceStatus.late),
                'Terlambat',
                AppColors.navyBright,
                Colors.white,
              ),
              _Stat(
                count(AttendanceStatus.permit),
                'Izin',
                AppColors.segment,
                AppColors.text,
              ),
            ],
          ),
        ),
        if (records.isEmpty)
          const AppTile(
            title: 'Belum ada absen bulan ini',
            subtitle: 'Absen kamu akan muncul di sini.',
          ),
        for (final record in records)
          AppTile(
            title: formatShortDay(record.date),
            subtitle: _description(record),
            trailing: switch (record.status) {
              AttendanceStatus.present => StatusTag.success(
                record.status.label,
              ),
              AttendanceStatus.late => StatusTag.warning(record.status.label),
              _ => StatusTag.neutral(record.status.label),
            },
          ),
      ],
    );
  }

  String _description(AttendanceRecord record) {
    final checkIn = record.checkIn;
    if (checkIn == null) return record.note ?? record.status.label;
    final checkOut = record.checkOut;
    final hours = checkOut == null
        ? '${formatTime(checkIn)}, belum absen pulang'
        : '${formatTime(checkIn)} sampai ${formatTime(checkOut)}';
    final outside = record.outside;
    return outside == null
        ? hours
        : '$hours\n${outside.type.label}, ${outside.review.label}';
  }
}

class _Stat extends StatelessWidget {
  const _Stat(this.value, this.label, this.color, this.foreground);

  final int value;
  final String label;
  final Color color;
  final Color foreground;

  @override
  Widget build(BuildContext context) => Expanded(
    child: DecoratedBox(
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CountUp(
              value: value,
              style: TextStyle(
                fontSize: 28,
                height: 1.2,
                fontWeight: FontWeight.w700,
                color: foreground,
              ),
            ),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(fontSize: 13, color: foreground),
            ),
          ],
        ),
      ),
    ),
  );
}
