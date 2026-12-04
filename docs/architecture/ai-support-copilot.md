# VEYTRIX AI Support Copilot

## Initial client integration

The desktop client provides an optional AI Support Copilot using an OpenAI-compatible
HTTPS chat-completions endpoint. The user explicitly configures the endpoint, model,
and API key. The API key is stored through the platform secure-storage plugin and
is never written to application preferences or logs.

The assistant receives a narrowly scoped system instruction and an explicit statement
of which diagnostics are and are not available. It must not claim to inspect a remote
device or measure latency when live telemetry is not implemented.

## Planned advanced AI capabilities

1. **Support Copilot:** guided troubleshooting, error explanations, and safe support checklists.
2. **Connection diagnostics:** summarize measured RTT, jitter, packet loss, transport type,
   reconnects, and stream statistics after those telemetry sources exist.
3. **Adaptive quality advisor:** recommend bitrate, frame rate, and resolution changes
   using measured bandwidth and device load. Recommendations must be bounded by user policy.
4. **Session recap:** produce an opt-in summary from session events and user-approved notes.
5. **Knowledge assistant:** retrieve approved product documentation and support runbooks.
6. **Admin insights:** aggregate anonymized reliability and fleet health trends for authorized
   business administrators.

## Security and privacy boundaries

- AI is optional; remote access must never depend on AI availability.
- AI output is advisory and cannot grant access, approve consent, change permissions,
  or execute remote input/file operations.
- Never send passwords, private keys, authentication tokens, clipboard contents, or files
  to an AI provider.
- Session summaries and telemetry require clear disclosure and user/admin policy.
- Provide a way to disable AI and clear provider configuration.
- Use a backend proxy for commercial deployment. Do not embed a shared vendor API key
  in a distributable desktop client.
- Keep provider endpoint HTTPS-only and do not log authorization headers or prompts
  containing sensitive user data.

## Current limitations

The initial client integration supports text chat only. It does not yet have live session
telemetry, remote device inspection, document retrieval, automatic actions, a backend
proxy, or enterprise policy controls. The client explicitly tells the assistant that
those diagnostic sources are unavailable.
