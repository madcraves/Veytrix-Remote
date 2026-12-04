import 'package:flutter_test/flutter_test.dart';
import 'package:veytrix_remote/main.dart';

void main() {
  testWidgets('shows the VEYTRIX foundation screen', (tester) async {
    await tester.pumpWidget(const VeytrixApp());

    expect(find.text('VEYTRIX'), findsOneWidget);
    expect(find.text('CONNECT TO A DEVICE'), findsOneWidget);
    expect(find.text('Security first'), findsOneWidget);
    expect(find.text('Connect'), findsOneWidget);
  });
}
