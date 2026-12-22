import { useNavigate } from 'react-router-dom'
import { APP_PUBLISHER, APP_TAGLINE, DATA_ATTRIBUTION, DISCLAIMER } from '../config/app'

export function AboutScreen() {
  const navigate = useNavigate()
  return (
    <div className="screen">
      <button className="btn btn-ghost mb-4" onClick={() => navigate(-1)}>Back</button>
      <h1 className="serif text-4xl">About Scripture Quest</h1>
      <p className="mt-3">{APP_TAGLINE}</p>
      <p className="mt-3 leading-relaxed">
        Scripture Quest is a free educational trivia game for individuals, families, and study groups. It uses locally processed scripture text and does not require an account.
      </p>
      <h2 className="serif mt-5 text-2xl">Scripture data</h2>
      <p className="mt-2 leading-relaxed">{DATA_ATTRIBUTION}</p>
      <h2 className="serif mt-5 text-2xl">Privacy</h2>
      <p className="mt-2 leading-relaxed">
        Progress, settings, and statistics stay in this browser’s local storage. Nothing is uploaded to a Scripture Quest server.
      </p>
      <h2 className="serif mt-5 text-2xl">Disclaimer</h2>
      <p className="mt-2 leading-relaxed">{DISCLAIMER}</p>
      <p className="muted mt-6 text-sm">Created by {APP_PUBLISHER}</p>
    </div>
  )
}
