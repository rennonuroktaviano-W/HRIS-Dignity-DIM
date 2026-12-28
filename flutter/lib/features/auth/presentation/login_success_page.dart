import 'package:flutter/material.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/entrance.dart';
import '../../../shared/widgets/glass.dart';
import '../../../shared/widgets/logo_arc.dart';
import '../../home/presentation/home_shell.dart';

class LoginSuccessPage extends StatelessWidget {
  const LoginSuccessPage({super.key});

  @override
  Widget build(BuildContext context) {
    final employee = AppStateScope.of(context).employee;
    return Scaffold(
      body: GlassBackdrop(
        child: Stack(
          clipBehavior: Clip.hardEdge,
          children: [
            const Positioned(
              left: -150,
              bottom: -60,
              child: LogoArc(
                width: 560,
                blur: 22,
                swoosh: AppColors.silver,
                stem: AppColors.navyBright,
                bowl: AppColors.navyLight,
              ),
            ),
            SafeArea(
              minimum: const EdgeInsets.fromLTRB(24, 24, 24, 24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Expanded(
                    child: SingleChildScrollView(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        spacing: 22,
                        children: [
                          const SizedBox(height: 40),
                          const AnimatedCheck(),
                          Entrance(
                            index: 3,
                            child: Text(
                              'Halo, ${employee.firstName}',
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: AppText.display.copyWith(fontSize: 46),
                            ),
                          ),
                          Entrance(
                            index: 4,
                            child: Text(
                              'Kamu masuk sebagai karyawan '
                              '${employee.companyCode}.',
                              style: const TextStyle(fontSize: 17, height: 1.5),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  Entrance(
                    index: 6,
                    child: Builder(
                      builder: (context) => AppButton(
                        label: 'Buka beranda',
                        onPressed: () => Navigator.of(context).pushReplacement(
                          AppRoutes.reveal<void>(context, const HomeShell()),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Lingkaran putih dengan centang yang digambar perlahan.
class AnimatedCheck extends StatelessWidget {
  const AnimatedCheck({super.key});

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.disableAnimationsOf(context);
    return TweenAnimationBuilder(
      tween: Tween<double>(begin: still ? 1 : 0, end: 1),
      duration: const Duration(milliseconds: 1000),
      builder: (_, value, _) => Transform.scale(
        scale: const Interval(
          0.2,
          0.65,
          curve: Curves.easeOutBack,
        ).transform(value),
        child: CustomPaint(
          size: const Size.square(120),
          painter: _CheckPainter(
            const Interval(0.55, 1, curve: Curves.easeOut).transform(value),
          ),
        ),
      ),
    );
  }
}

class _CheckPainter extends CustomPainter {
  const _CheckPainter(this.progress);

  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawCircle(
      size.center(Offset.zero),
      size.width / 2,
      Paint()..color = AppColors.accent,
    );
    final path = Path()
      ..moveTo(size.width * .31, size.height * .51)
      ..lineTo(size.width * .44, size.height * .64)
      ..lineTo(size.width * .70, size.height * .37);
    final metric = path.computeMetrics().first;
    canvas.drawPath(
      metric.extractPath(0, metric.length * progress),
      Paint()
        ..color = AppColors.ink
        ..style = PaintingStyle.stroke
        ..strokeWidth = 9
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_CheckPainter old) => old.progress != progress;
}
