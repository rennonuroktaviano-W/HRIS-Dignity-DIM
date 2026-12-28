import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import 'press_scale.dart';

/// Kartu polos yang dipakai di seluruh aplikasi.
class AppCard extends StatelessWidget {
  const AppCard({
    required this.child,
    this.color,
    this.radius = 26,
    this.padding = const EdgeInsets.all(18),
    this.onTap,
    this.hasSparks = false,
    super.key,
  });

  final Widget child;

  /// Putih kalau tidak diisi.
  final Color? color;
  final double radius;
  final EdgeInsetsGeometry padding;
  final VoidCallback? onTap;

  /// Melempar serpihan saat diketuk, untuk kartu pilihan.
  final bool hasSparks;

  @override
  Widget build(BuildContext context) {
    final content = Padding(padding: padding, child: child);
    final color = this.color ?? AppColors.surface;
    final shape = BorderRadius.circular(radius);
    if (onTap == null) {
      return Material(
        color: color,
        borderRadius: shape,
        clipBehavior: Clip.antiAlias,
        child: content,
      );
    }
    return PressScale(
      radius: radius,
      color: color,
      hasSparks: hasSparks,
      child: TweenAnimationBuilder(
        tween: ColorTween(end: color),
        duration: const Duration(milliseconds: 240),
        builder: (_, color, child) => Material(
          color: color,
          borderRadius: shape,
          clipBehavior: Clip.antiAlias,
          child: child,
        ),
        child: InkWell(onTap: onTap, child: content),
      ),
    );
  }
}
