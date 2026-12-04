import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

/// OpenAI-compatible AI support client.
///
/// API credentials are stored using the platform secure-storage plugin.
/// For a commercial deployment, move provider calls behind an authenticated
/// server-side proxy so provider credentials are never distributed to clients.
class AiSupportService {
  AiSupportService({
    FlutterSecureStorage? storage,
    http.Client? client,
  })  : _storage = storage ?? const FlutterSecureStorage(),
        _client = client ?? http.Client();

  static const _endpointKey = 'ai.endpoint';
  static const _modelKey = 'ai.model';
  static const _apiKeyKey = 'ai.api_key';

  final FlutterSecureStorage _storage;
  final http.Client _client;

  Future<void> saveConfiguration({
    required String endpoint,
    required String model,
    required String apiKey,
  }) async {
    final uri = Uri.tryParse(endpoint.trim());
    if (uri == null ||
        uri.scheme != 'https' ||
        uri.host.isEmpty ||
        model.trim().isEmpty ||
        apiKey.trim().isEmpty) {
      throw const AiSupportException(
        'Enter a valid HTTPS endpoint, model name and API key.',
      );
    }
    await _storage.write(key: _endpointKey, value: uri.toString());
    await _storage.write(key: _modelKey, value: model.trim());
    await _storage.write(key: _apiKeyKey, value: apiKey.trim());
  }

  Future<bool> isConfigured() async {
    final key = await _storage.read(key: _apiKeyKey);
    final endpoint = await _storage.read(key: _endpointKey);
    final model = await _storage.read(key: _modelKey);
    return key != null &&
        key.isNotEmpty &&
        endpoint != null &&
        model != null;
  }

  Future<void> clearConfiguration() async {
    await _storage.delete(key: _endpointKey);
    await _storage.delete(key: _modelKey);
    await _storage.delete(key: _apiKeyKey);
  }

  Future<String> ask({
    required List<Map<String, String>> conversation,
    String diagnostics = '',
  }) async {
    final apiKey = await _storage.read(key: _apiKeyKey);
    final endpoint = await _storage.read(key: _endpointKey);
    final model = await _storage.read(key: _modelKey);
    if (apiKey == null || endpoint == null || model == null) {
      throw const AiSupportException(
        'Configure an AI provider before starting a conversation.',
      );
    }

    final messages = <Map<String, String>>[
      {
        'role': 'system',
        'content': 'You are VEYTRIX Support Copilot, an assistant for a '
            'consent-first remote support product. Give concise, safe, '
            'step-by-step troubleshooting. Never suggest covert access, '
            'bypassing consent, disabling security controls, credential '
            'theft, or hiding remote activity. Do not claim to inspect a '
            'device or measure network conditions unless data is explicitly '
            'provided. Distinguish confirmed facts from suggestions. '
            'Current app diagnostics: ${diagnostics.isEmpty ? 'No live '
                'diagnostic telemetry is available yet.' : diagnostics}',
      },
      ...conversation,
    ];

    http.Response response;
    try {
      response = await _client
          .post(
            Uri.parse(endpoint),
            headers: {
              'Authorization': 'Bearer $apiKey',
              'Content-Type': 'application/json',
            },
            body: jsonEncode({
              'model': model,
              'messages': messages,
              'temperature': 0.3,
            }),
          )
          .timeout(const Duration(seconds: 45));
    } on Exception {
      throw const AiSupportException(
        'Could not reach the AI provider. Check the endpoint and internet connection.',
      );
    }

    if (response.statusCode < 200 || response.statusCode >= 300) {
      if (response.statusCode == 401 || response.statusCode == 403) {
        throw const AiSupportException(
          'The provider rejected the API key. Check your credentials.',
        );
      }
      if (response.statusCode == 429) {
        throw const AiSupportException(
          'The provider rate limit or quota was reached. Try again later.',
        );
      }
      throw AiSupportException(
        'AI provider returned HTTP ${response.statusCode}. Check provider settings.',
      );
    }

    try {
      final decoded = jsonDecode(response.body) as Map<String, dynamic>;
      final choices = decoded['choices'] as List<dynamic>;
      final message =
          (choices.first as Map<String, dynamic>)['message']
              as Map<String, dynamic>;
      final content = message['content']?.toString().trim() ?? '';
      if (content.isEmpty) {
        throw const AiSupportException('The AI provider returned an empty reply.');
      }
      return content;
    } on AiSupportException {
      rethrow;
    } on Object {
      throw const AiSupportException(
        'The provider response was not in the expected chat-completions format.',
      );
    }
  }

  void dispose() => _client.close();
}

class AiSupportException implements Exception {
  const AiSupportException(this.message);
  final String message;

  @override
  String toString() => message;
}
