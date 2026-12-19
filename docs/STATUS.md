# Midnight Protocol · Seven playable contracts · 2026-12-18

Local Windows build ready for playtesting. No deployment. For implementation notes see [PROGRESS](PROGRESS.md). The [asset record](guest-assets.md) lists the pinned URLs, licenses and boot protocol.

## Reproduce

Windows PowerShell, Node 24.12.0, npm 11.6.2 and Google Chrome 159.0.8154.107. From the checkout run `npm ci`, `npm run assets`, then `npm run dev`. Open http://localhost:5173. Stop the server with Ctrl+C in PowerShell. Playwright uses port 5190 independently.

| Command | Local result |
| --- | --- |
| `npm ci` and `npm run assets` in fresh setup directory | Passed at C04. C05 through C07 reuse the same pinned downloads and regenerate the overlay from repository files. ESLint 9 end-of-support warning. |
| `npm run lint` and `npm run typecheck` | Passed |
| `npm test` | 29 passed across 10 files |
| `npm run build` | Passed. Vite externalizes v86’s Node-only crypto/fs imports and warns about a 1.15 MB JS bundle before compression. |
| `$env:CHROME_CHANNEL='chrome'; npm run test:e2e` | 11 passed in 2.3 minutes including setup |
| `$env:PREVIEW='1'; npm run test:e2e` in same shell after build | 11 passed in 2.2 minutes including setup |

Windows CI has not run remotely. Playwright uses real headless Chrome with three workers. The first-shift and handbook overflow scenarios enable motion. Other scenarios use reduced motion. The migration test exercises mute, and mixer levels need a listening pass on player hardware.

The Power on to Linux Online interval measured 7.21 seconds in development and 7.17 seconds on production preview. The preview compiler probe took 1.82 seconds including typing, compilation, execution and polling. Browser tests ran concurrently with up to three guests. These are single local measurements after asset installation. The 1,706,100-byte guest overlay had the same SHA-256 in public and dist.

## Local hosting and drawer checks

A fresh Windows build using the Vercel commands downloaded the pinned guest files and built the complete static site. The six files under dist/vm matched the regular build. Local production preview returned HTTP 200 for the kernel and overlay, and application/wasm for both WASM modules. No hosted Vercel build, custom domain or hosted response headers were tested.

The new page-turn test samples document dimensions at three resolutions, including 1920×1080. No transient scrollbar appeared. The first-shift test also checks the orientation-only Handbook tab, [drawer collapse](screenshots/pane-hidden.png), focus exclusion, an actual shell command while expanded and retained terminal output when the contract reopens.

## Milestone 02 coverage

- [Title](screenshots/title.png), [slots](screenshots/slots.png), [intro](screenshots/intro.png), [power](screenshots/power.png) and [welcome](screenshots/welcome.png) were inspected in Chrome. The first-shift test counts requests for the guest overlay and checks that no boot happens before Power on. The [desktop](screenshots/desk-1440.png) uses a pure black backdrop per the latest request.
- [Manual](screenshots/manual.png), [dragged manual](screenshots/moved.png) and [cover](screenshots/cover.png) demonstrate the bound paperback. Tests cover a failed and successful location check, pointer movement, a drag on the page number, previous and next buttons, Page Up, Home, bookmarking, search and notebook persistence. Terminal input including Ctrl+C continues while reading.
- [Mail](screenshots/incoming.png) arrives without moving focus away from partially typed input. The first invoice is extracted by awk. After [payment](screenshots/settled.png), the receipt, [career map](screenshots/career.png) and [upgrade](screenshots/upgraded.png) are exercised. The $20 balance and one unread C02 persist on reload. The full shift independently checks all seven jobs and restores $880 after the cosmetic purchase.
- The migration test seeds the old operator and a hashed source. It checks rename and cancelled deletion and replacement, starts a second operator with empty backups, deletes the second slot and reloads the first to read the legacy source in Linux. Valid progress and the notebook survive. Damaged profiles are preserved and blocked from activation.
- QA included 1440×900 and 1920×1080, with contract layout checks at 1280×720 and 1024×768. Desktop is the supported target.

