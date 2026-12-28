import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/app_tile.dart';
import '../../../shared/widgets/press_scale.dart';
import '../../../shared/widgets/refresh.dart';
import '../domain/app_notification.dart';
import 'notification_links.dart';
import 'widgets/push_card.dart';

/// Semua kabar untuk karyawan, dibuka dari lonceng di beranda.
class NotificationPage extends StatelessWidget {
  const NotificationPage({super.key});

  void _open(BuildContext context, AppNotification item) {
    final state = AppStateScope.read(context);
    state.markSeen([item.type]);
    Navigator.of(context)
        .push(AppRoutes.open<void>(item.type.page(state, item.targetId)));
  }

  @override
  Widget build(BuildContext context) {
    final state = AppStateScope.of(context);
    final overview = state.notifications;
    final unread = overview.items.where((item) => !item.isRead).toList();
    final read = overview.items.where((item) => item.isRead).toList();
    return AppPage(
      title: 'Notifikasi',
      showBack: true,
      onRefresh: () => refreshPage(context),
      spacing: 14,
      trailing: overview.totalUnread == 0
          ? null
          : PressScale(
              radius: 20,
              child: TextButton(
                onPressed: () => state.markSeen(NotificationType.values),
                child: const Text('Tandai dibaca'),
              ),
            ),
      children: [
        const PushCard(),
        if (overview.items.isEmpty)
          const AppTile(
            icon: Icons.notifications_none_rounded,
            title: 'Belum ada notifikasi',
            subtitle:
                'Kabar soal cuti, tiket, slip gaji, dan pengumuman muncul di '
                'sini.',
          ),
        if (unread.isNotEmpty) ...[
          const Text('Baru', style: AppText.section),
          _group(context, unread, state.now),
        ],
        if (read.isNotEmpty) ...[
          const Text('Sudah dilihat', style: AppText.section),
          _group(context, read, state.now),
        ],
      ],
    );
  }

  Widget _group(
    BuildContext context,
    List<AppNotification> items,
    DateTime now,
  ) => TileGroup(
    children: [
      for (final item in items)
        AppTile(
          icon: item.type.icon,
          tone: item.type.tone,
          title: item.title,
          subtitle: '${item.body}\n${formatMoment(item.sentAt, now)}',
          trailing: item.isRead
              ? null
              : const DecoratedBox(
                  decoration: ShapeDecoration(
                    color: AppColors.badge,
                    shape: CircleBorder(),
                  ),
                  child: SizedBox.square(dimension: 10),
                ),
          onTap: () => _open(context, item),
        ),
    ],
  );
}
