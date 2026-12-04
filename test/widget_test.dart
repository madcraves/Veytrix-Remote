import 'dart:io';
import 'dart:math';
import 'dart:ui' show Size;

import 'package:flutter_test/flutter_test.dart';
import 'package:veytrix_remote/main.dart';
import 'package:veytrix_remote/services/device_identity.dart';

void main() {
  test('creates and persists a public device identifier', () async {
    final temp = await Directory.systemTemp.createTemp('veytrix-identity-');
    addTearDown(() => temp.delete(recursive: true));

    final identity = DeviceIdentity(
      storageDirectory: temp,
      random: Random(42),
    );
    final first = await identity.loadOrCreate();
    final second = await DeviceIdentity(
      storageDirectory: temp,
      random: Random(99),
    ).loadOrCreate();

    expect(first, matches(RegExp(r'^VTX-(?:[0-9A-F]{4}-){5}[0-9A-F]{4}$')));
    expect(second, first);
  });

  testWidgets('shows the VEYTRIX foundation screen without layout overflow',
      (tester) async {
    tester.view.physicalSize = const Size(800, 600);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(const VeytrixApp());

    expect(find.text('VEYTRIX'), findsOneWidget);
    expect(find.text('CONNECT TO A DEVICE'), findsOneWidget);
    expect(find.text('Security first'), findsOneWidget);
    expect(find.text('Connect'), findsOneWidget);
    expect(find.byTooltip('Copy device ID'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
