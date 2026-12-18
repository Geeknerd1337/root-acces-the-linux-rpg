# ROOT ACCESS_
## Game design document · v0.1 · December 17, 2026

**Working title** | Systems-programming RPG / workstation simulation | Desktop browser | Single-player | Prototype first

## 1. Vision

Become an independent UNIX systems contractor, starting with an aging workstation and $100. Solve real engineering problems, earn money, earn clients' trust, build reusable software and gradually establish an infrastructure business. The computer under the game is a genuine Linux guest, not a collection of simulated commands.

**Educational north star:** After completing the campaign, a player should be able to answer unfamiliar, independently authored questions aligned to *Advanced Programming in the UNIX Environment*, 3rd edition (W. Richard Stevens and Stephen A. Rago), predict C program behavior, diagnose failures and implement robust UNIX software. The game must teach why the system behaves as it does, not merely which commands to type.

**Audience:** Programmers with basic shell navigation (`cd`, `ls`) and general programming literacy, but little UNIX systems-programming experience. No prior C, Vim, networking or OS internals mastery is assumed. Provide an optional absolute-beginner reference, not a mandatory remedial course. Desktop keyboard and mouse first.

**Design references:** Papers, Please (a tactile rulebook and work desk); EXAPUNKS (diegetic technical documentation); Uplink (contract economy and hardware); Bitburner (automation as progression); Hypnospace Outlaw (a believable computer world); SadServers (real, outcome-validated Linux incidents). Use original art, fiction and educational text, not copied assets or prose.

### Non-negotiable pillars

- Authenticity: real Linux commands, processes, files, C programs and operating-system behavior.
- Game first: rewards, clients, meaningful choices, unlocks and a satisfying workspace. No disguised slide deck.
- Mastery: explain, predict and transfer knowledge; completion alone is not mastery.
- Freedom: validate results, not the player's command history or a prescribed sequence.
- Reference and accessibility: documentation is always accessible, hints are free, onboarding is contextual and skippable.
- Visual clarity: concrete diagrams and observations, explicitly labeled when conceptual rather than directly measured.
- Recovery: breaking the guest is part of play; no permanent progression loss from experimentation.
- Low operational cost: no backend, accounts, AI calls or paid cloud instances required for initial single-player play.

## 2. Fantasy, setting and presentation

A fictional late-1990s-inspired commercial network: obsolete office software, independent contractors, little factories, logistics companies and increasingly complex infrastructure. It is a stylized setting, not a historically accurate UNIX distribution. Modern POSIX and Linux tools may appear when educationally useful. Avoid cyberpunk hacking clichés; the main job is keeping things working.

The player owns a workstation. Fictional email, contract board, market, technical library and diagnostics are its applications. A friendly dispatch coordinator at Northstar Logistics supplies early work. Later clients recur, refer other clients, and may inherit systems the player built. Characters communicate through short, human, sometimes funny messages. There is no mandatory exposition before the first playable task.

### Visual direction

A warm, tactile workstation rather than a SaaS dashboard. Charcoal and desaturated olive desktop, cream paper handbook, amber status labels, muted green terminal, fine borders, small square icons, restrained bevels and generous readable type. CRT treatments optional and off by default; no permanent blur, flicker or tiny text. Fonts: a readable system sans plus monospace; optional locally licensed period-style font later. Desktop at 1440×900, functional at 1280×720 and 1024×768. Below that, stack panels rather than making the terminal illegible. Keyboard focus is visible. Reduced motion, scalable terminal font and adequate contrast.

Default layout: top status strip (day, balance, reputation, current contract, guest state); left mail/contract list; central terminal; right handbook/contract objectives; bottom app dock. For MVP, fixed resizable or collapsible panels rather than a window manager. Handbook can stay open next to a focused terminal. Later, unlock layouts, wallpapers and cosmetics. No generic gradient-heavy component library aesthetic.

## 3. Core game loop

1. Receive email and inspect a contract: problem, constraints, reward, optional stretch objective.
2. Accept; prepare a real scenario inside the guest. Inspect files, logs, programs, permissions or processes.
3. Use the handbook, optional hints and labs. Make changes or write real code.
4. Submit work. Guest-side validators inspect the relevant state or run the solution against fixtures. Show actionable feedback; retries are free.
5. Receive payment and reputation once. Complete an independent debrief or later certification for knowledge progression.
6. Buy equipment, accept more ambitious jobs and preserve useful tools in a personal workspace. Repeat.

