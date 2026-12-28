import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../shared/widgets/press_scale.dart';
import '../../domain/announcement.dart';
import 'heart_burst.dart';

/// Tombol suka dan komentar, sesuai yang diizinkan HR.
class ReactionBar extends StatelessWidget {
  const ReactionBar({
    required this.announcement,
    required this.onLike,
    required this.onOpenComments,
    super.key,
  });

  final Announcement announcement;
  final VoidCallback onLike;
  final VoidCallback onOpenComments;

  @override
  Widget build(BuildContext context) => Wrap(
    spacing: 10,
    runSpacing: 10,
    children: [
      if (announcement.allowLikes)
        LikeButton(
          isLiked: announcement.isLiked,
          likes: announcement.likes,
          onPressed: onLike,
        ),
      if (announcement.allowComments)
        _Pill(
          color: AppColors.surface,
          foreground: AppColors.text,
          icon: const Icon(Icons.chat_bubble_outline_rounded, size: 22),
          count: announcement.comments,
          label: 'Komentar',
          semantics: 'Buka komentar, ${announcement.comments}',
          onPressed: onOpenComments,
        ),
    ],
  );
}

class LikeButton extends StatefulWidget {
  const LikeButton({
    required this.isLiked,
    required this.likes,
    required this.onPressed,
    super.key,
  });

  final bool isLiked;
  final int likes;
  final VoidCallback onPressed;

  @override
  State<LikeButton> createState() => _LikeButtonState();
}

class _LikeButtonState extends State<LikeButton>
    with SingleTickerProviderStateMixin {
  late final _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 760),
    value: 1,
  );
  late final _scale = TweenSequence([
    TweenSequenceItem(
      tween: Tween(
        begin: 1.0,
        end: 0.5,
      ).chain(CurveTween(curve: Curves.easeIn)),
      weight: 12,
    ),
    TweenSequenceItem(
      tween: Tween(
        begin: 0.5,
        end: 1.45,
      ).chain(CurveTween(curve: Curves.easeOut)),
      weight: 26,
    ),
    TweenSequenceItem(
      tween: Tween(
        begin: 1.45,
        end: 1.0,
      ).chain(CurveTween(curve: Curves.elasticOut)),
      weight: 62,
    ),
  ]).animate(_controller);

  @override
  void didUpdateWidget(LikeButton oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.isLiked == oldWidget.isLiked) return;
    if (widget.isLiked && !MediaQuery.disableAnimationsOf(context)) {
      _controller.forward(from: 0);
    } else {
      _controller.value = 1;
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => _Pill(
    color: widget.isLiked ? AppColors.dangerSoft : AppColors.surface,
    foreground: widget.isLiked ? AppColors.danger : AppColors.text,
    icon: Stack(
      alignment: Alignment.center,
      clipBehavior: Clip.none,
      children: [
        Positioned.fill(child: HeartBurst(animation: _controller, radius: 38)),
        ScaleTransition(
          scale: _scale,
          child: Icon(
            widget.isLiked
                ? Icons.favorite_rounded
                : Icons.favorite_border_rounded,
            size: 24,
          ),
        ),
      ],
    ),
    count: widget.likes,
    label: 'Suka',
    semantics: 'Suka, ${widget.likes}',
    isSelected: widget.isLiked,
    onPressed: widget.onPressed,
  );
}

class _Pill extends StatelessWidget {
  const _Pill({
    required this.color,
    required this.foreground,
    required this.icon,
    required this.count,
    required this.label,
    required this.semantics,
    required this.onPressed,
    this.isSelected,
  });

  final Color color;
  final Color foreground;
  final Widget icon;
  final int count;
  final String label;
  final String semantics;
  final VoidCallback onPressed;
  final bool? isSelected;

  @override
  Widget build(BuildContext context) {
    final style = TextStyle(
      fontSize: 15,
      fontWeight: FontWeight.w700,
      color: foreground,
    );
    return Semantics(
      button: true,
      toggled: isSelected,
      label: semantics,
      onTap: onPressed,
      excludeSemantics: true,
      child: PressScale(
        child: Material(
          color: color,
          borderRadius: BorderRadius.circular(26),
          child: InkWell(
            borderRadius: BorderRadius.circular(26),
            onTap: onPressed,
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 52),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    IconTheme.merge(
                      data: IconThemeData(color: foreground),
                      child: icon,
                    ),
                    const SizedBox(width: 9),
                    _RollingCount(value: count, style: style),
                    const SizedBox(width: 5),
                    Text(label, style: style),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Angka lama bergeser keluar dan angka baru masuk.
class _RollingCount extends StatelessWidget {
  const _RollingCount({required this.value, required this.style});

  final int value;
  final TextStyle style;

  @override
  Widget build(BuildContext context) => ClipRect(
    child: AnimatedSwitcher(
      duration: Duration(
        milliseconds: MediaQuery.disableAnimationsOf(context) ? 0 : 260,
      ),
      transitionBuilder: (child, animation) => SlideTransition(
        position: Tween(
          begin: Offset(0, child.key == ValueKey(value) ? 0.9 : -0.9),
          end: Offset.zero,
        ).animate(animation),
        child: FadeTransition(opacity: animation, child: child),
      ),
      child: Text('$value', key: ValueKey(value), style: style),
    ),
  );
}
