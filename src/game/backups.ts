import type { SourceId, SourceFile, SourceFailure } from '@/runtime/sources'

export { sourceIds } from '@/runtime/sources'
export const sourcePaths: Record<SourceId, string> = {
  C04: '/work/copy.c',
  C06: '/work/ledger/record.c',
  C07: '/work/archive/archive.c',
}

export interface Backup extends SourceFile {
  version: 1
  id: SourceId
  savedAt: number
}
export type Backups = Partial<Record<SourceId, Backup | 'damaged'>>
export interface Library {
  files: Backups
  write(backup: Backup): Promise<void>
  remove(id: SourceId): Promise<void>
}

export const sourceErrors: Record<SourceFailure, string> = {
  absent: 'File missing. Save your edits to the path shown first.',
  length: 'Choose a nonempty source file up to 16 KiB.',
  unsafe: 'Check the path. Links and special files are blocked.',
  text: 'Use UTF-8 source text without NUL bytes.',
  corrupt: 'Integrity check failed. No file was replaced.',
  fileerror: 'Linux could not transfer the file. Check the directory and available space.',
}
