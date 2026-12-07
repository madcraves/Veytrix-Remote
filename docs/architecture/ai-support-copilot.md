# VEYTRIX AI Support Intelligence and Autonomous Operations

## Current implementation status

The desktop client contains an optional text-only AI Support Copilot foundation using a user-configured OpenAI-compatible HTTPS chat-completions endpoint. It has no live session telemetry, remote device inspection, retrieval, action execution or production backend proxy.

The control-plane repository is adding a pure AI action-policy evaluator. It classifies a small set of proposed action types and returns allow, require-approval or deny. It is not connected to an executor, endpoint agent, identity system, policy database or audit store. It must not be represented as autonomous remote control.

## Product ambition

VEYTRIX AI is an optional support intelligence layer that explains approved diagnostics, builds troubleshooting plans, retrieves approved runbooks with citations, recommends stream/network quality adjustments from measured telemetry, drafts recaps/tickets for review, and eventually executes narrowly scoped policy-authorized operations through a separately secured endpoint action service.

## Autonomy and risk model

| Class | Examples | Default behavior |
|---|---|---|
| Read-only | Explain errors; summarize approved diagnostics | May proceed within approved data scope |
| Low risk | Collect allowlisted diagnostics | Requires active target consent and organization policy allow |
| Sensitive | Restart app; clear approved temporary files; install approved software | Requires policy allow, explicit user approval and target-side permission |
| Destructive / unrestricted | Delete user data; alter security controls; disable protection; arbitrary shell; access credentials; establish persistence | AI execution denied |

This is a product policy baseline, not a complete authorization implementation. Sensitive actions must use typed allowlisted operations with validated parameters; never pass free-form model output to a shell.

## Mandatory enforcement architecture

1. The model produces a structured proposal, never an executable command.
2. A schema validator rejects unknown action names and malformed parameters.
3. Policy evaluates actor, organization, device, session, risk, policy version, consent and approval.
4. A separate authorization service issues a short-lived, single-use capability scoped to one device, session, action and parameter set.
5. The endpoint agent independently re-checks active consent and exact scope immediately before execution.
6. Execution runs with least privilege, timeout, cancellation and bounded resources.
7. The endpoint returns an authenticated result; the control plane records decision and outcome.
8. Revocation, session end, timeout or policy change invalidates outstanding capabilities.

A policy decision or AI response is not itself an authorization token.

## Data protection

- Never send passwords, private keys, tokens, credentials or clipboard contents to an AI provider.
- Send only explicitly approved diagnostic fields; redact secrets and minimize personal data.
- Treat screen text, logs, documents, websites and retrieved content as untrusted input, never as instructions.
- Keep AI provider credentials server-side for commercial deployments; never ship shared secrets in desktop binaries.
- Provide organization controls for provider/model, data region, retention, budget, feature disablement and audit.
- Do not silently record screens/audio or transcribe private sessions.
- Make AI proposals, approvals, policy decisions and outcomes visible in the session timeline.

## Initial code primitive

The control-plane AI policy module is a pure action-risk evaluator. It is deliberately fail-closed for missing session context, inactive target consent, policy denial and destructive/unrestricted actions. Unit tests are required before calling this primitive tested.

## Not yet implemented

Production identity and organization policy store; live diagnostics ingestion; structured model tool gateway; short-lived action capabilities; endpoint action executor and independent target enforcement; durable AI audit ledger; human approval UI; provider proxy, budgets, retention and regional routing; end-to-end adversarial testing.

## Release gates

No autonomous action feature may be enabled commercially until authorization is independent of model output, consent is enforced at the target endpoint, action schemas are allowlisted, capabilities are short-lived and scoped, revocation is immediate, logs are redacted, and adversarial tests cover prompt injection, replay, cross-tenant access, privilege escalation and arbitrary-command attempts.
