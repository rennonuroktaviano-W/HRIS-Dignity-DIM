import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/count_up.dart';
import '../../../shared/widgets/refresh.dart';
import '../domain/attendance.dart';
import 'widgets/week_strip.dart';

class AttendanceHistoryPage extends StatelessWidget {
  const AttendanceHistoryPage({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final records = state.attendanceHistory;
    return AppPage(
      title: 'Riwayat absen',
      showBack: true,
      onRefresh: () => refreshPage(context),
      spacing: 14,
      children: [
        Row(
          spacing: 10,
          children: [
            for (final status in [
              AttendanceStatus.present,
              AttendanceStatus.permit,
              AttendanceStatus.holiday,
            ])
              _Stat(
                records.where((record) => record.status == status).length,
                status,
              ),
          ],
        ),
        Text(formatMonth(state.now), style: AppText.section),
        _MonthCalendar(today: dateOnly(state.now), records: records),
        if (records.isEmpty)
          const AppTile(
            title: 'Belum ada absen bulan ini',
            subtitle: 'Absen kamu akan muncul di sini.',
          )
        else
          TileGroup(
            children: [
              for (final record in records)
                AppTile(
                  leading: SizedBox(
                    width: 38,
                    child: Text(
                      '${record.date.day}',
                      textAlign: TextAlign.center,
                      style: AppText.title.copyWith(fontSize: 23),
                    ),
                  ),
                  title: formatDayName(record.date),
                  subtitle: _description(record),
                  trailing: StatusTag(
                    record.status.label,
                    attendanceTone(record.status),
                  ),
                ),
            ],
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
  const _Stat(this.value, this.status);

  final int value;
  final AttendanceStatus status;

  @override
  Widget build(BuildContext context) {
    final tone = attendanceTone(status);
    return Expanded(
      child: AppCard(
        color: tone.background,
        radius: 22,
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CountUp(
              value: value,
              style: AppText.title.copyWith(
                fontSize: 32,
                color: tone.foreground,
              ),
            ),
            Text(
              status.label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: AppText.item.copyWith(
                fontSize: 13,
                color: tone.foreground,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Sebulan penuh dengan warna sesuai status absen.
class _MonthCalendar extends StatelessWidget {
  const _MonthCalendar({required this.today, required this.records});

  final DateTime today;
  final List<AttendanceRecord> records;

  @override
  Widget build(BuildContext context) {
    final first = DateTime(today.year, today.month);
    final length = DateTime(today.year, today.month + 1, 0).day;
    final offset = first.weekday - 1;
    final byDay = {for (final record in records) record.date.day: record};
    return ExcludeSemantics(
      // Isinya sama dengan daftar di bawahnya.
      child: MediaQuery.withClampedTextScaling(
        maxScaleFactor: 1.2,
        child: AppCard(
          padding: const EdgeInsets.all(14),
          child: Column(
            spacing: 6,
            children: [
              Row(
                children: [
                  for (var i = 0; i < 7; i++)
                    Expanded(
                      child: Text(
                        // 5 Januari 2026 adalah hari Senin.
                        formatDayName(DateTime(2026, 1, 5 + i)).substring(0, 3),
                        textAlign: TextAlign.center,
                        style: AppText.caption,
                      ),
                    ),
                ],
              ),
              for (var start = -offset; start < length; start += 7)
                Row(
                  spacing: 6,
                  children: [
                    for (var i = start; i < start + 7; i++)
                      Expanded(
                        child: i < 0 || i >= length
                            ? const SizedBox()
                            : _day(i + 1, byDay[i + 1]),
                      ),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _day(int day, AttendanceRecord? record) {
    final tone = record == null ? null : attendanceTone(record.status);
    final isToday = day == today.day;
    return Container(
      height: 40,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: isToday ? AppColors.deep : tone?.background,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Text(
        '$day',
        style: TextStyle(
          fontSize: 15,
          fontWeight: FontWeight.w600,
          color: isToday ? Colors.white : tone?.foreground ?? AppColors.muted,
        ),
      ),
    );
  }
}