The player's software is inventory: copy utilities, scripts, supervisors and servers can be reused. Repeated work becomes faster as the player automates it. Later, persistent services generate income based on demonstrated functionality, not arbitrary clicks. Simulated contracts and revenue must not be presented as real income. No offline income or real-money purchases in the prototype.

## 4. Progression and economy

Three separate ledgers: **cash** (completed work), **reputation** (client trust), **knowledge** (verified competency). Start $100, reputation 0, all assessed competencies unverified. Fixed authored prices/rewards initially, no grinding or mandatory expenses. No rent, debt, timer pressure, or permanently missable contracts in MVP.

Competency levels: undiscovered → encountered → practiced → understood → mastered. A solved contract gives practice evidence. Independent explanation/prediction earns understanding. Unassisted transfer to a new problem plus later recall earns mastery. Hint use never reduces payment; it does not count as independent assessment. A missed question gives feedback and a new variant, not a permanent lockout. An entry assessment can skip tutorials and demonstrate prior competency, but never bypass the core technical proof by self-report alone.

| Upgrade | Proposed cost | Purpose | Stage |
|---|---:|---|---|
| Workspace customization | $120 | New theme, persistent visual choice | First build |
| Diagnostic toolkit | $250 | Optional live process/FD inspector (handbook stays free) | Vertical slice |
| Backup appliance | $400 | Additional save slots; one free recovery always available | Vertical slice |
| RAM/storage expansion | $600+ | Actual guest resources after tested migration | Later |
| Second server | $1,500 | Real isolated VM for networking scenarios | Later |
| Server rack | $5,000 | Multiple services/automation | Later |

Prices are provisional. Do not falsely represent cosmetic upgrades as actual emulator memory changes. Baseline editors, compiler, necessary diagnostics and reference material are free whenever required by a mission. Certification unlocks high-skill contract tiers, not core learning resources.

## 5. Curriculum roadmap

APUE 3e is the organizing reference, not a script to reproduce. Chapter groupings below are a campaign design; verify individual section mappings against the official contents and relevant primary documentation before authoring. APUE covers portable UNIX/POSIX userspace programming. Linux-only `/proc`, strace, epoll, inotify, distro administration and kernel work are clearly marked supplements. Distinguish C language behavior, C library interfaces, POSIX guarantees and observed Linux implementation details.

| Tier | Chapters | Competencies | Capstone |
|---|---|---|---|
| 1. Apprentice | 1–2 | OS interface, shell vs kernel, processes, error reporting, standards, limits | Inspect a system and build a utility |
| 2. Files engineer | 3–6 | Unbuffered I/O, descriptors, open file descriptions, offsets, metadata, links, permissions, stdio buffering, system data | Reliable copying and backup tool |
| 3. Process engineer | 7–9 | Process environment, termination, memory layout, fork/exec/wait, IDs, sessions, job control | Miniature shell |
| 4. Reliability engineer | 10 | Signal delivery, masks, handlers, interruption, safe operations | Graceful process supervisor |
| 5. Concurrency engineer | 11–12 | Threads, synchronization, cancellation, thread safety, reentrancy | Concurrent transaction processor |
| 6. Infrastructure engineer | 13–14 | Daemons, nonblocking I/O, multiplexing, locking, memory mapping | Background service with concurrent clients |
| 7. IPC engineer | 15–17 | Pipes, FIFOs, IPC mechanisms, sockets, advanced IPC | Multiprocess service and client |
| 8. Systems architect | 18–21 | Terminal I/O, pseudoterminals, applied database/network/printer projects | Integrated service platform |

Campaign estimate (not a commitment): 30–60 hours, depending on depth and prior knowledge. Full campaign needs an objective-by-objective curriculum audit. Don't claim it covers every section until that audit is done.

### Mastery design

Every learning objective has an ID, APUE chapter/section (verified when authored), prerequisites, explanation article, practice contract, assessment bank, transfer task, expected misconception and evidence rules. Four assessment modes: recall (define), prediction (what does this program do?), diagnosis (why did this fail?), implementation (build a robust solution). Prefer free response and code prediction over recognition. Local deterministic scoring for MCQ, multi-select, exact outputs and implementation tests. Free-text explanations use visible concept rubrics and self-review in the offline MVP; do not label them independently verified unless a human or optional evaluator reviews them. A later optional AI grader must show rationale and allow appeals; not required for play.

Separate open-book practice from closed-handbook assessment mode (a voluntary honor system; a local app cannot prevent external help). Generate alternate scenarios with the same underlying concept, not identical questions. Revisit weak skills later through spaced retrieval. Track independent first attempt, hint use, and delayed review; do not substitute grinding XP for competence. Export a JSON or Markdown competency report and independent question bank for an external ChatGPT oral exam. Take a pretest and a different posttest to measure learning. Examples: shared offset with dup; independent offsets with separate open calls; unlink lifetime; fork memory separation; async-signal-safe operations; EOF and pipe writer references; thread races and locking.

