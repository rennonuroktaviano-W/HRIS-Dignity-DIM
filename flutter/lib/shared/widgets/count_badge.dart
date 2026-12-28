import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';

/// Angka kecil di sudut [child]. Membesar sebentar saat jumlahnya berubah.
class CountBadge extends StatelessWidget {
  const CountBadge({
    required this.count,
    required this.child,
    this.offset,
    super.key,
  });

  final int count;
  final Offset? offset;
  final Widget child;

  @override
  Widget build(BuildContext context) => Badge(
    isLabelVisible: count > 0,
    offset: offset,
    backgroundColor: Colors.transparent,
    padding: EdgeInsets.zero,
    largeSize: 20,
    label: TweenAnimationBuilder(
      key: ValueKey(count),
      tween: Tween<double>(
        begin: MediaQuery.disableAnimationsOf(context) ? 1 : 0.3,
        end: 1,
      ),
      duration: const Duration(milliseconds: 420),
      curve: Curves.easeOutBack,
      builder: (_, scale, child) => Transform.scale(scale: scale, child: child),
      child: Container(
        height: 20,
        constraints: const BoxConstraints(minWidth: 20),
        alignment: Alignment.center,
        padding: const EdgeInsets.symmetric(horizontal: 5),
        decoration: const ShapeDecoration(
          color: AppColors.badge,
          shape: StadiumBorder(),
        ),
        child: Text(
          count > 9 ? '9+' : '$count',
          semanticsLabel: '$count baru',
          textScaler: TextScaler.noScaling,
          style: const TextStyle(
            fontSize: 12,
            height: 1,
            fontWeight: FontWeight.w800,
            color: Colors.white,
          ),
        ),
      ),
    ),
    child: child,
  );
}
