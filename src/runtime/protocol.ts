const replies = [
  'ok',
  'missing',
  'contents',
  'settings',
  'denied',
  'exposed',
  'compile',
  'empty',
  'binary',
  'large',
  'ioerror',
  'partial',
  'aborted',
  'descriptors',
  'logger',
  'volume',
  'space',
  'stalled',
  'ledgerbuild',
  'records',
  'buffered',
  'unreported',
  'archivebuild',
  'backup',
  'offset',
  'leak',
  'privacy',
  'collision',
  'cleanup',
  'ready',
  'error',
] as const
type Reply = (typeof replies)[number]
export type Result = Exclude<Reply, 'ready' | 'error'>
export class Channel {
  private sequence = 0
  private line = ''
  private pending?: { id: number; limit: number; finish: (reply: string) => void }
  constructor(private send: (frame: string) => void) {}
  receive(byte: number) {
    if (byte !== 10) {
      if (this.pending && this.line.length <= this.pending.limit)
        this.line += String.fromCharCode(byte)
      return
    }
    const frame = this.line
    this.line = ''
    const task = this.pending
    if (!task || frame.length > task.limit) return
    const prefix = '1 ' + task.id + ' '
    if (frame.startsWith(prefix)) task.finish(frame.slice(prefix.length))
  }
  close() {
    this.pending?.finish('error')
  }
  request(command?: string, timeout = 6000) {
    return this.exchange<Result>(command, timeout, 100, (reply) => {
      if (command === undefined) return reply === 'ready' ? 'ok' : undefined
      return replies.find(
        (code): code is Result => code !== 'error' && code !== 'ready' && code === reply,
      )
    })
  }
  source(command: string, expected: 'source' | 'received' | 'stored') {
    return this.exchange(command, 8000, expected === 'source' ? 21960 : 100, (reply) => {
      if (['absent', 'unsafe', 'length', 'corrupt', 'fileerror'].includes(reply)) return reply
      if (expected === 'source') {
        return /^source [0-9a-f]{64} [A-Za-z0-9+/]+={0,2}$/.test(reply) ? reply : undefined
      }
      return reply === expected ? reply : undefined
    })
  }
  private exchange<T>(
    command: string | undefined,
    timeout: number,
    limit: number,
    parse: (reply: string) => T | undefined,
  ) {
    return new Promise<T>((resolve, reject) => {
      if (this.pending) return reject(Error('Busy'))
      const id = command ? ++this.sequence : 0
      const timer = setTimeout(() => this.close(), timeout)
      this.line = ''
      this.pending = {
        id,
        limit,
        finish: (reply) => {
          const result = parse(reply)
          if (reply !== 'error' && result === undefined) return
          clearTimeout(timer)
          this.pending = undefined
          if (result === undefined) reject(Error('Guest unavailable'))
          else resolve(result)
        },
      }
      if (command) this.send('1 ' + id + ' ' + command + '\n')
    })
  }
}
