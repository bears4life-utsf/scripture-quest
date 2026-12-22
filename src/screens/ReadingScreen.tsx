import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadManifest } from '../services/data'
import { selectQuestions } from '../game/selection'
import { useAppState } from '../state/AppState'
import type { AppDataManifest, PlayableCollectionId } from '../types'

export function ReadingScreen() {
  const navigate = useNavigate()
  const { bank, setActiveGame } = useAppState()
  const [manifest, setManifest] = useState<AppDataManifest | null>(null)
  const [collectionId, setCollectionId] = useState<PlayableCollectionId>('bom')
  const [book, setBook] = useState('1 Nephi')
  const [startChapter, setStartChapter] = useState(1)
  const [endChapter, setEndChapter] = useState(3)

  useEffect(() => {
    void loadManifest().then(setManifest)
  }, [])

  const collection = manifest?.collections.find((item) => item.id === collectionId)
  const books = collection?.books ?? []

  function start() {
    const filtered = bank.filter((question) => {
      if (question.collectionId !== collectionId) return false
      return question.scriptureReferences.some((reference) => {
        if (collectionId === 'dc') {
          const match = reference.match(/D&C (\d+)/)
          const section = match ? Number(match[1]) : 0
          return section >= startChapter && section <= endChapter
        }
        return reference.startsWith(`${book} `) && (() => {
          const match = reference.match(/ (\d+):/)
          const chapter = match ? Number(match[1]) : 0
          return chapter >= startChapter && chapter <= endChapter
        })()
      })
    })
    if (filtered.length === 0) return
    const questions = selectQuestions({
      bank: filtered,
      collectionId,
      difficulty: 'mixed',
      mode: 'mixed',
      length: Math.min(10, filtered.length),
    })
    setActiveGame({
      id: crypto.randomUUID(),
      kind: 'reading',
      settings: { collectionId, difficulty: 'mixed', mode: 'mixed', length: 10, timer: 0 },
      questions,
      currentIndex: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      answers: [],
      startedAt: new Date().toISOString(),
      rewardClaimed: false,
      reading: { book, startChapter, endChapter },
    })
    navigate('/game')
  }

  return (
    <div className="screen">
      <button className="btn btn-ghost mb-4" onClick={() => navigate(-1)}>Back</button>
      <h1 className="serif text-4xl">Reading Challenge</h1>
      <p className="muted mt-2">
        Choose a book and chapter range. An official weekly schedule can be added later from a verified JSON file; none is included yet.
      </p>
      <label className="mt-4 block">
        Collection
        <select className="mt-1 min-h-11 w-full rounded-xl border border-[var(--line)] bg-transparent px-3" value={collectionId} onChange={(event) => {
          const next = event.target.value as PlayableCollectionId
          setCollectionId(next)
          const firstBook = manifest?.collections.find((item) => item.id === next)?.books[0]?.name ?? ''
          setBook(firstBook)
        }}>
          <option value="bom">Book of Mormon</option>
          <option value="ot">Old Testament</option>
          <option value="nt">New Testament</option>
          <option value="dc">Doctrine and Covenants</option>
          <option value="pgp">Pearl of Great Price</option>
        </select>
      </label>
      {collectionId !== 'dc' && (
        <label className="mt-3 block">
          Book
          <select className="mt-1 min-h-11 w-full rounded-xl border border-[var(--line)] bg-transparent px-3" value={book} onChange={(event) => setBook(event.target.value)}>
            {books.map((item) => <option key={item.name}>{item.name}</option>)}
          </select>
        </label>
      )}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label>
          Start {collectionId === 'dc' ? 'section' : 'chapter'}
          <input className="mt-1 min-h-11 w-full rounded-xl border border-[var(--line)] bg-transparent px-3" type="number" value={startChapter} onChange={(event) => setStartChapter(Number(event.target.value))} />
        </label>
        <label>
          End {collectionId === 'dc' ? 'section' : 'chapter'}
          <input className="mt-1 min-h-11 w-full rounded-xl border border-[var(--line)] bg-transparent px-3" type="number" value={endChapter} onChange={(event) => setEndChapter(Number(event.target.value))} />
        </label>
      </div>
      <button className="btn btn-gold mt-5 w-full" onClick={start}>Start Reading Challenge</button>
    </div>
  )
}
