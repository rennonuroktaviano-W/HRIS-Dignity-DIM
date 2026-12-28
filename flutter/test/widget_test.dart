import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hris_dignity_dim/app/app.dart';

void main() {
  testWidgets('menampilkan beranda dan mengganti tema', (tester) async {
    await tester.pumpWidget(const HrisApp());
    expect(find.text('HRIS Dignity DIM'), findsOneWidget);

    Brightness brightness() =>
        Theme.of(tester.element(find.byType(Scaffold))).brightness;
    expect(brightness(), Brightness.light);

    await tester.tap(find.byTooltip('Ganti tema'));
    await tester.pumpAndSettle();
    expect(brightness(), Brightness.dark);
  });
}
