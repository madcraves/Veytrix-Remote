// Flutter Material remains the supported desktop UI entry point in this SDK.
// ignore: deprecated_member_use
import 'package:flutter/material.dart';

import '../services/ai_support_service.dart';

class AiCopilotScreen extends StatefulWidget {
  const AiCopilotScreen({super.key});

  @override
  State<AiCopilotScreen> createState() => _AiCopilotScreenState();
}

class _AiCopilotScreenState extends State<AiCopilotScreen> {
  final _service = AiSupportService();
  final _input = TextEditingController();
  final _endpoint = TextEditingController(
    text: 'https://api.openai.com/v1/chat/completions',
  );
  final _model = TextEditingController(text: 'gpt-4o-mini');
  final _apiKey = TextEditingController();
  final List<_ChatEntry> _entries = [];
  bool _configured = false;
  bool _busy = false;
  bool _showSettings = false;

  @override
  void initState() {
    super.initState();
    _refreshConfiguration();
  }

  Future<void> _refreshConfiguration() async {
    final configured = await _service.isConfigured();
    if (mounted) setState(() => _configured = configured);
  }

  @override
  void dispose() {
    _input.dispose();
    _endpoint.dispose();
    _model.dispose();
    _apiKey.dispose();
    _service.dispose();
    super.dispose();
  }

  Future<void> _saveSettings() async {
    try {
      await _service.saveConfiguration(
        endpoint: _endpoint.text,
        model: _model.text,
        apiKey: _apiKey.text,
      );
      _apiKey.clear();
      if (!mounted) return;
      setState(() {
        _configured = true;
        _showSettings = false;
      });
      _notice('AI provider configured. API key stored in secure storage.');
    } on AiSupportException catch (error) {
      _notice(error.message);
    } on Object {
      _notice('Could not save provider settings securely on this device.');
    }
  }

  Future<void> _removeSettings() async {
    await _service.clearConfiguration();
    if (!mounted) return;
    setState(() {
      _configured = false;
      _showSettings = true;
      _entries.clear();
    });
    _notice('AI provider configuration removed.');
  }

