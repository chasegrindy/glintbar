# Community roadmap

Use one branch per feature, based on `community/development`. Integrate locally after review and frontend gates; no push, release, or GitHub Actions without approval. Stage 2 starts only after Stage 1 is complete or blocked with evidence.

| Order | Work | Upstream | Starting point |
| --- | --- | --- | --- |
| 1 | App Groups | #2 | Partial in upstream: finish management inside the existing Apps tile |
| 2 | Mini Task Manager | #5 | Extend `system/procs.rs` and Top Processes, start read-only |
| 3 | Drop files on running apps | #6 | Existing focus-on-hover plus pinning does not deliver files to the target |
| 4 | Clean app icons | #7 | Existing Appearance → App cards; verify indicators and magnification before changing anything |
| 5 | Intelligent auto-hide | #3, #7 | Reproduce and inspect the shell state machine and watchdog |
| 6 | Smooth animations | #7 | Magnification improved in 0.1.5; time dock/icon reveal and test reduced motion |
| 7 | Music covers | #4 | Reproduce with SMTC player/track/artwork transitions before changing cache behavior |
| 8 | Performance | #1 | Measure dock + WebView2 tree idle CPU and RAM, controlled workloads and monitor layout |
| 9 | Localization | #1 | Audit user-facing strings; one complete surface at a time; EN, PL, zh-CN (native review) |

Stage 2: GPU Monitor (Windows counters first, then vendor providers), Local AI (LM Studio/Ollama, no inference), Network Latency, Clipboard History (off by default), Disk Activity, and manual Dock Profiles. Missing metrics must be unavailable, not zero.
