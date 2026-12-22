import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { themeFor } from '../config/collections'
import { availableQuestions, modeLabel } from '../game/selection'
import { confirmReplaceGame, createStandardGame, rememberSettings } from '../game/start'
import { useAppState } from '../state/AppState'
import type { CollectionId, DifficultyChoice, GameMode, GameSettings, TimerOption } from '../types'

const MODES: GameMode[] = ['mixed', 'trivia', 'who-am-i', 'finish-verse', 'who-said-it', 'reference', 'what-happened-next']
const DIFFICULTIES: DifficultyChoice[] = ['easy', 'medium', 'hard', 'mixed']
const LENGTHS: Array<5 | 10 | 20> = [5, 10, 20]
const TIMERS: TimerOption[] = [0, 15, 30, 60]

export function SetupScreen() {
  const { collectionId = 'all' } = useParams()
  const navigate = useNavigate()
  const { progress, bank, activeGame, setActiveGame, setProgress } = useAppState()
  const theme = themeFor(collectionId as CollectionId)
  const [difficulty, setDifficulty] = useState<DifficultyChoice>('easy')
  const [mode, setMode] = useState<GameMode>('mixed')
  const [length, setLength] = useState<5 | 10 | 20>(10)
  const [timer, setTimer] = useState<TimerOption>(0)

  const available = useMemo(
    () => availableQuestions(bank, collectionId as CollectionId, difficulty, mode),
    [bank, collectionId, difficulty, mode],
  )

  const modeAvailability = useMemo(() => {
    return Object.fromEntries(
      MODES.map((item) => [item, availableQuestions(bank, collectionId as CollectionId, difficulty, item).length > 0]),
    ) as Record<GameMode, boolean>
  }, [bank, collectionId, difficulty])

  useEffect(() => {
    if (!modeAvailability[mode]) setMode('mixed')
  }, [mode, modeAvailability])

  function start() {
    if (available.length === 0) return
    if (!confirmReplaceGame(activeGame)) return
    const settings: GameSettings = {
      collectionId: collectionId as CollectionId,
      difficulty,
      mode,
      length,
      timer,
    }
    const game = createStandardGame({ bank, progress, settings })
    if (!game) return
    setProgress((current) => rememberSettings(current, settings))
    setActiveGame(game)
    navigate('/game')
  }

  return (
    <div className="screen">
      <button className="text-action mb-4" onClick={() => navigate('/play')}>Back</button>
      <p className="text-sm uppercase tracking-[0.16em]" style={{ color: theme.accent }}>{theme.name}</p>
      <h1 className="serif text-4xl">Game Setup</h1>

      <label className="setup-field mt-5">
        Difficulty
        <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as DifficultyChoice)}>
          {DIFFICULTIES.map((item) => (
            <option key={item} value={item}>
              {item === 'mixed' ? 'Mixed' : item[0].toUpperCase() + item.slice(1)}
            </option>
          ))}
        </select>
      </label>

      <label className="setup-field mt-4">
        Game Mode
        <select value={mode} onChange={(event) => setMode(event.target.value as GameMode)}>
          {MODES.map((item) => (
            <option key={item} value={item} disabled={!modeAvailability[item]}>
              {modeLabel(item)}
            </option>
          ))}
        </select>
      </label>

      <label className="setup-field mt-4">
        Length
        <select value={length} onChange={(event) => setLength(Number(event.target.value) as 5 | 10 | 20)}>
          {LENGTHS.map((item) => (
            <option key={item} value={item}>{item} questions</option>
          ))}
        </select>
      </label>

      <label className="setup-field mt-4">
        Time
        <select value={timer} onChange={(event) => setTimer(Number(event.target.value) as TimerOption)}>
          {TIMERS.map((item) => (
            <option key={item} value={item}>{item === 0 ? 'Off' : `${item} seconds`}</option>
          ))}
        </select>
      </label>

      {available.length === 0 && (
        <p className="mt-4 text-sm text-[var(--error)]">No questions for this combination. Try another difficulty or game mode.</p>
      )}

      <button className="btn btn-gold mt-6 w-full text-lg" disabled={available.length === 0} onClick={start}>
        Start Game
      </button>
    </div>
  )
}