## Observed guest

- Linux 6.8.12 i686, BusyBox 1.36.1 ash and vi, uid 0. Native writable rootfs on /, with /work on that filesystem. procfs, sysfs and devtmpfs mounted. No 9p. stty rows/cols and stty size worked.
- Inventory from busybox --list, which, ls and real exercises includes ls, cat, grep, find, awk, sed, cut, cmp, chmod, chown, chgrp, id, adduser, addgroup, su, stty, ps, top, lsof, dmesg, hexdump and sha256sum. Verified distinct non-root identities, real reads and denials. /lib/libc.so.0 and .1 present. The overlay adds /usr/include, cc (TinyCC 0.9.28rc), musl 1.2.5, libtcc1 and the musl dynamic loader. No gcc, Vim, Nano or man found.
- xterm.js handles terminal input, Ctrl+C, file creation and vi save/exit. A validation during vi left the editor intact. Adjust font under the terminal or maximize the terminal for more columns.

## Acceptance coverage

| Contract | Rejected | Passed |
| --- | --- | --- |
| C01 | Missing file and incorrect text | grep with cut, or awk, extracting the randomized route invoice |
| C02 | Missing keys and original port | Reordered settings with whitespace, or sed in place |
| C03 | Root only, modified contents and world-readable file | Service ownership with mode 400, or dispatch group with mode 640 |
| C04 | Invalid C, unfinished starter, binary mismatch, truncated large output, ignored errors, short writes and runaway code | Offset loop and moving-pointer loop, both compiled from the player’s saved C source |
| C05 | Initial allocation, second reader, killed or stopped service, missing mount | Reopen plus last close, or truncate the open inode and resume the same service |
| C06 | Unflushed acknowledgement, invalid C, early close, ignored I/O errors | Check fprintf and propagate the result of fflush on the ledger or all output streams |
| C07 | Starter, broken build, wrong mode, overwrite, missing cleanup, descriptor leak, offset drift, short output, ignored close error | Copy via pread or seek, read and restore the original offset |

The browser verified $100 → $140 → $200 → $280 → $400 → $550 → $730 → $1000 → $880, purchase, notes, assessment retry, profile reload, a missing image, interrupted work disclosure, guest file loss, job reset, reboot and full reset. Unit tests cover duplicate payouts, insufficient funds, duplicate purchases, failed setup/reset, stale validations, malformed replies, timeouts, damaged profiles and handbook search.

Inspected [1440×900](screenshots/desk-1440.png), [1280×720](screenshots/desk-1280.png), [1024×768](screenshots/desk-1024.png) and [a live invoice investigation](screenshots/invoice.png). The workstation test checks page width and the bottom edge of the Northstar card at all three desktop sizes. Narrower layouts stack and have not had mobile QA.

## C04 validation

The guest compiles /work/copy.c into a fresh temporary directory. Empty input must truncate stale output. Tests compare source and destination against an original binary fixture and 69,635 bytes of mostly random data. A missing source, directory destination, directory read and Linux /dev/full write must fail. An additional instrumented build limits read calls to 19 bytes and write calls to three on a 97-byte packet. It records actual descriptor usage and both closes on fd 3. This tests single-file C submissions using the named POSIX functions. It does not prove arbitrary programs correct. Compiler errors are available in /work/build.log. See [compiler](screenshots/compiler.png) and [paid job](screenshots/copy.png).

## C05 validation

The guest uses Linux tmpfs on /work/spool, independently of the native rootfs used for C01–C04. The logger writes real data, unlinks routes.log and checks zero links with fstat. The shell checks the deleted target in /proc, mount identity in mountinfo and the mount’s capacity with df. Submission requires at least 3,584 KiB free before and after the write probe.

| Observed state | Used KiB | Free KiB |
| --- | ---: | ---: |
| [Deleted log held open](screenshots/ghost.png) | 3,072 | 1,024 |
| Last reader closed after SIGHUP | 0 | 4,096 |
| [Original logger appended validation ticket](screenshots/reclaimed.png) | 4 | 4,092 |

