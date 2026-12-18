# Guest provenance

The reference was [copy/v86 serial.html](https://github.com/copy/v86/blob/3d290f2fcdde31e41a70374fc87fc6ba19bc6849/examples/serial.html). The [npm build](https://www.npmjs.com/package/v86/v/0.5.494) identifies itself as 0.5.494+g3d290f2. npm ci verifies the package integrity in package-lock.json. The browser uses its ES module and local v86.wasm with v86-fallback.wasm available from the same package.

| Input | SHA-256 |
| --- | --- |
| [SeaBIOS](https://raw.githubusercontent.com/copy/v86/3d290f2fcdde31e41a70374fc87fc6ba19bc6849/bios/seabios.bin) | `73e3f359102e3a9982c35fce98eb7cd08f18303ac7f1ba6ebfbe6cdc1c244d98` |
| [SeaBIOS VGA](https://raw.githubusercontent.com/copy/v86/3d290f2fcdde31e41a70374fc87fc6ba19bc6849/bios/vgabios.bin) | `a4bc0d80cc3ca028c73dafa8fee396b8d054ce87ebd8abfbd31b06b437607880` |
| [Buildroot bzImage, embedded Linux rootfs](https://i.copy.sh/buildroot-bzimage68.bin) | `507a759c70ab7a490a233be454d0b5b88bc667956a410b531cb4edc091e2eb1c` |

Digests were recorded locally from upstream downloads. The image URL is mutable. scripts/assets.mjs rejects changed bytes. Investigate upstream and retest compatibility before changing a hash. public/vm and dist are generated and ignored.

## License inventory for development

- [v86](https://github.com/copy/v86/blob/3d290f2fcdde31e41a70374fc87fc6ba19bc6849/LICENSE) carries BSD-2-Clause.
- Both ROMs identify as SeaBIOS. See [upstream firmware license file, LGPL v3](https://github.com/copy/v86/blob/3d290f2fcdde31e41a70374fc87fc6ba19bc6849/bios/COPYING.LESSER) and [build script](https://github.com/copy/v86/blob/3d290f2fcdde31e41a70374fc87fc6ba19bc6849/bios/fetch-and-build-seabios.sh).
- The combined Buildroot image includes [Linux](https://www.kernel.org/doc/html/latest/process/license-rules.html) and [BusyBox](https://busybox.net/license.html) under GPLv2. Other included libraries and programs carry their own terms. The complete component manifest, corresponding source and build configurations remain unaudited. Resolve those and the frontend notices before public distribution.

## C toolchain overlay

The exact archive names, URLs and SHA-256 pins are in [scripts/toolchain.mjs](../scripts/toolchain.mjs). The package metadata identifies the following versions and licenses.

| Alpine 3.22 x86 repository | Packages | Version | License |
| --- | --- | --- | --- |
| [community](https://dl-cdn.alpinelinux.org/alpine/v3.22/community/x86/) | tcc, tcc-libs, tcc-dev, tcc-libs-static | 0.9.27_git20250106-r0 | LGPL-2.1-or-later |
| [main](https://dl-cdn.alpinelinux.org/alpine/v3.22/main/x86/) | musl, musl-dev | 1.2.5-r13 | MIT |

The Alpine TinyCC binary reports 0.9.28rc (i386 Linux). The snapshot package version differs from that embedded banner. The Alpine build commits in .PKGINFO are 0f89d47b17bbafb8f5f9060fb08d1b5d05b6a715 for TinyCC and ddaf59b84bc6983a37d6e24d2210c2c4791642bb for musl.

npm run assets caches APKs under node_modules/.guest. It downloads via HTTPS and verifies hashes pinned from upstream bytes. It does not independently verify Alpine signatures. The Node overlay builder rechecks each hash, reads the pinned APK v2 tar members in memory and emits Linux paths and symlinks directly in newc. No Windows symlink privileges or package scripts required. The original Buildroot programs keep their runtime. TinyCC and its output use /lib/ld-musl-i386.so.1. Three multiarch links map TinyCC’s crt lookup to /usr/lib. cc links to tcc. The overlay omits the 6.6 MB static libc.a. Use dynamic linking. Audit source and notice obligations before redistribution.

## How it boots

scripts/overlay.mjs writes an uncompressed newc initramfs overlay using only Node. The loader places it at 64 MiB, so the guest has 128 MiB of RAM. The upstream kernel and its bundled filesystem remain unchanged on disk. On boot /init mounts devtmpfs and starts BusyBox init. The overlay replaces /etc/inittab, mounts Linux procfs and sysfs, and starts the player console on ttyS0 and the service on ttyS1. No host filesystems, 9p mount or network backend are configured.

ttyS1 runs raw with echo off. Each ASCII line has a version, numeric request ID and operation plus a contract ID or dimensions. The guest sends `1 0 ready`, then one matching status per operation. The service recognizes setup, validate, resize, the fixed `exercise location` request and the source operations below. The exercise reads up to 64 bytes from the regular non-symlink /work/location and checks for /work after shell newline stripping. It accepts any way of producing that result. An explicit reset flag on setup reinstalls starter source. Initial acceptance keeps a recovered file. Contract subprocesses cannot consume the next request through stdin. The browser serializes requests and ignores oversized, malformed, wrong-version and stale replies. Asset fetch and readiness each have a 30-second deadline. A normal request has six seconds. C04, C06 and C07 validation each have 30 seconds for compilation and multiple test executions. Timeouts during job operations require reboot. There is no anti-cheat boundary inside the guest. Players have root and can change the scripts.

## Source transfer on ttyS1

The host passes C04, C06 or C07. `guest/bridge/source.sh` resolves each to one fixed source path. The player console stays on ttyS0. There is no host path parameter, shared mount, command evaluation or automatic execution of source text.

- `capture` samples up to 16,385 bytes in a guest temporary file. Linux checks file type, links and size. One bounded response carries a SHA-256 digest and Base64 payload. The host validates the encoding, size, UTF-8 text, absence of NULs and checksum before storing. The special reply limit is 21,960 characters. Ordinary replies remain limited to 100.
- `begin` clears staging. The bridge acknowledges each `chunk` of at most 1,024 Base64 characters. Total staging is limited to 21,848 characters. The queue serializes this exchange with resize, setup and validation. Each request has an eight-second timeout and a distinct numeric ID.
- `recover` installs only into a missing path at boot. `restore` supports a confirmed replacement. Both decode into a same-directory temporary file under umask 077. Linux checks the digest before renaming with mv -fT. On failure before rename the existing file remains intact. A lost final acknowledgement can require inspecting the guest file.
- Backup format v1 uses independent keys source:C04, source:C06 and source:C07 in the existing IndexedDB profiles store. Each record contains the slot ID, save time, byte count, payload and digest. Profile reset deletes all three keys and replaces the profile in one transaction. This format carries source bytes only. It assumes stable paths and a single tab, and does not store a VM snapshot, permissions, editor buffers or persistent processes.
