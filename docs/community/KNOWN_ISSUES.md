# Known issues

- Baseline currency test assumes a period decimal separator; keep the distinction between locale-dependent test behavior and production formatting.
- Bright strip sometimes appears behind the dock when focusing a Stocks text input (Clear theme, reserved dock area). `shell.set_focusable` runs at that transition; source of the strip remains unconfirmed. Compare release of focus via Escape and another text field; no speculative renderer/window changes.
- Open community reports: fullscreen YouTube and auto-hide recovery (#3/#7); out-of-sync reveal (#7); intermittent Spotify art (#4); target app does not receive drops on running icons (#6). Reproduce on Windows before changing native behavior.
- Native CI for Community is pending approval; do not interpret a passing Vite build as native verification. Real multi-monitor, OLE/Explorer, media player and peripheral behavior need Windows testing.
