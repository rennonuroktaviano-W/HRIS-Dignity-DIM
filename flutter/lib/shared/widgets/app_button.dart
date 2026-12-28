import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';

/// Mengecil sedikit saat ditekan.
class PressScale extends StatefulWidget {
  const PressScale({required this.child, super.key});

  final Widget child;

  @override
  State<PressScale> createState() => _PressScaleState();
}

class _PressScaleState extends State<PressScale> {
  bool _pressed = false;

  void _set(bool value) => setState(() => _pressed = value);

  @override
  Widget build(BuildContext context) => Listener(
    onPointerDown: (_) => _set(true),
    onPointerUp: (_) => _set(false),
    onPointerCancel: (_) => _set(false),
    child: AnimatedScale(
      scale: _pressed && !MediaQuery.disableAnimationsOf(context) ? 0.95 : 1,
      duration: Duration(milliseconds: _pressed ? 90 : 320),
      curve: _pressed ? Curves.easeOut : Curves.easeOutBack,
      child: widget.child,
    ),
  );
}

class AppButton extends StatelessWidget {
  const AppButton({
    required this.label,
    required this.onPressed,
    this.color = AppColors.accent,
    this.foreground = AppColors.ink,
    this.isBusy = false,
    super.key,
  });

  final String label;
  final VoidCallback onPressed;
  final Color color;
  final Color foreground;

  /// Menampilkan putaran dan menahan ketukan selama proses berjalan.
  final bool isBusy;

  @override
  Widget build(BuildContext context) => PressScale(
    child: FilledButton(
      onPressed: isBusy ? null : onPressed,
      style: FilledButton.styleFrom(
        backgroundColor: color,
        foregroundColor: foreground,
        disabledBackgroundColor: color,
        minimumSize: const Size.fromHeight(56),
        textStyle: const TextStyle(
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 16,
          fontWeight: FontWeight.w700,
        ),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
      ),
      child: isBusy
          ? SizedBox.square(
              dimension: 24,
              child: CircularProgressIndicator(
                strokeWidth: 3,
                color: foreground,
                semanticsLabel: 'Sedang diproses',
              ),
            )
          : Text(label, textAlign: TextAlign.center),
    ),
  );
}
