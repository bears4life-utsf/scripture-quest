import { Link } from 'react-router-dom'

export function MoreScreen() {
  return (
    <div className="screen">
      <h1 className="serif text-4xl">More</h1>
      <div className="mt-4 grid gap-3">
        <Link className="btn btn-navy text-center" to="/settings">Settings</Link>
        <Link className="btn btn-ghost text-center" to="/reading">Reading Challenge</Link>
        <Link className="btn btn-ghost text-center" to="/about">About</Link>
      </div>
      <p className="muted mt-6 text-sm">Created by Big Sand Labs</p>
    </div>
  )
}
