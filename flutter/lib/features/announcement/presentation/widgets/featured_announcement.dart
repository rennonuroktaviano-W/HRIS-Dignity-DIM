import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/formatters.dart';
import '../../../../shared/widgets/app_card.dart';
import '../../../../shared/widgets/app_tile.dart';
import '../../../../shared/widgets/brand_pattern.dart';
import '../../domain/announcement.dart';

/// Pengumuman paling baru dalam kartu besar berpola.
class FeaturedAnnouncement extends StatelessWidget {
  const FeaturedAnnouncement({
    required this.announcement,
    required this.onTap,
    super.key,
  });

  final Announcement announcement;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => AppCard(
    color: AppColors.deep,
    radius: 32,
    padding: EdgeInsets.zero,
    onTap: onTap,
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SizedBox(
          height: 100,
          // Tiap pengumuman punya susunan polanya sendiri.
          child: BrandPattern(seed: announcement.id + 30),
        ),
        Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: 8,
            children: [
              if (!announcement.isRead) const StatusTag('Baru', Tone.highlight),
              Text(
                announcement.title,
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
                style: AppText.title.copyWith(
                  fontSize: 27,
                  color: Colors.white,
                ),
              ),
              Text(
                announcement.summary,
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 15,
                  height: 1.45,
                  color: AppColors.onDeep,
                ),
              ),
              Wrap(
                spacing: 16,
                runSpacing: 4,
                children: [
                  if (announcement.allowLikes)
                    _reaction(
                      announcement.isLiked
                          ? Icons.favorite_rounded
                          : Icons.favorite_border_rounded,
                      announcement.likes,
                      'suka',
                    ),
                  if (announcement.allowComments)
                    _reaction(
                      Icons.chat_bubble_outline_rounded,
                      announcement.comments,
                      'komentar',
                    ),
                  Text(
                    '${announcement.sender}, '
                    '${formatShortDate(announcement.date)}',
                    style: TextStyle(
                      fontSize: 14,
                      height: 1.5,
                      color: AppColors.onDeep,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    ),
  );

  Widget _reaction(IconData icon, int value, String unit) => Row(
    mainAxisSize: MainAxisSize.min,
    spacing: 6,
    children: [
      Icon(icon, size: 19, color: Colors.white),
      Text(
        '$value',
        semanticsLabel: '$value $unit',
        style: AppText.item.copyWith(fontSize: 14, color: Colors.white),
      ),
    ],
  );
}
