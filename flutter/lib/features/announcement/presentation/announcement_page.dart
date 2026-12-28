import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/refresh.dart';
import '../domain/announcement.dart';
import 'announcement_detail_page.dart';
import 'widgets/announcement_stack.dart';

class AnnouncementPage extends StatelessWidget {
  const AnnouncementPage({super.key});

  @override
  Widget build(BuildContext context) {
    void open(Announcement announcement) => Navigator.of(context).push(
      AppRoutes.slide<void>(AnnouncementDetailPage(announcement: announcement)),
    );
    final announcements = AppStateScope.of(context).announcements;
    if (announcements.isEmpty) {
      return AppPage(
        title: 'Pengumuman',
        onRefresh: () => refreshPage(context),
        children: const [
          AppTile(
            title: 'Belum ada pengumuman',
            subtitle: 'Pengumuman dari HR akan muncul di sini.',
          ),
        ],
      );
    }
    return AppPage(
      title: 'Pengumuman',
      onRefresh: () => refreshPage(context),
      spacing: 10,
      children: [
        Padding(
          padding: const EdgeInsets.only(top: 12, bottom: 26),
          child: AnnouncementStack(announcements: announcements, onOpen: open),
        ),
        Text(
          'Geser kartu untuk melihat pengumuman berikutnya',
          textAlign: TextAlign.center,
          style: AppText.caption,
        ),
        const Padding(
          padding: EdgeInsets.only(top: 6, bottom: 2),
          child: Text('Semua pengumuman', style: AppText.section),
        ),
        for (final announcement in announcements)
          AppTile(
            title: announcement.title,
            subtitle: [
              '${announcement.sender}, ${formatDate(announcement.date)}',
              if (announcement.reactionLabel case final label
                  when label.isNotEmpty)
                label,
            ].join('\n'),
            trailing: announcement.isRead
                ? const Icon(Icons.chevron_right_rounded)
                : const StatusTag.warning('Baru'),
            onTap: () => open(announcement),
          ),
      ],
    );
  }
}
