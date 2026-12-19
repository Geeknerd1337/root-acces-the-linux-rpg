import type { RoomSettings } from '@/game/profile'
import s from './Workstation.module.css'
export function RoomPreferences({
  value,
  change,
  failed,
}: {
  value: RoomSettings
  change: (next: RoomSettings) => void
  failed: boolean
}) {
  return (
    <fieldset className={s.prefs}>
      <legend>Physical desk</legend>
      {failed && (
        <p>The 3D room is unavailable. You can keep working in 2D. Reload to retry WebGL.</p>
      )}
      <label>
        Graphics
        <select
          value={value.graphics}
          onChange={(e) =>
            change({ ...value, graphics: e.target.value as RoomSettings['graphics'] })
          }
        >
          <option value="standard">Standard</option>
          <option value="low">Low</option>
          <option value="off">2D only</option>
        </select>
      </label>
      <label>
        Return to room
        <select
          value={value.shortcut}
          onChange={(e) =>
            change({ ...value, shortcut: e.target.value as RoomSettings['shortcut'] })
          }
        >
          <option value="R">Alt + Shift + R</option>
          <option value="X">Alt + Shift + X</option>
          <option value="none">Button only</option>
        </select>
      </label>
      <label>
        Pan speed · {value.sensitivity}%
        <input
          type="range"
          min={25}
          max={200}
          step={5}
          value={value.sensitivity}
          onChange={(e) => change({ ...value, sensitivity: Number(e.target.value) })}
        />
      </label>
    </fieldset>
  )
}
