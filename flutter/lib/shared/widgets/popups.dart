import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import 'press_scale.dart';

/// Meminta kepastian sebelum melakukan [action]. Hasilnya false kalau batal.
Future<bool> confirm(
  BuildContext context, {
  required String title,
  required String message,
  required String action,
  String cancel = 'Tidak jadi',
  bool isDanger = false,
}) async {
  final origin = _alignment(context);
  final confirmed = await showDialog<bool>(
    context: context,
    builder: (context) => _PopIn(
      alignment: origin,
      child: AlertDialog(
        title: Text(title),
        content: Text(message),
        actions: [
          PressScale(
            child: TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: Text(cancel),
            ),
          ),
          PressScale(
            child: FilledButton(
              onPressed: () => Navigator.pop(context, true),
              style: isDanger
                  ? FilledButton.styleFrom(backgroundColor: AppColors.danger)
                  : null,
              child: Text(action),
            ),
          ),
        ],
      ),
    ),
  );
  return confirmed ?? false;
}

/// Kalender untuk memilih satu tanggal.
Future<DateTime?> pickDate(
  BuildContext context, {
  required DateTime firstDate,
  required DateTime lastDate,
  required DateTime initialDate,
}) {
  final origin = _alignment(context);
  return showDatePicker(
    context: context,
    firstDate: firstDate,
    lastDate: lastDate,
    initialDate: initialDate,
    builder: (_, child) => _PopIn(alignment: origin, child: child!),
  );
}

/// Jam untuk memilih satu waktu.
Future<TimeOfDay?> pickTime(BuildContext context, TimeOfDay initialTime) {
  final origin = _alignment(context);
  return showTimePicker(
    context: context,
    initialTime: initialTime,
    builder: (_, child) => _PopIn(
      alignment: origin,
      child: MediaQuery(
        data: MediaQuery.of(context).copyWith(alwaysUse24HourFormat: true),
        child: child!,
      ),
    ),
  );
}

/// Lembar pilihan yang naik dari bawah layar.
Future<T?> showChoices<T>(BuildContext context, WidgetBuilder builder) =>
    showModalBottomSheet<T>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      backgroundColor: AppColors.background,
      sheetAnimationStyle: sheetAnimation(context),
      builder: (context) => SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
          child: builder(context),
        ),
      ),
    );

AnimationStyle sheetAnimation(BuildContext context) =>
    MediaQuery.disableAnimationsOf(context)
    ? AnimationStyle.noAnimation
    : const AnimationStyle(
        duration: Duration(milliseconds: 460),
        reverseDuration: Duration(milliseconds: 240),
        curve: Curves.easeOutQuint,
      );

/// Letak benda yang baru diketuk terhadap layar.
Alignment _alignment(BuildContext context) {
  final screen = Navigator.of(context).context.findRenderObject();
  final center = TapOrigin.center;
  if (center == null || screen is! RenderBox) return Alignment.center;
  final point = screen.globalToLocal(center);
  return Alignment(
    point.dx / screen.size.width * 2 - 1,
    point.dy / screen.size.height * 2 - 1,
  );
}

/// Membesar dan memantul dari [alignment].
class _PopIn extends StatelessWidget {
  const _PopIn({required this.alignment, required this.child});

  final Alignment alignment;
  final Widget child;

  @override
  Widget build(BuildContext context) => TweenAnimationBuilder(
    tween: Tween<double>(
      begin: MediaQuery.disableAnimationsOf(context) ? 1 : 0.4,
      end: 1,
    ),
    duration: const Duration(milliseconds: 420),
    curve: Curves.easeOutBack,
    builder: (_, value, child) =>
        Transform.scale(scale: value, alignment: alignment, child: child),
    child: child,
  );
}
