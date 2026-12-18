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
  private pending?: { id: number; finish: (reply: Reply) => void }
  constructor(private send: (frame: string) => void) {}
  receive(byte: number) {
    if (byte !== 10) {
      if (this.line.length < 100) this.line += String.fromCharCode(byte)
      return
    }
    const frame = this.line
    this.line = ''
    const task = this.pending
    if (!task) return
    const reply = replies.find((code) => frame === '1 ' + task.id + ' ' + code)
    if (reply && (task.id === 0) === (reply === 'ready')) task.finish(reply)
  }
  close() {
    this.pending?.finish('error')
  }
  request(command?: string, timeout = 6000) {
    return new Promise<Result>((resolve, reject) => {
      if (this.pending) return reject(Error('Busy'))
      const id = command ? ++this.sequence : 0
      const timer = setTimeout(() => this.close(), timeout)
      this.pending = {
        id,
        finish: (reply) => {
          clearTimeout(timer)
          this.pending = undefined
          if (reply === 'error') reject(Error('Guest unavailable'))
          else resolve(reply === 'ready' ? 'ok' : reply)
        },
      }
      if (command) this.send('1 ' + id + ' ' + command + '\n')
    })
  }
}
