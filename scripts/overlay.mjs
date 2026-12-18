import { toolchain } from './toolchain.mjs'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
if (!existsSync('public/vm/buildroot-bzimage68.bin'))
  throw Error('Run npm run assets before starting or building Root Access.')
// Linux "newc" initramfs overlay. Keep the upstream kernel and rootfs intact.
const parts = []
function record(name, data, mode = 0o100644) {
  const path = Buffer.from(name + '\0')
  const fields = [parts.length + 1, mode, 0, 0, 1, 0, data.length, 0, 0, 0, 0, path.length, 0]
  const header = Buffer.from('070701' + fields.map((n) => n.toString(16).padStart(8, '0')).join(''))
  parts.push(
    header,
    path,
    Buffer.alloc(-(110 + path.length) & 3),
    data,
    Buffer.alloc(-data.length & 3),
  )
}
toolchain(record)
for (const [name, file] of Object.entries({
  'etc/inittab': 'bridge/inittab',
  'console.sh': 'bridge/console.sh',
  'bridge.sh': 'bridge/service.sh',
  'source.sh': 'bridge/source.sh',
})) {
  record(name, readFileSync('guest/' + file))
}
record('limit.c', readFileSync('guest/contracts/limit.c'))
const artifacts = {
  C01: [],
  C02: [],
  C03: [],
  C04: ['starter.c', 'check.c'],
  C05: ['dispatchd.c', 'state.sh'],
  C06: ['experiment.c', 'record.c', 'driver.c'],
  C07: ['archive.c', 'main.c', 'SPEC', 'driver.c', 'short.c', 'offsets.c'],
}
for (const [id, files] of Object.entries(artifacts)) {
  for (const file of ['setup.sh', 'validate.sh', ...files])
    record(id + '-' + file, readFileSync('guest/contracts/' + id + '/' + file))
}
record('TRAILER!!!', Buffer.alloc(0), 0)
writeFileSync('public/vm/operator.cpio', Buffer.concat(parts))
