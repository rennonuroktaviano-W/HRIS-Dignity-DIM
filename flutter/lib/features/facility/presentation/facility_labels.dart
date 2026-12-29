import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_tile.dart';
import '../domain/facility.dart';

IconData facilityIcon(String name) => switch (name) {
  'laptop' => Icons.laptop_rounded,
  'camera' => Icons.photo_camera_outlined,
  'projector' => Icons.slideshow_rounded,
  'car' => Icons.directions_car_outlined,
  'door' => Icons.meeting_room_outlined,
  _ => Icons.inventory_2_outlined,
};

StatusTag loanTag(FacilityLoan loan) => loan.isLate
    ? const StatusTag('Terlambat', Tone.danger)
    : StatusTag(loan.status.label, switch (loan.status) {
        LoanStatus.pending => Tone.warning,
        LoanStatus.approved => Tone.info,
        LoanStatus.borrowed => Tone.highlight,
        LoanStatus.returned => Tone.success,
        LoanStatus.rejected || LoanStatus.cancelled => Tone.neutral,
      });

String stockLabel(FacilityItem item) => item.available == 0
    ? 'Dipinjam semua hari ini'
    : '${item.available} dari ${item.stock} tersedia hari ini';

/// Kapan barangnya harus kembali, dihitung dari [now].
String returnReminder(FacilityLoan loan, DateTime now) {
  // Lewat UTC, supaya selisihnya tetap bulat di zona yang mengganti jam.
  int day(DateTime date) =>
      DateTime.utc(date.year, date.month, date.day).millisecondsSinceEpoch ~/
      Duration.millisecondsPerDay;
  final days = day(loan.returnOn) - day(now);
  return switch (days) {
    < 0 => 'Lewat ${-days} hari, segera kembalikan',
    0 => 'Kembalikan hari ini',
    1 => 'Kembalikan besok, ${formatShortDate(loan.returnOn)}',
    _ => 'Kembalikan paling lambat ${formatShortDate(loan.returnOn)}',
  };
}