The actual test sends a new UUID to dispatchd for each write probe. The service must append that exact line, verified through its descriptor on the original mount. The Linux-specific /proc checks include executable and PID start time, so merely replacing a dead service cannot earn payment. A second campaign path truncates the held file through /proc, stops the logger, verifies rejection, then resumes it and passes. Truncation alone does not restore a visible log. The handbook recommends SIGHUP for this particular service.

## C06 validation

The [standalone experiment](screenshots/stdio.png) runs three children under the guest’s musl libc. Each writes the same six-byte line, including its newline, to a different regular file using a 4 KiB fully buffered stream. The parent checks the actual termination status with waitpid and measures the files after termination. The browser test also compares both surviving files against the expected bytes.

| Writer action | Bytes visible to Linux afterward |
| --- | ---: |
| Normal exit | 6 |
| SIGKILL while buffered | 0 |
| Successful fflush, then SIGKILL | 6 |

The [contract](screenshots/ledger.png) recompiles /work/ledger/record.c with a separate driver. It checks an existing balance, order, punctuation, newlines and duplicate entries using cmp. Separate runs end with SIGKILL after one, two or three acknowledged records. Linux /dev/full tests short and large output failures. Players can inspect experiment.c and driver.c and repeat the checks in the guest. Only a fresh submission triggers payment.

This measures process termination while the kernel keeps running. It cannot establish power-loss durability. The handbook explains the roles of fflush and fsync on persistent storage.

## C07 validation

The [offset lab](screenshots/archive.png) opens the same file twice and duplicates the first descriptor. Reading AB on the original moves the duplicate to C. The second open reads A. A pread at byte 4 reads E without moving the shared offset. Observed final offsets were 3, 3 and 1.

The guest compiles only the submitted archive.c against its own caller. Each run creates a temporary directory, random names containing spaces, a random offset and 65,537–131,072 random bytes. It also tests empty input and four binary bytes with the source positioned beyond EOF. The harness compares file contents, inode identity, mode 0600 under two umasks, /proc/self/fd counts and both shared offsets. It checks protection of existing files, hard links to the input and dangling symlinks.

Reading a directory and crossing a 1,019-byte Linux RLIMIT_FSIZE exercise actual failures. A second build caps each direct write at seven bytes. One case injects EIO after a real output close to exercise delayed failure handling. The harness checks for no partial file. Neither injected condition is a physical storage fault.

The [independent knowledge check](screenshots/prediction.png) uses new scenarios and records per-topic attempts. The [certificate](screenshots/certified.png) requires both the guest result and all three topics. These local exercises use the honor system and assume stable paths. Root can inspect or change the harness.

## Source recovery

The [Backups panel](screenshots/backups.png) stores one explicit version of each contract source. The browser test compared three independent reference hashes to Linux sha256sum after a page reload and a Settings reboot. The files included a runnable C program, UTF-8 with CRLF and no final newline, and 16,384 bytes. The [restored program](screenshots/restored.png) compiled in Linux and exited with code 42 both times. An unrelated file disappeared as expected.

The full shift backs up working solutions for C04, C06 and C07. After a C04 contract reset the starter fails validation. Restoring the player's source passes it. A reload interrupts C07. Reaccepting rebuilds the fixtures and preserves the recovered source, which then passes new guest checks. All three compile after the final profile reload.

Negative cases cover missing files, oversized input, binary data, hard links, symlinks, cancelled changes and a bad digest. The browser test also corrupts C07 in an isolated IndexedDB profile. Linux still restored the valid C04 file and omitted both damaged C07 and previously deleted C06. Full profile reset left all three slots empty after reload. Unit tests cover storage failure, malformed records, stale frames and interrupted transfers. See [protocol details](guest-assets.md#source-transfer-on-ttys1).

## Next

Playtest the first shift and the manual with new learners. Room art and portable source export/import are deferred. No VM snapshots, multi-tab synchronization or distribution clearance.
