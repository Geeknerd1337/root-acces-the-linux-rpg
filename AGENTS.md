# ROOT ACCESS — repository instructions

Read `GDD.md` and `ARCHITECTURE.md` before changing code. It is the product source of truth; `BOOTSTRAP_PROMPT.md` defines the first session. Prioritize a genuine working Linux guest and an end-to-end contract over decorative UI or breadth. Make small reversible changes, pin dependencies and emulator assets, and keep the repo runnable.

- Use the stack in `ARCHITECTURE.md` (React/Vite/strict TypeScript, Motion, Tailwind v4, CSS Modules, Lucide, Zustand, xterm.js, v86, idb) unless a measured blocker warrants a documented alternative. Keep core logic independent of UI and transport. Use existing conventions if a repo already exists.
- Actual Linux state is authoritative for validation; never implement a fake shell as production behavior. Mock runtime is permitted for explicitly labeled UI tests only. No host shell passthrough, external guest networking, backend, paid services, API keys or arbitrary guest-to-host execution.
- Verify real guest capabilities, native filesystem semantics and compatible asset versions. Use dedicated game communication separate from player input. Handle boot failure, timeouts, reset, malformed messages and stale replies.
- Keep rewards idempotent and state transitions explicit. Hints are free. Do not gate reference materials or required tools behind purchases. Assess understanding separately from contract completion.
- Author original educational text and fictional data. Mark Linux-specific mechanisms, conceptual diagrams, unsupported persistence and unimplemented features honestly. No copying textbook text or third-party game assets.
- Prefer small data-driven content modules with objective IDs, setup and validation scripts, positive/negative tests. Ensure more than one valid solution can pass where possible.
- Use keyboard-accessible UI and the visual direction in the GDD. No terminal key interception, fake telemetry or fake test success.
- Run lint/typecheck/unit tests and a real browser smoke test when available. Document exact commands, results, observed boot performance and blockers. Don't claim tests you did not run.
- Keep `README.md` setup reproducible. Track decisions and remaining work in `docs/STATUS.md`. Do not silently change the scope, commit huge guest binaries, push remotely or use paid resources without permission.

- Native Windows PowerShell is the default host; no mandatory WSL/Docker. Use portable Node tooling and LF guest scripts. Follow the architecture dependency boundaries, colocated tests, semantic design tokens and centralized motion conventions. Keep xterm mounted and guest lifecycle independent of UI transitions; respect reduced motion. Do not scaffold empty layers or use a generic dashboard kit.
