import 'package:flutter/material.dart';

/// Angka yang menghitung naik dari nol saat pertama tampil.
class CountUp extends StatelessWidget {
  const CountUp({required this.value, required this.style, super.key});

  final int value;
  final TextStyle style;

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.disableAnimationsOf(context);
    return TweenAnimationBuilder(
      tween: IntTween(begin: still ? value : 0, end: value),
      duration: Duration(milliseconds: still ? 0 : 900),
      curve: Curves.easeOutCubic,
      builder: (_, current, _) =>
          Text('$current', semanticsLabel: '$value', style: style),
    );
  }
}
