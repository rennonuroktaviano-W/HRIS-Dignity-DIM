import 'dart:math';

import 'package:flutter/material.dart';

import '../../../../core/theme/app_colors.dart';
import '../../domain/attendance_proof.dart';
import 'location_radar.dart';
import 'map_frame_device.dart'
    if (dart.library.js_interop) 'map_frame_web.dart';

/// Google Maps dengan lingkaran area absen dan posisi karyawan.
///
/// Petanya tidak bisa digeser, karena lingkarannya digambar di atasnya.
/// Selama peta belum termuat, yang tampil adalah [LocationRadar].
class OfficeMap extends StatefulWidget {
  const OfficeMap({required this.check, required this.office, super.key});

  final LocationCheck check;
  final MapPoint office;

  @override
  State<OfficeMap> createState() => _OfficeMapState();
}

class _OfficeMapState extends State<OfficeMap> {
  /// Jari-jari lingkaran paling besar, supaya muat di HP yang sempit.
  static const _maxPixels = 125.0;

  /// Lebar satu piksel Google Maps di khatulistiwa pada zoom 0, dalam meter.
  static const _metersPerPixel = 156543.03392;
  static const _metersPerDegree = 111320;

  bool _isLoaded = false;

  @override
  Widget build(BuildContext context) {
    final LocationCheck(:fix, :radius, :officeName) = widget.check;
    final office = widget.office;
    final narrowing = cos(office.latitude * pi / 180);
    final width = _metersPerPixel * narrowing;
    final zoom = (log(width * _maxPixels / radius) / ln2).floor().clamp(3, 20);
    final pixelsPerMeter = pow(2, zoom) / width;
    final person = Offset(
      (fix.longitude - office.longitude) * _metersPerDegree * narrowing,
      (office.latitude - fix.latitude) * _metersPerDegree,
    );
    return Semantics(
      label: 'Peta $officeName, area absen ${radius.round()} meter',
      child: Stack(
        fit: StackFit.expand,
        children: [
          IgnorePointer(
            child: MapFrame(
              url: Uri.https('www.google.com', '/maps', {
                'q': '${office.latitude},${office.longitude}',
                'z': '$zoom',
                'hl': 'id',
                'output': 'embed',
              }),
              onLoaded: () {
                if (mounted) setState(() => _isLoaded = true);
              },
            ),
          ),
          if (_isLoaded) ...[
            Center(child: _Area(size: 2 * radius * pixelsPerMeter)),
            Center(
              child: Transform.translate(
                offset: person * pixelsPerMeter.toDouble(),
                child: const _Person(),
              ),
            ),
          ] else
            ColoredBox(
              color: AppColors.tint,
              child: const Padding(
                padding: EdgeInsets.only(top: 30),
                child: LocationRadar(state: RadarState.inside),
              ),
            ),
        ],
      ),
    );
  }
}

class _Area extends StatelessWidget {
  const _Area({required this.size});

  final double size;

  @override
  Widget build(BuildContext context) => Container(
    width: size,
    height: size,
    decoration: BoxDecoration(
      shape: BoxShape.circle,
      color: AppColors.primary.withValues(alpha: 0.2),
      border: Border.all(color: AppColors.primary, width: 3),
    ),
  );
}

class _Person extends StatelessWidget {
  const _Person();

  @override
  Widget build(BuildContext context) => Container(
    width: 34,
    height: 34,
    decoration: BoxDecoration(
      color: AppColors.info,
      shape: BoxShape.circle,
      border: Border.all(color: Colors.white, width: 3),
    ),
    child: const Icon(
      Icons.person_outline_rounded,
      size: 18,
      color: Colors.white,
    ),
  );
}
