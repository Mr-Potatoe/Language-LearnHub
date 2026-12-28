'use client'

import { useCallback, useEffect, useState } from 'react'

type Status = 'checking' | 'ready' | 'missing'

const VOICE_TIMEOUT_MS = 1200

function findVoice(locale: string): SpeechSynthesisVoice | undefined {
  const wanted = locale.toLowerCase()
  const voices = window.speechSynthesis.getVoices()
  // Android reports tags such as "ar_SA".
  const tag = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-')
  return voices.find((v) => tag(v) === wanted) ?? voices.find((v) => tag(v).split('-')[0] === wanted.split('-')[0])
}

/** Text-to-speech in the course language. Not every device has a voice for it, so check `status`. */
export function useSpeech(locale: string | undefined) {
  const [status, setStatus] = useState<Status>('checking')

  useEffect(() => {
    if (!locale) return
    if (!('speechSynthesis' in window)) {
      setStatus('missing')
      return
    }
    const synth = window.speechSynthesis
    const check = () => {
      if (findVoice(locale)) setStatus('ready')
    }
    check()
    synth.addEventListener('voiceschanged', check)
    const timer = setTimeout(() => setStatus((s) => (s === 'checking' ? 'missing' : s)), VOICE_TIMEOUT_MS)
    return () => {
      synth.removeEventListener('voiceschanged', check)
      clearTimeout(timer)
      synth.cancel()
    }
  }, [locale])

  const speak = useCallback(
    (text: string) => {
      const voice = locale && 'speechSynthesis' in window ? findVoice(locale) : undefined
      if (!voice) return false
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.voice = voice
      utterance.lang = voice.lang
      utterance.rate = 0.8
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(utterance)
      return true
    },
    [locale]
  )

  return { status, speak }
}
