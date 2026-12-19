import { stages } from '@/game/orientation'
import { topics } from '@/content/archivist'
import { contracts } from '@/content/contracts'
import { initial, type Profile } from '@/game/profile'

export function decode(data: unknown): Profile {
  if (data === undefined) return initial()
  let p = data as Profile
  // Older saves predate the later jobs. Preserve their wallet and hint history.
  if (p?.version === 1 && p.hints && typeof p.hints === 'object' && !Array.isArray(p.hints)) {
    if (!Object.hasOwn(p, 'stage'))
      p = {
        stage: 'ready',
        delivery: 0,
        bookmarks: [],
        dismissed: [],
        sound: initial().sound,
        ...(data as Partial<Profile>),
      } as Profile
    if (!Object.hasOwn(p, 'room')) p = { ...p, room: initial().room }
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
    !stages.includes(p.stage) ||
    !integer(p.delivery, -1, 60) ||
    !Array.isArray(p.bookmarks) ||
    p.bookmarks.some((id) => typeof id !== 'string') ||
    !Array.isArray(p.dismissed) ||
    p.dismissed.some((id) => typeof id !== 'string') ||
    !p.room ||
    !['standard', 'low', 'off'].includes(p.room.graphics) ||
    !['R', 'X', 'none'].includes(p.room.shortcut) ||
    !integer(p.room.sensitivity, 25, 200) ||
    typeof p.room.lamp !== 'boolean' ||
    typeof p.room.opened !== 'boolean' ||
    !p.sound ||
    typeof p.sound.muted !== 'boolean' ||
    !integer(p.sound.music, 0, 100) ||
    !integer(p.sound.effects, 0, 100) ||
    !integer(p.sound.ambience, 0, 100) ||
    !p.hints ||
    contracts.some(({ id }) => !integer(p.hints[id], 0, 4))
  )
    throw Error('Invalid profile')
  return p
}
