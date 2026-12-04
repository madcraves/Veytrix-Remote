import 'package:flutter_test/flutter_test.dart';
import 'package:veytrix_remote/main.dart';

void main() {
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
    expect(tester.takeException(), isNull);
  });
}
