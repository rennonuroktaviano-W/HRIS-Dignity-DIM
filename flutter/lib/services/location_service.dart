import 'dart:async';

import 'package:geolocator/geolocator.dart';

import 'device_problem.dart';

class LocationFix {
  const LocationFix({
    required this.latitude,
    required this.longitude,
    required this.accuracy,
  });

  final double latitude;
  final double longitude;

  /// Kemungkinan selisih lokasi dalam meter.
  final double accuracy;
}

class LocationService {
  const LocationService();

  static const _timeLimit = Duration(seconds: 20);

  /// Melempar [DeviceException] kalau lokasi tidak bisa dibaca.
  Future<LocationFix> current() async {
    if (!await Geolocator.isLocationServiceEnabled()) {
      throw const DeviceException(DeviceProblem.locationOff);
    }
    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied) {
      throw const DeviceException(DeviceProblem.locationDenied);
    }
    if (permission == LocationPermission.deniedForever) {
      throw const DeviceException(DeviceProblem.locationBlocked);
    }

    final Position position;
    try {
      position = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(timeLimit: _timeLimit),
      );
    } on PermissionDeniedException {
      throw const DeviceException(DeviceProblem.locationDenied);
    } on LocationServiceDisabledException {
      throw const DeviceException(DeviceProblem.locationOff);
    } on Exception {
      throw const DeviceException(DeviceProblem.locationUnavailable);
    }
    if (position.isMocked) {
      throw const DeviceException(DeviceProblem.locationMocked);
    }
    return LocationFix(
      latitude: position.latitude,
      longitude: position.longitude,
      accuracy: position.accuracy,
    );
  }

  Future<void> openSettings(DeviceProblem problem) =>
      problem == DeviceProblem.locationOff
      ? Geolocator.openLocationSettings()
      : Geolocator.openAppSettings();
}
