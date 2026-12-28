import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../../../../app/app_state.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../services/device_problem.dart';
import '../../../../shared/widgets/app_button.dart';
import '../../../../shared/widgets/app_page.dart';
import '../../../../shared/widgets/entrance.dart';
import '../../../../shared/widgets/info_row.dart';
import '../../../../shared/widgets/logo_arc.dart';

/// Penjelasan saat lokasi atau kamera belum bisa dipakai.
class DeviceProblemView extends StatelessWidget {
  const DeviceProblemView({
    required this.problem,
    required this.onRetry,
    super.key,
  });

  final DeviceProblem problem;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    // Browser tidak mengizinkan halaman web membuka pengaturan izin.
    final canOpenSettings = problem.canOpenSettings && !kIsWeb;
    return SheetPage(
      background: AppColors.orange,
      header: ClipRect(
        child: SizedBox(
          height: MediaQuery.sizeOf(context).height * 0.52,
          child: Stack(
            children: [
              const Positioned(
                left: -65,
                top: 106,
                child: LogoArc(
                  width: 520,
                  swoosh: Colors.white,
                  stem: Color(0xFFFFD48A),
                  bowl: Color(0xFFF39A0B),
                ),
              ),
              Positioned(
                left: 24,
                top: MediaQuery.paddingOf(context).top + 24,
                child: const AppBackButton(),
              ),
              Align(
                alignment: const Alignment(0.1, 0.55),
                child: Entrance(
                  index: 1,
                  child: Transform.rotate(
                    angle: -0.1,
                    child: Container(
                      width: 110,
                      height: 110,
                      decoration: BoxDecoration(
                        color: AppColors.navy,
                        borderRadius: BorderRadius.circular(36),
                      ),
                      child: Icon(
                        _isCamera
                            ? Icons.photo_camera_outlined
                            : Icons.location_on_outlined,
                        size: 56,
                        color: Colors.white,
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
      sheet: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            liveRegion: true,
            child: Text(problem.title, style: AppText.title),
          ),
          const SizedBox(height: 8),
          Text(
            problem.canOpenSettings && kIsWeb
                ? '${problem.description} Atur izinnya di browser, lalu coba '
                      'lagi.'
                : problem.description,
            style: const TextStyle(
              fontSize: 16,
              height: 1.5,
              color: AppColors.muted,
            ),
          ),
          const SizedBox(height: 18),
          if (_isCamera)
            const InfoRow(
              icon: Icons.photo_camera_outlined,
              title: 'Kamera',
              subtitle: 'Mengambil selfie sebagai bukti absen',
            )
          else
            const InfoRow(
              icon: Icons.location_on_outlined,
              title: 'Lokasi',
              subtitle: 'Memastikan tempat kamu absen',
            ),
          const Spacer(),
          const SizedBox(height: 20),
          if (canOpenSettings) ...[
            AppButton(
              label: 'Buka pengaturan',
              onPressed: () =>
                  AppStateScope.read(context).locationService
                      .openSettings(problem),
            ),
            const SizedBox(height: 10),
          ],
          AppButton(
            label: 'Coba lagi',
            color: canOpenSettings ? AppColors.field : AppColors.brand,
            foreground: canOpenSettings ? AppColors.navy : Colors.white,
            onPressed: onRetry,
          ),
        ],
      ),
    );
  }

  bool get _isCamera =>
      problem == DeviceProblem.cameraDenied ||
      problem == DeviceProblem.cameraUnavailable;
}
