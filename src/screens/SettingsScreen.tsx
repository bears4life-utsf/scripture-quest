import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createDefaultProgress } from '../services/progress'
import { exportProgress, importProgress } from '../services/storage'
import { useAppState } from '../state/AppState'

export function SettingsScreen() {
  const navigate = useNavigate()
  const { progress, setProgress, setActiveGame } = useAppState()
  const [message, setMessage] = useState('')

  function update<K extends keyof typeof progress.settings>(key: K, value: (typeof progress.settings)[K]) {
    setProgress((current) => ({ ...current, settings: { ...current.settings, [key]: value } }))
  }

  function download() {
    const blob = new Blob([exportProgress(progress)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'scripture-quest-progress.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  async function onImport(file: File) {
    try {
      const text = await file.text()
      setProgress(importProgress(text))
      setMessage('Progress imported.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Import failed.')
    }
  }

  return (
    <div className="screen">
      <button className="text-action mb-4" onClick={() => navigate(-1)}>Back</button>
      <h1 className="serif text-4xl">Settings</h1>
      <div className="mt-4 grid gap-2">
        <Link className="btn btn-ghost text-center" to="/reading">Reading Challenge</Link>
        <Link className="btn btn-ghost text-center" to="/about">About</Link>
      </div>
      <label className="mt-4 block">
        Nickname
        <input
          className="mt-1 min-h-11 w-full rounded-xl border border-[var(--line)] bg-transparent px-3"
          value={progress.settings.nickname}
          onChange={(event) => update('nickname', event.target.value)}
        />
      </label>
      <Toggle label="Sound effects" checked={progress.settings.sound} onChange={(value) => update('sound', value)} />
      <Toggle label="Haptic feedback" checked={progress.settings.haptics} onChange={(value) => update('haptics', value)} />
      <Toggle label="Reduced animations" checked={progress.settings.reducedMotion} onChange={(value) => update('reducedMotion', value)} />
      <Toggle label="Dark theme" checked={progress.settings.theme === 'dark'} onChange={(value) => update('theme', value ? 'dark' : 'light')} />
      <div className="mt-5 grid gap-2">
        <button className="btn btn-navy" onClick={download}>Export Progress</button>
        <label className="btn btn-ghost text-center">
          Import Progress
          <input type="file" accept="application/json" className="hidden" onChange={(event) => event.target.files?.[0] && void onImport(event.target.files[0])} />
        </label>
        <button
          className="btn btn-ghost"
          onClick={() => {
            if (window.confirm('Reset all progress on this device?')) {
              setProgress(createDefaultProgress())
              setActiveGame(null)
              setMessage('Progress reset.')
            }
          }}
        >
          Reset Progress
        </button>
      </div>
      {message && <p className="mt-3 text-sm">{message}</p>}
    </div>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="mt-3 flex min-h-11 items-center justify-between gap-3">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  )
}
