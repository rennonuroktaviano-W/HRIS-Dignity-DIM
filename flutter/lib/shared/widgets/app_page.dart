import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import 'entrance.dart';

/// Kerangka halaman. Isinya muncul berurutan dan bisa digulir.
class AppPage extends StatelessWidget {
  const AppPage({
    required this.title,
    required this.children,
    this.subtitle,
    this.trailing,
    this.bottom,
    this.onRefresh,
    this.showBack = false,
    this.spacing = 18,
    super.key,
  });

  final String title;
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
        24,
        padding.top + 24,
        24,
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
                padding: EdgeInsets.fromLTRB(24, 8, 24, padding.bottom + 24),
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
            Semantics(
              header: true,
              child: Text(
                title,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: showBack
                    ? AppText.title.copyWith(fontSize: 22, letterSpacing: -0.4)
                    : AppText.title,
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
  Widget build(BuildContext context) => IconButton(
    tooltip: 'Kembali',
    onPressed: () => Navigator.of(context).maybePop(),
    style: IconButton.styleFrom(
      backgroundColor: Colors.white,
      foregroundColor: AppColors.navy,
      minimumSize: const Size.square(48),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
    ),
    icon: const Icon(Icons.chevron_left_rounded),
  );
}

/// Halaman dengan bagian atas berwarna dan panel putih di bawahnya.
class SheetPage extends StatelessWidget {
  const SheetPage({
    required this.background,
    required this.header,
    required this.sheet,
    this.overlayStyle = SystemUiOverlayStyle.dark,
    super.key,
  });

  final Color background;
  final Widget header;
  final Widget sheet;
  final SystemUiOverlayStyle overlayStyle;

  @override
  Widget build(BuildContext context) => AnnotatedRegion(
    value: overlayStyle,
    child: Scaffold(
      backgroundColor: background,
      body: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(child: header),
          SliverFillRemaining(
            hasScrollBody: false,
            child: DecoratedBox(
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(36)),
              ),
              child: Padding(
                padding: EdgeInsets.fromLTRB(
                  24,
                  28,
                  24,
                  24 + MediaQuery.paddingOf(context).bottom,
                ),
                child: sheet,
              ),
            ),
          ),
        ],
      ),
    ),
  );
}
