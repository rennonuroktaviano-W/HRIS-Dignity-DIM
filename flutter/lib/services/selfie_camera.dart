import 'package:camera/camera.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import 'device_problem.dart';

/// Kamera depan untuk selfie absen.
abstract interface class SelfieCamera {
  /// Melempar [DeviceException] kalau kamera tidak bisa dipakai.
  Future<void> start();

  Widget buildPreview();

  Future<Uint8List> takePhoto();

  Future<void> dispose();
}

class DeviceSelfieCamera implements SelfieCamera {
  CameraController? _controller;

  @override
  Future<void> start() => _guard(() async {
    final cameras = await availableCameras();
    if (cameras.isEmpty) {
      throw const DeviceException(DeviceProblem.cameraUnavailable);
    }
    final controller = CameraController(
      cameras.firstWhere(
        (camera) => camera.lensDirection == CameraLensDirection.front,
        orElse: () => cameras.first,
      ),
      ResolutionPreset.medium,
      enableAudio: false,
    );
    _controller = controller;
    await controller.initialize();
  });

  @override
  Widget buildPreview() {
    final controller = _controller!;
    // Di Android ukuran kamera dilaporkan mendatar. Di web sudah sesuai arah.
    final ratio = kIsWeb
        ? controller.value.aspectRatio
        : 1 / controller.value.aspectRatio;
    return FittedBox(
      fit: BoxFit.cover,
      clipBehavior: Clip.hardEdge,
      child: SizedBox(
        width: 300,
        height: 300 / ratio,
        child: kIsWeb ? controller.buildPreview() : CameraPreview(controller),
      ),
    );
  }

  @override
  Future<Uint8List> takePhoto() => _guard(() async {
    final photo = await _controller!.takePicture();
    return photo.readAsBytes();
  });

  @override
  Future<void> dispose() async {
    final controller = _controller;
    _controller = null;
    await controller?.dispose();
  }

  Future<T> _guard<T>(Future<T> Function() action) async {
    try {
      return await action();
    } on CameraException catch (error) {
      throw DeviceException(
        error.code.contains('AccessDenied')
            ? DeviceProblem.cameraDenied
            : DeviceProblem.cameraUnavailable,
      );
    }
  }
}
