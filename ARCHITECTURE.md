# ROOT ACCESS — Frontend and repository architecture

The local Windows build implements seven contracts in a single Vite application. The original P0 tree below records intended responsibilities. This section describes the current implementation.

## Interactive workstation

The owner of the guest remains App. Desktop mounts the console once per operator. A sibling Workstation lazily imports the R3F scene, Drei loader, Three.js and GLSL only for WebGL 2 users with the room enabled. No VM, command parser or reward logic lives in the render tree. The world consumes display values and emits navigation and profile preference changes. The HTML console uses visibility, opacity and inert input boundaries while the camera leans in. It never becomes a WebGL texture.

- `features/environment/presentation.ts` defines the five views, world-space hit volumes, bounded pan and camera poses. Only the seat can enter another view. Transitions reject additional navigation until settled. Timeout completion does not depend on the WebGL animation loop. Loss of WebGL or an asset error returns directly to the console.
- `usePresentation` owns motion preferences, exclusive keyboard handoff and the exact configured shortcut. Only the room handles arrow panning. Escape remains available to xterm. Handbook content, current page, bookmarks and notes have one owner in Desktop and the profile. The manual is a sibling of the console so it can also open while Linux is off.
- `Camera` interpolates position, orientation and field of view. A single demand canvas renders movement and display changes. Completed computer focus sets the frame loop to never. Low mode reduces pixel density and drops antialiasing and lamp shadows. Standard caches a static 1024² lamp shadow. Contact shading, glass, the night view and surface maps are generated locally.
- `Assets` shares the cached geometry and clones materials per mounted scene. It disposes owned textures and materials on exit. Physical finish follows the existing dusk flag. The parcel switches between Packing and Spares. Profile v1 migrates room settings separately from camera state. The stored values are quality, sensitivity, shortcut, lamp and parcel. See [model conventions](docs/MODELS.md).

## Milestone 02 implementation

The dispatch pane keeps the current contract mounted while a Motion child slides offscreen. The native section owns `inert` and `aria-hidden`. Its toggle stays outside the hidden section. The terminal changes width once per toggle and reuses its existing resize observer. Opening the handbook reserves its reading space. The page stack clips the 3D turn inside the binding, while each individual leaf remains scrollable.

