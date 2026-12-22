import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { scoreAnswer } from '../game/scoring'
import { typeLabel } from '../game/selection'
import { playTone, vibrate } from '../services/feedback'
import { findPassage, loadScripture } from '../services/data'
import { applyAnswerStats, finalizeGame, markScriptureRead } from '../services/progress'
import { LeaveGameSheet } from '../components/LeaveGameSheet'
import { useAppState } from '../state/AppState'
import type { AnswerRecord, QuestionType } from '../types'

const LETTERS = ['A', 'B', 'C', 'D']

function StarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.6 14.7 9l6.8.6-5.2 4.4 1.6 6.6L12 16.8 6.1 20.6 7.7 14 2.5 9.6 9.3 9z"
        fill="#E2AE46"
      />
    </svg>
  )
}

function categoryLabel(type: QuestionType): string | null {
  if (type === 'trivia') return null
  return typeLabel(type).toUpperCase()
}

export function GameScreen() {
  const navigate = useNavigate()
  const { activeGame, setActiveGame, progress, setProgress, bank, lastResult, setLastResult, setNewCards, setNewAchievements } = useAppState()
  const [selected, setSelected] = useState<string | null>(null)
  const [locked, setLocked] = useState(false)
  const [showScripture, setShowScripture] = useState(false)
  const [showLeave, setShowLeave] = useState(false)
  const [showMore, setShowMore] = useState(false)
  const [passage, setPassage] = useState<string>('')
  const [timeLeft, setTimeLeft] = useState<number>(activeGame?.settings.timer ?? 0)
  const [pointsBurst, setPointsBurst] = useState<number | null>(null)
  const [streakNote, setStreakNote] = useState<string | null>(null)
  const reduceMotion = progress.settings.reducedMotion

  const question = activeGame?.questions[activeGame.currentIndex]

  useEffect(() => {
    if (activeGame) return
    navigate(lastResult ? '/results' : '/')
  }, [activeGame, lastResult, navigate])

  useEffect(() => {
    const existing = activeGame?.answers[activeGame.currentIndex]
    setSelected(existing?.selectedAnswer ?? null)
    setLocked(Boolean(existing))
    setShowScripture(false)
    setShowLeave(false)
    setShowMore(false)
    setPointsBurst(null)
    setStreakNote(null)
    setTimeLeft(activeGame?.settings.timer ?? 0)
  }, [activeGame?.currentIndex, activeGame?.settings.timer])

  useEffect(() => {
    if (!activeGame?.settings.timer || locked || showLeave || showScripture) return
    if (timeLeft <= 0) {
      submit(null)
      return
    }
    const timer = window.setTimeout(() => setTimeLeft((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [timeLeft, locked, showLeave, showScripture, activeGame?.settings.timer])

  const familyPlayer = activeGame?.family?.players[activeGame.family.currentPlayerIndex]

  const statusText = useMemo(() => {
    if (!question || !locked) return ''
    return selected === question.correctAnswer ? 'Correct' : 'Incorrect'
  }, [locked, question, selected])

  if (!activeGame || !question) return null

  function submit(answer: string | null) {
    if (!activeGame || !question || locked) return
    const correct = answer === question.correctAnswer
    const familyMode = activeGame.kind === 'family'
    const scored = familyMode
      ? { points: correct ? 100 : 0, nextStreak: correct ? activeGame.streak + 1 : 0 }
      : scoreAnswer(question.difficulty, correct, activeGame.streak)
    const record: AnswerRecord = {
      questionId: question.id,
      factId: question.factId,
      question: question.question,
      selectedAnswer: answer,
      correctAnswer: question.correctAnswer,
      answers: question.answers,
      correct,
      explanation: question.explanation,
      scriptureReferences: question.scriptureReferences,
      sourceVerseIds: question.sourceVerseIds,
      difficulty: question.difficulty,
      type: question.type,
      collectionId: question.collectionId,
      points: scored.points,
      relatedCharacterIds: question.relatedCharacterIds,
    }
    const nextFamily = activeGame.family
      ? {
          ...activeGame.family,
          players: activeGame.family.players.map((player, index) =>
            index === activeGame.family!.currentPlayerIndex
              ? {
                  ...player,
                  score: player.score + scored.points,
                  correct: player.correct + (correct ? 1 : 0),
                  answered: player.answered + 1,
                }
              : player,
          ),
        }
      : undefined
    setSelected(answer)
    setLocked(true)
    playTone(correct ? 'correct' : 'incorrect', progress.settings.sound)
    vibrate(progress.settings.haptics, correct ? 16 : 12)
    if (correct) {
      setPointsBurst(scored.points)
      if (scored.nextStreak === 3) setStreakNote('3 in a row!')
      if (scored.nextStreak === 5) setStreakNote('5 in a row!')
      if (scored.nextStreak === 10) setStreakNote('Perfect streak!')
    }
    setProgress((current) => applyAnswerStats(current, record))
    setActiveGame({
      ...activeGame,
      score: activeGame.score + scored.points,
      streak: scored.nextStreak,
      bestStreak: Math.max(activeGame.bestStreak, scored.nextStreak),
      answers: [...activeGame.answers, record],
      family: nextFamily,
    })
  }

  async function openScripture() {
    if (!question) return
    const collection = await loadScripture(question.collectionId)
    const found = findPassage(collection, question.scriptureReferences[0])
    setPassage(
      found
        ? found.verses.map((verse) => `${verse.reference}  ${verse.text}`).join('\n\n')
        : question.explanation,
    )
    setShowScripture(true)
    setProgress((current) => markScriptureRead(current))
  }

  function next() {
    if (!activeGame) return
    const finished = activeGame.currentIndex + 1 >= activeGame.questions.length
    if (finished) {
      const completed = { ...activeGame, rewardClaimed: false }
      const outcome = finalizeGame(progress, completed, bank)
      setProgress(outcome.progress)
      setLastResult(outcome.result)
      setNewCards(outcome.newCards)
      setNewAchievements(outcome.newAchievements)
      navigate('/results')
      setActiveGame(null)
      return
    }
    const nextIndex = activeGame.currentIndex + 1
    const nextFamily = activeGame.family
      ? {
          ...activeGame.family,
          currentPlayerIndex: (activeGame.family.currentPlayerIndex + 1) % activeGame.family.players.length,
          phase: 'pass' as const,
        }
      : undefined
    setActiveGame({ ...activeGame, currentIndex: nextIndex, family: nextFamily })
    if (nextFamily) navigate('/family/pass')
  }

  const explanationLong = question.explanation.length > 140
  const label = categoryLabel(question.type)
  const quoteLike = question.type === 'finish-verse' || question.type === 'who-said-it' || question.type === 'reference'
  const progressPct = ((activeGame.currentIndex + (locked ? 1 : 0)) / activeGame.questions.length) * 100

  return (
    <div className={`screen gameplay ${reduceMotion ? 'reduce-motion' : ''}`}>
      <div className="game-top">
        <button className="icon-btn" onClick={() => setShowLeave(true)} aria-label="Leave game">
          <X size={18} />
        </button>
        <p className="game-count">{activeGame.currentIndex + 1} of {activeGame.questions.length}</p>
        <p className="game-score" aria-label={`Score ${activeGame.score}`}>
          <StarIcon />
          {activeGame.score}
        </p>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>
      {(activeGame.settings.timer > 0 || familyPlayer) && (
        <div className="game-meta">
          {familyPlayer ? <span>{familyPlayer.name}</span> : <span />}
          {activeGame.settings.timer > 0 && <span>{timeLeft}s</span>}
        </div>
      )}
      {label && <p className="question-kicker">{label}</p>}
      <p className={`game-question ${quoteLike ? 'quote' : ''}`}>
        {quoteLike ? `“${question.question.replace(/^“|”$/g, '')}”` : question.question}
      </p>
      <div className="answer-list">
        {question.answers.map((answer, index) => {
          const isCorrect = locked && answer === question.correctAnswer
          const isWrong = locked && selected === answer && answer !== question.correctAnswer
          const idle = locked && !isCorrect && !isWrong
          return (
            <button
              key={answer}
              className={`answer-btn ${isCorrect ? 'correct' : ''} ${isWrong ? 'incorrect' : ''} ${idle ? 'idle' : ''}`}
              disabled={locked}
              onClick={() => submit(answer)}
              aria-label={`${LETTERS[index]}. ${answer}${isCorrect ? ', correct answer' : ''}${isWrong ? ', incorrect' : ''}`}
            >
              <span className="answer-letter">{LETTERS[index]}</span>
              <span className="answer-text">{answer}</span>
              {isCorrect && <Check className="answer-mark" size={18} />}
              {isWrong && <X className="answer-mark" size={18} />}
            </button>
          )
        })}
      </div>
      {pointsBurst !== null && <div className="points-burst">+{pointsBurst}</div>}
      {streakNote && <div className="streak-toast">{streakNote}</div>}
      {locked && (
        <div className="feedback-panel">
          <p className={`feedback-status ${selected === question.correctAnswer ? 'good' : 'bad'}`}>{statusText}</p>
          <p className="feedback-copy">
            {showMore || !explanationLong ? question.explanation : `${question.explanation.slice(0, 140).trim()}…`}
          </p>
          <p className="muted mt-2 text-sm">{question.scriptureReferences.join(' · ')}</p>
          <div className="feedback-actions">
            {explanationLong && (
              <button className="text-action" onClick={() => setShowMore((value) => !value)}>
                {showMore ? 'Show Less' : 'Read More'}
              </button>
            )}
            <button className="text-action" onClick={() => void openScripture()}>Read Scripture</button>
          </div>
          <div className="next-dock">
            <button className="btn btn-gold next-question w-full" onClick={next}>
              {activeGame.currentIndex + 1 >= activeGame.questions.length ? 'See Results' : 'Next Question'}
            </button>
          </div>
        </div>
      )}
      {showLeave && (
        <LeaveGameSheet
          onKeepPlaying={() => setShowLeave(false)}
          onLeave={() => navigate('/')}
          onQuit={() => {
            setLastResult(null)
            setActiveGame(null)
            navigate('/')
          }}
        />
      )}
      {showScripture && (
        <div className="sheet-backdrop" onClick={() => setShowScripture(false)}>
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <div className="sheet-handle" aria-hidden="true" />
            <h2 className="serif text-2xl">Read Scripture</h2>
            <pre className="scripture-passage">{passage}</pre>
            <button className="btn btn-navy mt-4 w-full" onClick={() => setShowScripture(false)}>Return to Game</button>
          </div>
        </div>
      )}
    </div>
  )
}
