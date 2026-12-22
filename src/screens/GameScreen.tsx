import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { themeFor } from '../config/collections'
import { scoreAnswer } from '../game/scoring'
import { playTone, vibrate } from '../services/feedback'
import { findPassage, loadScripture } from '../services/data'
import { applyAnswerStats, finalizeGame, markScriptureRead } from '../services/progress'
import { useAppState } from '../state/AppState'
import type { AnswerRecord } from '../types'

export function GameScreen() {
  const navigate = useNavigate()
  const { activeGame, setActiveGame, progress, setProgress, bank, lastResult, setLastResult, setNewCards, setNewAchievements } = useAppState()
  const [selected, setSelected] = useState<string | null>(null)
  const [locked, setLocked] = useState(false)
  const [showScripture, setShowScripture] = useState(false)
  const [passage, setPassage] = useState<string>('')
  const [timeLeft, setTimeLeft] = useState<number>(activeGame?.settings.timer ?? 0)

  const question = activeGame?.questions[activeGame.currentIndex]
  const theme = themeFor(activeGame?.settings.collectionId ?? 'all')

  useEffect(() => {
    if (activeGame) return
    navigate(lastResult ? '/results' : '/')
  }, [activeGame, lastResult, navigate])

  useEffect(() => {
    setSelected(null)
    setLocked(false)
    setShowScripture(false)
    setTimeLeft(activeGame?.settings.timer ?? 0)
  }, [activeGame?.currentIndex, activeGame?.settings.timer])

  useEffect(() => {
    if (!activeGame?.settings.timer || locked) return
    if (timeLeft <= 0) {
      submit(null)
      return
    }
    const timer = window.setTimeout(() => setTimeLeft((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [timeLeft, locked, activeGame?.settings.timer])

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
    vibrate(progress.settings.haptics, correct ? 16 : [12, 40, 12])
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

  return (
    <div className="screen gameplay">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button className="btn btn-ghost" onClick={() => navigate('/')}>Exit</button>
        <div className="text-right text-sm">
          <p className="font-semibold">{theme.name}</p>
          <p className="muted">Question {activeGame.currentIndex + 1} of {activeGame.questions.length}</p>
        </div>
      </div>
      <div className="progress-track mb-4">
        <div className="progress-fill" style={{ width: `${((activeGame.currentIndex + 1) / activeGame.questions.length) * 100}%` }} />
      </div>
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <span className="card px-3 py-2">Score {activeGame.score}</span>
        <span className="card px-3 py-2">Streak {activeGame.streak}</span>
        <span className="card px-3 py-2 capitalize">{question.difficulty}</span>
        {activeGame.settings.timer > 0 && <span className="card px-3 py-2">{timeLeft}s</span>}
        {familyPlayer && <span className="card px-3 py-2">{familyPlayer.name}</span>}
      </div>
      <article className="card p-4">
        <p className="text-lg leading-snug">{question.question}</p>
      </article>
      <div className="mt-4 grid gap-3">
        {question.answers.map((answer, index) => {
          const isCorrect = locked && answer === question.correctAnswer
          const isWrong = locked && selected === answer && answer !== question.correctAnswer
          return (
            <button
              key={answer}
              className={`answer-btn ${isCorrect ? 'correct' : ''} ${isWrong ? 'incorrect' : ''}`}
              disabled={locked}
              onClick={() => submit(answer)}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ivory)] font-bold">
                {String.fromCharCode(65 + index)}
              </span>
              <span className="flex-1">{answer}</span>
              {isCorrect && <Check size={18} />}
              {isWrong && <X size={18} />}
            </button>
          )
        })}
      </div>
      {locked && (
        <div className="card mt-4 p-4">
          <p className="font-semibold">{statusText}</p>
          <p className="mt-2 text-sm leading-relaxed">{question.explanation}</p>
          <p className="muted mt-2 text-sm">{question.scriptureReferences.join(' · ')}</p>
          <div className="mt-4 grid gap-2">
            <button className="btn btn-ghost" onClick={() => void openScripture()}>Read Scripture</button>
            <button className="btn btn-gold" onClick={next}>
              {activeGame.currentIndex + 1 >= activeGame.questions.length ? 'See Results' : 'Next Question'}
            </button>
          </div>
        </div>
      )}
      {showScripture && (
        <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/40 p-4">
          <div className="card flex max-h-[80dvh] w-full max-w-lg flex-col p-4">
            <h2 className="serif text-2xl">Read Scripture</h2>
            <pre className="mt-3 flex-1 overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed">{passage}</pre>
            <button className="btn btn-navy mt-4 w-full" onClick={() => setShowScripture(false)}>Return to Game</button>
          </div>
        </div>
      )}
    </div>
  )
}
