import 'dart:typed_data';

import 'package:hris_dignity_dim/features/leave/domain/leave_request.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('lampiran hanya menerima foto', () {
    bool check(List<int> bytes) => isPhoto(Uint8List.fromList(bytes));

    expect(check([0xFF, 0xD8, 0xFF, 0xE0]), isTrue);
    expect(check([0x89, 0x50, 0x4E, 0x47, 0x0D]), isTrue);
    expect(
      check([...'RIFF'.codeUnits, 1, 2, 3, 4, ...'WEBP'.codeUnits]),
      isTrue,
    );
    expect(check('%PDF-1.7'.codeUnits), isFalse);
    expect(
      check([...'RIFF'.codeUnits, 1, 2, 3, 4, ...'WAVE'.codeUnits]),
      isFalse,
    );
    expect(check([]), isFalse);
  });
}
