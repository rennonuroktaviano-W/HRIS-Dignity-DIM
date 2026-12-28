import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import 'press_scale.dart';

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
    radius: 28,
    color: tone.background,
    hasSparks: true,
    isEnabled: !isBusy,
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
      child: AnimatedSwitcher(
        duration: Duration(
          milliseconds: MediaQuery.disableAnimationsOf(context) ? 0 : 280,
        ),
        switchInCurve: Curves.easeOutBack,
        switchOutCurve: Curves.easeIn,
        transitionBuilder: (child, animation) => ScaleTransition(
          scale: animation,
          child: FadeTransition(
            // Pantulan membuat nilainya sempat lewat dari 1.
            opacity: animation.drive(
              Animatable.fromCallback((value) => value.clamp(0, 1)),
            ),
            child: child,
          ),
        ),
        child: isBusy ? _spinner() : _label(),
      ),
    ),
  );

  Widget _spinner() => SizedBox.square(
    dimension: 24,
    child: CircularProgressIndicator(
      strokeWidth: 3,
      color: tone.foreground,
      semanticsLabel: 'Sedang diproses',
    ),
  );

  Widget _label() => Row(
    mainAxisAlignment: MainAxisAlignment.center,
    spacing: 8,
    children: [
      if (icon case final icon?) PressTilt(child: Icon(icon, size: 21)),
      Flexible(child: Text(label, textAlign: TextAlign.center)),
    ],
  );
}
