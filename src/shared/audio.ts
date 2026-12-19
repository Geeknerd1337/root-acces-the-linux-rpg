import type { Sound } from '@/game/profile'
type Cue =
  | 'click'
  | 'boot'
  | 'mail'
  | 'page'
  | 'valid'
  | 'payment'
  | 'rank'
  | 'lean'
  | 'switch'
  | 'parcel'
  | 'install'
const pitches: Record<Cue, number[]> = {
  click: [360],
  switch: [478, 129],
  lean: [98, 81],
  parcel: [172, 125, 87],
  install: [155, 293, 587],
  boot: [98, 147, 294, 440],
  mail: [660, 880, 660],
  page: [185, 155],
  valid: [440, 660],
  payment: [170, 95, 1530, 2040],
  rank: [523, 659, 784, 1047],
}
let context: AudioContext | undefined
let mix: Sound
let buses: Record<'ambience' | 'music' | 'effects', GainNode>
function configure(settings: Sound) {
  mix = settings
  if (!context) return
  for (const key of ['effects', 'ambience', 'music'] as const)
    buses[key].gain.setTargetAtTime(mix.muted ? 0 : mix[key] / 100, context.currentTime, 0.025)
}
function start() {
  if (!window.AudioContext) return
  if (context) {
    if (context.state === 'suspended') void context.resume().catch(() => {})
    return
  }
  const ctx = (context = new AudioContext())
  function bus() {
    const gain = ctx.createGain()
    gain.gain.value = 0
    gain.connect(ctx.destination)
    return gain
  }
  buses = { ambience: bus(), music: bus(), effects: bus() }
  configure(mix)
  // A low fan harmonic, filtered rain and a slowly shifting minor chord.
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() - 0.5) * 0.35
  const rain = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter()
  rain.buffer = noise
  rain.loop = true
  filter.frequency.value = 1600
  rain.connect(filter).connect(buses.ambience)
  rain.start()
  for (const [i, hz] of [57, 110, 164.81, 220, 261.63, 329.63].entries()) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      lfo = ctx.createOscillator(),
      depth = ctx.createGain()
    osc.frequency.value = hz
    gain.gain.value = i ? 0.026 : 0.05
    depth.gain.value = 0.022
    lfo.frequency.value = 0.034 + i * 0.013
    lfo.connect(depth).connect(gain.gain)
    lfo.start()
    osc.connect(gain).connect(i ? buses.music : buses.ambience)
    osc.start()
  }
}
function play(cue: Cue) {
  const ctx = context
  if (!ctx || mix.muted || !mix.effects) return
  pitches[cue].forEach((hz, i) => {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain()
    const t = ctx.currentTime + i * (cue === 'boot' ? 0.14 : 0.075)
    const short =
      ['lean', 'switch', 'parcel', 'click'].includes(cue) ||
      cue === 'page' ||
      (cue === 'payment' && i < 2)
    const duration = short ? 0.048 : 0.23
    osc.type = short ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(hz, t)
    if (short) osc.frequency.exponentialRampToValueAtTime(50, t + duration)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(short ? 0.24 : 0.13, t + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(gain).connect(buses.effects)
    osc.start(t)
    osc.stop(t + duration)
  })
}
export const audio = { start, play, configure }
