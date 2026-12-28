import 'package:flutter/widgets.dart';

import '../shared/models/attachment.dart';
import 'api_client.dart';

typedef Json = Map<String, Object?>;

List<Json> jsonList(Object? response, String key) =>
    ((response! as Json)[key]! as List).cast<Json>();

// Server mengirim jam perusahaan tanpa zona waktu, jadi jam yang tampil
// sama walaupun zona waktu HP berbeda.
DateTime jsonTime(Object? value) => DateTime.parse(value! as String);

DateTime? jsonOptionalTime(Object? value) =>
    value == null ? null : jsonTime(value);

String jsonDate(DateTime date) => date.toIso8601String().substring(0, 10);

/// Lampiran di isian `files`.
List<Attachment> jsonAttachments(Json json, ApiClient api) => [
  for (final file in jsonList(json, 'files'))
    if (api.resolve(file['file']! as String) case final link)
      Attachment(
        id: file['id']! as int,
        name: file['name'] as String?,
        size: file['size']! as int,
        file: link,
        photo: file['isPdf']! as bool ? null : NetworkImage('$link'),
      ),
];
