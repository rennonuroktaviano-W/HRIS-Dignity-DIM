import 'dart:math' as math;
import 'dart:ui' show lerpDouble;

import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../core/utils/formatters.dart';
import '../../../../shared/widgets/logo_arc.dart';
import '../../domain/announcement.dart';

/// Tumpukan pengumuman. Kartu depan digeser untuk pindah ke belakang.
class AnnouncementStack extends StatefulWidget {
  const AnnouncementStack({
    required this.announcements,
    required this.onOpen,
    super.key,
  });

  final List<Announcement> announcements;
  final ValueChanged<Announcement> onOpen;

  @override
  State<AnnouncementStack> createState() => _AnnouncementStackState();
}

class _AnnouncementStackState extends State<AnnouncementStack>
    with SingleTickerProviderStateMixin {
  static const _visible = 3;
  static const _palette = [
    (color: AppColors.slate, text: Colors.white, accent: Color(0xFF55617A)),
    (color: AppColors.silver, text: AppColors.ink, accent: Color(0xFFA9B3C6)),
    (color: AppColors.navy, text: Colors.white, accent: AppColors.navyLight),
    (color: AppColors.accent, text: AppColors.ink, accent: Color(0xFFD3D9E5)),
  ];

  late final _drag = AnimationController.unbounded(vsync: this, value: 0);
  int _top = 0;
  bool _leaving = false;

  int get _count => widget.announcements.length;

  @override
  void dispose() {
    _drag.dispose();
    super.dispose();
  }

  Future<void> _end(DragEndDetails details) async {
    if (_leaving) return;
    final velocity = details.primaryVelocity ?? 0;
    if (_count < 2 || (_drag.value.abs() < 90 && velocity.abs() < 500)) {
      _return();
      return;
    }
    _leaving = true;
    final direction = velocity.abs() >= 500 ? velocity : _drag.value;
    await _drag.animateTo(
      direction.sign * 560,
      duration: const Duration(milliseconds: 240),
      curve: Curves.easeOut,
    );
    if (!mounted) return;
    setState(() => _top = (_top + 1) % _count);
    _drag.value = 0;
    _leaving = false;
  }

  void _return() => _drag.animateTo(
    0,
    duration: const Duration(milliseconds: 420),
    curve: Curves.easeOutBack,
  );

  @override
  Widget build(BuildContext context) => SizedBox(
    height: 290,
    child: GestureDetector(
      onHorizontalDragUpdate: (details) {
        if (!_leaving) _drag.value += details.delta.dx;
      },
      onHorizontalDragEnd: _end,
      onHorizontalDragCancel: () {
        if (!_leaving) _return();
      },
      child: AnimatedBuilder(
        animation: _drag,
        builder: (_, _) {
          final progress = (_drag.value.abs() / 260).clamp(0.0, 1.0);
          final layers = math.min(_count, _visible + 1);
          return Stack(
            clipBehavior: Clip.none,
            fit: StackFit.expand,
            children: [
              for (var layer = layers - 1; layer >= 0; layer--)
                _layer(layer, progress),
            ],
          );
        },
      ),
    ),
  );

  Widget _layer(int layer, double progress) {
    final index = (_top + layer) % _count;
    final card = _card(index);
    if (layer == 0) {
      return Transform.translate(
        offset: Offset(_drag.value, 0),
        child: Transform.rotate(angle: _drag.value * 0.0007, child: card),
      );
    }
    final depth = layer - progress;
    // Kartu keempat baru terlihat saat kartu depan digeser.
    final opacity = layer == _visible ? progress : 1.0;
    return ExcludeSemantics(
      child: Opacity(
        opacity: opacity,
        child: Transform.translate(
          offset: Offset(0, depth * 14),
          child: Transform.rotate(
            angle: _angle(depth),
            child: Transform.scale(scale: 1 - depth * 0.05, child: card),
          ),
        ),
      ),
    );
  }

  double _angle(double depth) {
    const degrees = [0.0, 3.0, -3.0, 0.0];
    final lower = depth.floor();
    final upper = math.min(lower + 1, degrees.length - 1);
    return lerpDouble(degrees[lower], degrees[upper], depth - lower)! *
        math.pi /
        180;
  }

  Widget _reaction(IconData icon, int value, String unit, Color color) =>
      Padding(
        padding: const EdgeInsets.only(left: 12),
        child: Row(
          spacing: 5,
          children: [
            Icon(icon, size: 18, color: color),
            Text('$value', semanticsLabel: '$value $unit'),
          ],
        ),
      );

  Widget _card(int index) {
    final announcement = widget.announcements[index];
    final colors = _palette[index % _palette.length];
    return Material(
      color: colors.color,
      borderRadius: BorderRadius.circular(30),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => widget.onOpen(announcement),
        child: Stack(
          children: [
            Positioned(
              right: -90,
              top: -60,
              child: LogoArc(
                width: 290,
                blur: 12,
                swoosh: colors.accent,
                stem: Color.lerp(colors.color, Colors.white, 0.12)!,
                bowl: colors.accent,
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(24),
              child: DefaultTextStyle.merge(
                style: TextStyle(color: colors.text),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    DefaultTextStyle.merge(
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            child: Text(
                              '${announcement.sender}, '
                              '${formatShortDate(announcement.date)}',
                            ),
                          ),
                          if (announcement.allowLikes)
                            _reaction(
                              announcement.isLiked
                                  ? Icons.favorite_rounded
                                  : Icons.favorite_border_rounded,
                              announcement.likes,
                              'suka',
                              colors.text,
                            ),
                          if (announcement.allowComments)
                            _reaction(
                              Icons.chat_bubble_outline_rounded,
                              announcement.comments,
                              'komentar',
                              colors.text,
                            ),
                        ],
                      ),
                    ),
                    Expanded(
                      child: Align(
                        alignment: Alignment.bottomLeft,
                        child: Text(
                          announcement.title,
                          maxLines: 3,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 32,
                            height: 1.15,
                            fontWeight: FontWeight.w700,
                            letterSpacing: -1,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Text(
                      announcement.summary,
                      maxLines: 3,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: 15, height: 1.5),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
