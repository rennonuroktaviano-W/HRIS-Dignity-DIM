import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/formatters.dart';
import '../../../../shared/widgets/app_card.dart';
import '../../domain/attendance.dart';

/// Warna untuk tiap status absen, dipakai di beranda dan riwayat.
Tone attendanceTone(AttendanceStatus status) => switch (status) {
  AttendanceStatus.present => Tone.success,
  AttendanceStatus.late => Tone.warning,
  AttendanceStatus.permit => Tone.info,
  AttendanceStatus.holiday => Tone.neutral,
};

/// Hari kerja minggu ini. Titik kecil menunjukkan status absennya.
class WeekStrip extends StatelessWidget {
  const WeekStrip({required this.today, required this.records, super.key});

  final DateTime today;
  final List<AttendanceRecord> records;

  @override
  Widget build(BuildContext context) {
    // Sabtu dan Minggu hanya tampil kalau sedang dijalani.
    final count = today.weekday > DateTime.friday
        ? today.weekday
        : DateTime.friday;
    return AppCard(
      radius: 24,
      padding: const EdgeInsets.all(6),
      child: Row(
        spacing: 2,
        children: [
          for (var i = 1; i <= count; i++)
            Expanded(
              child: _day(
                DateTime(
                  today.year,
                  today.month,
                  today.day - today.weekday + i,
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _day(DateTime day) {
    final isToday = isSameDay(day, today);
    final status = records
        .where((record) => isSameDay(record.date, day))
        .firstOrNull
        ?.status;
    return Semantics(
      label:
          '${formatShortDay(day)}${switch (status) {
            final status? => ', ${status.label}',
            null => '',
          }}',
      excludeSemantics: true,
      child: Container(
        padding: const EdgeInsets.only(top: 10, bottom: 8),
        decoration: BoxDecoration(
          color: isToday ? AppColors.highlight : null,
          borderRadius: BorderRadius.circular(18),
        ),
        child: Column(
          children: [
            Text(
              formatDayName(day).substring(0, 3),
              maxLines: 1,
              style: AppText.caption.copyWith(
                color: isToday ? AppColors.text : null,
              ),
            ),
            Text(
              '${day.day}',
              style: const TextStyle(
                fontSize: 16,
                height: 1.45,
                fontWeight: FontWeight.w700,
              ),
            ),
            Container(
              width: 6,
              height: 6,
              margin: const EdgeInsets.only(top: 2),
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: status == null
                    ? null
                    : isToday
                    ? AppColors.deep
                    : attendanceTone(status).foreground,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
