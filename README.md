# ROOT ACCESS_ · unixrpg.com

A single-player systems RPG for desktop browsers. Take seven dispatch jobs, work at a genuine Linux prompt and submit the resulting guest state for inspection. All money is fictional. Local prototype only.

![Seated at the ATLAS workstation](docs/screenshots/room-seated.png)

## Start on Windows

Use native PowerShell, Node 24.12.0 and npm 11.6.2 (tested versions). In the repository root run

```powershell
npm ci
npm run assets
npm run dev
```

Open the printed local URL, normally http://localhost:5173. The initial install needs npm, raw.githubusercontent.com, dl-cdn.alpinelinux.org and i.copy.sh. No WSL, Docker, backend, guest network relay or API credentials. Keep one tab per profile and use the same origin between sessions.

1. Choose **New Game**, an empty slot, and an operator name. Start the shift, advance or skip the introduction, click the physical monitor or **Use computer**, then choose **Power on**. Wait for **Linux Online**. Follow the welcome packet or skip orientation. Open **Mail** and accept **Lost paperwork**.
2. Click the terminal. Try `pwd`, `ls` and `grep -r "Route 42" /work/records` inside Linux. Check the entire matching record.
3. Use the handbook alongside the shell. Free hints include a full walkthrough. **Submit work** checks the actual guest state. Missing or incorrect files cost nothing.
4. Earn $40, $60, $80, $120, $150, $180 and $270 once each. Try the independent assessment and buy Harbor dusk for $120 in the market.

## At the desk

Move the pointer to an edge or use the arrow keys while the room has focus. The arrow buttons turn in steps. Home or the crosshair recenters the chair. Click an object or Tab to its control. The lamp switches on and off, the manual shares the desktop reader, and the tower shows the guest configuration. Turn right to unpack the service kit. The kit and Harbor dusk case are decorative.

Choose **Return to room** below the terminal or press **Alt + Shift + R**. Linux keeps running. Escape stays available inside vi. Settings includes a choice of shortcut, pan speed, Standard, Low and 2D only. Reduced motion disables edge panning and skips camera travel. If WebGL 2 or the room asset fails, the complete computer opens directly.

The [editable Blender source and export instructions](docs/MODELS.md) are optional for development. The runtime GLB ships with the project.

## Playing a shift

After orientation, use the upper-right button on Mail or Contract to [slide the pane away](docs/screenshots/pane-hidden.png) and widen the terminal. The edge button restores the selected view. Choosing Mail in the dock or opening a transmission also brings the pane back. The extra Handbook tab is only present during orientation. The dock and contract references remain available.

**Continue** resumes the last valid operator. **Load Game** shows three browser-local slots and controls for renaming and deleting. The former single save and its backed-up sources migrate together to the first slot. Confirming a slot replacement, deletion or reset clears that operator’s backups. Only explicit source backups return inside Linux. Reaccept interrupted jobs after reboot.

**Handbook** opens a bound field manual. Open the cover or use **Index**, **Bookmarks** and **Notebook**. Drag the spine or top label to move it. With the label focused, use arrows to reposition, Shift for larger steps, and Home to reset. Drag the page number horizontally, click Prev or Next, or use Page Up and Page Down in the manual. Escape puts it away. Terminal keystrokes stay in xterm. **Replay terminal tutorial** is at the end of the index once Linux is online.

Mail arrives after 5, 10, then 15 seconds of active play. Later jobs take 6 seconds. **Check mail now** or **Next contract** requests the next eligible job early. **Wallet** shows paid receipts. **Career** shows the certification requirements. The sound mixer is in **Settings**.

The current backdrop is pure black. [Manual cover](docs/screenshots/cover.png) · [Open manual](docs/screenshots/manual.png) · [Payment](docs/screenshots/settled.png)

## C04 · A simple request

Previous profiles with C01–C03 paid can go straight to C04. Run `npm run assets` after updating or reinstalling dependencies. Accept C04, then use the **Linux terminal** for these commands.

```sh
cd /work
vi copy.c
cc -Wall -o copy copy.c
./copy sample.bin trial.bin
echo $?
cmp sample.bin trial.bin
```

Finish the starter’s transfer function. The starter deliberately returns failure until edited. Check the C file copying and File descriptors handbook pages. Submit the saved source for a fresh compilation and real guest tests. Inspect `cat /work/build.log` on a build error. Use **Backups** to save copy.c before reboot.

## C05 · Ghost in the filesystem

Existing four-job profiles unlock C05 without replaying earlier work. Accept the contract, then compare the filesystem’s free space with its visible files in the Linux terminal.

```sh
df -k /work/spool
du -k /work/spool
p=$(cat /work/dispatch.pid)
ls -l /proc/$p/fd
```

Recover at least 3,584 KiB of free space on the original mount and leave the original dispatchd able to log another ticket. The **Open but deleted** page explains Linux’s /proc links and the logger’s signal behavior. Reset C05 if the service exits. Resetting recreates the temporary spool, so keep unrelated files outside it.

## C06 · Missing transactions

After C05, accept C06 and run these commands inside the guest.

```sh
cd /work/ledger
./demo
sh check.sh
vi record.c
```

