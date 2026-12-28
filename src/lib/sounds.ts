/** Short answer sounds made with Web Audio, so there are no files to load. */
const KEY = 'learnhub-sounds'

export const soundsOn = () => localStorage.getItem(KEY) !== 'off'
export const setSoundsOn = (on: boolean) => localStorage.setItem(KEY, on ? 'on' : 'off')

const NOTES = {
  correct: [523, 784],
  wrong: [220, 185],
  finish: [523, 659, 784, 1047],
}

let context: AudioContext | undefined

export function playSound(name: keyof typeof NOTES) {
  if (!soundsOn() || typeof AudioContext === 'undefined') return
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  const start = context.currentTime
  NOTES[name].forEach((frequency, i) => {
    const at = start + i * 0.09
    const oscillator = context!.createOscillator()
    const gain = context!.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.12, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.22)
    oscillator.connect(gain).connect(context!.destination)
    oscillator.start(at)
    oscillator.stop(at + 0.23)
  })
}