## 6. Operator's Handbook and onboarding

A Papers, Please-style permanent in-world field manual. Open with an explicit dock button and optional configurable shortcut that does not steal terminal control characters. Search titles, aliases, commands and concepts. Index, tab dividers, bookmarked pages and recent pages. A manual can open directly to the relevant entry from a contract or hint; remain side-by-side with terminal. Never hide basic reference information behind progress or purchases.

Four sections:
- Field reference: short practical command and editor recipes (syntax, flags, examples, gotchas, undo where possible).
- Systems theory: short original concept explanations, diagrams, observed vs conceptual distinctions, links to man pages and curriculum mapping.
- Labs: interactive, repeatable isolated experiments that visualize real guest behavior where feasible; conceptual animation explicitly labeled.
- Notebook: player notes and snippets, persistent and copyable; MVP can be a single saved scratchpad.

Initial entries: navigation and paths; reading/searching (`cat`, `grep`, `find`); redirects and pipes; Vim normal/insert modes, Esc, `:wq`, `:q!`, movement, undo, searching; Nano alternative if present; users and permissions; C compile/run and errors; file descriptors/open/read/write/close; inode/link/unlink; stdio buffering; troubleshooting and reset. Articles may have expandable advanced information. Use real guest tool flags (BusyBox variants may differ from GNU). Explain man pages if installed; do not assume every command is available.

Onboarding is just-in-time and skippable. Start with a short message and live guest prompt. First encounter with editing: explain modes and save/quit, optionally copy a cheat sheet, allow alternative editor. First compile: minimal C syntax, headers, executable, exit status and error messages. First destructive action: explain recovery; never introduce modal warnings for every routine command. Tutorials can be reopened. Prefer explicit lesson triggers and observable milestone events over parsing terminal input as a source of truth. Never insert commands into a busy terminal without clear user action. Hint ladder: conceptual nudge → investigation tool → relevant handbook passage → walkthrough. No financial penalty.

## 7. Contracts and vertical slice

### First-night slice: P0, three short missions

**C01 — Lost paperwork ($40).** A dispatch invoice is buried in a realistic fixture tree. Find a token and create `/work/out/invoice.txt` containing the exact invoice ID followed by newline. Validate guest file contents; support any tool or solution. Teach paths, find/grep, stdout and redirection. A wrong submission reports what is missing without changing cash. Use unique fixture data, not UI answer literals.

**C02 — Change of address ($60).** Update `/work/dispatch/config.ini` from port 8080 to 8081 without changing other required keys. Validate parseable settings and retained values. Seed a misleading sample config elsewhere. Offer Vim tutorial and editing alternatives. If the guest lacks Vim, expose vi accurately and document differences; install actual Vim for the polished slice. Do not require a specific editor.

**C03 — Access denied ($80).** A synthetic service account cannot read `/work/dispatch/private.cfg`. On a real Linux-native filesystem, set up users, groups and permissions; verify access by the intended service identity and denial for an unrelated user, preserve file contents. If the guest cannot support these checks, stop and document the blocker rather than fake the validator. Teach ownership, effective access and least privilege.

Reward sequence: $100 → $140 → $200 → $280, once per contract. Purchase $120 workspace theme, verify balance and persistence. Three missions can reuse a single disposable VM with isolated work paths, fixtures and idempotent setup. Require a meaningful short deterministic assessment (e.g., permissions vs ownership, redirection, descriptors if actually introduced). Wrong answer yields explanation and retry with a variant. P0 is a 10–25 minute prototype, not mastery of chapters 1–5.

### P1 — Polished vertical slice (60–120 min design target)

C04 — A simple request: real C utility copies file data using open/read/write/close, handles short writes and errors, tested on binary input, empty input and larger data. Provide starter C and reference, not final answer.

C05 — Ghost in the filesystem: real process holds an unlinked log on an isolated Linux-native filesystem with limited capacity; inspect open references, reclaim space without killing the service; confirm service alive and continued operation. If a lab uses simplified numbers, label it. Do not run the inode experiment on 9p without verifying semantics.

C06 — Missing transactions: stdio buffering loses records after abrupt process termination. Compare normal exit, fflush and crash; distinguish kernel acceptance from crash durability, introduce fsync in follow-up. Use predictable fixtures and no misleading claims about persistence.

