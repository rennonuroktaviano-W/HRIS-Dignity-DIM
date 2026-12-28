import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import 'brand_pattern.dart';
import 'entrance.dart';
import 'press_scale.dart';

/// Kerangka halaman. Isinya muncul berurutan dan bisa digulir.
class AppPage extends StatelessWidget {
  const AppPage({
    required this.title,
    required this.children,
    this.caption,
    this.subtitle,
    this.trailing,
    this.bottom,
    this.onRefresh,
    this.showBack = false,
    this.spacing = 18,
    super.key,
  });

  final String title;

  /// Tulisan kecil di atas judul.
  final String? caption;
  final String? subtitle;
  final Widget? trailing;
  final List<Widget> children;

  /// Tombol yang selalu terlihat di bawah halaman.
  final Widget? bottom;

  /// Dijalankan saat halaman ditarik ke bawah.
  final RefreshCallback? onRefresh;
  final bool showBack;
  final double spacing;

  @override
  Widget build(BuildContext context) {
    final padding = MediaQuery.paddingOf(context);
    final items = [_header(context), ...children];
    final content = SingleChildScrollView(
      physics: onRefresh == null ? null : const AlwaysScrollableScrollPhysics(),
      padding: EdgeInsets.fromLTRB(
        22,
        padding.top + 20,
        22,
        24 + (bottom == null ? padding.bottom : 0),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: spacing,
        children: [
          for (final (index, item) in items.indexed)
            Entrance(index: index, child: item),
        ],
      ),
    );
    return AnnotatedRegion(
      value: SystemUiOverlayStyle.dark,
      child: Scaffold(
        body: Column(
          children: [
            Expanded(
              child: switch (onRefresh) {
                final onRefresh? => RefreshIndicator(
                  edgeOffset: padding.top,
                  onRefresh: onRefresh,
                  child: content,
                ),
                null => content,
              },
            ),
            if (bottom case final bottom?)
              Padding(
                padding: EdgeInsets.fromLTRB(22, 10, 22, padding.bottom + 20),
                child: bottom,
              ),
          ],
        ),
      ),
    );
  }

  Widget _header(BuildContext context) => Row(
    children: [
      if (showBack) ...[const AppBackButton(), const SizedBox(width: 12)],
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (caption case final caption?)
              Text(caption, style: AppText.caption.copyWith(fontSize: 14)),
            Semantics(
              header: true,
              child: Text(
                title,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: showBack
                    ? AppText.title.copyWith(fontSize: 22, letterSpacing: -0.2)
                    : AppText.title.copyWith(
                        fontSize: caption == null ? 32 : 28,
                      ),
              ),
            ),
            if (subtitle case final subtitle?)
              Text(subtitle, style: AppText.caption.copyWith(fontSize: 14)),
          ],
        ),
      ),
      ?trailing,
    ],
  );
}

class AppBackButton extends StatelessWidget {
  const AppBackButton({super.key});

  @override
  Widget build(BuildContext context) => PressScale(
    scale: 0.86,
    child: IconButton(
      tooltip: 'Kembali',
      onPressed: () => Navigator.of(context).maybePop(),
      style: IconButton.styleFrom(
        backgroundColor: AppColors.surface,
        foregroundColor: AppColors.text,
        minimumSize: const Size.square(46),
        shape: const CircleBorder(),
      ),
      icon: const PressTilt(
        child: Icon(Icons.arrow_back_ios_new_rounded, size: 19),
      ),
    ),
  );
}

/// Halaman dengan bagian atas bebas dan lembar membulat di bawahnya.
class SheetPage extends StatelessWidget {
  const SheetPage({
    required this.header,
    required this.sheet,
    this.patternSeed,
    this.isPatternQuiet = false,
    this.sheetColor,
    super.key,
  });

  final Widget header;
  final Widget sheet;

  /// Mengisi bagian atas dengan pola di atas warna perusahaan.
  final int? patternSeed;
  final bool isPatternQuiet;

  /// Bawaannya warna latar halaman.
  final Color? sheetColor;

  static const _radius = Radius.circular(34);

  @override
  Widget build(BuildContext context) {
    final sheetColor = this.sheetColor ?? AppColors.background;
    final seed = patternSeed;
    return AnnotatedRegion(
      value: seed == null
          ? SystemUiOverlayStyle.dark
          : SystemUiOverlayStyle.light,
      child: Scaffold(
        // Latar bawah sewarna lembar supaya tidak belang saat ditarik.
        backgroundColor: sheetColor,
        body: CustomScrollView(
          physics: const ClampingScrollPhysics(),
          slivers: [
            SliverToBoxAdapter(
              child: Stack(
                children: [
                  // Berhenti sebelum tepi bawah supaya tidak ada garis tipis.
                  Positioned.fill(
                    bottom: 4,
                    child: ColoredBox(
                      color: seed == null ? AppColors.tint : AppColors.deep,
                      child: seed == null
                          ? null
                          : BrandPattern(seed: seed, isQuiet: isPatternQuiet),
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      header,
                      Container(
                        height: _radius.y,
                        decoration: BoxDecoration(
                          color: sheetColor,
                          borderRadius: const BorderRadius.vertical(
                            top: _radius,
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            SliverFillRemaining(
              hasScrollBody: false,
              child: Padding(
                padding: EdgeInsets.fromLTRB(
                  22,
                  0,
                  22,
                  22 + MediaQuery.paddingOf(context).bottom,
                ),
                child: sheet,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
