typedef Json = Map<String, Object?>;

List<Json> jsonList(Object? response, String key) =>
    ((response! as Json)[key]! as List).cast<Json>();

// Server mengirim jam perusahaan tanpa zona waktu, jadi jam yang tampil
// sama walaupun zona waktu HP berbeda.
DateTime jsonTime(Object? value) => DateTime.parse(value! as String);

DateTime? jsonOptionalTime(Object? value) =>
    value == null ? null : jsonTime(value);

String jsonDate(DateTime date) => date.toIso8601String().substring(0, 10);
