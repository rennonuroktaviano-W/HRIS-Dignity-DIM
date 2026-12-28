import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import 'press_scale.dart';

/// Tombol yang digeser sampai ujung supaya tidak tersentuh tanpa sengaja.
///
/// Ketukan juga diterima untuk pengguna pembaca layar, papan ketik, dan tetikus.
class SlideButton extends StatefulWidget {
  const SlideButton({
    required this.label,
    required this.onConfirmed,
    this.isBright = true,
    super.key,
  });

  final String label;

  /// Gagang kembali ke awal setelah ini selesai.
  final Future<void> Function() onConfirmed;

  /// Gagang memakai warna penanda, bukan putih.
  final bool isBright;

  @override
  State<SlideButton> createState() => _SlideButtonState();
}

class _SlideButtonState extends State<SlideButton>
    with TickerProviderStateMixin {
  static const _height = 68.0;
  static const _knob = 56.0;
  static const _inset = 6.0;

  late final _slide = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 260),
  );
  late final _hint = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1100),
  );
  bool _busy = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _hint.value = 0;
    } else if (!_hint.isAnimating) {
      _hint.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _slide.dispose();
    _hint.dispose();
    super.dispose();
  }

  Future<void> _confirm() async {
    if (_busy) return;
    _busy = true;
    try {
      await _slide.animateTo(1, curve: Curves.easeOut);
      if (!mounted) return;
      TapOrigin.mark(context, radius: _height / 2, color: AppColors.deepLight);
      await widget.onConfirmed();
    } finally {
      _busy = false;
      if (mounted) await _slide.animateBack(0, curve: Curves.easeOutCubic);
    }
  }

  void _release(DragEndDetails details) {
    if (_busy) return;
    if (_slide.value > 0.7 || (details.primaryVelocity ?? 0) > 900) {
      _confirm();
    } else {
      _slide.animateBack(0, curve: Curves.easeOutCubic);
    }
  }

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    label: widget.label,
    onTap: _confirm,
    excludeSemantics: true,
    child: LayoutBuilder(
      builder: (_, constraints) {
        final travel = constraints.maxWidth - _knob - _inset * 2;
        return FocusableActionDetector(
          mouseCursor: SystemMouseCursors.click,
          actions: {
            ActivateIntent: CallbackAction<ActivateIntent>(
              onInvoke: (_) => _confirm(),
            ),
          },
          child: GestureDetector(
            onTap: _confirm,
            onHorizontalDragUpdate: (details) {
              if (!_busy) _slide.value += details.delta.dx / travel;
            },
            onHorizontalDragEnd: _release,
            child: Container(
              height: _height,
              padding: const EdgeInsets.all(_inset),
              decoration: ShapeDecoration(
                color: AppColors.deepLight,
                shape: const StadiumBorder(),
              ),
              child: AnimatedBuilder(
                animation: Listenable.merge([_slide, _hint]),
                builder: (_, _) => Stack(
                  children: [
                    Positioned.fill(
                      left: _knob + 6,
                      right: 14,
                      child: Opacity(
                        opacity: (1 - _slide.value * 1.6).clamp(0, 1),
                        child: Center(
                          child: Text(
                            widget.label,
                            maxLines: 2,
                            textAlign: TextAlign.center,
                            textScaler: MediaQuery.textScalerOf(context)
                                .clamp(maxScaleFactor: 1.2),
                            style: const TextStyle(
                              fontSize: 16,
                              height: 1.2,
                              fontWeight: FontWeight.w700,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                    ),
                    Positioned(
                      left: travel * _slide.value,
                      child: Container(
                        width: _knob,
                        height: _knob,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: widget.isBright
                              ? AppColors.highlight
                              : Colors.white,
                        ),
                        child: Transform.translate(
                          offset: Offset(
                            Curves.easeInOut.transform(_hint.value) * 5 - 1,
                            0,
                          ),
                          child: const Icon(
                            Icons.keyboard_double_arrow_right_rounded,
                            size: 28,
                            color: AppColors.text,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        );
      },
    ),
  );
}
