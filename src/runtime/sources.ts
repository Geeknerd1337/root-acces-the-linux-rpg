import type { Channel } from './protocol'

export const sourceIds = ['C04', 'C06', 'C07'] as const
export type SourceId = (typeof sourceIds)[number]

export interface SourceFile {
  data: string
  hash: string
  size: number
}
export type SourceFailure = 'absent' | 'length' | 'unsafe' | 'corrupt' | 'fileerror' | 'text'

function failure(reply: string): SourceFailure {
  switch (reply) {
    case 'absent':
    case 'length':
    case 'unsafe':
    case 'corrupt':
      return reply
    default:
      return 'fileerror'
  }
}

// Retain the exact bytes, including BOMs, CRLF and missing final newlines.
export async function verifySource(
  data: string,
  hash: string,
): Promise<SourceFile | SourceFailure> {
  if (
    typeof data !== 'string' ||
    data.length > 21848 ||
    typeof hash !== 'string' ||
    !/^[a-f0-9]{64}$/.test(hash)
  )
    return 'corrupt'
  let raw: string
  try {
    raw = atob(data)
  } catch {
    return 'corrupt'
  }
  if (btoa(raw) !== data) return 'corrupt'
  if (!raw.length || raw.length > 16384) return 'length'
  const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0))
  if (bytes.includes(0)) return 'text'
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return 'text'
  }
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  if (Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('') !== hash) return 'corrupt'
  return { data, hash, size: bytes.length }
}

export async function capture(channel: Channel, id: SourceId) {
  const reply = await channel.source('capture ' + id, 'source')
  if (!reply.startsWith('source ')) return failure(reply)
  const [, hash, data] = reply.split(' ')
  return verifySource(data, hash)
}

export async function restore(
  channel: Channel,
  id: SourceId,
  file: SourceFile,
  fresh: boolean,
): Promise<'stored' | SourceFailure> {
  const checked = await verifySource(file.data, file.hash)
  if (typeof checked === 'string') return checked
  let reply = await channel.source('begin ' + id, 'received')
  if (reply !== 'received') return failure(reply)
  for (let i = 0; i < checked.data.length; i += 1024) {
    reply = await channel.source('chunk ' + id + ' ' + checked.data.slice(i, i + 1024), 'received')
    if (reply !== 'received') return failure(reply)
  }
  reply = await channel.source(
    (fresh ? 'recover ' : 'restore ') + id + ' ' + checked.hash,
    'stored',
  )
  return reply === 'stored' ? 'stored' : failure(reply)
}
