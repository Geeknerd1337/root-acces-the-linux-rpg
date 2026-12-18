import { openDB } from 'idb'
import { openLibrary, sourceKey } from './backups'
import { sourceIds } from '@/runtime/sources'
import { topics } from '@/content/archivist'
import { contracts } from '@/content/contracts'
import { initial, type Profile } from '@/game/profile'

export function decode(data: unknown): Profile {
  if (data === undefined) return initial()
  let p = data as Profile
  // Older saves predate the later jobs. Preserve their wallet and hint history.
  if (p?.version === 1 && p.hints && typeof p.hints === 'object' && !Array.isArray(p.hints)) {
    const defaults: Partial<Profile['hints']> = { C04: 0, C05: 0, C06: 0, C07: 0 }
    if (!Object.hasOwn(p, 'archivist')) p = { ...p, archivist: initial().archivist }
    p = { ...p, hints: { ...defaults, ...p.hints } }
  }
  const integer = (n: number, min = 0, max = Number.MAX_SAFE_INTEGER) =>
    Number.isSafeInteger(n) && n >= min && n <= max
  if (
    !p ||
    p.version !== 1 ||
    !Array.isArray(p.done) ||
    p.done.some((id, i) => id !== contracts[i]?.id) ||
    !(p.active === null || (p.active === contracts[p.done.length]?.id && p.active !== undefined)) ||
    !integer(p.cash) ||
    !integer(p.reputation) ||
    !integer(p.font, 12, 21) ||
    !integer(p.attempts) ||
    typeof p.notes !== 'string' ||
    typeof p.owned !== 'boolean' ||
    typeof p.dusk !== 'boolean' ||
    (p.dusk && !p.owned) ||
    typeof p.understood !== 'boolean' ||
    !integer(p.archivist?.passed, 0, topics.length) ||
    !Array.isArray(p.archivist.attempts) ||
    p.archivist.attempts.length !== topics.length ||
    topics.some(
      (_, i) =>
        !integer(
          p.archivist.attempts[i],
          i < p.archivist.passed ? 1 : 0,
          i > p.archivist.passed ? 0 : Number.MAX_SAFE_INTEGER,
        ),
    ) ||
    !p.hints ||
    contracts.some(({ id }) => !integer(p.hints[id], 0, 4))
  )
    throw Error('Invalid profile')
  return p
}
export async function load() {
  try {
    const db = await openDB('unixrpg', 1, {
      upgrade(db) {
        db.createObjectStore('profiles')
      },
    })
    const profile = decode(await db.get('profiles', 'operator'))
    const library = await openLibrary(db).catch(() => undefined)
    return {
      profile,
      library,
      save: async (p: Profile, fullReset = false) => {
        const tx = db.transaction('profiles', 'readwrite')
        await Promise.all([
          tx.store.put(p, 'operator'),
          ...(fullReset ? sourceIds.map((id) => tx.store.delete(sourceKey(id))) : []),
          tx.done,
        ])
      },
      warning: library ? '' : 'Source storage unavailable. Existing backups preserved.',
    }
  } catch {
    return {
      profile: initial(),
      library: undefined,
      save: async () => {},
      warning:
        'Profile unreadable or incompatible. Existing data preserved. Playing without saves.',
    }
  }
}
