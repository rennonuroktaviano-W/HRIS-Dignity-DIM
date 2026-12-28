import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import 'brand_pattern.dart';
import 'company_logo.dart';
import 'person_avatar.dart';

/// Tumpukan kartu karyawan yang mengambang, miring saat digeser, dan berputar
/// setiap kali [turns] berubah. Setengah putaran menampilkan [back].
class EmployeeCard extends StatefulWidget {
  const EmployeeCard({
    required this.name,
    required this.caption,
    required this.heading,
    this.picture,
    this.isBright = false,
    this.logo,
    this.turns = 0,
    this.fanned = false,
    this.back,
    this.onTap,
    super.key,
  });

  final String name;
  final ImageProvider? picture;

  /// Tulisan kecil di bawah nama.
  final String caption;

  /// Tulisan di pojok kiri atas.
  final String heading;

  /// Memakai warna penanda, untuk kartu di atas latar gelap.
  final bool isBright;

  /// Logo perusahaan di pojok kartu.
  final Uint8List? logo;
  final double turns;
  final bool fanned;
  final Widget? back;
  final VoidCallback? onTap;

  @override
  State<EmployeeCard> createState() => _EmployeeCardState();
}

class _EmployeeCardState extends State<EmployeeCard>
    with TickerProviderStateMixin {
  static const _size = Size(320, 196);
  static const _radius = 30.0;

  late final _float = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 4),
    value: 0.5,
  );
  late final _tilt = AnimationController.unbounded(vsync: this, value: 0);
  bool _still = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _still = MediaQuery.disableAnimationsOf(context);
    if (_still) {
      _float
        ..stop()
        ..value = 0.5;
    } else if (!_float.isAnimating) {
      _float.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _float.dispose();
    _tilt.dispose();
    super.dispose();
  }

  void _release([DragEndDetails? _]) => _tilt.animateWith(
    SpringSimulation(
      const SpringDescription(mass: 1, stiffness: 170, damping: 9),
      _tilt.value,
      0,
      0,
    ),
  );

  @override
  Widget build(BuildContext context) {
    final duration = Duration(milliseconds: _still ? 0 : 750);
    // Kartu berukuran tetap, jadi tulisannya hanya boleh membesar sedikit.
    return MediaQuery.withClampedTextScaling(
      maxScaleFactor: 1.15,
      child: Center(
        child: FittedBox(
          fit: BoxFit.scaleDown,
          child: SizedBox.fromSize(
            size: _size,
            child: GestureDetector(
              onTap: widget.onTap,
              onHorizontalDragUpdate: _still
                  ? null
                  : (details) => _tilt.value = (_tilt.value + details.delta.dx)
                        .clamp(-110, 110),
              onHorizontalDragEnd: _still ? null : _release,
              onHorizontalDragCancel: _still ? null : _release,
              child: Stack(
                clipBehavior: Clip.none,
                fit: StackFit.expand,
                children: [
                  _layer(AppColors.primary, -9, -3.5, const Offset(-.03, .05)),
                  _layer(
                    widget.isBright ? Colors.white : AppColors.highlight,
                    7,
                    3,
                    const Offset(.03, .03),
                  ),
                  TweenAnimationBuilder(
                    tween: Tween<double>(end: widget.turns),
                    duration: duration,
                    curve: Curves.easeOutBack,
                    builder: (_, turns, _) => AnimatedBuilder(
                      animation: Listenable.merge([_float, _tilt]),
                      builder: (_, _) => _card(turns),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _layer(Color color, double fan, double rest, Offset shift) {
    final duration = Duration(milliseconds: _still ? 0 : 650);
    return AnimatedSlide(
      offset: widget.fanned ? shift : Offset.zero,
      duration: duration,
      curve: Curves.easeOutBack,
      child: AnimatedRotation(
        turns: (widget.fanned ? fan : rest) / 360,
        duration: duration,
        curve: Curves.easeOutBack,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(_radius),
          ),
        ),
      ),
    );
  }

  Widget _card(double turns) {
    final wave = Curves.easeInOut.transform(_float.value) * 2 - 1;
    final angle = turns * 2 * math.pi + _tilt.value * 0.007;
    final showBack = math.cos(angle) < 0;
    final face = showBack
        ? Transform.flip(flipX: true, child: _back())
        : _front();
    return Transform(
      alignment: Alignment.center,
      transform: Matrix4.identity()
        ..setEntry(3, 2, 0.0012)
        ..translateByDouble(0, _still ? 0 : wave * 4, 0, 1)
        ..rotateZ(_still ? 0 : wave * 0.017)
        ..rotateY(angle),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(_radius),
        child: face,
      ),
    );
  }

  Widget _front() {
    final isBright = widget.isBright;
    final foreground = isBright ? AppColors.text : Colors.white;
    return ColoredBox(
      color: isBright ? AppColors.highlight : AppColors.deep,
      child: Stack(
        children: [
          if (!isBright)
            const Positioned(
              right: 0,
              top: 0,
              bottom: 0,
              width: 98,
              child: BrandPattern(seed: 41, tile: 49),
            ),
          if (widget.logo case final logo?)
            Positioned(
              right: 16,
              top: 16,
              child: CompanyLogo(bytes: logo, size: 46),
            ),
          Positioned(
            left: 20,
            top: 20,
            right: 104,
            child: Text(
              widget.heading,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 14,
                height: 1.35,
                fontWeight: FontWeight.w600,
                color: foreground,
              ),
            ),
          ),
          Positioned(
            left: 20,
            right: isBright ? 20 : 106,
            bottom: 20,
            child: Row(
              spacing: 14,
              children: [
                PersonAvatar(
                  name: widget.name,
                  picture: widget.picture,
                  size: 66,
                ),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        widget.name,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: AppText.title.copyWith(
                          fontSize: 22,
                          height: 1.15,
                          color: foreground,
                        ),
                      ),
                      Text(
                        widget.caption,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 14,
                          height: 1.5,
                          fontWeight: FontWeight.w500,
                          color: isBright ? AppColors.text : AppColors.onDeep,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _back() => ColoredBox(
    color: widget.isBright ? AppColors.deep : AppColors.highlight,
    child: SizedBox.expand(
      child: Padding(
        padding: const EdgeInsets.all(22),
        child: DefaultTextStyle.merge(
          style: TextStyle(
            color: widget.isBright ? Colors.white : AppColors.text,
          ),
          child: widget.back ?? const SizedBox(),
        ),
      ),
    ),
  );
}
