import { V86 } from 'v86'
import type { ContractId, GuestRuntime } from './GuestRuntime'
import { Channel } from './protocol'
import { capture, restore, type SourceFile, type SourceId } from './sources'

const encoder = new TextEncoder()
async function image(name: string, signal: AbortSignal) {
  const res = await fetch('/vm/' + name, { signal })
  if (!res.ok || res.headers.get('content-type')?.includes('text/html'))
    throw Error('Missing ' + name)
  return { buffer: await res.arrayBuffer() }
}

export class Linux implements GuestRuntime {
  private vm?: V86
  private channel?: Channel
  private output?: (data: Uint8Array) => void
  private size = '24 80'
  private online = false
  private timer?: ReturnType<typeof setTimeout>
  private abort?: AbortController
  private queue = Promise.resolve()
  async boot() {
    this.dispose()
    this.output?.(encoder.encode('\x1bc'))
    const controller = (this.abort = new AbortController())
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(30000)])
    const [bios, vga_bios, bzimage, initrd] = await Promise.all(
      ['seabios.bin', 'vgabios.bin', 'buildroot-bzimage68.bin', 'operator.cpio'].map((name) =>
        image(name, signal),
      ),
    )
    signal.throwIfAborted()
    const vm = (this.vm = new V86({
      memory_size: 128 << 20,
      wasm_path: '/vm/v86.wasm',
      bios,
      vga_bios,
      bzimage,
      initrd,
      uart1: true,
      disable_keyboard: true,
      disable_mouse: true,
      disable_speaker: true,
      autostart: true,
      cmdline: 'tsc=reliable mitigations=off random.trust_cpu=on',
    }))
    const channel = (this.channel = new Channel((frame) =>
      vm.serial_send_bytes(1, encoder.encode(frame)),
    ))
    vm.add_listener('serial1-output-byte', (byte) => channel.receive(byte))
    let buffer: number[] = []
    const flush = () => {
      if (buffer.length && this.vm === vm) this.output?.(Uint8Array.from(buffer))
      buffer = []
    }
    vm.add_listener('serial0-output-byte', (byte) => {
      if (!buffer.length) queueMicrotask(flush)
      buffer.push(byte)
      if (buffer.length === 8192) flush()
    })
    await channel.request(undefined, 30000)
    await channel.request('resize ' + this.size)
    if (this.vm === vm) this.online = true
  }
  dispose() {
    this.abort?.abort()
    clearTimeout(this.timer)
    this.online = false
    this.channel?.close()
    this.channel = undefined
    this.queue = Promise.resolve()
    void this.vm?.destroy()
    this.vm = undefined
  }
  private enqueue<T>(operation: (channel: Channel) => Promise<T>) {
    const channel = this.channel
    const result = this.queue.then(() => {
      if (!channel || channel !== this.channel) throw Error('Session ended')
      return operation(channel)
    })
    this.queue = result.then(
      () => {},
      () => {},
    )
    return result
  }
  exercise() {
    return this.enqueue((channel) => channel.request('exercise location'))
  }
  capture(id: SourceId) {
    return this.enqueue((channel) => capture(channel, id))
  }
  restore(id: SourceId, file: SourceFile, fresh: boolean) {
    return this.enqueue((channel) => restore(channel, id, file, fresh))
  }
  run(action: 'setup' | 'validate', id: ContractId, reset = false) {
    return this.enqueue((channel) =>
      channel.request(
        action + ' ' + id + (reset ? ' reset' : ''),
        action === 'validate' && (id === 'C04' || id === 'C06' || id === 'C07') ? 30000 : undefined,
      ),
    )
  }
  input(text: string) {
    if (this.online) this.vm?.serial_send_bytes(0, encoder.encode(text))
  }
  onOutput(write: (data: Uint8Array) => void) {
    this.output = write
    return () => {
      this.output = undefined
    }
  }
  resize(rows: number, cols: number) {
    this.size = rows + ' ' + cols
    clearTimeout(this.timer)
    if (this.online)
      this.timer = setTimeout(() => {
        void this.enqueue((channel) => channel.request('resize ' + this.size)).catch(() => {
          /* Next manual request reports a lost bridge. */
        })
      }, 120)
  }
}
