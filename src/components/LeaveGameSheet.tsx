export function LeaveGameSheet({
  canLeave = true,
  onKeepPlaying,
  onLeave,
  onQuit,
}: {
  canLeave?: boolean
  onKeepPlaying: () => void
  onLeave?: () => void
  onQuit: () => void
}) {
  return (
    <div className="sheet-backdrop" onClick={onKeepPlaying}>
      <div className="sheet" role="dialog" aria-labelledby="leave-game-title" onClick={(event) => event.stopPropagation()}>
        <div className="sheet-handle" aria-hidden="true" />
        <h2 id="leave-game-title" className="serif text-2xl">Leave this game?</h2>
        <p className="muted mt-2">You can continue later, or quit and lose this game’s progress.</p>
        <div className="leave-actions">
          <button className="btn btn-gold w-full" onClick={onKeepPlaying}>Keep Playing</button>
          {canLeave && onLeave && (
            <button className="btn btn-navy w-full" onClick={onLeave}>Leave for Now</button>
          )}
          <button className="btn btn-ghost w-full" onClick={onQuit}>Quit Game</button>
        </div>
      </div>
    </div>
  )
}
