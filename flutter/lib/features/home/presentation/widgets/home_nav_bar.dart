import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';

/// Menu bawah dengan bola oranye yang menyelam lalu muncul di menu baru.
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
    (
      label: 'Absen',
      icon: Icons.schedule_rounded,
      active: Icons.watch_later_rounded,
    ),
    (
      label: 'Info',
      icon: Icons.campaign_outlined,
      active: Icons.campaign_rounded,
    ),
    (
      label: 'Cuti',
      icon: Icons.calendar_today_rounded,
      active: Icons.calendar_month_rounded,
    ),
    (
      label: 'Profil',
      icon: Icons.person_outline_rounded,
      active: Icons.person_rounded,
    ),
  ];
  static const _infoIndex = 1;

  static const _barHeight = 70.0;
  static const _ballSize = 54.0;

  /// Bagian bola yang muncul di atas menu.
  static const _rise = 30.0;
  static const _inset = 18.0;

  late final _controller = AnimationController(
    vsync: this,
    value: 1,
    duration: const Duration(milliseconds: 520),
  );
  late double _from = widget.index.toDouble();

  /// Letak bola sekarang, dihitung dalam nomor menu.
  double get _position =>
      _from +
      (widget.index - _from) *
          Curves.easeInOutCubic.transform(_controller.value);

  @override
  void didUpdateWidget(HomeNavBar oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.index == widget.index) return;
    _from =
        _from +
        (oldWidget.index - _from) *
            Curves.easeInOutCubic.transform(_controller.value);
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
  Widget build(BuildContext context) => RepaintBoundary(
    child: SizedBox(
      height: _barHeight + _rise,
      child: LayoutBuilder(
        builder: (context, constraints) {
          final itemWidth = (constraints.maxWidth - _inset * 2) / _items.length;
          double centerOf(double position) =>
              _inset + itemWidth * (position + 0.5);
          return AnimatedBuilder(
            animation: _controller,
            builder: (context, _) {
              final position = _position;
              final center = centerOf(position);
              // Bola menyelam di tengah perjalanan.
              final dive = math.sin(_controller.value * math.pi);
              return Stack(
                children: [
                  Positioned.fill(
                    top: _rise,
                    child: CustomPaint(
                      painter: _BarPainter(
                        center: center,
                        depth: 1 - dive * 0.85,
                        cornerRadius: math.min(
                          28,
                          centerOf(0) - _BarPainter.notchHalf,
                        ),
                      ),
                    ),
                  ),
                  Positioned(
                    left: center - _ballSize / 2,
                    top: dive * 40,
                    child: IgnorePointer(
                      child: _ball(position.round(), 1 - dive * 0.35),
                    ),
                  ),
                  Positioned(
                    left: _inset,
                    right: _inset,
                    top: _rise,
                    bottom: 0,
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

  Widget _ball(int index, double scale) => Transform.scale(
    scale: scale,
    child: Container(
      width: _ballSize,
      height: _ballSize,
      decoration: const BoxDecoration(
        shape: BoxShape.circle,
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFFFFD27A), AppColors.orange],
        ),
      ),
      child: Icon(_items[index].active, color: AppColors.navy, size: 28),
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
      child: Material(
        type: MaterialType.transparency,
        child: InkResponse(
          onTap: () => widget.onChanged(i),
          radius: 34,
          child: Column(
            mainAxisAlignment: MainAxisAlignment.end,
            children: [
              Opacity(
                opacity: away,
                child: Transform.translate(
                  offset: Offset(0, (1 - away) * -14),
                  child: Badge(
                    isLabelVisible: i == _infoIndex && widget.unread > 0,
                    backgroundColor: AppColors.orange,
                    textColor: AppColors.navy,
                    label: Text(
                      widget.unread > 9 ? '9+' : '${widget.unread}',
                      textScaler: TextScaler.noScaling,
                      style: const TextStyle(fontWeight: FontWeight.w700),
                    ),
                    child: Icon(
                      item.icon,
                      color: const Color(0xFFC6D4EF),
                      size: 24,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 4),
              Text(
                item.label,
                maxLines: 1,
                textScaler: TextScaler.noScaling,
                style: TextStyle(
                  fontSize: 12,
                  color: Color.lerp(
                    AppColors.orange,
                    const Color(0xFFC6D4EF),
                    away,
                  ),
                  fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                ),
              ),
              const SizedBox(height: 11),
            ],
          ),
        ),
      ),
    );
  }
}

/// Latar menu dengan lekukan di bawah bola dan lengkungan warna logo.
class _BarPainter extends CustomPainter {
  const _BarPainter({
    required this.center,
    required this.depth,
    required this.cornerRadius,
  });

  static const notchHalf = 44.0;
  static const _notchDepth = 32.0;

  final double center;

  /// 1 berarti lekukan penuh.
  final double depth;
  final double cornerRadius;

  @override
  void paint(Canvas canvas, Size size) {
    final bottom = _notchDepth * depth;
    final top = Radius.circular(cornerRadius);
    const low = Radius.circular(30);
    final bar = Path()
      ..moveTo(0, cornerRadius)
      ..arcToPoint(Offset(cornerRadius, 0), radius: top)
      ..lineTo(center - notchHalf, 0)
      ..cubicTo(center - 25, 0, center - 28, bottom, center, bottom)
      ..cubicTo(center + 28, bottom, center + 25, 0, center + notchHalf, 0)
      ..lineTo(size.width - cornerRadius, 0)
      ..arcToPoint(Offset(size.width, cornerRadius), radius: top)
      ..lineTo(size.width, size.height - 30)
      ..arcToPoint(Offset(size.width - 30, size.height), radius: low)
      ..lineTo(30, size.height)
      ..arcToPoint(Offset(0, size.height - 30), radius: low)
      ..close();
    canvas
      ..save()
      ..clipPath(bar)
      ..drawPaint(Paint()..color = AppColors.navy);
    // Sapuan warna mengikuti bola, seperti lengkungan di logo.
    final sweep = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 26;
    canvas
      ..drawCircle(
        Offset(center, -6),
        62,
        sweep..color = AppColors.brand.withValues(alpha: 0.75),
      )
      ..drawCircle(
        Offset(center, -6),
        88,
        sweep..color = AppColors.brand.withValues(alpha: 0.32),
      )
      ..restore();
  }

  @override
  bool shouldRepaint(_BarPainter oldDelegate) =>
      oldDelegate.center != center ||
      oldDelegate.depth != depth ||
      oldDelegate.cornerRadius != cornerRadius;
}