The demo compares three fully buffered files after a writer exits or is killed. The starter passes the normal exit check but loses an acknowledged entry under SIGKILL. Repair the function in record.c so each entry is visible to Linux before success is reported. Preserve the caller’s stream and report errors. Run `sh check.sh` again to practice, then use **Submit work** to get paid. The handbook explains buffering, flushing and the separate question of storage durability.

[View the experiment](docs/screenshots/stdio.png) · [View the completed job](docs/screenshots/ledger.png)

## C07 · The Archivist

Profiles with C06 paid can accept the capstone immediately. Northstar needs a backup while a scanner has a manifest open. In the guest, read the specification and try the shared-offset experiment.

```sh
cd /work/archive
cat SPEC
./offsets
vi archive.c
cc -Wall main.c archive.c -o archivist
./archivist sample.bin copy.bin
echo $?
cmp sample.bin copy.bin
ls -l copy.bin
```

Implement `archive` in `archive.c`. The supplied CLI reads a header before calling your function. Copy from byte zero into a new private file, preserve the input position and handle failures. Reusing the same destination should fail. **Submit work** compiles your source with a separate caller and fresh inputs. Read `build.log` for compiler errors.

Open **Assessment → Archivist assessment** for three independent predictions. You can take them before or after C07. Passing the guest checks earns $270 and 3 REP. Certification also requires the predictions. Hints and retries are free.

[View the lab](docs/screenshots/archive.png) · [Try the prediction](docs/screenshots/prediction.png) · [View a certificate](docs/screenshots/certified.png)

## Saves and recovery

**Back up your source before reloading.** Save changes in Linux first. In vi press Esc, type `:wq` and press Enter. Open **Backups** in the dock, select **Back up** next to the desired file, and wait for the saved message. Repeat after later edits. The panel shows the byte count and time of the last successful save.

| Contract | Linux source path |
| --- | --- |
| C04 | `/work/copy.c` |
| C06 | `/work/ledger/record.c` |
| C07 | `/work/archive/archive.c` |

Each path has one free slot for 1 byte to 16 KiB of UTF-8 source without NULs. Use regular files without links. The browser stores these backups in IndexedDB alongside your profile, notes and assessment progress. Keep the same browser profile and site address, including port. Clearing site data or confirming **Reset profile and Linux** removes the backups.

- **Reload or Reboot Linux** creates a fresh guest. Saved sources return automatically to their original paths. Reaccept an interrupted contract to recreate its fixtures. Recompile programs as needed. Other guest files, running processes and edits made since the last backup are lost.
- **Reset contract** reinstalls the starter. To recover your version, exit your editor and choose **Backups → Restore**. Confirm before replacing the Linux file.
- **Delete backup** removes that browser copy only. If a slot fails verification, it remains marked as damaged. Other valid slots still restore.

[Backups panel](docs/screenshots/backups.png) · [Restored files in Linux](docs/screenshots/restored.png)

If boot fails, rerun `npm run assets` and reboot. Restart Vite after editing guest scripts.

## Vercel build

The repository root contains [vercel.json](vercel.json). It selects Vite, installs the locked dependencies with `npm ci --include=dev`, runs `npm run build` on Node 24.x and serves `dist` as static files. The production prebuild automatically runs `npm run assets`. Keep npm lifecycle scripts enabled. No environment variables or server functions are needed. See [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json) and [Node version selection](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

Build workers need access to the four download hosts listed above. The asset step checks the pinned downloads and creates the guest archive. A missing or changed download fails the build. Never bypass a digest mismatch. Keep `public/vm`, `dist` and `.vercel` out of Git. The deployed output must include `/models/workstation.glb` and both WASM files, both firmware files, the kernel and the guest archive under `/vm/`. The unversioned guest files revalidate on request. Keep these paths free of HTML fallback rewrites.

For a hosted smoke test, check that `/vm/v86.wasm` returns `application/wasm`, power on, wait for **Linux Online** and run `uname -m` and `cc -v`. Choose one canonical production origin for unixrpg.com. Saves on localhost, preview URLs and other hostnames remain separate. Review the [guest redistribution checklist](docs/guest-assets.md#license-inventory-for-development) before publishing.

## Verify

```powershell
npm run lint
npm run typecheck
npm test
npm run build
$env:CHROME_CHANNEL = 'chrome'
npm run test:e2e
$env:PREVIEW = '1'
npm run test:e2e
Remove-Item Env:PREVIEW
```

With no installed Chrome, leave CHROME_CHANNEL unset and run `npx playwright install chromium` first. Tests start their own server on localhost port 5190 and write screenshots under test-results. The preview run uses the last build. Never distribute dist without reviewing the guest licenses.

On native Windows with Chrome, the suite runs 31 unit/component tests and 15 browser scenarios, including a full shift with WebGL disabled and another through the physical workstation. See the status report for measured boot times. The guest runs Linux 6.8.12 i686 with BusyBox ash, vi, grep, awk, sed, chmod and su. TinyCC and musl headers support dynamically linked i386 programs. [See the repaired dispatch spool](docs/screenshots/reclaimed.png).

See [current status and test coverage](docs/STATUS.md), [milestones and open issues](docs/PROGRESS.md) and [asset URLs, SHA-256 pins and licensing](docs/guest-assets.md).
