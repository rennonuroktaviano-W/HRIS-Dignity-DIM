import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import 'logo_arc.dart';

/// Kartu biru tua dengan lengkung logo, untuk isi utama halaman.
class NavyCard extends StatelessWidget {
  const NavyCard({required this.children, this.spacing = 6, super.key});

  static const heading = TextStyle(
    fontSize: 26,
    height: 1.25,
    fontWeight: FontWeight.w700,
    letterSpacing: -0.6,
    color: Colors.white,
  );

  final List<Widget> children;
  final double spacing;

  @override
  Widget build(BuildContext context) => ClipRRect(
    borderRadius: BorderRadius.circular(28),
    child: ColoredBox(
      color: AppColors.navy,
      child: Stack(
        children: [
          const Positioned(right: -80, top: -70, child: LogoArc(width: 230)),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(22),
            child: DefaultTextStyle.merge(
              style: const TextStyle(
                color: Colors.white,
                fontSize: 15,
                height: 1.45,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: spacing,
                children: children,
              ),
            ),
          ),
        ],
      ),
    ),
  );
}
