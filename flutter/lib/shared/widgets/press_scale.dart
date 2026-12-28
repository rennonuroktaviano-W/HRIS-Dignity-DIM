import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';

import '../../core/theme/app_colors.dart';

/// Benda yang baru saja diketuk, supaya halaman baru bisa terbuka dari situ.
///
/// Hanya ada selama ketukan diproses. Setelah itu kosong lagi.
class TapOrigin {
  TapOrigin._(this._context, this.radius, this.color, this.image)
    : _lastRect = _measure(_context)!;

  static TapOrigin? _current;

  final BuildContext _context;
  final double radius;

  /// Warna di belakang [image].
  final Color color;

  /// Gambar benda itu saat diketuk. Harus dibuang oleh yang mengambilnya.
  final ui.Image? image;
  Rect _lastRect;

  /// Letaknya di layar sekarang, atau letak terakhir kalau sudah hilang.
  Rect get rect => _lastRect = _measure(_context) ?? _lastRect;

  static Rect? _measure(BuildContext context) {
    if (!context.mounted) return null;
    final box = context.findRenderObject();
    if (box is! RenderBox || !box.attached || !box.hasSize) return null;
    return MatrixUtils.transformRect(
      box.getTransformTo(null),
      Offset.zero & box.size,
    );
  }

  /// Mencatat [context] sebagai asal untuk gerakan yang bukan ketukan.
  static void mark(
    BuildContext context, {
    required double radius,
    required Color color,
  }) => _record(() => TapOrigin._(context, radius, color, null));

  /// Hasilnya false kalau ketukan ini sudah dicatat oleh benda di dalamnya.
  static bool _record(TapOrigin Function() create) {
    if (_current != null) return false;
    final origin = _current = create();
    scheduleMicrotask(() {
      if (_current != origin) return;
      _current = null;
      origin.image?.dispose();
    });
    return true;
  }

  /// Mengambil asal ketukan beserta gambarnya.
  static TapOrigin? take() {
    final origin = _current;
    _current = null;
    return origin;
  }

  /// Titik tengah benda yang diketuk, tanpa mengambilnya.
  static Offset? get center => _current?.rect.center;
}

/// Bereaksi saat disentuh: mengecil, bergetar halus, lalu memantul kembali.
///
/// Halaman yang dibuka dari ketukan ini akan tumbuh dari sini.
class PressScale extends StatefulWidget {
  const PressScale({
    required this.child,
    this.scale = 0.95,
    this.radius = 26,
    this.color,
    this.hasSparks = false,
    this.isEnabled = true,
    super.key,
  });

  final Widget child;
  final double scale;

  /// Lengkung sudut [child], untuk awal gerakan membuka halaman.
  final double radius;

  /// Warna di belakang [child] kalau ia tembus pandang.
  final Color? color;

  /// Melempar serpihan pola dari titik yang diketuk.
  final bool hasSparks;
  final bool isEnabled;

  @override
  State<PressScale> createState() => _PressScaleState();
}

