import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/brand_pattern.dart';
import '../../../shared/widgets/loaded_page.dart';
import '../../../shared/widgets/open_link.dart';
import '../../../shared/widgets/press_scale.dart';
import '../domain/regulation.dart';
import 'regulation_reader_page.dart';

/// Peraturan perusahaan sebagai buku di rak.
class RegulationPage extends StatelessWidget {
  const RegulationPage({super.key});

  void _open(BuildContext context, Regulation regulation) {
    final file = regulation.file;
    if (regulation.chapters.isEmpty && file != null) {
      openLink(context, file);
    } else {
      Navigator.of(context)
          .push(AppRoutes.open<void>(RegulationReaderPage(regulation)));
    }
  }

  @override
  Widget build(BuildContext context) => LoadedPage<List<Regulation>>(
    title: 'Peraturan perusahaan',
    subtitle: 'Ketuk buku untuk membacanya',
    load: (state) => state.regulations(),
    builder: (regulations, _) => [
      if (regulations.isEmpty)
        const AppTile(
          title: 'Belum ada peraturan',
          subtitle: 'Peraturan dari HR akan muncul di sini.',
        ),
      for (var i = 0; i < regulations.length; i += 2)
        IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            spacing: 12,
            children: [
              for (final index in [i, i + 1])
                Expanded(
                  child: index < regulations.length
                      ? _Book(
                          regulation: regulations[index],
                          seed: index * 13 + 5,
                          onTap: () => _open(context, regulations[index]),
                        )
                      : const SizedBox(),
                ),
            ],
          ),
        ),
    ],
  );
}

class _Book extends StatelessWidget {
  const _Book({
    required this.regulation,
    required this.seed,
    required this.onTap,
  });

  final Regulation regulation;
  final int seed;
  final VoidCallback onTap;

  static const _shape = BorderRadius.horizontal(
    left: Radius.circular(8),
    right: Radius.circular(24),
  );

  @override
  Widget build(BuildContext context) => PressScale(
    radius: 24,
    child: Material(
      color: AppColors.deep,
      borderRadius: _shape,
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Container(
          constraints: const BoxConstraints(minHeight: 224),
          padding: const EdgeInsets.fromLTRB(14, 0, 14, 16),
          // Punggung buku.
          decoration: BoxDecoration(
            border: Border(
              left: BorderSide(color: AppColors.deepLight, width: 10),
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                height: 54,
                width: double.infinity,
                child: BrandPattern(seed: seed, tile: 27),
              ),
              const SizedBox(height: 16),
              if (regulation.number case final number?)
                Text(
                  number,
                  style: AppText.caption.copyWith(color: AppColors.onDeep),
                ),
              Text(
                regulation.title,
                style: AppText.section.copyWith(color: Colors.white),
              ),
              const Spacer(),
              const SizedBox(height: 14),
              Text(
                regulation.chapters.isEmpty
                    ? 'PDF ${formatFileSize(regulation.size ?? 0)}'
                    : '${regulation.chapters.length} bab',
                style: AppText.caption.copyWith(color: AppColors.onDeep),
              ),
              if (regulation.effectiveOn case final date?)
                Text(
                  'Berlaku ${formatShortDate(date)}',
                  style: AppText.caption.copyWith(color: AppColors.onDeep),
                ),
            ],
          ),
        ),
      ),
    ),
  );
}
