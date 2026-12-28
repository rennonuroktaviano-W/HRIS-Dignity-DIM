import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import 'brand_pattern.dart';

/// Kartu warna perusahaan untuk isi utama halaman.
class HeroCard extends StatelessWidget {
  const HeroCard({
    required this.child,
    this.patternSeed,
    this.padding = const EdgeInsets.all(20),
    super.key,
  });

  static final heading = AppText.title.copyWith(
    fontSize: 26,
    color: Colors.white,
  );

  final Widget child;

  /// Menampilkan pola di sisi kanan kartu.
  final int? patternSeed;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) => Material(
    color: AppColors.deep,
    borderRadius: BorderRadius.circular(32),
    clipBehavior: Clip.antiAlias,
    child: Stack(
      children: [
        if (patternSeed case final seed?)
          Positioned(
            right: 0,
            top: 0,
            bottom: 0,
            width: 88,
            child: BrandPattern(seed: seed, tile: 44),
          ),
        Container(
          width: double.infinity,
          padding: padding,
          child: DefaultTextStyle.merge(
            style: TextStyle(
              color: AppColors.onDeep,
              fontSize: 14,
              height: 1.45,
              fontWeight: FontWeight.w500,
            ),
            child: child,
          ),
        ),
      ],
    ),
  );
}

/// Batang kemajuan di atas [HeroCard] atau kartu putih.
class AppProgress extends StatelessWidget {
  const AppProgress({required this.value, this.isOnDeep = false, super.key});

  /// Dari 0 sampai 1.
  final double value;
  final bool isOnDeep;

  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: TweenAnimationBuilder(
      tween: Tween<double>(
        begin: MediaQuery.disableAnimationsOf(context) ? value : 0,
        end: value,
      ),
      duration: Duration(
        milliseconds: MediaQuery.disableAnimationsOf(context) ? 0 : 900,
      ),
      curve: Curves.easeOutCubic,
      builder: (_, value, _) => LinearProgressIndicator(
        value: value.clamp(0, 1),
        minHeight: isOnDeep ? 12 : 10,
        borderRadius: BorderRadius.circular(6),
        backgroundColor: isOnDeep ? AppColors.deepLight : AppColors.tint,
        color: isOnDeep ? AppColors.highlight : AppColors.primary,
      ),
    ),
  );
}
