import 'package:flutter/material.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/company_logo.dart';
import '../../../shared/widgets/open_link.dart';
import '../domain/regulation.dart';

/// Isi peraturan dalam bentuk dokumen resmi: kop, bab, lalu pasal.
class RegulationReaderPage extends StatefulWidget {
  const RegulationReaderPage(this.regulation, {super.key});

  final Regulation regulation;

  @override
  State<RegulationReaderPage> createState() => _RegulationReaderPageState();
}

class _RegulationReaderPageState extends State<RegulationReaderPage> {
  late final _chapterKeys = [
    for (final _ in widget.regulation.chapters) GlobalKey(),
  ];

  void _jumpTo(int index) => Scrollable.ensureVisible(
    _chapterKeys[index].currentContext!,
    alignment: 0.04,
    duration: MediaQuery.disableAnimationsOf(context)
        ? Duration.zero
        : const Duration(milliseconds: 520),
    curve: Curves.easeInOutCubic,
  );

  @override
  Widget build(BuildContext context) {
    final regulation = widget.regulation;
    return AppPage(
      title: 'Peraturan',
      showBack: true,
      spacing: 14,
      bottom: switch (regulation.file) {
        final file? => AppButton(
          label: 'Buka versi PDF',
          icon: Icons.picture_as_pdf_rounded,
          tone: ButtonTone.highlight,
          onPressed: () => openLink(context, file),
        ),
        null => null,
      },
      children: [
        _letterhead(context),
        TileGroup(
          children: [
            for (final (index, chapter) in regulation.chapters.indexed)
              AppTile(
                leading: SizedBox(
                  width: 44,
                  child: Text(
                    _roman(index + 1),
                    style: AppText.section.copyWith(color: AppColors.primary),
                  ),
                ),
                title: chapter.title,
                subtitle: _articleRange(chapter),
                trailing: const Icon(Icons.arrow_downward_rounded),
                onTap: () => _jumpTo(index),
              ),
          ],
        ),
        for (final (index, chapter) in regulation.chapters.indexed)
          KeyedSubtree(
            key: _chapterKeys[index],
            child: _Chapter(number: _roman(index + 1), chapter: chapter),
          ),
      ],
    );
  }

  Widget _letterhead(BuildContext context) {
    final company = AppStateScope.of(context).company;
    final regulation = widget.regulation;
    return AppCard(
      padding: const EdgeInsets.fromLTRB(20, 24, 20, 20),
      child: Column(
        spacing: 4,
        children: [
          if (company?.logo case final logo?)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: CompanyLogo(bytes: logo, size: 64),
            ),
          if (company != null)
            Text(
              company.name,
              textAlign: TextAlign.center,
              style: AppText.item,
            ),
          Text(
            regulation.title,
            textAlign: TextAlign.center,
            style: AppText.title.copyWith(fontSize: 26),
          ),
          if (regulation.number case final number?) Text('Nomor $number'),
          if (regulation.effectiveOn case final date?)
            Text('Berlaku mulai ${formatDate(date)}', style: AppText.caption),
          const SizedBox(height: 12),
          // Garis kop surat, tebal lalu tipis.
          Container(height: 3, color: AppColors.text),
          Container(height: 1, color: AppColors.text),
        ],
      ),
    );
  }

  static String _articleRange(RegulationChapter chapter) {
    final (first, last) = (chapter.articles.first, chapter.articles.last);
    return first.number == last.number
        ? 'Pasal ${first.number}'
        : 'Pasal ${first.number} sampai ${last.number}';
  }
}

String _roman(int value) {
  for (final (size, letter) in const [
    (40, 'XL'),
    (10, 'X'),
    (9, 'IX'),
    (5, 'V'),
    (4, 'IV'),
    (1, 'I'),
  ]) {
    if (value >= size) return letter + _roman(value - size);
  }
  return '';
}

class _Chapter extends StatelessWidget {
  const _Chapter({required this.number, required this.chapter});

  final String number;
  final RegulationChapter chapter;

  @override
  Widget build(BuildContext context) => AppCard(
    padding: const EdgeInsets.fromLTRB(20, 22, 20, 24),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Semantics(
          header: true,
          child: Text.rich(
            TextSpan(
              children: [
                TextSpan(
                  text: 'Bab $number\n',
                  style: TextStyle(color: AppColors.primary),
                ),
                TextSpan(text: chapter.title),
              ],
            ),
            textAlign: TextAlign.center,
            style: AppText.section.copyWith(fontSize: 21),
          ),
        ),
        for (final article in chapter.articles) ...[
          const SizedBox(height: 22),
          Text(
            'Pasal ${article.number}\n${article.title}',
            textAlign: TextAlign.center,
            style: AppText.item,
          ),
          const SizedBox(height: 6),
          for (final line in article.body.split('\n'))
            if (line.trim().isNotEmpty) _line(line.trim()),
        ],
      ],
    ),
  );

  /// Awalan ayat atau butir, misalnya "(1)", "2.", atau "a.".
  static final _clause = RegExp(
    r'^(\(\d{1,2}\)|\d{1,2}[.)]|[a-z][.)])\s+(.+)$',
  );

  static const _body = TextStyle(fontSize: 15, height: 1.6);

  Widget _line(String line) {
    final clause = _clause.firstMatch(line);
    return Padding(
      padding: const EdgeInsets.only(top: 6),
      child: clause == null
          ? Text(line, style: _body)
          : Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: 10,
              children: [
                ConstrainedBox(
                  constraints: const BoxConstraints(minWidth: 24),
                  child: Text(
                    clause[1]!,
                    style: _body.copyWith(fontWeight: FontWeight.w600),
                  ),
                ),
                Expanded(child: Text(clause[2]!, style: _body)),
              ],
            ),
    );
  }
}
