let audioCtx = null

export function useAudioBeep() {
  const beep = (frequency = 660, duration = 200) => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    }

    const oscillator = audioCtx.createOscillator()
    const gainNode = audioCtx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioCtx.destination)

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime)

    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration / 1000)

    oscillator.start(audioCtx.currentTime)
    oscillator.stop(audioCtx.currentTime + duration / 1000)
  }

  const resumeContext = () => {
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume()
    }
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    }
  }

  return { beep, resumeContext }
}
