import 'dart:math' as math;

import 'package:flutter/material.dart';

/// Menampilkan [child] di dalam lingkaran yang membesar dari [origin].
class CircleReveal extends StatelessWidget {
  const CircleReveal({
    required this.animation,
    required this.origin,
    required this.child,
    super.key,
  });

  final Animation<double> animation;

  /// Pusat lingkaran, dihitung dari sudut kiri atas [child].
  final Offset origin;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final isStill = MediaQuery.disableAnimationsOf(context);
    return AnimatedBuilder(
      animation: animation,
      builder: (_, child) => ClipOval(
        clipBehavior: isStill || animation.value == 1
            ? Clip.none
            : Clip.antiAlias,
        clipper: _CircleClipper(
          origin,
          Curves.easeInOutCubic.transform(animation.value),
        ),
        child: child,
      ),
      child: child,
    );
  }
}

class _CircleClipper extends CustomClipper<Rect> {
  const _CircleClipper(this.origin, this.progress);

  final Offset origin;
  final double progress;

  @override
  Rect getClip(Size size) {
    final radius = math.sqrt(
      math.pow(math.max(origin.dx, size.width - origin.dx), 2) +
          math.pow(math.max(origin.dy, size.height - origin.dy), 2),
    );
    return Rect.fromCircle(center: origin, radius: radius * progress);
  }

  @override
  bool shouldReclip(_CircleClipper old) =>
      old.progress != progress || old.origin != origin;
}
