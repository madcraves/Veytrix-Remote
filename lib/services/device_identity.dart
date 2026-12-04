import 'dart:io';
import 'dart:math';

/// Creates and persists a public device identifier.
///
/// This identifier is not a password, credential, or proof of authorization.
class DeviceIdentity {
  DeviceIdentity({Directory? storageDirectory, Random? random})
      : _storageDirectory = storageDirectory ?? _defaultStorageDirectory(),
        _random = random ?? Random.secure();

  final Directory _storageDirectory;
  final Random _random;

  Future<String> loadOrCreate() async {
    final file = File('${_storageDirectory.path}${Platform.pathSeparator}device-id.txt');
    await _storageDirectory.create(recursive: true);

    if (await file.exists()) {
      final existing = (await file.readAsString()).trim();
      if (_isValid(existing)) return existing;
    }

    final id = _createId();
    await file.writeAsString('$id\n', flush: true);
    return id;
  }

  String _createId() {
    final bytes = List<int>.generate(12, (_) => _random.nextInt(256));
    final hex = bytes.map((value) => value.toRadixString(16).padLeft(2, '0')).join();
    final groups = RegExp(r'.{1,4}')
        .allMatches(hex)
        .map((match) => match.group(0)!.toUpperCase());
    return 'VTX-${groups.join('-')}';
  }

  bool _isValid(String value) =>
      RegExp(r'^VTX-(?:[0-9A-F]{4}-){5}[0-9A-F]{4}$').hasMatch(value);

  static Directory _defaultStorageDirectory() {
    if (Platform.isWindows) {
      final appData = Platform.environment['APPDATA'];
      if (appData != null && appData.isNotEmpty) {
        return Directory('$appData${Platform.pathSeparator}VEYTRIX Remote');
      }
    }

    final xdgData = Platform.environment['XDG_DATA_HOME'];
    if (xdgData != null && xdgData.isNotEmpty) {
      return Directory('$xdgData${Platform.pathSeparator}veytrix_remote');
    }

    final home = Platform.environment['HOME'];
    if (home != null && home.isNotEmpty) {
      return Directory(
        '$home${Platform.pathSeparator}.local${Platform.pathSeparator}share'
        '${Platform.pathSeparator}veytrix_remote',
      );
    }

    throw StateError('No supported application data directory is available.');
  }
}
