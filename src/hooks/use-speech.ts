'use client'

import { useCallback, useEffect, useRef } from 'react'

function findVoice(locale: string): SpeechSynthesisVoice | undefined {
  if (!('speechSynthesis' in window)) return undefined
  const wanted = locale.toLowerCase()
  const voices = window.speechSynthesis.getVoices()
  // Android reports tags such as "ar_SA".
  const tag = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-')
  return voices.find((v) => tag(v) === wanted) ?? voices.find((v) => tag(v).split('-')[0] === wanted.split('-')[0])
}

function speakOnDevice(locale: string, text: string) {
  const voice = findVoice(locale)
  if (!voice) return false
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.voice = voice
  utterance.lang = voice.lang
  utterance.rate = 0.8
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
  return true
}

const clips = new Map<string, string>()

async function clipUrl(locale: string, text: string) {
  const key = `${locale}\n${text}`
  const cached = clips.get(key)
  if (cached) return cached
  const res = await fetch(`/api/speech?locale=${encodeURIComponent(locale)}&text=${encodeURIComponent(text)}`)
  if (!res.ok) throw new Error('speech failed')
  const url = URL.createObjectURL(await res.blob())
  clips.set(key, url)
  return url
}

/**
 * Speaks in the course language. A voice on the device is used when there is one.
 * Otherwise the app asks the server, so listening still works on a computer that only has English voices.
 */
export function useSpeech(locale: string | undefined) {
  const player = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    return () => {
      player.current?.pause()
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [locale])

  const speak = useCallback(
    async (text: string) => {
      if (!locale || !text) return false
      player.current?.pause()
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      if (speakOnDevice(locale, text)) return true
      try {
        const audio = new Audio(await clipUrl(locale, text))
        player.current = audio
        await audio.play()
        return true
      } catch {
        return false
      }
    },
    [locale]
  )

  return { status: locale ? ('ready' as const) : ('checking' as const), speak }
}