class _PressScaleState extends State<PressScale>
    with SingleTickerProviderStateMixin {
  final _picture = GlobalKey();
  AnimationController? _sparks;
  Offset _point = Offset.zero;
  bool _pressed = false;

  @override
  void dispose() {
    _sparks?.dispose();
    super.dispose();
  }

  void _set(bool value) => setState(() => _pressed = value);

  void _down(PointerDownEvent event) {
    _point = event.localPosition;
    if (widget.isEnabled) _set(true);
  }

  void _up(PointerUpEvent event) {
    if (!_pressed) return;
    _set(false);
    // Jari yang bergeser jauh berarti menggulir, bukan mengetuk.
    if ((event.localPosition - _point).distance > kTouchSlop) return;
    final isFirst = TapOrigin._record(
      () => TapOrigin._(
        context,
        widget.radius,
        widget.color ?? AppColors.background,
        _capture(),
      ),
    );
    if (!isFirst) return;
    HapticFeedback.selectionClick();
    if (widget.hasSparks && !MediaQuery.disableAnimationsOf(context)) {
      (_sparks ??= AnimationController(
        vsync: this,
        duration: const Duration(milliseconds: 560),
      )).forward(from: 0);
      setState(() {});
    }
  }

  ui.Image? _capture() {
    if (MediaQuery.disableAnimationsOf(context)) return null;
    final boundary =
        _picture.currentContext!.findRenderObject()! as RenderRepaintBoundary;
    var isReady = true;
    assert(() {
      isReady = !boundary.debugNeedsPaint;
      return true;
    }());
    return isReady
        ? boundary.toImageSync(
            pixelRatio: MediaQuery.devicePixelRatioOf(context),
          )
        : null;
  }

  @override
  Widget build(BuildContext context) => Listener(
    onPointerDown: _down,
    onPointerUp: _up,
    onPointerCancel: (_) => _set(false),
    child: AnimatedScale(
      scale: _pressed && !MediaQuery.disableAnimationsOf(context)
          ? widget.scale
          : 1,
      duration: Duration(milliseconds: _pressed ? 90 : 420),
      curve: _pressed ? Curves.easeOut : Curves.easeOutBack,
      child: CustomPaint(
        foregroundPainter: switch (_sparks) {
          final sparks? => _SparkPainter(sparks, _point),
          null => null,
        },
        child: RepaintBoundary(
          key: _picture,
          child: _PressScope(isPressed: _pressed, child: widget.child),
        ),
      ),
    ),
  );
}

class _PressScope extends InheritedWidget {
  const _PressScope({required this.isPressed, required super.child});

  final bool isPressed;

  @override
  bool updateShouldNotify(_PressScope old) => old.isPressed != isPressed;
}

/// Ikon yang miring saat tempatnya ditekan, lalu bergoyang saat dilepas.
class PressTilt extends StatelessWidget {
  const PressTilt({required this.child, super.key});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<_PressScope>();
    if (scope == null || MediaQuery.disableAnimationsOf(context)) return child;
    final isPressed = scope.isPressed;
    final duration = Duration(milliseconds: isPressed ? 110 : 700);
    final curve = isPressed ? Curves.easeOut : Curves.elasticOut;
    return AnimatedRotation(
      turns: isPressed ? -0.035 : 0,
      duration: duration,
      curve: curve,
      child: AnimatedScale(
        scale: isPressed ? 1.14 : 1,
        duration: duration,
        curve: curve,
        child: child,
      ),
    );
  }
}

/// Potongan pola perusahaan yang terlempar dari titik ketukan.
class _SparkPainter extends CustomPainter {
  _SparkPainter(this.animation, this.point) : super(repaint: animation);

  static const _count = 9;

  final Animation<double> animation;
  final Offset point;

  @override
  void paint(Canvas canvas, Size size) {
    if (!animation.isAnimating) return;
    final flight = Curves.easeOutCubic.transform(animation.value);
    final scale = 1 - Curves.easeInCubic.transform(animation.value);
    final colors = [
      AppColors.highlight,
      AppColors.primary,
      AppColors.highlightSoft,
    ];
    for (var i = 0; i < _count; i++) {
      final angle = i / _count * 2 * math.pi + point.dx % 1;
      final distance = 14 + flight * (34 + i * 7 % 23);
      final side = (7 + i % 3 * 2) * scale;
      canvas
        ..save()
        ..translate(
          point.dx + math.cos(angle) * distance,
          point.dy + math.sin(angle) * distance,
        )
        ..rotate(angle + flight * 3);
      final paint = Paint()..color = colors[i % colors.length];
      final box = Rect.fromCenter(
        center: Offset.zero,
        width: side,
        height: side,
      );
      switch (i % 3) {
        case 0:
          canvas.drawRRect(
            RRect.fromRectAndRadius(box, Radius.circular(side * 0.28)),
            paint,
          );
        case 1:
          canvas.drawArc(
            Rect.fromCircle(center: box.topLeft, radius: side),
            0,
            math.pi / 2,
            true,
            paint,
          );
        default:
          canvas.drawPath(
            Path()
              ..moveTo(box.left, box.top)
              ..lineTo(box.right, box.top)
              ..lineTo(box.right, box.bottom)
              ..close(),
            paint,
          );
      }
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_SparkPainter old) =>
      old.animation != animation || old.point != point;
}