  Future<void> _send() async {
    final prompt = _input.text.trim();
    if (prompt.isEmpty || _busy) return;
    _input.clear();
    setState(() {
      _entries.add(_ChatEntry('user', prompt));
      _busy = true;
    });

    final history = _entries
        .map((entry) => {'role': entry.role, 'content': entry.content})
        .toList(growable: false);
    try {
      final answer = await _service.ask(
        conversation: history,
        diagnostics: 'Client version: 0.1.0. Native core status is shown '
            'on the main screen. Live session, network latency, screen '
            'capture and device telemetry are not implemented in this build.',
      );
      if (mounted) {
        setState(() => _entries.add(_ChatEntry('assistant', answer)));
      }
    } on AiSupportException catch (error) {
      if (mounted) {
        setState(() => _entries.add(
          _ChatEntry('assistant', 'I could not complete that request: ${error.message}'),
        ));
      }
    } on Object {
      if (mounted) {
        setState(() => _entries.add(const _ChatEntry(
          'assistant',
          'An unexpected error occurred while contacting the AI provider.',
        )));
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _notice(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Row(
          children: [
            Icon(Icons.auto_awesome, color: Color(0xFF8FA2FF)),
            SizedBox(width: 10),
            Text('AI Support Copilot'),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Provider settings',
            onPressed: () => setState(() => _showSettings = !_showSettings),
            icon: const Icon(Icons.tune_rounded),
          ),
        ],
      ),
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 980),
            child: Column(
              children: [
                if (_showSettings) _settingsPanel(),
                if (!_configured && !_showSettings)
                  _setupPrompt(),
                Expanded(
                  child: _entries.isEmpty
                      ? _welcome()
                      : ListView.builder(
                          padding: const EdgeInsets.all(20),
                          itemCount: _entries.length + (_busy ? 1 : 0),
                          itemBuilder: (context, index) {
                            if (index == _entries.length) {
                              return const _MessageBubble(
                                isUser: false,
                                text: 'Thinking…',
                              );
                            }
                            final entry = _entries[index];
                            return _MessageBubble(
                              isUser: entry.role == 'user',
                              text: entry.content,
                            );
                          },
                        ),
                ),
                _composer(),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _settingsPanel() {
    return Card(
      margin: const EdgeInsets.fromLTRB(16, 12, 16, 4),
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('AI provider configuration',
              style: TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(height: 6),
            const Text(
              'Use an OpenAI-compatible HTTPS chat-completions endpoint. '
              'Your key is stored with the operating system secure-storage plugin.',
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _endpoint,
              decoration: const InputDecoration(
                labelText: 'HTTPS API endpoint',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _model,
              decoration: const InputDecoration(
                labelText: 'Model',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _apiKey,
              obscureText: true,
              decoration: const InputDecoration(
                labelText: 'API key',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 10,
              children: [
                FilledButton(
                  onPressed: _saveSettings,
                  child: const Text('Save securely'),
                ),
                if (_configured)
                  OutlinedButton(
                    onPressed: _removeSettings,
                    child: const Text('Remove provider'),
                  ),
              ],
            ),
            const SizedBox(height: 8),
            const Text(
              'Production note: a server-side proxy is recommended. '
              'A desktop app cannot fully protect a provider key from a '
              'device owner or malware with access to that account.',
              style: TextStyle(fontSize: 12, color: Color(0xFF9AA8C7)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _setupPrompt() {
    return Card(
      margin: const EdgeInsets.fromLTRB(16, 12, 16, 4),
      child: ListTile(
        leading: const Icon(Icons.key_rounded),
        title: const Text('Connect an AI provider'),
        subtitle: const Text('Add your provider endpoint, model and API key to enable AI chat.'),
        trailing: TextButton(
          onPressed: () => setState(() => _showSettings = true),
          child: const Text('Configure'),
        ),
      ),
    );
  }

  Widget _welcome() {
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(28),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.auto_awesome, size: 52, color: Color(0xFF8FA2FF)),
            const SizedBox(height: 16),
            const Text('Your remote support copilot',
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            const Text(
              'Ask for troubleshooting help, explain an error, or get a '
              'step-by-step support checklist.',
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 18),
            Wrap(
              alignment: WrapAlignment.center,
              spacing: 8,
              runSpacing: 8,
              children: [
                _SuggestionChip(
                  label: 'Help diagnose connection issues',
                  onTap: () => _useSuggestion('Help me diagnose a remote connection issue.'),
                ),
                _SuggestionChip(
                  label: 'Improve session security',
                  onTap: () => _useSuggestion('Give me a checklist to secure a remote support session.'),
                ),
                _SuggestionChip(
                  label: 'Explain high latency',
                  onTap: () => _useSuggestion('Explain common causes of high latency and how to troubleshoot them.'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  void _useSuggestion(String value) {
    _input.text = value;
    _input.selection = TextSelection.collapsed(offset: value.length);
  }

  Widget _composer() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _input,
              minLines: 1,
              maxLines: 4,
              onSubmitted: (_) => _send(),
              decoration: const InputDecoration(
                hintText: 'Ask VEYTRIX AI…',
                border: OutlineInputBorder(),
              ),
            ),
          ),
          const SizedBox(width: 10),
          IconButton.filled(
            tooltip: 'Send message',
            onPressed: _busy ? null : _send,
            icon: const Icon(Icons.send_rounded),
          ),
        ],
      ),
    );
  }
}

class _ChatEntry {
  const _ChatEntry(this.role, this.content);
  final String role;
  final String content;
}

class _MessageBubble extends StatelessWidget {
  const _MessageBubble({required this.isUser, required this.text});
  final bool isUser;
  final String text;

  @override
  Widget build(BuildContext context) {
    final alignment = isUser ? Alignment.centerRight : Alignment.centerLeft;
    return Align(
      alignment: alignment,
      child: Container(
        constraints: const BoxConstraints(maxWidth: 720),
        margin: const EdgeInsets.symmetric(vertical: 7),
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: isUser ? const Color(0xFF263B82) : const Color(0xFF182238),
          borderRadius: BorderRadius.circular(16),
        ),
        child: SelectableText(text),
      ),
    );
  }
}

class _SuggestionChip extends StatelessWidget {
  const _SuggestionChip({required this.label, required this.onTap});
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ActionChip(
      label: Text(label),
      onPressed: onTap,
    );
  }
}
