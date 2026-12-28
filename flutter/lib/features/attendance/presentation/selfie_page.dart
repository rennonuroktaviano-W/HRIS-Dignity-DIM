import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../services/device_problem.dart';
import '../../../services/selfie_camera.dart';
import '../../../shared/widgets/press_scale.dart';
import '../../../shared/widgets/app_page.dart';
import '../domain/attendance_proof.dart';
import 'selfie_review_page.dart';
import 'widgets/device_problem_view.dart';

/// Langkah kedua absen: selfie memakai kamera depan.
class SelfiePage extends StatefulWidget {
  const SelfiePage({required this.location, this.outside, super.key});

  final LocationCheck location;
  final OutsideWork? outside;

  @override
  State<SelfiePage> createState() => _SelfiePageState();
}

class _SelfiePageState extends State<SelfiePage> with WidgetsBindingObserver {
  SelfieCamera? _camera;
  bool _ready = false;
  bool _busy = false;
  DeviceProblem? _problem;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _start();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _camera?.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    // Kamera dilepas saat aplikasi tidak terlihat.
    if (state == AppLifecycleState.paused) {
      _stop();
    } else if (state == AppLifecycleState.resumed &&
        _camera == null &&
        (ModalRoute.of(context)?.isCurrent ?? false)) {
      _start();
    }
  }

  Future<void> _start() async {
    final camera = AppStateScope.read(context).createCamera();
    _camera = camera;
    DeviceProblem? problem;
    try {
      await camera.start();
    } on DeviceException catch (error) {
      problem = error.problem;
    }
    // Halaman bisa sudah ditutup atau kamera sudah diganti.
    if (!mounted || _camera != camera) {
      await camera.dispose();
      return;
    }
    if (problem != null) {
      _camera = null;
      await camera.dispose();
      if (!mounted) return;
    }
    setState(() {
      _problem = problem;
      _ready = problem == null;
    });
  }

  void _stop() {
    final camera = _camera;
    if (camera == null) return;
    setState(() {
      _camera = null;
      _ready = false;
    });
    camera.dispose();
  }

  void _retry() {
    setState(() => _problem = null);
    _start();
  }

  Future<void> _take() async {
    if (_busy || !_ready) return;
    setState(() => _busy = true);
    unawaited(HapticFeedback.mediumImpact());
    try {
      final photo = await _camera!.takePhoto();
      if (!mounted) return;
      final state = AppStateScope.read(context);
      final proof = AttendanceProof(
        location: widget.location,
        photo: photo,
        takenAt: state.now,
        outside: widget.outside,
      );
      _stop();
      await Navigator.of(context).push(
        AppRoutes.open<void>(
          SelfieReviewPage(proof: proof, isCheckOut: state.checkIn != null),
        ),
      );
      // Kembali dari halaman periksa berarti foto diulang.
      if (mounted && _camera == null) unawaited(_start());
    } on DeviceException catch (error) {
      if (!mounted) return;
      _stop();
      setState(() => _problem = error.problem);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_problem case final problem?) {
      return DeviceProblemView(problem: problem, onRetry: _retry);
    }
    return AnnotatedRegion(
      value: SystemUiOverlayStyle.light,
      child: Scaffold(
        backgroundColor: AppColors.deep,
        body: SafeArea(
          minimum: const EdgeInsets.all(22),
          child: Column(
            children: [
              Row(
                spacing: 12,
                children: [
                  const AppBackButton(),
                  Expanded(
                    child: Text(
                      'Pas wajah di dalam bingkai',
                      style: AppText.title.copyWith(
                        fontSize: 20,
                        color: Colors.white,
                      ),
                    ),
                  ),
                ],
              ),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 24),
                  child: FittedBox(
                    child: _CameraFrame(
                      busy: _busy,
                      child: _ready ? _camera!.buildPreview() : null,
                    ),
                  ),
                ),
              ),
              _ShutterButton(enabled: _ready && !_busy, onPressed: _take),
              const SizedBox(height: 12),
            ],
          ),
        ),
      ),
    );
  }
}

class _CameraFrame extends StatelessWidget {
  const _CameraFrame({required this.busy, required this.child});

  final bool busy;
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final duration = Duration(
      milliseconds: MediaQuery.disableAnimationsOf(context) ? 0 : 450,
    );
    return AnimatedContainer(
      duration: duration,
      curve: Curves.easeOutBack,
      width: 322,
      height: 402,
      padding: const EdgeInsets.all(11),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(161),
        border: Border.all(
          color: child == null ? AppColors.primary : AppColors.highlight,
          width: 5,
        ),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(145),
        child: Stack(
          fit: StackFit.expand,
          children: [
            ColoredBox(color: AppColors.deepLight),
            if (child case final preview?)
              preview
            else
              const Center(
                child: Text(
                  'Menyalakan kamera',
                  style: TextStyle(color: Colors.white, fontSize: 16),
                ),
              ),
            // Kilatan putih saat foto diambil.
            IgnorePointer(
              child: AnimatedOpacity(
                opacity: busy ? 0.85 : 0,
                duration: duration,
                child: const ColoredBox(color: Colors.white),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ShutterButton extends StatelessWidget {
  const _ShutterButton({required this.enabled, required this.onPressed});

  final bool enabled;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => PressScale(
    scale: 0.86,
    radius: 44,
    isEnabled: enabled,
    child: Tooltip(
      message: 'Ambil foto',
      child: Semantics(
        button: true,
        enabled: enabled,
        child: Container(
          width: 88,
          height: 88,
          padding: const EdgeInsets.all(6),
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            border: Border.all(color: Colors.white, width: 5),
          ),
          child: Material(
            color: enabled ? AppColors.highlight : AppColors.deepLight,
            shape: const CircleBorder(),
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: enabled ? onPressed : null,
              child: const Icon(
                Icons.photo_camera_outlined,
                size: 30,
                color: AppColors.text,
              ),
            ),
          ),
        ),
      ),
    ),
  );
}
