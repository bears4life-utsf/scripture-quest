import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronDown, ChevronLeft } from 'lucide-react'
import { themeFor } from '../config/collections'
import { CollectionArt } from '../illustrations/Collections'
import { availableQuestions, modeLabel } from '../game/selection'
import { confirmReplaceGame, createStandardGame, rememberSettings } from '../game/start'
import { useAppState } from '../state/AppState'
import type { CollectionId, DifficultyChoice, GameMode, GameSettings, TimerOption } from '../types'

const MODES: GameMode[] = ['mixed', 'trivia', 'who-am-i', 'finish-verse', 'who-said-it', 'reference', 'what-happened-next']
const DIFFICULTIES: DifficultyChoice[] = ['easy', 'medium', 'hard', 'mixed']
const LENGTHS: Array<5 | 10 | 20> = [5, 10, 20]
const TIMERS: Array<Exclude<TimerOption, 0>> = [15, 30, 60]

const DIFFICULTY_TONE: Record<DifficultyChoice, string> = {
  easy: 'tone-easy',
  medium: 'tone-medium',
  hard: 'tone-hard',
  mixed: 'tone-mixed',
}

export function SetupScreen() {
  const { collectionId = 'all' } = useParams()
  const navigate = useNavigate()
  const { progress, bank, activeGame, setActiveGame, setProgress } = useAppState()
  const theme = themeFor(collectionId as CollectionId)
  const saved = progress.lastGameSetup
  const [difficulty, setDifficulty] = useState<DifficultyChoice>(
    saved?.collectionId === collectionId ? saved.difficulty : progress.settings.preferredDifficulty,
  )
  const [mode, setMode] = useState<GameMode>(
    saved?.collectionId === collectionId ? saved.mode : progress.settings.preferredMode,
  )
  const [length, setLength] = useState<5 | 10 | 20>(
    saved?.collectionId === collectionId ? saved.length : progress.settings.preferredLength,
  )
  const [timer, setTimer] = useState<TimerOption>(
    saved?.collectionId === collectionId ? saved.timer : progress.settings.preferredTimer,
  )
  const [moreOpen, setMoreOpen] = useState(false)
  const [modeSheet, setModeSheet] = useState(false)

  const available = useMemo(
    () => availableQuestions(bank, collectionId as CollectionId, difficulty, mode),
    [bank, collectionId, difficulty, mode],
  )

  const modeAvailability = useMemo(() => {
    return Object.fromEntries(
      MODES.map((item) => [item, availableQuestions(bank, collectionId as CollectionId, difficulty, item).length > 0]),
    ) as Record<GameMode, boolean>
  }, [bank, collectionId, difficulty])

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
    <div className="screen setup-screen">
      <button className="back-btn" onClick={() => navigate('/play')}>
        <ChevronLeft size={20} />
        Back
      </button>
      <div className="setup-hero">
        <CollectionArt id={collectionId as CollectionId} className="setup-art" />
      </div>
      <h1 className="serif page-title">{theme.name}</h1>

      <section className="setup-block">
        <p className="setup-label">Difficulty</p>
        <div className="choice-row choice-row-4" role="radiogroup" aria-label="Difficulty">
          {DIFFICULTIES.map((item) => (
            <button
              key={item}
              className={`choice-btn ${difficulty === item ? 'selected' : ''}`}
              onClick={() => setDifficulty(item)}
              role="radio"
              aria-checked={difficulty === item}
            >
              <span className={`diff-dot ${DIFFICULTY_TONE[item]}`} />
              {item === 'mixed' ? 'Mixed' : item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
      </section>

      <section className="setup-block">
        <p className="setup-label">Questions</p>
        <div className="choice-row choice-row-3" role="radiogroup" aria-label="Questions">
          {LENGTHS.map((item) => (
            <button
              key={item}
              className={`choice-btn ${length === item ? 'selected' : ''}`}
              onClick={() => setLength(item)}
              role="radio"
              aria-checked={length === item}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <button className="more-toggle" onClick={() => setMoreOpen((value) => !value)} aria-expanded={moreOpen}>
        More Options
        <ChevronDown size={18} className={moreOpen ? 'chevron open' : 'chevron'} />
      </button>

      {moreOpen && (
        <div className="more-panel">
          <button className="sheet-trigger" onClick={() => setModeSheet(true)}>
            <span>Game Type</span>
            <strong>{modeLabel(mode)}</strong>
          </button>
          <div className="timer-block">
            <div className="timer-head">
              <span>Timer</span>
              <button
                className={`toggle ${timer > 0 ? 'on' : ''}`}
                aria-pressed={timer > 0}
                onClick={() => setTimer(timer > 0 ? 0 : 30)}
              >
                {timer > 0 ? 'On' : 'Off'}
              </button>
            </div>
            {timer > 0 && (
              <div className="choice-row choice-row-3">
                {TIMERS.map((item) => (
                  <button
                    key={item}
                    className={`choice-btn ${timer === item ? 'selected' : ''}`}
                    onClick={() => setTimer(item)}
                  >
                    {item}s
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {available.length === 0 && (
        <p className="setup-warning">No questions for this combination. Try another difficulty or game type.</p>
      )}

      <div className="setup-start">
        <button className="btn btn-gold start-game" disabled={available.length === 0} onClick={start}>
          Start Game
        </button>
      </div>

      {modeSheet && (
        <div className="sheet-backdrop" onClick={() => setModeSheet(false)}>
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <div className="sheet-handle" aria-hidden="true" />
            <h2 className="serif text-2xl">Game Type</h2>
            <div className="sheet-list">
              {MODES.map((item) => (
                <button
                  key={item}
                  className={`sheet-option ${mode === item ? 'selected' : ''}`}
                  disabled={!modeAvailability[item]}
                  onClick={() => {
                    setMode(item)
                    setModeSheet(false)
                  }}
                >
                  {modeLabel(item)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
