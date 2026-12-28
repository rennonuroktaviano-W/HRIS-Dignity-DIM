import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../services/api_client.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/info_row.dart';
import '../../../shared/widgets/message.dart';
import '../domain/attendance_proof.dart';
import 'outside_sent_page.dart';

/// Langkah terakhir absen: memeriksa foto, jam, dan tempat.
class SelfieReviewPage extends StatefulWidget {
  const SelfieReviewPage({
    required this.proof,
    required this.isCheckOut,
    super.key,
  });

  final AttendanceProof proof;
  final bool isCheckOut;

  @override
  State<SelfieReviewPage> createState() => _SelfieReviewPageState();
}

class _SelfieReviewPageState extends State<SelfieReviewPage> {
  bool _sending = false;

  Future<void> _submit(BuildContext context) async {
    if (_sending) return;
    final proof = widget.proof;
    final state = AppStateScope.read(context);
    final navigator = Navigator.of(context);
    if (proof.location.isExpired(state.now)) {
      showMessage(context, 'Waktu absen habis. Ulangi dari awal, ya.');
      navigator.popUntil((route) => route.isFirst);
      return;
    }
    setState(() => _sending = true);
    try {
      await state.recordAttendance(proof);
    } on ApiException catch (error) {
      if (!context.mounted) return;
      setState(() => _sending = false);
      showApiError(context, error);
      // Absennya ternyata sudah tercatat, misalnya saat koneksi terputus.
      if (error.code == 'already_recorded') {
        await state.refreshQuietly();
        navigator.popUntil((route) => route.isFirst);
      }
      return;
    }
    unawaited(HapticFeedback.mediumImpact());
    if (!context.mounted) return;
    if (proof.outside == null) {
      navigator.popUntil((route) => route.isFirst);
    } else {
      navigator.pushAndRemoveUntil(
        AppRoutes.reveal<void>(
          context,
          OutsideSentPage(proof: proof, isCheckOut: widget.isCheckOut),
        ),
        (route) => route.isFirst,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final proof = widget.proof;
    final isCheckOut = widget.isCheckOut;
    final outside = proof.outside;
    final location = proof.location;
    return AppPage(
      title: 'Periksa selfie',
      showBack: true,
      bottom: Row(
        spacing: 10,
        children: [
          Expanded(
            flex: 5,
            child: AppButton(
              label: 'Ulangi',
              color: AppColors.segment,
              foreground: AppColors.text,
              onPressed: () {
                if (!_sending) Navigator.of(context).pop();
              },
            ),
          ),
          Expanded(
            flex: 8,
            child: Builder(
              builder: (context) => AppButton(
                label: 'Kirim absen',
                isBusy: _sending,
                onPressed: () => _submit(context),
              ),
            ),
          ),
        ],
      ),
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 14),
          child: Center(child: _PhotoStack(photo: proof.photo)),
        ),
        DecoratedBox(
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(20),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              spacing: 14,
              children: [
                InfoRow(
                  icon: Icons.schedule_rounded,
                  title:
                      'Absen ${isCheckOut ? 'pulang' : 'masuk'}, '
                      '${formatTime(proof.takenAt)}',
                  subtitle: formatDayDate(proof.takenAt),
                ),
                if (outside == null)
                  InfoRow(
                    icon: Icons.location_on_outlined,
                    title: location.officeName,
                    subtitle:
                        '${location.distance.round()} meter dari titik kantor',
                  )
                else
                  InfoRow(
                    icon: outside.type == OutsideWorkType.field
                        ? Icons.work_outline_rounded
                        : Icons.home_outlined,
                    title: outside.type.label,
                    subtitle: outside.summary,
                  ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _PhotoStack extends StatelessWidget {
  const _PhotoStack({required this.photo});

  final Uint8List photo;

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.disableAnimationsOf(context);
    return ConstrainedBox(
      constraints: const BoxConstraints(maxWidth: 286),
      child: AspectRatio(
        aspectRatio: 286 / 362,
        child: TweenAnimationBuilder(
          tween: Tween<double>(begin: still ? 1 : 0, end: 1),
          duration: const Duration(milliseconds: 900),
          curve: Curves.easeOutBack,
          builder: (_, value, child) => Stack(
            fit: StackFit.expand,
            children: [
              _back(AppColors.steel, -5 * value),
              _back(AppColors.silver, 4 * value),
              child!,
            ],
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(30),
            child: Image.memory(
              photo,
              fit: BoxFit.cover,
              gaplessPlayback: true,
              semanticLabel: 'Foto selfie kamu',
            ),
          ),
        ),
      ),
    );
  }

  Widget _back(Color color, double degrees) => Transform.rotate(
    angle: degrees * math.pi / 180,
    child: DecoratedBox(
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(30),
      ),
    ),
  );
}
