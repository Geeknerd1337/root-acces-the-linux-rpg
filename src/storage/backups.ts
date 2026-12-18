import type { IDBPDatabase } from 'idb'
import { sourceIds, verifySource, type SourceId } from '@/runtime/sources'
import type { Backup, Backups, Library } from '@/game/backups'

export const sourceKey = (owner: string, id: SourceId) => owner + ':source:' + id

export async function decodeBackup(id: SourceId, data: unknown): Promise<Backup | 'damaged'> {
  const record = data as Backup
  if (
    record?.version !== 1 ||
    record.id !== id ||
    !Number.isSafeInteger(record.savedAt) ||
    record.savedAt < 0 ||
    record.savedAt > 8640000000000000
  )
    return 'damaged'
  const file = await verifySource(record.data, record.hash)
  if (typeof file === 'string' || file.size !== record.size) return 'damaged'
  return { ...file, version: 1, id, savedAt: record.savedAt }
}

// Separate keys keep profile writes independent of source size and corruption.
export async function openLibrary(db: IDBPDatabase, owner: string): Promise<Library> {
  const files: Backups = {}
  for (const id of sourceIds) {
    const data = await db.get('profiles', sourceKey(owner, id))
    if (data !== undefined) files[id] = await decodeBackup(id, data)
  }
  return {
    files,
    async write(record) {
      await db.put('profiles', record, sourceKey(owner, record.id))
    },
    async remove(id) {
      await db.delete('profiles', sourceKey(owner, id))
    },
  }
}
