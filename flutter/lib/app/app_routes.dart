import 'dart:math' as math;

import 'package:flutter/material.dart';

/// Perpindahan halaman yang dipakai di seluruh aplikasi.
abstract final class AppRoutes {
  /// Halaman masuk dari kanan dengan gerakan yang melambat di akhir.
  static Route<T> slide<T>(Widget page) => PageRouteBuilder<T>(
    transitionDuration: const Duration(milliseconds: 420),
    reverseTransitionDuration: const Duration(milliseconds: 280),
    pageBuilder: (_, _, _) => page,
    transitionsBuilder: (context, animation, _, child) {
      if (MediaQuery.disableAnimationsOf(context)) return child;
      final curved = CurvedAnimation(
        parent: animation,
        curve: Curves.easeOutQuart,
        reverseCurve: Curves.easeInCubic,
      );
      return SlideTransition(
        position: Tween(
          begin: const Offset(1, 0),
          end: Offset.zero,
        ).animate(curved),
        child: child,
      );
    },
  );

  /// Halaman terbuka sebagai lingkaran dari tombol milik [context].
  static Route<T> reveal<T>(BuildContext context, Widget page) {
    final button = context.findRenderObject()! as RenderBox;
    final origin = button.localToGlobal(
      button.size.center(Offset.zero),
      ancestor: Navigator.of(context).context.findRenderObject(),
    );
    return PageRouteBuilder<T>(
      transitionDuration: const Duration(milliseconds: 620),
      pageBuilder: (_, _, _) => page,
      transitionsBuilder: (context, animation, _, child) {
        if (MediaQuery.disableAnimationsOf(context)) return child;
        return AnimatedBuilder(
          animation: animation,
          builder: (_, child) => ClipPath(
            clipper: _CircleClipper(
              origin,
              Curves.easeInOutCubic.transform(animation.value),
            ),
            child: child,
          ),
          child: child,
        );
      },
    );
  }
}

class _CircleClipper extends CustomClipper<Path> {
  const _CircleClipper(this.origin, this.progress);

  final Offset origin;
  final double progress;

  @override
  Path getClip(Size size) {
    final radius = math.sqrt(
      math.pow(math.max(origin.dx, size.width - origin.dx), 2) +
          math.pow(math.max(origin.dy, size.height - origin.dy), 2),
    );
    return Path()
      ..addOval(Rect.fromCircle(center: origin, radius: radius * progress));
  }

  @override
  bool shouldReclip(_CircleClipper oldClipper) =>
      oldClipper.progress != progress || oldClipper.origin != origin;
}
