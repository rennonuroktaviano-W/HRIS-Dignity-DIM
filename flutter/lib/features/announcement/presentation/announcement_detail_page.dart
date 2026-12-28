import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/entrance.dart';
import '../../../shared/widgets/logo_arc.dart';
import '../domain/announcement.dart';

class AnnouncementDetailPage extends StatelessWidget {
  const AnnouncementDetailPage({required this.announcement, super.key});

  final Announcement announcement;

  Future<void> _markRead(BuildContext context) async {
    final state = AppStateScope.read(context);
    Navigator.of(context).pop();
    try {
      await state.markRead(announcement);
    } on ApiException {
      // Tanda "Baru" tetap ada, jadi bisa dicoba lagi.
    }
  }

  @override
  Widget build(BuildContext context) => SheetPage(
    background: AppColors.brand,
    overlayStyle: SystemUiOverlayStyle.light,
    header: ClipRect(
      child: Stack(
        children: [
          const Positioned(
            right: -130,
            top: -70,
            child: LogoArc(
              width: 420,
              stem: AppColors.brandLight,
              bowl: AppColors.brandDark,
            ),
          ),
          Padding(
            padding: EdgeInsets.fromLTRB(
              24,
              MediaQuery.paddingOf(context).top + 24,
              24,
              36,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const AppBackButton(),
                const SizedBox(height: 90),
                Entrance(
                  index: 1,
                  child: Semantics(
                    header: true,
                    child: Text(
                      announcement.title,
                      style: AppText.display.copyWith(
                        fontSize: 40,
                        color: Colors.white,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    ),
    sheet: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          '${announcement.sender}, ${formatDate(announcement.date)}',
          style: AppText.caption.copyWith(fontSize: 14),
        ),
        const SizedBox(height: 16),
        for (final (index, paragraph) in announcement.paragraphs.indexed)
          Padding(
            padding: const EdgeInsets.only(bottom: 16),
            child: Entrance(
              index: index + 2,
              child: Text(
                paragraph,
                style: const TextStyle(fontSize: 16, height: 1.6),
              ),
            ),
          ),
        const Spacer(),
        const SizedBox(height: 12),
        AppButton(
          label: 'Sudah saya baca',
          onPressed: () => _markRead(context),
        ),
      ],
    ),
  );
}
