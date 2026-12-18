import { useStore } from 'zustand'
import { HardDrive, Save, RotateCcw, Trash2 } from 'lucide-react'
import type { Game } from '@/game/session'
import { sourceIds, sourcePaths } from '@/game/backups'
import s from './Backups.module.css'

export function Backups({ game }: { game: Game }) {
  const { backups, status, phase, transferring, transferMessage } = useStore(game.store)
  const busy =
    !game.canBackUp ||
    transferring ||
    status === 'Booting' ||
    phase === 'setting up' ||
    phase === 'validating'
  const disabled = busy || status !== 'Online'
  return (
    <>
      <h2>
        <HardDrive /> Source backups
      </h2>
      <p>
        Save your edits in Linux first. Back up one version per file in this browser. Reload and
        reboot restore saved versions. Later edits are lost unless you back up again.
      </p>
      <div className={s.list}>
        {sourceIds.map((id) => {
          const path = sourcePaths[id]
          const name = path.split('/').pop()
          const record = backups[id]
          const valid = record && record !== 'damaged'
          return (
            <section key={id} aria-label={id + ' source'}>
              <div className={s.path}>
                <b>{id}</b>
                <code>{path}</code>
              </div>
              <div className="mono">
                {valid
                  ? record.size +
                    (record.size === 1 ? ' byte · ' : ' bytes · ') +
                    new Date(record.savedAt).toLocaleString()
                  : record
                    ? 'Damaged backup · Restore blocked'
                    : 'No backup yet'}
              </div>
              <div className={s.controls}>
                <button
                  disabled={disabled}
                  aria-label={'Back up ' + name}
                  onClick={() => {
                    if (
                      !record ||
                      confirm(
                        'Replace the saved backup of ' + name + ' with the current Linux file?',
                      )
                    )
                      void game.transfer(id, 'save')
                  }}
                >
                  <Save />
                  Back up
                </button>
                <button
                  disabled={disabled || !valid}
                  aria-label={'Restore ' + name}
                  onClick={() => {
                    if (
                      confirm(
                        'Replace ' +
                          path +
                          ' in Linux? Exit your editor first. Newer edits will be lost.',
                      )
                    )
                      void game.transfer(id, 'restore')
                  }}
                >
                  <RotateCcw />
                  Restore
                </button>
                <button
                  disabled={busy || !record}
                  title="Delete backup"
                  aria-label={'Delete backup of ' + name}
                  onClick={() => {
                    if (
                      confirm(
                        'Delete the browser backup of ' +
                          name +
                          '? The Linux file will stay until reboot or reload.',
                      )
                    )
                      void game.transfer(id, 'remove')
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            </section>
          )
        })}
      </div>
      <div className={s.notice} role="status">
        {!game.canBackUp
          ? 'Browser storage unavailable.'
          : transferMessage || 'UTF-8 text · 1 byte to 16 KiB per file'}
      </div>
    </>
  )
}
