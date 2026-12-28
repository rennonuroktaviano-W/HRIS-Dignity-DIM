import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/refresh.dart';
import '../../../shared/widgets/segmented_choice.dart';
import '../domain/announcement.dart';
import 'announcement_detail_page.dart';
import 'widgets/featured_announcement.dart';

class AnnouncementPage extends StatefulWidget {
  const AnnouncementPage({this.showBack = false, super.key});

  final bool showBack;

  @override
  State<AnnouncementPage> createState() => _AnnouncementPageState();
}

class _AnnouncementPageState extends State<AnnouncementPage> {
  bool _onlyUnread = false;

  void _open(Announcement announcement) => Navigator.of(context).push(
    AppRoutes.open<void>(AnnouncementDetailPage(announcement: announcement)),
  );

  @override
  Widget build(BuildContext context) {
    final all = AppStateScope.of(context).announcements;
    final shown = _onlyUnread
        ? all.where((item) => !item.isRead).toList()
        : all;
    return AppPage(
      title: 'Info',
      showBack: widget.showBack,
      onRefresh: () => refreshPage(context),
      spacing: 16,
      children: [
        SegmentedChoice(
          labels: const ['Semua', 'Belum dibaca'],
          selected: _onlyUnread ? 1 : 0,
          onChanged: (index) => setState(() => _onlyUnread = index == 1),
        ),
        if (shown.isEmpty)
          AppTile(
            icon: Icons.campaign_outlined,
            title: all.isEmpty
                ? 'Belum ada pengumuman'
                : 'Semua sudah kamu baca',
            subtitle: 'Pengumuman dari HR akan muncul di sini.',
          )
        else
          FeaturedAnnouncement(
            announcement: shown.first,
            onTap: () => _open(shown.first),
          ),
        if (shown.length > 1)
          TileGroup(
            children: [
              for (final announcement in shown.skip(1)) _tile(announcement),
            ],
          ),
      ],
    );
  }

  Widget _tile(Announcement announcement) => AppTile(
    icon: Icons.campaign_outlined,
    tone: const [Tone.success, Tone.info, Tone.warning][announcement.id % 3],
    title: announcement.title,
    subtitle: [
      '${announcement.sender}, ${formatShortDate(announcement.date)}',
      if (announcement.reactionLabel case final label when label.isNotEmpty)
        label,
      if (announcement.files.length case final total when total > 0)
        '$total lampiran',
    ].join('\n'),
    trailing: announcement.isRead
        ? const Icon(Icons.chevron_right_rounded)
        : const StatusTag('Baru', Tone.highlight),
    onTap: () => _open(announcement),
  );
}
