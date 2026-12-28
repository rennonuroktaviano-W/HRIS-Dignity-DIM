import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../../../shared/widgets/press_scale.dart';

/// Menu bawah dengan bola yang menyelam lalu muncul di menu baru.
class HomeNavBar extends StatefulWidget {
  const HomeNavBar({
    required this.index,
    required this.onChanged,
    required this.unread,
    super.key,
  });

  final int index;
  final ValueChanged<int> onChanged;

  /// Jumlah pengumuman yang belum dibaca.
  final int unread;

  @override
  State<HomeNavBar> createState() => _HomeNavBarState();
}

class _HomeNavBarState extends State<HomeNavBar>
    with SingleTickerProviderStateMixin {
  static const _items = [
    (label: 'Absen', icon: Icons.schedule_rounded),
    (label: 'Info', icon: Icons.campaign_outlined),
    (label: 'Cuti', icon: Icons.calendar_today_rounded),
    (label: 'Profil', icon: Icons.person_outline_rounded),
  ];
  static const _infoIndex = 1;

  static const _barHeight = 78.0;
  static const _ballSize = 54.0;

  /// Bagian bola yang muncul di atas menu.
  static const _rise = 24.0;
  static const _inset = 20.0;

  late final _controller = AnimationController(
    vsync: this,
    value: 1,
    duration: const Duration(milliseconds: 520),
  );
  late double _from = widget.index.toDouble();

  /// Letak bola sekarang, dihitung dalam nomor menu.
  double _positionTo(int index) =>
      _from +
      (index - _from) * Curves.easeInOutCubic.transform(_controller.value);

  @override
  void didUpdateWidget(HomeNavBar oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.index == widget.index) return;
    _from = _positionTo(oldWidget.index);
    if (MediaQuery.disableAnimationsOf(context)) {
      _controller.value = 1;
    } else {
      _controller.forward(from: 0);
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final safeBottom = MediaQuery.paddingOf(context).bottom;
    return RepaintBoundary(
      child: SizedBox(
        height: _barHeight + _rise + safeBottom,
        child: LayoutBuilder(
          builder: (context, constraints) {
            final itemWidth =
                (constraints.maxWidth - _inset * 2) / _items.length;
            return AnimatedBuilder(
              animation: _controller,
              builder: (context, _) {
                final position = _positionTo(widget.index);
                final center = _inset + itemWidth * (position + 0.5);
                // Bola menyelam di tengah perjalanan.
                final dive = math.sin(_controller.value * math.pi);
                return Stack(
                  children: [
                    Positioned.fill(
                      top: _rise,
                      child: CustomPaint(
                        painter: _BarPainter(
                          center: center,
                          depth: 1 - dive * 0.9,
                        ),
                      ),
                    ),
                    Positioned(
                      left: center - _ballSize / 2,
                      top: dive * 34,
                      child: IgnorePointer(
                        child: _ball(position.round(), 1 - dive * 0.42),
                      ),
                    ),
                    Positioned(
                      left: _inset,
                      right: _inset,
                      top: _rise,
                      height: _barHeight,
                      child: Row(
                        children: [
                          for (var i = 0; i < _items.length; i++)
                            Expanded(child: _item(i, (position - i).abs())),
                        ],
                      ),
                    ),
                  ],
                );
              },
            );
          },
        ),
      ),
    );
  }

  Widget _ball(int index, double scale) => Transform.scale(
    scale: scale,
    child: Container(
      width: _ballSize,
      height: _ballSize,
      decoration: BoxDecoration(shape: BoxShape.circle, color: AppColors.deep),
      child: Icon(_items[index].icon, color: AppColors.highlight, size: 27),
    ),
  );

  /// [distance] adalah jarak menu ini dari bola. Nol berarti sedang dipilih.
  Widget _item(int i, double distance) {
    final item = _items[i];
    final away = distance.clamp(0.0, 1.0);
    final selected = i == widget.index;
    return Semantics(
      selected: selected,
      button: true,
      child: PressScale(
        scale: 0.86,
        hasSparks: true,
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: () => widget.onChanged(i),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.end,
            children: [
              Opacity(
                opacity: away,
                child: Transform.translate(
                  offset: Offset(0, (1 - away) * -14),
                  child: Badge(
                    isLabelVisible: i == _infoIndex && widget.unread > 0,
                    backgroundColor: AppColors.highlight,
                    textColor: AppColors.text,
                    label: Text(
                      widget.unread > 9 ? '9+' : '${widget.unread}',
                      textScaler: TextScaler.noScaling,
                      style: const TextStyle(fontWeight: FontWeight.w700),
                    ),
                    child: Icon(item.icon, color: AppColors.muted, size: 25),
                  ),
                ),
              ),
              const SizedBox(height: 5),
              Text(
                item.label,
                maxLines: 1,
                textScaler: TextScaler.noScaling,
                style: TextStyle(
                  fontSize: 13,
                  color: Color.lerp(AppColors.text, AppColors.muted, away),
                  fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                ),
              ),
              const SizedBox(height: 14),
            ],
          ),
        ),
      ),
    );
  }
}

/// Bidang putih dengan lekukan yang jaraknya sama di sekeliling bola.
class _BarPainter extends CustomPainter {
  const _BarPainter({required this.center, required this.depth});

  final double center;

  /// 1 berarti lekukan penuh.
  final double depth;

  @override
  void paint(Canvas canvas, Size size) {
    const corner = Radius.circular(10);
    double x(double offset) => center + offset;
    double y(double value) => value * depth;
    canvas.drawPath(
      Path()
        ..moveTo(0, 10)
        ..arcToPoint(const Offset(10, 0), radius: corner)
        ..lineTo(x(-46), 0)
        ..cubicTo(x(-36), 0, x(-36), y(6), x(-34.5), y(10))
        ..cubicTo(x(-31.2), y(26.4), x(-16.7), y(38.2), center, y(38.2))
        ..cubicTo(x(16.7), y(38.2), x(31.2), y(26.4), x(34.5), y(10))
        ..cubicTo(x(36), y(6), x(36), 0, x(46), 0)
        ..lineTo(size.width - 10, 0)
        ..arcToPoint(Offset(size.width, 10), radius: corner)
        ..lineTo(size.width, size.height)
        ..lineTo(0, size.height)
        ..close(),
      Paint()..color = AppColors.surface,
    );
  }

  @override
  bool shouldRepaint(_BarPainter old) =>
      old.center != center || old.depth != depth;
}
