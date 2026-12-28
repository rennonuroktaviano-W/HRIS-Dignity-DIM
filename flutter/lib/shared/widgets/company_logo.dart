import 'dart:typed_data';

import 'package:flutter/material.dart';

/// Logo perusahaan di atas kotak putih.
class CompanyLogo extends StatelessWidget {
  const CompanyLogo({required this.bytes, this.size = 48, super.key});

  final Uint8List bytes;
  final double size;

  @override
  Widget build(BuildContext context) => Container(
    width: size,
    height: size,
    padding: EdgeInsets.all(size * 0.1),
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(size * 0.28),
    ),
    child: Image.memory(
      bytes,
      fit: BoxFit.contain,
      gaplessPlayback: true,
      semanticLabel: 'Logo perusahaan',
      errorBuilder: (_, _, _) => const SizedBox(),
    ),
  );
}
