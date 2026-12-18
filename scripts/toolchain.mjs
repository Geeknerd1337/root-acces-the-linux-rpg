import { createHash } from 'node:crypto'
import { readFileSync, existsSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'

const packages = {
  'tcc-0.9.27_git20250106-r0.apk':
    '73cb74793b14b0d072cdb454404dcf3b5d5c628a667d86436bc3e126916bde08',
  'tcc-libs-0.9.27_git20250106-r0.apk':
    '598b935bb42eff80b075464e1ff18fb36edd2a114c880a0b7ab68aa6f57662db',
  'tcc-dev-0.9.27_git20250106-r0.apk':
    '9ea292777bfc3a73776582fc1cfcb67d2faa7b0ac546b3d3361d8527adf92009',
  'tcc-libs-static-0.9.27_git20250106-r0.apk':
    'cb8457572c628185184ae5ab94bde387f22289c1fbed510d7c0f6d3f3d3bee43',
  'musl-1.2.5-r13.apk': '3e13bc32b4a00673c3f44e139a8eb24bf4abf0ebd57a97dc060216906daf9d73',
  'musl-dev-1.2.5-r13.apk': 'a9307f9b82f42a5a203f743f0f4bf0828257d7565859406160bbfa3d64832cee',
}
export const cache = 'node_modules/.guest/'
export const downloads = Object.entries(packages).map(([name, digest]) => [
  'https://dl-cdn.alpinelinux.org/alpine/v3.22/' +
    (name.startsWith('musl') ? 'main' : 'community') +
    '/x86/' +
    name,
  digest,
  cache,
])

// Only for the six hashed APK v2 archives above. Read tar blocks in memory.
// No extraction onto Windows, no scripts, and no need for host symlink support.
export function toolchain(record) {
  const dirs = new Set(['usr', 'usr/bin', 'usr/lib', 'lib'])
  for (const [file, digest] of Object.entries(packages)) {
    if (!existsSync(cache + file)) throw Error('Run npm run assets to install ' + file)
    const bytes = readFileSync(cache + file)
    if (createHash('sha256').update(bytes).digest('hex') !== digest)
      throw Error('Run npm run assets to restore ' + file)
    const tar = gunzipSync(bytes)
    for (let offset = 0; offset < tar.length;) {
      const field = (start, n) =>
        tar.toString('ascii', offset + start, offset + start + n).split('\0')[0]
      const name = field(0, 100),
        type = field(156, 1),
        link = field(157, 100)
      const size = parseInt(field(124, 12), 8) || 0
      const data = tar.subarray(offset + 512, offset + 512 + size)
      offset += 512 + Math.ceil(size / 512) * 512
      if (
        !/^(usr\/(bin|lib|include)\/|lib\/)/.test(name) ||
        name.includes('PaxHeaders') ||
        name === 'usr/lib/libc.a'
      )
        continue
      if (type === '5') {
        const dir = name.slice(0, -1)
        if (!dirs.has(dir)) record(dir, Buffer.alloc(0), 0o40755)
        dirs.add(dir)
      } else if (type === '2') record(name, Buffer.from(link), 0o120777)
      else if (type === '0')
        record(
          name,
          data,
          name === 'usr/bin/tcc' || name === 'lib/ld-musl-i386.so.1' ? 0o100755 : 0o100644,
        )
      else throw Error('Unexpected APK entry ' + name)
    }
  }
  // This TinyCC build looks up crt*.o under the multiarch directory.
  const crt = 'usr/lib/i386-linux-gnu'
  record(crt, Buffer.alloc(0), 0o40755)
  for (const file of ['crt1.o', 'crti.o', 'crtn.o'])
    record(crt + '/' + file, Buffer.from('../' + file), 0o120777)
  record('usr/bin/cc', Buffer.from('tcc'), 0o120777)
}