P1 capstone — The Archivist: implement a reliable copy/backup utility from a spec, validate unseen fixtures, handle errors and demonstrate file descriptor/offset/permission understanding. Add labs for descriptor sharing, unlink lifetime and stdio buffering, backed by real experiments or clearly marked conceptual diagrams. Add certification with new scenarios. Expand handbook, recurring client messages, diagnostic and backup upgrades.

### Contract data and lifecycle

Data-driven definitions include id, schemaVersion, title, clientId, message, reward, reputation, prerequisites, objectiveIds, handbookRefs, hintStages, setup/validate/reset artifact IDs, timeout and optional assessment IDs. Setup/validation are trusted authored guest artifacts identified by allowlisted IDs, not arbitrary JS passed from UI. State machine: locked → offered → setting up → active → validating → needs work or completed; setup failure → recovery. Completion and payout are idempotent. Replays never award twice. Keep contract progress independent of terminal content and allow manual submission. Validate actual state and required invariants; negative cases must fail. Store authored tests for alternative solutions and failure modes.

## 8. Technical design

### Client-side architecture

React + Vite + strict TypeScript; Motion for React (`motion/react`) for animation; Tailwind CSS v4 for layout and CSS Modules for custom styling; shared semantic CSS tokens; Lucide React; Zustand for domain/UI state; SVG for teaching diagrams; xterm.js (`@xterm/xterm` and fit addon) for terminal; v86 for x86 emulation; IndexedDB via idb for save records; Vitest, React Testing Library and Playwright for testing; ESLint and Prettier. See `ARCHITECTURE.md` for required repository structure, component ownership, styling, motion and native Windows conventions. Use a pinned emulator build and compatible BIOS/kernel assets. No backend for P0. Host on static web hosting once local proof works. No real host shell bridge or user machine filesystem mounting. Disable guest external networking initially; any future relay must be explicitly designed.

Use the feature-first layout in `ARCHITECTURE.md`: `src/app/`, `src/features/`, `src/game/`, `src/content/`, `src/runtime/`, `src/storage/`, `src/shared/` plus root `guest/`, `tests/`, `scripts/`, `docs/`. One stable emulator instance, not recreated on render. Tear down cleanly on reset; cap timers/output; guard malformed events; avoid injecting guest output as HTML. Treat guest and local saves as untrusted/editable; no anti-cheat claim.

### Emulator spike (critical path)

Start from upstream v86 serial example with compatible Buildroot kernel/BIOS or an already verified x86 guest. Do not spend the first session building a distro. Choose a final lightweight image based on actual capabilities; Alpine x86 or a custom Buildroot guest are candidates, not commitments. Confirm exact CPU/ABI, Linux-native writable filesystem, shell, editors, user tools, compiler, libc headers, guest diagnostics and performance. The P0 host is native Windows PowerShell; use prebuilt guest assets and portable Node scripts. If custom x86 guest builds become necessary later, use dedicated Linux CI rather than requiring WSL or Docker on the development PC. Verify artifact origin, version and hashes; download through a reproducible script, document licenses and do not commit huge binary blobs. Before public distribution, audit emulator, BIOS, kernel, distro and tool licenses and obligations. Use no unverified arbitrary downloads.

Use serial0 for player terminal. Prefer a separate UART (`uart1`, guest `/dev/ttyS1` if configured) or dedicated 9p mailbox for structured RPC. Confirm APIs in the pinned library, device setup and tty modes; guest daemon can start as a small shell/C service using fixed commands. Use 9p only for exchange, not as proof of native UNIX semantics. Guest boot READY handshake; bounded NDJSON or mailbox request/response IDs, timeout, version, failure recovery. Only one operation at a time initially. Do not type hidden validation commands into the player's interactive shell while Vim or another foreground task is running. Single serial prompt detection may be used only during the initial boot spike; not the shipped bridge.

Suggested adapter: `boot`, `dispose`, `onTerminalBytes`, `sendTerminalInput`, `setupContract(id)`, `validateContract(id)`, `resetContract(id)`, `captureSave`, `restoreSave`. Optional `telemetry`, `resize` with honest support detection. Record actual guest outputs and return structured result codes. Build a clearly labeled fake runtime ONLY for UI unit tests; real VM integration is the acceptance gate. No fake green status if the bridge fails.

Example envelope: `{ "v":1, "id":"req-7", "method":"contract.validate", "params":{"contractId":"c01"} }` → `{ "v":1, "id":"req-7", "ok":true, "result":{"passed":false,"checks":[{"id":"output","passed":false,"message":"Missing invoice.txt"}]} }`. Transport success is distinct from validation pass. Never run commands on the host based on guest requests. No evaluation of raw guest JSON as JS.

