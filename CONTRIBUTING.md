# Contributing to VEYTRIX Remote

Thanks for helping improve VEYTRIX Remote. The project is currently in its foundation phase; consult the roadmap before starting implementation work.

## Ground rules

- Do not add covert access, stealth persistence, consent bypass, keylogging, or hidden monitoring.
- Keep attended access opt-in and make session state visible on the target device.
- Enforce permissions in trusted native/service layers, not only in the UI.
- Do not invent cryptography. Prefer established protocols and maintained libraries.
- Never commit credentials, private keys, production secrets, personal data, or captured session content.
- Do not describe planned or stubbed behavior as implemented.

## Changes

1. Open an issue describing the problem and proposed scope for substantial changes.
2. Keep pull requests focused and document security/privacy implications.
3. Add or update tests for behavior and failure cases.
4. Update architecture, threat model, ADRs, and roadmap when design decisions change.
5. Include reproducible validation steps and the environment used.

## Before submitting

- Run the formatter and linter for every affected language.
- Run relevant unit and integration tests.
- Review dependency and lockfile changes.
- Check the diff for secrets, generated artifacts, and unrelated edits.
- Explain any tests that could not be run.

## Security-sensitive changes

Changes to authentication, device identity, consent, session authorization, transport security, file transfer, updates, or secret storage require focused review. Follow [SECURITY.md](SECURITY.md) for vulnerability reports.
