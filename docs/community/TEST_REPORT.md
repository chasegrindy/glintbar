# Test report

## Baseline (exact Peripheral Battery PR head d6ee30e)

- TypeScript: passed (`tsc --noEmit`).
- Vitest: 279 passed, 1 baseline failure on this Windows locale. `src/core/format.test.ts` expects `12.50`; `Intl` outputs `12,50 USD` in Polish. The 114 registry/sample tests passed.
- IPC: passed (`node scripts/check-ipc.mjs`); three dynamic call sites excluded by the existing checker.
- Vite production frontend build: passed.
- Native build verified: not run for Community. Rust builds/tests are GitHub Actions only and require permission; never use Cargo/Tauri compilation locally.
- Hardware verified: no new Community tests. PR #8 records historical cable and 8K NANO receiver readings, AirPods 4 observations, and a user-reported Xbox reading; this is not coverage of all listed models or evidence for Community builds.

## App Groups

- Implemented and unit tested: create independent groups, persist editable members and icon, add resolved folders/shortcuts without duplicates, reorder with buttons and internal drag, keep groups when emptied. Verified RED before implementation and that disabling drag reorder fails its test.
- TypeScript, static IPC checker and frontend production build passed. Full Vitest: 283 passed, same one baseline locale failure. Registry: 114 passed.
- Isolated headless Edge against the browser preview: created a group, added a member, selected its icon, reloaded and verified persistence plus popup bounds under Black, White, Clear, Midnight, Glass and Frosted Glass, alternating top/bottom edges.
- Native build and real Explorer-to-dock drag, `.lnk` launches and Tauri popovers: pending Windows/native CI. Browser virtual events are not evidence of native drag support.
