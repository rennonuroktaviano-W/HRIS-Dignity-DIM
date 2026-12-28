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

enum ButtonTone {
  primary,
  highlight,
  soft,
  danger;

  Color get background => switch (this) {
    primary => AppColors.deep,
    highlight => AppColors.highlight,
    soft => AppColors.tint,
    danger => AppColors.dangerSoft,
  };

  Color get foreground => switch (this) {
    primary => Colors.white,
    highlight || soft => AppColors.text,
    danger => AppColors.danger,
  };
}

class AppButton extends StatelessWidget {
  const AppButton({
    required this.label,
    required this.onPressed,
    this.tone = ButtonTone.primary,
    this.icon,
    this.isBusy = false,
    super.key,
  });

  final String label;
  final VoidCallback onPressed;
  final ButtonTone tone;
  final IconData? icon;

  /// Menampilkan putaran dan menahan ketukan selama proses berjalan.
  final bool isBusy;

  @override
  Widget build(BuildContext context) => PressScale(
    child: FilledButton(
      onPressed: isBusy ? null : onPressed,
      style: FilledButton.styleFrom(
        backgroundColor: tone.background,
        foregroundColor: tone.foreground,
        disabledBackgroundColor: tone.background,
        minimumSize: const Size.fromHeight(56),
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
        textStyle: const TextStyle(
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 16,
          fontWeight: FontWeight.w700,
        ),
        shape: const StadiumBorder(),
      ),
      child: isBusy
          ? SizedBox.square(
              dimension: 24,
              child: CircularProgressIndicator(
                strokeWidth: 3,
                color: tone.foreground,
                semanticsLabel: 'Sedang diproses',
              ),
            )
          : Row(
              mainAxisAlignment: MainAxisAlignment.center,
              spacing: 8,
              children: [
                if (icon case final icon?) Icon(icon, size: 21),
                Flexible(child: Text(label, textAlign: TextAlign.center)),
              ],
            ),
    ),
  );
}
