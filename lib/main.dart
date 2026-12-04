import 'dart:ffi';
import 'dart:io';

import 'services/device_identity.dart';
import 'screens/ai_copilot_screen.dart';

// Flutter's Material library remains the supported SDK UI entry point.
// The current preview SDK marks it deprecated ahead of its announced replacement.
// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const VeytrixApp());
}

class VeytrixApp extends StatelessWidget {
  const VeytrixApp({super.key});

  @override
  Widget build(BuildContext context) {
    const brand = Color(0xFF536DFF);
    return MaterialApp(
      title: 'VEYTRIX Remote',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF0B1020),
        colorScheme: ColorScheme.fromSeed(
          seedColor: brand,
          brightness: Brightness.dark,
          surface: const Color(0xFF121A2D),
        ),
        useMaterial3: true,
        cardTheme: CardThemeData(
          color: const Color(0xFF121A2D),
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
            side: const BorderSide(color: Color(0xFF25304A)),
          ),
        ),
      ),
      home: const HomeScreen(),
    );
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final TextEditingController _deviceIdController = TextEditingController();
  String _coreStatus = 'Native core not loaded';
  String _coreVersion = 'Not connected';

  @override
  void initState() {
    super.initState();
    _inspectNativeCore();
    _loadDeviceIdentity();
  }

  Future<void> _loadDeviceIdentity() async {
    try {
      final id = await DeviceIdentity().loadOrCreate();
      if (mounted) setState(() => _deviceIdController.text = id);
    } on Object {
      if (mounted) setState(() => _deviceIdController.text = 'Device ID unavailable');
    }
  }

  @override
  void dispose() {
    _deviceIdController.dispose();
    super.dispose();
  }

  void _copyDeviceId() {
    final id = _deviceIdController.text;
    if (!id.startsWith('VTX-')) return;
    Clipboard.setData(ClipboardData(text: id));
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Device ID copied')),
    );
  }

  void _inspectNativeCore() {
    if (!Platform.isWindows) {
      setState(() => _coreStatus = 'Windows preview only');
      return;
    }

    try {
      final library = DynamicLibrary.open('veytrix_core.dll');
      final version = library.lookupFunction<
          Pointer<Uint8> Function(),
          Pointer<Uint8> Function()>('veytrix_core_version')();
      final bytes = <int>[];
      for (var i = 0; i < 64 && version[i] != 0; i++) {
        bytes.add(version[i]);
      }
      setState(() {
        _coreVersion = String.fromCharCodes(bytes);
        _coreStatus = 'Native core loaded';
      });
    } on Object {
      setState(() {
        _coreStatus = 'Native core unavailable';
        _coreVersion = 'Build the Rust library to enable the bridge';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(vertical: 24),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 1120),
              child: Padding(
                padding: const EdgeInsets.all(32),
                child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 44,
                        height: 44,
                        decoration: BoxDecoration(
                          color: const Color(0xFF536DFF),
                          borderRadius: BorderRadius.circular(13),
                        ),
                        child: const Icon(Icons.bolt_rounded, size: 28),
                      ),
                      const SizedBox(width: 14),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('VEYTRIX', style: theme.textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.w800, letterSpacing: 2.2)),
                          Text('REMOTE  •  CONNECT WITHOUT LIMITS',
                            style: theme.textTheme.labelSmall?.copyWith(
                              color: const Color(0xFF9AA8C7), letterSpacing: 1.1)),
                        ],
                      ),
                      const Spacer(),
                      FilledButton.tonalIcon(
                        onPressed: () => Navigator.of(context).push(
                          MaterialPageRoute<void>(
                            builder: (_) => const AiCopilotScreen(),
                          ),
                        ),
                        icon: const Icon(Icons.auto_awesome, size: 17),
                        label: const Text('AI Copilot'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 56),
                  Text('Remote support,\nmade straightforward.',
                    style: theme.textTheme.headlineLarge?.copyWith(
                      fontWeight: FontWeight.w700, height: 1.12)),
                  const SizedBox(height: 12),
                  Text(
                    'Connect to a device when the secure session workflow is ready.',
                    style: theme.textTheme.bodyLarge?.copyWith(
                      color: const Color(0xFF9AA8C7)),
                  ),
                  const SizedBox(height: 34),
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        flex: 3,
                        child: Card(
                          child: Padding(
                            padding: const EdgeInsets.all(24),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('CONNECT TO A DEVICE',
                                  style: TextStyle(letterSpacing: 1.2,
                                    fontWeight: FontWeight.w700)),
                                const SizedBox(height: 18),
                                TextField(
                                  controller: _deviceIdController,
                                  readOnly: true,
                                  decoration: InputDecoration(
                                    hintText: 'Generating device ID…',
                                    prefixIcon: const Icon(Icons.devices_outlined),
                                    border: const OutlineInputBorder(),
                                    suffixIcon: IconButton(
                                      tooltip: 'Copy device ID',
                                      onPressed: _deviceIdController.text.startsWith('VTX-')
                                          ? _copyDeviceId
                                          : null,
                                      icon: const Icon(Icons.copy_rounded),
                                    ),
                                  ),
                                ),
                                const SizedBox(height: 14),
                                SizedBox(
                                  width: double.infinity,
                                  child: FilledButton.icon(
                                    onPressed: null,
                                    icon: const Icon(Icons.link_rounded),
                                    label: const Text('Connect'),
                                  ),
                                ),
                                const SizedBox(height: 12),
                                Text(
                                  'Connections are disabled in this foundation build. '
                                  'Authentication, consent and transport are not implemented yet.',
                                  style: theme.textTheme.bodySmall?.copyWith(
                                    color: const Color(0xFF9AA8C7)),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 18),
                      Expanded(
                        flex: 2,
                        child: Card(
                          child: Padding(
                            padding: const EdgeInsets.all(24),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Icon(Icons.security_rounded,
                                  color: Color(0xFF7F9BFF), size: 28),
                                const SizedBox(height: 14),
                                Text('Security first',
                                  style: theme.textTheme.titleMedium?.copyWith(
                                    fontWeight: FontWeight.w700)),
                                const SizedBox(height: 8),
                                Text(
                                  'Every session will require authentication, explicit authorization and visible target-device consent.',
                                  style: theme.textTheme.bodyMedium?.copyWith(
                                    color: const Color(0xFF9AA8C7), height: 1.5),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 18),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(22),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.center,
                        children: [
                          Container(
                            width: 48,
                            height: 48,
                            decoration: BoxDecoration(
                              color: const Color(0xFF26366B),
                              borderRadius: BorderRadius.circular(14),
                            ),
                            child: const Icon(Icons.auto_awesome,
                              color: Color(0xFFB7C4FF), size: 26),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text('VEYTRIX AI Support Copilot',
                                  style: theme.textTheme.titleMedium?.copyWith(
                                    fontWeight: FontWeight.w700)),
                                const SizedBox(height: 5),
                                Text(
                                  'AI troubleshooting, error explanations and guided security checklists.',
                                  style: theme.textTheme.bodySmall?.copyWith(
                                    color: const Color(0xFF9AA8C7)),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 12),
                          OutlinedButton(
                            onPressed: () => Navigator.of(context).push(
                              MaterialPageRoute<void>(
                                builder: (_) => const AiCopilotScreen(),
                              ),
                            ),
                            child: const Text('Open Copilot'),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 36),
                  const Divider(color: Color(0xFF25304A)),
                  const SizedBox(height: 12),
                  Wrap(
                    alignment: WrapAlignment.spaceBetween,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    spacing: 16,
                    runSpacing: 10,
                    children: [
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.memory_rounded, size: 17,
                            color: Color(0xFF8FA2CA)),
                          const SizedBox(width: 8),
                          Text('Native core: $_coreStatus',
                            style: theme.textTheme.bodySmall?.copyWith(
                              color: const Color(0xFF9AA8C7))),
                        ],
                      ),
                      Text('Core: $_coreVersion',
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: const Color(0xFF9AA8C7))),
                      Text('v0.1.0 • Development',
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: const Color(0xFF687895))),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    ),
    );
  }
}

class _StatusPill extends StatelessWidget {
  const _StatusPill({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        color: const Color(0xFF252B46),
        borderRadius: BorderRadius.circular(30),
        border: Border.all(color: const Color(0xFF414D79)),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 8),
        child: Text(label, style: const TextStyle(
          fontSize: 10, fontWeight: FontWeight.w700,
          letterSpacing: 1.0, color: Color(0xFFB7C4FF))),
      ),
    );
  }
}
