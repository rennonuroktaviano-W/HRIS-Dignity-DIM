import 'package:flutter/material.dart';

/// Memunculkan isi dari bawah. [index] menentukan urutan munculnya.
class Entrance extends StatefulWidget {
  const Entrance({required this.child, this.index = 0, super.key});

  final Widget child;
  final int index;

  @override
  State<Entrance> createState() => _EntranceState();
}

class _EntranceState extends State<Entrance>
    with SingleTickerProviderStateMixin {
  static const _length = 380;
  static const _step = 40;
  static const _maxIndex = 8;

  late final int _delay = widget.index.clamp(0, _maxIndex) * _step;
  late final _controller = AnimationController(
    vsync: this,
    duration: Duration(milliseconds: _delay + _length),
  );
  late final _start = _delay / (_delay + _length);
  late final _opacity = CurvedAnimation(
    parent: _controller,
    curve: Interval(_start, 1, curve: Curves.easeOut),
  );
  late final _offset = CurvedAnimation(
    parent: _controller,
    curve: Interval(_start, 1, curve: Curves.easeOutBack),
  );
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    if (MediaQuery.disableAnimationsOf(context)) {
      _controller.value = 1;
    } else {
      _controller.forward();
    }
  }

  @override
  void dispose() {
    _opacity.dispose();
    _offset.dispose();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => FadeTransition(
    opacity: _opacity,
    child: AnimatedBuilder(
      animation: _offset,
      builder: (_, child) => Transform.translate(
        offset: Offset(0, 24 * (1 - _offset.value)),
        child: child,
      ),
      child: widget.child,
    ),
  );
}
