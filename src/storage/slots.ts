import { openDB, type IDBPDatabase } from 'idb'
import { delays } from '@/game/orientation'
import { initial, type Profile, type Sound } from '@/game/profile'
import { sourceIds } from '@/runtime/sources'
import { decode } from './profile'
import { sourceKey, openLibrary } from './backups'

export const positions = [1, 2, 3] as const
export type Position = (typeof positions)[number]
export interface Operator {
  id: string
  position: Position
  name: string
  updated: number
  profile: Profile
}
export type Slot = Operator | 'damaged' | undefined
const key = (position: Position) => 'slot:' + position

export function mostRecent(slots: Slot[]) {
  return slots
    .filter((item): item is Operator => !!item && item !== 'damaged')
    .sort((a, b) => b.updated - a.updated)[0]
}

export function readSlot(raw: unknown, position: Position): Slot {
  if (raw === undefined) return
  const entry = raw as Operator
  if (
    !entry ||
    typeof entry.id !== 'string' ||
    !/^[a-f0-9-]{36}$/.test(entry.id) ||
    entry.position !== position ||
    typeof entry.name !== 'string' ||
    !entry.name.trim() ||
    entry.name.length > 24 ||
    !Number.isSafeInteger(entry.updated) ||
    entry.updated < 0 ||
    entry.updated > 8640000000000000 ||
    !entry.profile
  )
    return 'damaged'
  try {
    return { ...entry, profile: decode(entry.profile) }
  } catch {
    return 'damaged'
  }
}

// A single transaction copies all v1 records or none. Leave the originals intact until explicit reset/deletion.
async function migrate(db: IDBPDatabase) {
  const tx = db.transaction('profiles', 'readwrite'),
    store = tx.store
  if (await store.get('migrated')) return
  const old = await store.get('operator')
  const files = await Promise.all(sourceIds.map((id) => store.get('source:' + id)))
  if (old === undefined && files.every((f) => f === undefined)) return
  if ((await store.get(key(1))) !== undefined) throw Error('Slot conflict')
  const id = crypto.randomUUID()
  await store.add(
    {
      id,
      position: 1,
      name: 'operator',
      updated: Date.now(),
      profile: old === undefined ? initial() : old,
    },
    key(1),
  )
  for (const [index, file] of files.entries())
    if (file !== undefined) await store.add(file, sourceKey(id, sourceIds[index]))
  await store.put(id, 'migrated')
  await tx.done
}

export async function database() {
  const db = await openDB('unixrpg', 1, {
    upgrade(db) {
      db.createObjectStore('profiles')
    },
  })
  await migrate(db)
  async function slots() {
    return Promise.all(
      positions.map(async (pos) => readSlot(await db.get('profiles', key(pos)), pos)),
    )
  }
  async function change(
    position: Position,
    expected: Slot,
    next: Operator | undefined,
    clear = false,
  ) {
    const tx = db.transaction('profiles', 'readwrite'),
      s = tx.store
    const raw = await s.get(key(position))
    const current = readSlot(raw, position)
    if (
      typeof current === 'object' && typeof expected === 'object'
        ? current.id !== expected.id
        : current !== expected
    )
      throw Error('Profile changed in another tab')
    if (clear && raw) {
      const legacy = await s.get('migrated')
      if (raw.id && typeof current === 'object') {
        for (const source of sourceIds) await s.delete(sourceKey(current.id, source))
        if (legacy === current.id) {
          await s.delete('operator')
          for (const source of sourceIds) await s.delete('source:' + source)
        }
      }
    }
    if (next) await s.put(next, key(position))
    else await s.delete(key(position))
    await tx.done
  }
  return {
    slots,
    async create(position: Position, name: string, sound: Sound, previous: Slot) {
      const slot: Operator = {
        position,
        name: name.trim(),
        id: crypto.randomUUID(),
        updated: Date.now(),
        profile: { ...initial(), stage: 'intro', delivery: delays[0], sound },
      }
      await change(position, previous, slot, true)
      return slot
    },
    rename: (entry: Operator, name: string) =>
      change(entry.position, entry, { ...entry, name: name.trim() }),
    remove: (position: Position, slot: Slot) => change(position, slot, undefined, true),
    async connect(entry: Operator) {
      const library = await openLibrary(db, entry.id).catch(() => undefined)
      const save = async (profile: Profile, reset = false) =>
        change(entry.position, entry, { ...entry, profile, updated: Date.now() }, reset)
      await save(entry.profile)
      return { library, save }
    },
  }
}
export type Database = Awaited<ReturnType<typeof database>>
