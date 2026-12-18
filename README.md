# ROOT ACCESS_ · unixrpg.com

A single-player systems RPG for desktop browsers. Take seven dispatch jobs, work at a genuine Linux prompt and submit the resulting guest state for inspection. All money is fictional. Local prototype only.

![The first shift on the Atlas workstation](docs/screenshots/desk-1440.png)

## Start on Windows

Use native PowerShell, Node 24.12.0 and npm 11.6.2 (tested versions). In the repository root run

```powershell
npm ci
npm run assets
npm run dev
```

Open the printed local URL, normally http://localhost:5173. The initial install needs npm, raw.githubusercontent.com, dl-cdn.alpinelinux.org and i.copy.sh. No WSL, Docker, backend, guest network relay or API credentials. Keep one tab per profile and use the same origin between sessions.

1. Wait for **Linux Online** and accept **Lost paperwork**.
2. Click the terminal. Try `pwd`, `ls` and `grep -r "Route 42" /work/records` inside Linux. Check the entire matching record.
3. Use the handbook alongside the shell. Free hints include a full walkthrough. **Submit work** checks the actual guest state. Missing or incorrect files cost nothing.
4. Earn $40, $60, $80, $120, $150, $180 and $270 once each. Try the independent assessment and buy Harbor dusk for $120 in the market.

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

Finish the starter’s transfer function. The starter deliberately returns failure until edited. Check the C file copying and File descriptors handbook pages. Submit the saved source for a fresh compilation and real guest tests. Inspect `cat /work/build.log` on a build error. Save a copy of your work in Notebook before reboot.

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

**Profile only.** IndexedDB stores pay, reputation, completed jobs, hint stages, assessment results, notes and preferences. Reloading or rebooting erases all Linux files. Accept an interrupted contract again. The circular arrow resets that job’s fixtures. Settings can reboot Linux or erase both profile and guest after confirmation. Exit vi with Esc then `:q!` and Enter before resetting. If boot fails, rerun `npm run assets` and reboot. Start Vite again after editing guest scripts.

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

On native Windows with Chrome 159, the suite runs 18 unit/component tests and six browser scenarios. See the status report for measured boot times. The guest runs Linux 6.8.12 i686 with BusyBox ash, vi, grep, awk, sed, chmod and su. TinyCC and musl headers support dynamically linked i386 programs. [See the repaired dispatch spool](docs/screenshots/reclaimed.png).

See [current status and test coverage](docs/STATUS.md), [milestones and open issues](docs/PROGRESS.md) and [asset URLs, SHA-256 pins and licensing](docs/guest-assets.md).
