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
      patternSeed: 23,
      isPatternQuiet: true,
      header: SizedBox(
        height: MediaQuery.sizeOf(context).height * 0.42,
        child: Stack(
          children: [
            Positioned(
              left: 22,
              top: MediaQuery.paddingOf(context).top + 20,
              child: const AppBackButton(),
            ),
            Align(
              alignment: const Alignment(0, 0.45),
              child: Entrance(
                index: 1,
                child: Container(
                  width: 112,
                  height: 112,
                  decoration: BoxDecoration(
                    color: AppColors.highlight,
                    borderRadius: BorderRadius.circular(36),
                  ),
                  child: Icon(
                    _isCamera
                        ? Icons.photo_camera_outlined
                        : Icons.location_on_outlined,
                    size: 56,
                    color: AppColors.text,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
      sheet: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            liveRegion: true,
            child: Text(
              problem.title,
              style: AppText.title.copyWith(fontSize: 26),
            ),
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
            tone: canOpenSettings ? ButtonTone.soft : ButtonTone.primary,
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
