# Codex kickoff — first playable ROOT ACCESS

Read `AGENTS.md`, `GDD.md` and `ARCHITECTURE.md` in full. You are the initial implementation agent for a small, desktop-browser systems-programming RPG. Build a runnable local prototype, not a proposal. The repository may be empty: inspect before scaffolding, preserve existing work, and use the GDD as product intent. Make reasonable reversible decisions independently; ask only before paid services, destructive external actions or accessing secrets. No external deployment or remote pushes.

## Host and frontend constraints

Native Windows PowerShell, no required WSL/Docker/Hyper-V. Use portable Node host tooling and prebuilt compatible guest assets. Follow the feature-first structure, design tokens, Motion for React, Tailwind v4 and CSS Modules specified in ARCHITECTURE.md. Implement only needed folders and components. Keep the terminal and emulator stable across UI transitions, with keyboard access and reduced-motion support.

## Mission for this session

The critical achievement is a player using a REAL Linux shell to complete an in-game contract whose outcome the game validates against actual guest state. Everything else is secondary. Work through the gates in order; if a gate is blocked, investigate and report a reproducible blocker, then deliver useful verified work without pretending the gate passed.

1. **Spike:** Start from the upstream v86 serial example and documented compatible assets. Boot real Linux in a browser, attach xterm.js, verify input/output, file creation and reading, Ctrl+C and an editor if available. Pin assets and document their sources. Establish independent guest RPC or 9p mailbox; verify the game can inspect actual guest state without interrupting the player's shell. Do not spend the whole session building a custom distro; use a known working image first. No fake terminal, no host command execution.
2. **Game:** Create a tasteful late-90s workstation UI: balance/reputation, mailbox and contracts, terminal, permanently accessible searchable handbook, dock and minimal settings. Implement C01 Lost paperwork first, then C02 Change of address, then C03 Access denied only when the native filesystem/user checks are real. Implement guest setup, fail/pass validators, free hint ladder and actual one-time payout. Add contextual vi/Vim help appropriate to installed editor; don't require the editor. A player should never be told a command works if unavailable.
3. **Progression:** Start at $100. Add a $120 desktop theme purchase, persistence of wallet/completed contracts/handbook notes, and one short independent assessment with meaningful feedback. Keep guest snapshot persistence separate; verify real filesystem changes survive reload or explicitly disclose profile-only fallback and reset incomplete guest scenarios. Implement safe retry/recovery.
4. **Verification:** Use Vitest for domain tests; Playwright or available browser automation for end-to-end real guest testing. Capture a screenshot of actual working UI if browser available; inspect it and fix obvious issues. Test failure then valid alternative solution then one-time payout; reload. Run build/typecheck/lint as configured. Record results, exact setup commands, guest tool inventory, asset URLs/licenses, boot observations, remaining risks and next task in README and docs/STATUS.md.

## Definition of done

Minimum acceptable: real VM boot, real terminal, separate bridge validates a real guest file, one playable contract with fail/pass and exactly-once money, and a usable handbook. Aim for all three missions and profile persistence if the integration works. A visually pretty mock is NOT completion. A working VM without game integration is a documented partial result, not a first playable build. Do not mark unimplemented features complete.

## Constraints

No backend, accounts, multiplayer, live AI, cloud compute, outbound guest networking, kernel customization or full campaign. Avoid spending time on a window manager. Do not copy APUE content. Use original explanations and clearly distinguish POSIX behavior from Linux-specific tooling. Use pinned local assets or reproducible downloads, never secrets. No broad refactors after the build is stable; prefer a clean stopping point with next steps.

Begin with a short implementation plan and inspect the repo. Then actually implement, run, debug and test. Do not stop after writing a plan. At the end, summarize what is demonstrably playable, what failed or was not attempted, exact commands to start the game and the highest-priority next step.
