import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import '../core/config/app_config.dart';
import '../shared/models/attachment.dart';

/// Permintaan yang gagal, dengan pesan yang siap ditampilkan.
class ApiException implements Exception {
  const ApiException(this.message, {this.statusCode, this.code});

  final String message;

  /// Kosong kalau server tidak bisa dihubungi.
  final int? statusCode;
  final String? code;

  bool get isSessionEnded => statusCode == 401 && code == 'session_ended';

  @override
  String toString() => 'ApiException($statusCode, $code): $message';
}

/// Pintu tunggal untuk permintaan ke backend.
class ApiClient {
  ApiClient({
    http.Client? client,
    this.baseUrl = AppConfig.apiBaseUrl,
    this.timeout = const Duration(seconds: 30),
  }) : _client = client ?? http.Client();

  final http.Client _client;
  final String baseUrl;
  final Duration timeout;

  /// Token login yang dikirim di setiap permintaan.
  String? token;

  Future<Object?> request(String method, String path, {Object? body}) async {
    final request = http.Request(method, resolve(path));
    if (body != null) {
      request.headers['Content-Type'] = 'application/json';
      request.body = jsonEncode(body);
    }
    return _send(request);
  }

  /// [attachments] dikirim sebagai `files`, lampiran lama yang tetap dipakai
  /// sebagai `keep`.
  Future<Object?> upload(
    String path, {
    required Map<String, String> fields,
    Map<String, List<int>> files = const {},
    List<NewFile> attachments = const [],
    List<Attachment> kept = const [],
  }) async {
    final request = http.MultipartRequest('POST', resolve(path))
      ..fields.addAll(fields);
    for (final MapEntry(:key, :value) in files.entries) {
      request.files.add(
        http.MultipartFile.fromBytes(key, value, filename: key),
      );
    }
    for (final file in attachments) {
      request.files.add(
        http.MultipartFile.fromBytes('files', file.bytes, filename: file.name),
      );
    }
    for (final file in kept) {
      request.files.add(http.MultipartFile.fromString('keep', '${file.id}'));
    }
    // Internet HP yang lambat butuh waktu lebih untuk mengirim file.
    return _send(request, timeout * 4);
  }

  /// Alamat lengkap untuk [path] di server.
  Uri resolve(String path) {
    if (baseUrl.isEmpty) throw StateError('API_BASE_URL belum diatur.');
    final base = baseUrl.replaceFirst(RegExp(r'/+$'), '');
    return Uri.parse('$base/${path.replaceFirst(RegExp(r'^/+'), '')}');
  }

  Future<Object?> _send(http.BaseRequest request, [Duration? limit]) async {
    request.headers['Accept'] = 'application/json';
    if (token case final token?) {
      request.headers['Authorization'] = 'Bearer $token';
    }
    final http.Response response;
    try {
      response = await _client
          .send(request)
          .then(http.Response.fromStream)
          .timeout(limit ?? timeout);
    } on Exception {
      throw const ApiException(
        'Server tidak bisa dihubungi. Periksa internetmu, lalu coba lagi.',
      );
    }

    final body = _decode(response);
    if (response.statusCode >= 200 && response.statusCode < 300) return body;
    final error = body is Map ? body['error'] : null;
    throw ApiException(
      error is Map && error['message'] is String
          ? error['message'] as String
          : 'Server sedang bermasalah. Coba lagi nanti.',
      statusCode: response.statusCode,
      code: error is Map ? error['code'] as String? : null,
    );
  }

  Object? _decode(http.Response response) {
    if (response.bodyBytes.isEmpty) return null;
    try {
      return jsonDecode(utf8.decode(response.bodyBytes));
    } on FormatException {
      // Misalnya halaman HTML dari proxy yang sedang gangguan.
      throw ApiException(
        'Server sedang bermasalah. Coba lagi nanti.',
        statusCode: response.statusCode,
      );
    }
  }

  void close() => _client.close();
}
