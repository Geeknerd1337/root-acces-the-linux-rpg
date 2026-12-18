import type { Sound } from '@/game/profile'
import { Volume2, VolumeX } from 'lucide-react'
export function Mixer({ sound, change }: { sound: Sound; change: (value: Sound) => void }) {
  return (
    <fieldset className="my-4">
      <legend className="label">Audio mixer</legend>
      {(['ambience', 'music', 'effects'] as const).map((key) => (
        <label className="my-2 flex items-center gap-3" key={key}>
          <span className="capitalize w-22">{key}</span>
          <input
            type="range"
            aria-label={key}
            className="flex-1 min-w-0"
            value={sound[key]}
            onChange={(e) => change({ ...sound, [key]: Number(e.target.value) })}
          />
          {sound[key]}%
        </label>
      ))}
      <button
        className="option"
        aria-pressed={sound.muted}
        onClick={() => change({ ...sound, muted: !sound.muted })}
      >
        {sound.muted ? <VolumeX /> : <Volume2 />}
        {sound.muted ? 'Unmute' : 'Mute audio'}
      </button>
    </fieldset>
  )
}
