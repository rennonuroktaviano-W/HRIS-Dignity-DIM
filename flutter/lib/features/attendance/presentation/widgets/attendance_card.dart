import 'package:flutter/material.dart';

import '../../../../app/app_state.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/formatters.dart';
import '../../../../shared/widgets/app_tile.dart';
import '../../../../shared/widgets/brand_pattern.dart';
import '../../../../shared/widgets/hero_card.dart';
import '../../../../shared/widgets/slide_button.dart';

/// Kartu utama beranda: sebelum masuk, selama kerja, dan setelah pulang.
class AttendanceCard extends StatelessWidget {
  const AttendanceCard({
    required this.state,
    required this.onRecord,
    super.key,
  });

  final AppState state;
  final Future<void> Function() onRecord;

  static final _clock = AppText.display.copyWith(
    height: 1.1,
    color: Colors.white,
    fontFeatures: const [FontFeature.tabularFigures()],
  );

  @override
  Widget build(BuildContext context) {
    final (checkIn, checkOut) = (state.checkIn, state.checkOut);
    return HeroCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _header(switch ((checkIn, checkOut)) {
            (null, _) => 'Belum absen',
            (_, null) => 'Sedang kerja',
            _ => 'Selesai',
          }),
          if (checkIn == null)
            ..._before()
          else if (checkOut == null)
            ..._working(checkIn)
          else
            ..._done(checkIn, checkOut),
        ],
      ),
    );
  }

  Widget _header(String status) => Row(
    spacing: 8,
    children: [
      Icon(Icons.apartment_rounded, size: 19, color: AppColors.onDeep),
      Expanded(
        child: Text(
          state.company?.name ?? state.employee.companyCode,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: const TextStyle(fontWeight: FontWeight.w600),
        ),
      ),
      StatusTag(status, Tone.highlight),
    ],
  );

  List<Widget> _before() => [
    const SizedBox(height: 14),
    Row(
      spacing: 12,
      children: [
        Expanded(
          child: Align(
            alignment: Alignment.centerLeft,
            child: FittedBox(
              child: Text(
                formatTime(state.now),
                style: _clock.copyWith(fontSize: 66, letterSpacing: -1.5),
              ),
            ),
          ),
        ),
        const SizedBox.square(
          dimension: 84,
          child: BrandPattern(seed: 5, tile: 42, gaps: 0),
        ),
      ],
    ),
    const SizedBox(height: 6),
    Text(state.schedule.label, style: const TextStyle(fontSize: 15)),
    const SizedBox(height: 18),
    SlideButton(label: 'Geser untuk absen masuk', onConfirmed: onRecord),
  ];

  List<Widget> _working(DateTime checkIn) {
    final schedule = state.schedule;
    final worked = state.now.difference(checkIn);
    final start = schedule.startOf(state.now);
    final length = schedule.endOf(state.now).difference(start);
    return [
      const SizedBox(height: 14),
      const Text('Sudah kerja'),
      Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        spacing: 12,
        children: [
          Expanded(
            child: Align(
              alignment: Alignment.centerLeft,
              child: FittedBox(
                child: Text(
                  _duration(worked),
                  style: _clock.copyWith(fontSize: 52, letterSpacing: -1),
                ),
              ),
            ),
          ),
          _time('Masuk', checkIn),
        ],
      ),
      const SizedBox(height: 12),
      AppProgress(
        value: length.inMinutes == 0
            ? 1
            : state.now.difference(start).inMinutes / length.inMinutes,
        isOnDeep: true,
      ),
      const SizedBox(height: 6),
      Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [Text(schedule.startLabel), Text(schedule.endLabel)],
      ),
      const SizedBox(height: 14),
      SlideButton(
        label: 'Geser untuk absen pulang',
        isBright: false,
        onConfirmed: onRecord,
      ),
    ];
  }

  List<Widget> _done(DateTime checkIn, DateTime checkOut) => [
    const SizedBox(height: 14),
    const Text('Kerja hari ini'),
    Align(
      alignment: Alignment.centerLeft,
      child: FittedBox(
        child: Text(
          _duration(checkOut.difference(checkIn)),
          style: _clock.copyWith(fontSize: 52, letterSpacing: -1),
        ),
      ),
    ),
    const SizedBox(height: 14),
    Row(
      spacing: 28,
      children: [_time('Masuk', checkIn), _time('Pulang', checkOut)],
    ),
  ];

  Widget _time(String label, DateTime time) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(label, style: const TextStyle(fontSize: 13)),
      Text(
        formatTime(time),
        style: const TextStyle(
          fontSize: 20,
          height: 1.3,
          fontWeight: FontWeight.w700,
          color: Colors.white,
        ),
      ),
    ],
  );

  String _duration(Duration value) {
    final minutes = value.isNegative ? 0 : value.inMinutes;
    return minutes < 60 ? '${minutes}m' : '${minutes ~/ 60}j ${minutes % 60}m';
  }
}
