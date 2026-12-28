import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../app/app_routes.dart';
import '../../../app/app_state.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_theme.dart';
import '../../../services/api_client.dart';
import '../../../services/device_problem.dart';
import '../../../shared/widgets/app_button.dart';
import '../../../shared/widgets/app_page.dart';
import '../../../shared/widgets/entrance.dart';
import '../../../shared/widgets/info_row.dart';
import '../../../shared/widgets/message.dart';
import '../domain/attendance_proof.dart';
import 'outside_form_page.dart';
import 'selfie_page.dart';
import 'widgets/device_problem_view.dart';
import 'widgets/location_radar.dart';

/// Langkah pertama absen: memastikan lokasi karyawan.
class LocationCheckPage extends StatefulWidget {
  const LocationCheckPage({super.key});

  @override
  State<LocationCheckPage> createState() => _LocationCheckPageState();
}

class _LocationCheckPageState extends State<LocationCheckPage> {
  LocationCheck? _check;
  DeviceProblem? _problem;

  @override
  void initState() {
    super.initState();
    _locate();
  }

  Future<void> _locate() async {
    LocationCheck? check;
    DeviceProblem? problem;
    try {
      check = await AppStateScope.read(context).checkLocation();
    } on DeviceException catch (error) {
      problem = error.problem;
    } on ApiException catch (error) {
      if (!mounted || error.isSessionEnded) return;
      showApiError(context, error);
      if (ModalRoute.of(context)?.isCurrent ?? false) {
        Navigator.of(context).pop();
      }
      return;
    }
    if (!mounted) return;
    setState(() {
      _check = check;
      _problem = problem;
    });
  }

  void _retry() {
    setState(() {
      _check = null;
      _problem = null;
    });
    _locate();
  }

  void _open(Widget page) =>
      Navigator.of(context).push(AppRoutes.slide<void>(page));

  @override
  Widget build(BuildContext context) {
    if (_problem case final problem?) {
      return DeviceProblemView(problem: problem, onRetry: _retry);
    }
    final check = _check;
    final state = check == null
        ? RadarState.searching
        : check.isInside
        ? RadarState.inside
        : RadarState.outside;
    final isOutside = state == RadarState.outside;
    return SheetPage(
      background: isOutside ? const Color(0xFFE9F1FE) : AppColors.brand,
      overlayStyle: isOutside
          ? SystemUiOverlayStyle.dark
          : SystemUiOverlayStyle.light,
      header: ClipRect(
        child: SizedBox(
          height: MediaQuery.sizeOf(context).height * 0.56,
          child: Stack(
            children: [
              Positioned.fill(top: 40, child: LocationRadar(state: state)),
              Positioned(
                left: 24,
                top: MediaQuery.paddingOf(context).top + 24,
                child: const AppBackButton(),
              ),
            ],
          ),
        ),
      ),
      sheet: Entrance(
        key: ValueKey(state),
        child: check == null ? const _Searching() : _result(check),
      ),
    );
  }

  Widget _result(LocationCheck check) {
    final canWorkOutside = AppStateScope.of(context).employee.canWorkOutside;
    final radius = check.radius.round();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _Message(
          title: check.isInside
              ? 'Kamu di area kantor'
              : 'Kamu di luar area kantor',
          description: check.isInside
              ? 'Lokasi sudah sesuai. Lanjut foto selfie untuk absen.'
              : canWorkOutside
              ? 'Absen kantor bisa dipakai sampai $radius meter dari titik '
                    'kantor.'
              : 'Absen luar kantor belum diizinkan untukmu. Mendekat ke '
                    'kantor atau hubungi HR.',
        ),
        const SizedBox(height: 18),
        InfoRow(
          icon: Icons.apartment_rounded,
          title: check.officeName,
          subtitle: '${_distance(check.distance)} dari titik kantor',
        ),
        const Spacer(),
        const SizedBox(height: 20),
        if (check.isInside)
          AppButton(
            label: 'Ambil selfie',
            onPressed: () => _open(SelfiePage(location: check)),
          )
        else
          AppButton(label: 'Cek lokasi lagi', onPressed: _retry),
        if (!check.isInside && canWorkOutside) ...[
          const SizedBox(height: 10),
          AppButton(
            label: 'Absen dari luar kantor',
            color: AppColors.field,
            foreground: AppColors.navy,
            onPressed: () => _open(OutsideFormPage(location: check)),
          ),
        ],
      ],
    );
  }

  String _distance(double meters) => meters < 1000
      ? '${meters.round()} meter'
      : '${(meters / 1000).toStringAsFixed(1).replaceAll('.', ',')} km';
}

class _Message extends StatelessWidget {
  const _Message({required this.title, required this.description});

  final String title;
  final String description;

  @override
  Widget build(BuildContext context) => Semantics(
    liveRegion: true,
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 8,
      children: [
        Text(title, style: AppText.title),
        Text(
          description,
          style: const TextStyle(
            fontSize: 16,
            height: 1.5,
            color: AppColors.muted,
          ),
        ),
      ],
    ),
  );
}

class _Searching extends StatelessWidget {
  const _Searching();

  @override
  Widget build(BuildContext context) => const Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      _Message(
        title: 'Mencari lokasimu',
        description: 'Izinkan akses lokasi kalau perangkatmu bertanya.',
      ),
    ],
  );
}
