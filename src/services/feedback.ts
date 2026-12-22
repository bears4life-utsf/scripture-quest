export function playTone(kind: 'correct' | 'incorrect' | 'reward', enabled: boolean): void {
  if (!enabled) return
  const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioContextClass) return
  const context = new AudioContextClass()
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.type = 'sine'
  oscillator.frequency.value = kind === 'correct' ? 660 : kind === 'reward' ? 880 : 220
  gain.gain.value = 0.04
  oscillator.start()
  oscillator.stop(context.currentTime + 0.16)
  oscillator.onended = () => {
    void context.close()
  }
}

export function vibrate(enabled: boolean, pattern: number | number[] = 18): void {
  if (!enabled || typeof navigator.vibrate !== 'function') return
  navigator.vibrate(pattern)
}
