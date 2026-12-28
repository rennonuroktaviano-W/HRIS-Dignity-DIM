import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/formatters.dart';
import '../../../../shared/widgets/app_tile.dart';
import '../../../../shared/widgets/entrance.dart';
import '../../domain/announcement_comment.dart';

/// Komentar sendiri di kanan, komentar orang lain di kiri.
class CommentBubble extends StatelessWidget {
  const CommentBubble({
    required this.comment,
    required this.now,
    this.fill = AppColors.field,
    this.isNew = false,
    this.onDelete,
    super.key,
  });

  final AnnouncementComment comment;
  final DateTime now;

  /// Warna balon orang lain, supaya beda dari latarnya.
  final Color fill;

  /// Baru saja dikirim, jadi muncul dengan animasi.
  final bool isNew;
  final VoidCallback? onDelete;

  @override
  Widget build(BuildContext context) {
    final isMine = comment.isMine;
    const round = Radius.circular(20);
    const corner = Radius.circular(6);
    final column = Column(
      crossAxisAlignment: isMine
          ? CrossAxisAlignment.end
          : CrossAxisAlignment.start,
      children: [
        if (!isMine)
          Padding(
            padding: const EdgeInsets.only(left: 4, bottom: 4),
            child: Wrap(
              spacing: 8,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                Text(comment.name, style: AppText.item.copyWith(fontSize: 14)),
                if (comment.isHr)
                  const StatusTag.success('HR')
                else if (comment.position case final position?)
                  Text(position, style: AppText.caption),
              ],
            ),
          ),
        DecoratedBox(
          decoration: BoxDecoration(
            color: isMine ? AppColors.brand : fill,
            borderRadius: BorderRadius.only(
              topLeft: isMine ? round : corner,
              topRight: round,
              bottomLeft: round,
              bottomRight: isMine ? corner : round,
            ),
          ),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 11),
            child: Text(
              comment.body,
              style: TextStyle(
                fontSize: 15,
                height: 1.45,
                color: isMine ? Colors.white : AppColors.navy,
              ),
            ),
          ),
        ),
        Wrap(
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(4, 4, 4, 0),
              child: Text(
                formatMoment(comment.sentAt, now),
                style: AppText.caption,
              ),
            ),
            if (onDelete != null)
              TextButton(
                onPressed: onDelete,
                style: TextButton.styleFrom(
                  foregroundColor: AppColors.danger,
                  textStyle: AppText.caption.copyWith(
                    fontFamily: 'Plus Jakarta Sans',
                    fontWeight: FontWeight.w600,
                  ),
                ),
                child: const Text('Hapus'),
              ),
          ],
        ),
      ],
    );
    final row = Padding(
      padding: EdgeInsets.only(bottom: onDelete == null ? 16 : 4),
      child: isMine
          ? Padding(
              padding: const EdgeInsets.only(left: 48),
              child: Align(alignment: Alignment.centerRight, child: column),
            )
          : Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: 10,
              children: [
                _Avatar(name: comment.name),
                Expanded(child: column),
              ],
            ),
    );
    return isNew ? Entrance(child: row) : row;
  }
}

class _Avatar extends StatelessWidget {
  const _Avatar({required this.name});

  static const _palette = [
    (AppColors.pale, AppColors.brandDark),
    (AppColors.warningSoft, AppColors.warning),
    (AppColors.successSoft, AppColors.success),
    (AppColors.cardMuted, AppColors.navy),
  ];

  final String name;

  @override
  Widget build(BuildContext context) {
    // Orang yang sama selalu mendapat warna yang sama.
    final sum = name.codeUnits.fold(0, (total, unit) => total + unit);
    final (background, foreground) = _palette[sum % _palette.length];
    final initials = name
        .split(' ')
        .where((word) => word.isNotEmpty)
        .take(2)
        .map((word) => word.characters.first.toUpperCase())
        .join();
    return ExcludeSemantics(
      child: CircleAvatar(
        radius: 20,
        backgroundColor: background,
        child: Text(
          initials,
          textScaler: TextScaler.noScaling,
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w700,
            color: foreground,
          ),
        ),
      ),
    );
  }
}
