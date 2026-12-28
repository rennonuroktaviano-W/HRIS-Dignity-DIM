import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../shared/widgets/circle_reveal.dart';
import '../shared/widgets/press_scale.dart';

/// Perpindahan halaman yang dipakai di seluruh aplikasi.
abstract final class AppRoutes {
  /// Halaman tumbuh dari benda yang baru diketuk dan menyusut ke sana lagi
  /// saat ditutup. Tanpa ketukan, halaman membesar dari tengah layar.
  static Route<T> open<T>(Widget page) => _OpenRoute<T>(page);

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
      transitionsBuilder: (_, animation, _, child) =>
          CircleReveal(animation: animation, origin: origin, child: child),
    );
  }
}

class _OpenRoute<T> extends PageRouteBuilder<T> {
  _OpenRoute(Widget page)
    : _origin = TapOrigin.take(),
      super(
        pageBuilder: (_, _, _) => page,
        transitionDuration: const Duration(milliseconds: 520),
        reverseTransitionDuration: const Duration(milliseconds: 400),
      );

  /// Mulai pelan supaya asalnya terlihat, lalu berhenti dengan halus.
  static const _curve = Cubic(0.3, 0, 0.1, 1);

  final TapOrigin? _origin;
  late final _progress = CurvedAnimation(
    parent: animation!,
    curve: _curve,
    reverseCurve: _curve.flipped,
  );

  @override
  Widget buildTransitions(
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
    Widget child,
  ) => MediaQuery.disableAnimationsOf(context)
      ? child
      : _OpenTransition(
          progress: _progress,
          origin: _origin,
          // Selama halaman bergerak, isinya cukup digambar sekali.
          child: RepaintBoundary(child: child),
        );

  @override
  void dispose() {
    _progress.dispose();
    _origin?.image?.dispose();
    super.dispose();
  }
}

class _OpenTransition extends StatelessWidget {
  const _OpenTransition({
    required this.progress,
    required this.origin,
    required this.child,
  });

  /// Bagian gerakan saat benda yang diketuk memudar.
  static const _handover = 0.4;

  final Animation<double> progress;
  final TapOrigin? origin;
  final Widget child;

  /// Tempat awal di dalam layar aplikasi, yang bisa lebih sempit dari jendela.
  Rect _start(BuildContext context, Size size) {
    final screen = Navigator.of(context).context.findRenderObject();
    final rect = origin?.rect;
    if (rect == null || screen is! RenderBox) {
      return Rect.fromCenter(
        center: size.center(Offset.zero),
        width: size.width * 0.86,
        height: size.height * 0.86,
      );
    }
    return screen.globalToLocal(rect.topLeft) & rect.size;
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      final size = constraints.biggest;
      return AnimatedBuilder(
        animation: progress,
        child: child,
        builder: (context, page) {
          final value = progress.value;
          final box = Rect.lerp(
            _start(context, size),
            Offset.zero & size,
            value,
          )!;
          final scale = box.width / size.width;
          final radius = Radius.circular(
            ui.lerpDouble(origin?.radius ?? 40, 0, value)!,
          );
          return Stack(
            fit: StackFit.expand,
            children: [
              IgnorePointer(
                child: ColoredBox(
                  color: Colors.black.withValues(alpha: 0.3 * value),
                ),
              ),
              ClipRRect(
                clipper: _BoxClipper(RRect.fromRectAndRadius(box, radius)),
                clipBehavior: value == 1 ? Clip.none : Clip.antiAlias,
                child: Transform(
                  transform: Matrix4.identity()
                    ..translateByDouble(box.left, box.top, 0, 1)
                    ..scaleByDouble(scale, scale, 1, 1),
                  child: Opacity(
                    opacity: origin == null ? value : 1,
                    child: page,
                  ),
                ),
              ),
              if (origin case final origin? when value < _handover)
                Positioned.fromRect(
                  rect: box,
                  child: _Cover(origin, radius, 1 - value / _handover),
                ),
            ],
          );
        },
      );
    },
  );
}

/// Gambar benda yang diketuk, ikut membesar sambil memudar.
class _Cover extends StatelessWidget {
  const _Cover(this.origin, this.radius, this.opacity);

  final TapOrigin origin;
  final Radius radius;
  final double opacity;

  @override
  Widget build(BuildContext context) => IgnorePointer(
    child: DecoratedBox(
      decoration: BoxDecoration(
        color: origin.color.withValues(alpha: opacity),
        borderRadius: BorderRadius.all(radius),
      ),
      child: RawImage(
        image: origin.image,
        fit: BoxFit.fitWidth,
        alignment: Alignment.topCenter,
        opacity: AlwaysStoppedAnimation(opacity),
      ),
    ),
  );
}

class _BoxClipper extends CustomClipper<RRect> {
  const _BoxClipper(this.box);

  final RRect box;

  @override
  RRect getClip(Size size) => box;

  @override
  bool shouldReclip(_BoxClipper old) => old.box != box;
}
