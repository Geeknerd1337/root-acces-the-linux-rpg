import { cache, downloads } from './toolchain.mjs'
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const bios =
  'https://raw.githubusercontent.com/copy/v86/3d290f2fcdde31e41a70374fc87fc6ba19bc6849/bios/'
const files = [
  ...downloads,
  [bios + 'seabios.bin', '73e3f359102e3a9982c35fce98eb7cd08f18303ac7f1ba6ebfbe6cdc1c244d98'],
  [bios + 'vgabios.bin', 'a4bc0d80cc3ca028c73dafa8fee396b8d054ce87ebd8abfbd31b06b437607880'],
  [
    'https://i.copy.sh/buildroot-bzimage68.bin',
    '507a759c70ab7a490a233be454d0b5b88bc667956a410b531cb4edc091e2eb1c',
  ],
]
await mkdir('public/vm', { recursive: true })
const hash = (b) => createHash('sha256').update(b).digest('hex')
await mkdir(cache, { recursive: true })
for (const [url, digest, dir = 'public/vm/'] of files) {
  const dest = dir + url.split('/').pop()
  if (hash(await readFile(dest).catch(() => '')) !== digest) {
    const res = await fetch(url, { signal: AbortSignal.timeout(90000) })
    if (!res.ok) throw Error(url + ' ' + res.status)
    const bytes = Buffer.from(await res.arrayBuffer())
    if (hash(bytes) !== digest) throw Error('Digest mismatch ' + url)
    await writeFile(dest, bytes)
  }
  console.log('Verified', dest)
}
for (const file of ['v86.wasm', 'v86-fallback.wasm'])
  await copyFile('node_modules/v86/build/' + file, 'public/vm/' + file)
