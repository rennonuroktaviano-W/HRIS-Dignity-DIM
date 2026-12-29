import 'package:flutter/services.dart';

const _days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const _months = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

String formatMonth(DateTime date) => '${_months[date.month - 1]} ${date.year}';

String formatDate(DateTime date) => '${date.day} ${formatMonth(date)}';

String formatShortDate(DateTime date) =>
    '${date.day} ${_months[date.month - 1].substring(0, 3)} ${date.year}';

String formatDayName(DateTime date) => _days[date.weekday - 1];

String formatDayDate(DateTime date) =>
    '${_days[date.weekday - 1]}, ${formatDate(date)}';

String formatShortDay(DateTime date) =>
    '${_days[date.weekday - 1]}, ${date.day} '
    '${_months[date.month - 1].substring(0, 3)}';

String formatTime(DateTime time) =>
    '${time.hour.toString().padLeft(2, '0')}.'
    '${time.minute.toString().padLeft(2, '0')}';

/// Waktu lengkap dengan jam, misalnya "5 menit lalu, 09.12".
String formatMoment(DateTime time, DateTime now) {
  final minutes = now.difference(time).inMinutes;
  final yesterday = DateTime(now.year, now.month, now.day - 1);
  final day = switch (minutes) {
    < 1 => 'Baru saja',
    < 60 => '$minutes menit lalu',
    _ when isSameDay(time, now) => 'Hari ini',
    _ when isSameDay(time, yesterday) => 'Kemarin',
    _ => formatShortDate(time),
  };
  return '$day, ${formatTime(time)}';
}

String formatRange(DateTime start, DateTime end) {
  if (isSameDay(start, end)) return formatDate(start);
  if (start.year == end.year && start.month == end.month) {
    return '${start.day} sampai ${formatDate(end)}';
  }
  return '${formatDate(start)} sampai ${formatDate(end)}';
}

/// Periode gaji, misalnya "21 Nov sampai 20 Des 2026".
String formatPayPeriod(DateTime start, DateTime end) {
  final month = _months[start.month - 1].substring(0, 3);
  final first = start.year == end.year
      ? '${start.day} $month'
      : formatShortDate(start);
  return '$first sampai ${formatShortDate(end)}';
}

bool isSameDay(DateTime a, DateTime b) =>
    a.year == b.year && a.month == b.month && a.day == b.day;

DateTime dateOnly(DateTime date) => DateTime(date.year, date.month, date.day);

/// Jumlah hari Senin sampai Jumat selain hari libur, termasuk tanggal awal
/// dan akhir.
int countWorkdays(
  DateTime start,
  DateTime end, {
  Set<DateTime> holidays = const {},
}) {
  var total = 0;
  for (
    var day = dateOnly(start);
    !day.isAfter(end);
    day = DateTime(day.year, day.month, day.day + 1)
  ) {
    if (day.weekday <= DateTime.friday && !holidays.contains(day)) total++;
  }
  return total;
}

/// Angka dengan titik ribuan, misalnya 1.250.000.
String formatNumber(int value) =>
    '$value'.replaceAll(RegExp(r'\B(?=(\d{3})+$)'), '.');

String formatRupiah(int value) => 'Rp${formatNumber(value)}';

String formatFileSize(int bytes) {
  const megabyte = 1024 * 1024;
  return bytes < megabyte
      ? '${(bytes / 1024).ceil()} KB'
      : '${(bytes / megabyte).toStringAsFixed(1).replaceAll('.', ',')} MB';
}

/// Memberi titik ribuan selama angka diketik.
class ThousandsFormatter extends TextInputFormatter {
  const ThousandsFormatter();

  static const _maxDigits = 12;

  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) {
    final digits = newValue.text.replaceAll(RegExp(r'\D'), '');
    if (digits.length > _maxDigits) return oldValue;
    final text = digits.isEmpty ? '' : formatNumber(int.parse(digits));
    return TextEditingValue(
      text: text,
      selection: TextSelection.collapsed(offset: text.length),
    );
  }
}
