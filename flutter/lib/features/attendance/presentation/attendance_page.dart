import 'dart:async';

import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/employee_card.dart';
import '../../../shared/widgets/refresh.dart';
import '../../home/presentation/widgets/menu_grid.dart';
import 'attendance_history_page.dart';
import 'location_check_page.dart';
import 'widgets/attendance_button.dart';

class AttendancePage extends StatefulWidget {
  const AttendancePage({super.key});

  @override
  State<AttendancePage> createState() => _AttendancePageState();
}

class _AttendancePageState extends State<AttendancePage> {
  late final Timer _timer;
  double _turns = 0;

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

  Future<void> _record() async {
    final state = AppStateScope.read(context);
    final leavingEarly =
        state.checkIn != null &&
        state.checkOut == null &&
        state.now.isBefore(state.schedule.endOf(state.now));
    if (leavingEarly) {
      final confirmed = await _confirmEarlyLeave(state.schedule.endLabel);
      if (!confirmed) return;
    }
    if (!mounted) return;
    final before = (state.checkIn, state.checkOut);
    await Navigator.of(context)
        .push(AppRoutes.slide<void>(const LocationCheckPage()));
    // Kartu berputar hanya kalau absennya jadi dikirim.
    if (mounted && before != (state.checkIn, state.checkOut)) {
      setState(() => _turns++);
    }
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

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final now = state.now;
    final checkIn = state.checkIn;
    final checkOut = state.checkOut;
    return AppPage(
      title: 'Halo, ${state.employee.firstName}',
      subtitle: formatDayDate(now),
      onRefresh: () => refreshPage(context),
      spacing: 26,
      trailing: TextButton(
        onPressed: () =>
            Navigator.of(context)
                .push(AppRoutes.slide<void>(const AttendanceHistoryPage())),
        child: const Text('Riwayat'),
      ),
      children: [
        EmployeeCard(
          name: state.employee.name,
          companyCode: state.employee.companyCode,
          logo: state.company?.logo,
          turns: _turns,
        ),
        Column(
          children: [
            Text(
              formatTime(now),
              style: const TextStyle(
                fontSize: 50,
                height: 1.12,
                fontWeight: FontWeight.w700,
                letterSpacing: -1.7,
                fontFeatures: [FontFeature.tabularFigures()],
              ),
            ),
            Text(
              checkOut == null
                  ? state.schedule.label
                  : 'Absen hari ini lengkap',
              style: AppText.caption.copyWith(fontSize: 14),
            ),
          ],
        ),
        Center(
          child: AttendanceButton(
            stage: checkIn == null
                ? AttendanceStage.checkIn
                : checkOut == null
                ? AttendanceStage.checkOut
                : AttendanceStage.done,
            onPressed: _record,
          ),
        ),
        DecoratedBox(
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(20),
          ),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Row(
              children: [
                Expanded(child: _time('Masuk', checkIn)),
                Expanded(child: _time('Pulang', checkOut)),
              ],
            ),
          ),
        ),
        const MenuGrid(),
      ],
    );
  }

  Widget _time(String label, DateTime? time) => Column(
    children: [
      Text(label, style: AppText.caption),
      AnimatedSwitcher(
        duration: const Duration(milliseconds: 350),
        transitionBuilder: (child, animation) =>
            ScaleTransition(scale: animation, child: child),
        child: Text(
          time == null ? 'Belum' : formatTime(time),
          key: ValueKey(time),
          style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700),
        ),
      ),
    ],
  );
}
