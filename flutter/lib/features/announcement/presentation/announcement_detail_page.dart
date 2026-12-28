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
import '../../../shared/widgets/message.dart';
import '../domain/announcement.dart';
import 'comment_sheet.dart';
import 'widgets/heart_burst.dart';
import 'widgets/reaction_bar.dart';

class AnnouncementDetailPage extends StatefulWidget {
  const AnnouncementDetailPage({required this.announcement, super.key});

  final Announcement announcement;

  @override
  State<AnnouncementDetailPage> createState() => _AnnouncementDetailPageState();
}

class _AnnouncementDetailPageState extends State<AnnouncementDetailPage>
    with SingleTickerProviderStateMixin {
  late final _bigHeart = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 900),
  );

  @override
  void dispose() {
    _bigHeart.dispose();
    super.dispose();
  }

  Future<void> _setLiked(bool liked) async {
    if (liked) HapticFeedback.mediumImpact();
    try {
      await AppStateScope.read(context)
          .setLiked(widget.announcement, liked: liked);
    } on ApiException catch (error) {
      if (mounted) showApiError(context, error);
    }
  }

  /// Ketukan ganda selalu memberi suka, tidak pernah membatalkannya.
  void _likeByDoubleTap(Announcement announcement) {
    if (!MediaQuery.disableAnimationsOf(context)) _bigHeart.forward(from: 0);
    if (!announcement.isLiked) _setLiked(true);
  }

  Future<void> _markRead(BuildContext context) async {
    final state = AppStateScope.read(context);
    Navigator.of(context).pop();
    try {
      await state.markRead(widget.announcement);
    } on ApiException {
      // Tanda "Baru" tetap ada, jadi bisa dicoba lagi.
    }
  }

  @override
  Widget build(BuildContext context) {
    final announcement = AppStateScope.of(context).latest(widget.announcement);
    return SheetPage(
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
          GestureDetector(
            behavior: HitTestBehavior.opaque,
            onDoubleTap: announcement.allowLikes
                ? () => _likeByDoubleTap(announcement)
                : null,
            child: Stack(
              alignment: Alignment.center,
              clipBehavior: Clip.none,
              children: [
                _paragraphs(announcement),
                Positioned.fill(
                  child: OverflowBox(
                    maxHeight: double.infinity,
                    child: BigHeart(animation: _bigHeart),
                  ),
                ),
              ],
            ),
          ),
          if (announcement.allowLikes || announcement.allowComments)
            Padding(
              padding: const EdgeInsets.only(top: 8, bottom: 12),
              child: Entrance(
                index: announcement.paragraphs.length + 2,
                child: ReactionBar(
                  announcement: announcement,
                  onLike: () => _setLiked(!announcement.isLiked),
                  onOpenComments: () => showCommentSheet(context, announcement),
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

  Widget _paragraphs(Announcement announcement) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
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
    ],
  );
}
