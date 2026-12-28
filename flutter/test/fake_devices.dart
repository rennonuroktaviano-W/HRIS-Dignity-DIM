import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/widgets.dart';
import 'package:hris_dignity_dim/features/attendance/domain/attendance_proof.dart';
import 'package:hris_dignity_dim/services/device_problem.dart';
import 'package:hris_dignity_dim/services/location_service.dart';
import 'package:hris_dignity_dim/services/selfie_camera.dart';

const _fix = LocationFix(latitude: -6.2, longitude: 106.8, accuracy: 12);

/// PNG 1x1 piksel.
final Uint8List _photo = base64Decode(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9'
  'awAAAABJRU5ErkJggg==',
);

AttendanceProof proofAt(DateTime time) => AttendanceProof(
  location: LocationCheck(
    fix: _fix,
    office: const OfficeLocation(
      name: 'Kantor',
      latitude: -6.2,
      longitude: 106.8,
    ),
    checkedAt: time,
  ),
  photo: _photo,
  takenAt: time,
);

class FakeLocationService implements LocationService {
  DeviceProblem? problem;
  int settingsOpened = 0;

  @override
  Future<LocationFix> current() async {
    if (problem case final problem?) throw DeviceException(problem);
    return _fix;
  }

  @override
  Future<void> openSettings(DeviceProblem problem) async => settingsOpened++;
}

class FakeSelfieCamera implements SelfieCamera {
  FakeSelfieCamera({Uint8List? photo}) : photo = photo ?? _photo;

  final Uint8List photo;
  DeviceProblem? problem;
  bool isRunning = false;
  int photosTaken = 0;

  @override
  Future<void> start() async {
    if (problem case final problem?) throw DeviceException(problem);
    isRunning = true;
  }

  @override
  Widget buildPreview() => Image.memory(photo, fit: BoxFit.cover);

  @override
  Future<Uint8List> takePhoto() async {
    photosTaken++;
    return photo;
  }

  @override
  Future<void> dispose() async => isRunning = false;
}