For production, `npm run build` invokes `npm run assets` through prebuild before typechecking and bundling. Vercel uses Node 24, Vite and static `dist` output. The guest and compiler run entirely in the browser. Generated guest binary inputs stay out of Git. See [build and hosting notes](README.md#vercel-build).

- `app/App.tsx` owns operator selection, introduction and session lifetime. No emulator boots at the title. Power or loading a powered operator starts one Linux instance. Returning to title invalidates pending operations and disposes it. Desktop keeps TerminalPanel mounted while mail, handbook and dialogs change. Only the art and UI layers belong in `shared/Room`. The title and software retain the black backdrop. The seated environment lives under features/environment.
- `storage/slots.ts` uses IndexedDB database unixrpg v1, store profiles. Slot keys 1 through 3 contain an operator UUID, metadata and profile. Source keys are UUID-prefixed. A single read/write transaction copies legacy operator and source records to slot 1 and adds a migration marker. The originals remain until explicit removal, replacement or reset. The write path compares operator IDs to reject stale writes to replaced slots. Use one tab per operator.
- `game/orientation.ts` advances only on the expected event. The location exercise uses a fixed ttyS1 request checked against /work/location in Linux. Player input is never parsed. A separate delivery field encodes whole seconds remaining, unread (−1) or opened (0). The contract prefix identifies which job. Hidden tabs, modal tools, onboarding and offline time do not count. Manual polling is allowed. Payment and scheduling happen together in the idempotent profile transition.
- `app/useWorkstation.ts` observes session changes to schedule cues and settlement feedback. Motion presets live in `shared/motion.ts`. The Web Audio mixer lazily starts on player interaction. No playback or animation callback can change rewards. Harbor dusk changes the software palette and terminal phosphor.
- `features/handbook` is a floating, nonmodal printed field manual. Pointer capture and bounded motion values move the book independently of terminal size. Page keys are scoped to the manual. Search, bookmarks, illustrated references, conceptual labs and notes are free. Software windows retain the cyan, amber and phosphor workstation palette.

## Stack and conventions

React + strict TypeScript + Vite, npm with committed package-lock.json, Motion for React (`motion`, imports from `motion/react`), Tailwind CSS v4 via its Vite plugin, CSS Modules for custom component styling, semantic CSS custom properties, Lucide React icons, Zustand for serializable domain/UI state, xterm.js and fit addon, v86, IndexedDB via idb, SVG for teaching diagrams. Vitest, React Testing Library, Playwright, ESLint and Prettier. Use stable mutually compatible versions; record actual versions in the lockfile. No Emotion, second animation framework, full component kit, routing library, React Flow, or canvas engine for P0 unless a documented concrete requirement justifies it. No paid Motion features. React Flow is a later candidate for complex interactive graphs only.

## Target repository tree

This is an ownership map, not an instruction to create empty folders. Add files as features land. Keep a flat structure within each small feature until it needs nesting.

```text
root-access/
├── AGENTS.md
├── GDD.md
├── ARCHITECTURE.md
├── BOOTSTRAP_PROMPT.md
├── README.md
├── package.json / package-lock.json
├── vite.config.ts / tsconfig*.json
├── eslint.config.js / playwright.config.ts
├── .editorconfig / .gitattributes / .gitignore
├── .github/workflows/ci.yml
├── docs/
│   ├── STATUS.md
│   ├── guest-assets.md
│   └── decisions/                     # short ADRs when justified
├── public/
│   └── vm/                            # generated/downloaded pinned assets, ignored
├── scripts/                           # portable Node tooling, asset fetch/verify
├── guest/
│   ├── bridge/                        # guest-side protocol and service
│   └── contracts/<contract-id>/       # setup, validation, reset scripts
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx
│   │   ├── AppProviders.tsx
│   │   └── Desktop.tsx
│   ├── features/
│   │   ├── workstation/               # desktop chrome, dock, status strip
│   │   ├── terminal/                  # TerminalPanel, useTerminal lifecycle
│   │   ├── contracts/                 # list, details, submit, hints
│   │   ├── mailbox/
│   │   ├── handbook/                  # search, article view, bookmarks
│   │   ├── onboarding/                # contextual help, skip/replay
│   │   ├── market/
│   │   ├── assessment/
│   │   ├── labs/                      # as implemented
│   │   └── settings/
│   ├── game/
│   │   ├── contracts/                 # rules and state machine
│   │   ├── economy/                   # idempotent rewards/purchases
│   │   ├── progression/
│   │   └── state/                     # Zustand composition/selectors
│   ├── runtime/
│   │   ├── GuestRuntime.ts             # typed interface
│   │   ├── v86/                       # adapter, lifecycle, configuration
│   │   └── protocol/                  # validation, request IDs, timeouts
│   ├── content/
│   │   ├── contracts/                 # typed authored definitions
│   │   ├── handbook/
│   │   ├── curriculum/
│   │   └── assessments/
│   ├── storage/                       # IndexedDB, versioned saves/migrations
│   └── shared/
│       ├── ui/                        # Button, Panel, Dialog, Tabs, etc.
│       ├── styles/                    # tokens.css, global.css, themes
│       ├── motion/                    # shared variants/transitions
│       └── lib/                       # narrow reusable helpers
└── tests/
    ├── e2e/                           # real guest smoke + game loop
    ├── integration/                   # protocol and storage
    └── fixtures/                      # labeled test-only mock runtime
```

Use colocated `*.test.ts(x)` unit/component tests and `*.module.css` for bespoke styling. Example: `features/handbook/HandbookPanel.tsx`, `HandbookPanel.module.css`, `HandbookPanel.test.tsx`, `useHandbookSearch.ts`. Keep content as typed data with stable IDs, not inline JSX. Use PascalCase components, camelCase hooks/functions, kebab-case feature directories and descriptive filenames. Avoid generic `utils.ts`, giant components, ubiquitous barrels, and premature abstraction. Use `@/` alias for cross-layer imports, relative imports for neighbors. Expose small feature public APIs when another feature truly needs them.

## Dependency boundaries

- App composes features and concrete runtime/storage implementations. Features consume domain actions, selectors, content and shared UI; do not reach into another feature's private files.
- Game owns rules and state transitions, is independent of React, browser APIs and v86, and accepts a typed guest/persistence interface through orchestration/injection. Pure calculations remain testable outside Zustand.
- Runtime owns emulator lifecycle and communication; no imports from UI or game stores. Runtime contract IDs and response types use small neutral types/interfaces as needed without cycles. Storage owns serialization and migrations, not gameplay rules.
- Shared UI is presentational and never imports game, feature or runtime code. Content has no UI or live runtime dependencies. Wire cross-cutting orchestration at app/service boundaries, not in click handlers or global event buses. Do not create a DI framework.
- Keep guest and terminal objects out of serializable Zustand state. Keep high-frequency terminal bytes out of React rendering; subscribe directly and clean up listeners. Store only bounded, display-relevant telemetry with narrow selectors. One guest session per active workstation; resetting the guest is explicit, not an effect of opening or closing a panel.

## Component composition (P0)

```text
App
└── AppProviders (MotionConfig, injected services)
    └── Desktop
        ├── StatusBar (wallet, reputation, guest status)
        ├── WorkArea
        │   ├── LeftPane
        │   │   ├── MailboxPanel
        │   │   └── ContractList
        │   ├── TerminalPanel [stable mounted terminal]
        │   │   ├── TerminalToolbar
        │   │   └── TerminalViewport [xterm-owned DOM]
        │   └── RightPane
        │       ├── ContractDetail
        │       │   ├── ObjectiveList
        │       │   ├── HintLadder
        │       │   └── SubmitContractButton
        │       └── HandbookPanel
        │           ├── HandbookIndex / Search
        │           └── HandbookArticle
        ├── AppDock
        ├── ContextualHelp
        ├── NotificationHost
        └── DialogHost (market, assessment, settings, recovery)
```

This describes responsibilities, not mandatory wrappers or simultaneous visibility. Prefer accessible fixed/collapsible panes for P0; let handbook and terminal coexist. Keep focus management deliberate. Do not remount the terminal, drop input, or steal focus when a toast or tutorial appears. Use ResizeObserver and xterm fit addon on actual visible size changes; avoid transform-scaling the live terminal or continuously fitting on animation frames. If resizing is supported by the guest, propagate terminal dimensions through the runtime. Release listeners and terminal instances on real teardown; test React StrictMode lifecycle.

## Styling and motion direction

Use near-black surfaces, thin cyan lines, amber receipts, green terminal text, red errors and restrained violet accents. Reserve printed paper and serif type for the operator’s manual. Tailwind for common layout/spacing; CSS Modules for page chrome, paper edge/shadow, terminal framing and complex selectors. Define semantic tokens in `shared/styles/tokens.css` (surface, ink, border, accent, success/warning/error, type, spacing, radius, elevation, timing, easing). Expose suitable tokens to Tailwind with @theme; use CSS variables directly in modules. Theme purchases override tokens, not scattered conditionals. Use static utility classes or CSS vars for dynamic values; no generated Tailwind class strings. Inline styles only for truly dynamic measurements or custom properties. No CSS-in-JS duplication, random hardcoded hexes or inaccessible tiny text.

Motion for entrances/exits, springy dock interactions, shared-layout selection, reward feedback and teaching diagrams; CSS transitions for simple hover/focus. Centralize durations/easings/variants. Suggested timings: 100–150 ms button feedback, 150–220 ms panel transitions, 180–280 ms handbook page changes, 250–450 ms reward/achievement feedback. Use transform/opacity primarily, avoid constant animated filters or expensive shadows, no perpetual decorative animation by default. Use MotionConfig reducedMotion="user" plus CSS prefers-reduced-motion, and disable nonessential effects in reduced-motion settings. Animations may not block commands, delay validation or trigger economy state changes. Reward animation reflects a committed payout, never causes it. Keep actual telemetry separate from illustrative animation; label conceptual labs. No mandatory CRT scanline, flicker or blur; optional visual effects default off.

Minimum visual QA: screenshots at 1440x900 and 1280x720, usable at 1024x768; verify terminal keyboard focus and typing while handbook open, contrast, focus ring, reduced motion, no clipped controls, no input loss when switching panes, no emulator reboot on UI transitions. Prefer one well-polished contract loop over decorative extras. Use screenshot evidence of the real app rather than generated mockups.

## Windows-native and engineering hygiene

Native Windows PowerShell is the default development host; no WSL, Docker, Hyper-V or separate Linux VM required for P0. Use Node scripts rather than bash for host tooling. Run Linux shell scripts only in the emulated guest or later dedicated Linux CI guest-image build. `.gitattributes` enforces LF for `*.sh` and guest text files. Use `node:path`, platform-neutral npm scripts and no absolute developer paths. Use a prebuilt compatible pinned guest image; store binary provenance, hashes and licenses; no giant binaries committed. Linux-specific verification happens inside guest. Add CI for lint/typecheck/test/build and browser smoke when available; include Windows validation or document why unavailable. Commit lockfile, exclude build output, browser artifacts, local saves and downloaded guest blobs. Document reproducible `npm ci`, asset setup, `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:e2e` (or explicitly report missing commands). No remote push or deployment without permission.

References: https://motion.dev/docs/react ; https://motion.dev/docs/react-accessibility ; https://tailwindcss.com/docs/theme ; https://vite.dev/guide/features ; https://xtermjs.org/docs/guides/using-addons/ .