### Persistence and recovery

Versioned profile in IndexedDB: wallet, completed IDs, reputation, active contract, knowledge, hints, preferences, notebook; persist transactionally with payout. Guest save separately includes image/build identifier, emulator version, configuration, snapshot/disk state and metadata. v86 snapshots require compatible versions and options; verify actual persistence of guest disk/9p data and working files after reload, rather than assuming a snapshot includes them. Handle quota errors and mismatches explicitly. First-night fallback: honest profile-only save, mark active guest scenario reset on reload, preserve only validated exports; do not advertise guest persistence until verified. Provide explicit reset contract, reboot guest and full reset (confirmation), with free recovery; avoid stale validation callbacks awarding after reset. Later retain personal tools in portable exports and support backups. No hidden loss of work.

### Visual diagnostics

Use bounded polling of actual guest telemetry (e.g., /proc for Linux process data) where supported, not fabricated live graphs. Show data source, last update, unavailable state. Interactive conceptual lab can explain kernel structures not directly observable; label simplified visualization. Later: process tree, FD/offset inspector, links, buffering, pipe ownership, memory mappings, network topology. User can always compare with guest commands. Diagnostics aid comprehension, not replace the terminal.

## 9. First-night implementation gates

**Gate A — genuine Linux:** Local app boots guest, terminal handles ls, file creation/readback, Ctrl+C and interactive editing; test real terminal output. Measure cold boot and input responsiveness on available machine; report device/browser. Verify a separate bridge operation can observe a file changed by player. If blocked, focus on this and leave exact repro; do not ship simulated Linux.

**Gate B — playable loop:** C01, C02, C03 as supported, state transitions, handbook, contextual editor help, hint ladder, validation pass/fail, one-time rewards, theme purchase. Guest errors visible. At least one complete real contract is minimum success; remaining missions must be clearly disabled if not implemented.

**Gate C — retain and polish:** Profile save across reload; verify guest persistence if possible, otherwise disclose profile-only fallback. Reset/retry, deterministic assessment with feedback, keyboard focus, readable responsive panels. Browser screenshots and smoke test. Include reproducible setup, commands, asset sources, limitations and next task.

Tests: reward idempotency, failed validation earns nothing, stale/duplicate RPC reply ignored, setup/reset failure recovery, handbook search, purchase insufficient funds and duplicate purchase, corrupted save/version handling. Browser test must show boot → real guest command → fail check → actual fix → pass → reward once → reload. Add C02/C03 negative and alternative solution tests where implemented. Browser tests may be skipped only with a documented actual environment blocker; never claim unrun tests passed.

Performance targets, not verified facts: acceptable first boot on typical laptop (<30s after assets cached if practical), responsive terminal, no unbounded output, avoid constant telemetry polling. Record actual measurements instead of guessing. Scope cut order: cosmetic extras, third mission, advanced persistence, polish; never replace the real guest/bridge or fake assessment coverage.

## 10. Out of scope tonight / later roadmap

No custom distro unless truly required, no kernel modules, multiplayer, real SSH targets, external network, cloud VMs, AI tutor, full window manager, mobile polish, entire APUE campaign, procedurally generated curriculum, online economy or monetization. No real company IP or proprietary data. After P0, validate that a short playtest produces correct answers on unseen problems, then extend to P1, followed by chapter-by-chapter content. Keep this project independent of other game commitments. Business model and final title remain undecided.

## 11. References and verification

- APUE 3e official table of contents: https://apuebook.com/toc3e.html (direct fetch was unavailable during drafting; chapter roadmap uses the indexed listing and standard chapter organization; confirm detailed sections before authoring).
- Publisher: https://www.pearson.com/en-us/subject-catalog/p/advanced-programming-in-the-unix-environment/P200000000628
- v86 upstream: https://github.com/copy/v86 ; serial example: https://github.com/copy/v86/blob/master/examples/serial.html ; types: https://github.com/copy/v86/blob/master/v86.d.ts ; save example: https://github.com/copy/v86/blob/master/examples/save_restore.html
- POSIX: https://pubs.opengroup.org/onlinepubs/9799919799/ ; Linux man pages: https://man7.org/linux/man-pages/
- xterm.js: https://xtermjs.org/

This is a design and engineering handoff, not a tested implementation. Guest compatibility, compile performance, storage, exact transport API and licenses must be verified by the implementation agent. All prices, schedule, fiction and working title are design proposals.
