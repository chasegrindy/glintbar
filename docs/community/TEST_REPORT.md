# Test report

## Baseline (exact Peripheral Battery PR head d6ee30e)

- TypeScript: passed (`tsc --noEmit`).
- Vitest: 279 passed, 1 baseline failure on this Windows locale. `src/core/format.test.ts` expects `12.50`; `Intl` outputs `12,50 USD` in Polish. The 114 registry/sample tests passed.
- IPC: passed (`node scripts/check-ipc.mjs`); three dynamic call sites excluded by the existing checker.
- Vite production frontend build: passed.
- Native build verified: not run for Community. Rust builds/tests are GitHub Actions only and require permission; never use Cargo/Tauri compilation locally.
- Hardware verified: no new Community tests. PR #8 records historical cable and 8K NANO receiver readings, AirPods 4 observations, and a user-reported Xbox reading; this is not coverage of all listed models or evidence for Community builds.
