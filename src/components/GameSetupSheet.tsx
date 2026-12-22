import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { themeFor } from '../config/collections'
import { availableQuestions, modeLabel } from '../game/selection'
import { confirmReplaceGame, createStandardGame, rememberSettings } from '../game/start'
import { useAppState } from '../state/AppState'
import type { CollectionId, Difficulty, DifficultyChoice, GameMode, GameSettings, TimerOption } from '../types'
import { BottomSheet } from './BottomSheet'

const MODES: GameMode[] = ['mixed', 'trivia', 'who-am-i', 'finish-verse', 'who-said-it', 'reference', 'what-happened-next']
const LENGTHS: Array<5 | 10 | 20> = [5, 10, 20]
const TIMERS: TimerOption[] = [0, 15, 30, 60]
const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

export function GameSetupSheet({
  collectionId,
  open,
  onClose,
}: {
  collectionId: CollectionId
  open: boolean
  onClose: () => void
}) {
  const navigate = useNavigate()
  const { progress, bank, activeGame, setActiveGame, setProgress } = useAppState()
  const theme = themeFor(collectionId)
  const [difficulty, setDifficulty] = useState<DifficultyChoice>(progress.settings.preferredDifficulty)
  const [lastDifficulty, setLastDifficulty] = useState<Difficulty>(
    progress.settings.preferredDifficulty === 'mixed' ? 'easy' : progress.settings.preferredDifficulty,
  )
  const [mode, setMode] = useState<GameMode>(progress.settings.preferredMode)
  const [length, setLength] = useState<5 | 10 | 20>(progress.settings.preferredLength)
  const [timer, setTimer] = useState<TimerOption>(progress.settings.preferredTimer)
  const [moreOpen, setMoreOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    setDifficulty(progress.settings.preferredDifficulty)
    setLastDifficulty(progress.settings.preferredDifficulty === 'mixed' ? 'easy' : progress.settings.preferredDifficulty)
    setMode(progress.settings.preferredMode)
    setLength(progress.settings.preferredLength)
    setTimer(progress.settings.preferredTimer)
    setMoreOpen(false)
  }, [open, collectionId, progress.settings.preferredDifficulty, progress.settings.preferredMode, progress.settings.preferredLength, progress.settings.preferredTimer])

  const available = useMemo(
    () => availableQuestions(bank, collectionId, difficulty, mode),
    [bank, collectionId, difficulty, mode],
  )

  const modeAvailability = useMemo(() => {
    return Object.fromEntries(
      MODES.map((item) => [item, availableQuestions(bank, collectionId, difficulty, item).length > 0]),
    ) as Record<GameMode, boolean>
  }, [bank, collectionId, difficulty])

  function start() {
    if (available.length === 0) return
    if (!confirmReplaceGame(activeGame)) return
    const settings: GameSettings = { collectionId, difficulty, mode, length, timer }
    const game = createStandardGame({ bank, progress, settings })
    if (!game) return
    setProgress((current) => rememberSettings(current, settings))
    setActiveGame(game)
    onClose()
    navigate('/game')
  }

  return (
    <BottomSheet open={open} onClose={onClose} labelledBy="setup-collection">
      <h2 id="setup-collection" className="serif text-3xl">{theme.name}</h2>
      {difficulty === 'mixed' && <p className="muted mt-1 text-sm">Mixed difficulty</p>}
      <div className="segment mt-4" role="group" aria-label="Difficulty">
        {DIFFICULTIES.map((item) => (
          <button
            key={item}
            className={`segment-btn ${difficulty === item ? 'active' : ''}`}
            onClick={() => {
              setDifficulty(item)
              setLastDifficulty(item)
            }}
          >
            {item[0].toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>
      {available.length === 0 && (
        <p className="mt-3 text-sm text-[var(--error)]">No questions for this combination. Try another difficulty or game type.</p>
      )}
      <button className="btn btn-gold mt-4 w-full text-lg" disabled={available.length === 0} onClick={start}>
        Play Game
      </button>
      <button className="more-toggle mt-3" onClick={() => setMoreOpen((value) => !value)} aria-expanded={moreOpen}>
        More Options
        <ChevronDown size={18} className={moreOpen ? 'rotate-180' : ''} />
      </button>
      {moreOpen && (
        <div className="mt-3 grid gap-3">
          <label className="setup-row">
            Game Type
            <select value={mode} onChange={(event) => setMode(event.target.value as GameMode)}>
              {MODES.map((item) => (
                <option key={item} value={item} disabled={!modeAvailability[item]}>
                  {modeLabel(item)}
                </option>
              ))}
            </select>
          </label>
          <label className="setup-row">
            Questions
            <select value={length} onChange={(event) => setLength(Number(event.target.value) as 5 | 10 | 20)}>
              {LENGTHS.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="setup-row">
            Timer
            <select value={timer} onChange={(event) => setTimer(Number(event.target.value) as TimerOption)}>
              {TIMERS.map((item) => (
                <option key={item} value={item}>{item === 0 ? 'Off' : `${item} seconds`}</option>
              ))}
            </select>
          </label>
          <label className="setup-row">
            Mixed Difficulty
            <input
              type="checkbox"
              checked={difficulty === 'mixed'}
              onChange={(event) => setDifficulty(event.target.checked ? 'mixed' : lastDifficulty)}
            />
          </label>
        </div>
      )}
    </BottomSheet>
  )
}
