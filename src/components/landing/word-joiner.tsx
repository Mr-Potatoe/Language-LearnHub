'use client'

import { useState } from 'react'
import { TileButton } from '@/components/brand/tile-button'
import { cn } from '@/lib/utils'

const LANGUAGES = [
  {
    code: 'ar',
    name: 'Arabic',
    dir: 'rtl',
    hint: 'Most Arabic letters change shape when they meet a neighbour.',
    size: 'text-8xl sm:text-9xl',
    words: [
      { parts: ['س', 'ل', 'ا', 'م'], translit: 'salām', meaning: 'peace', tile: 'teal' },
      { parts: ['ق', 'م', 'ر'], translit: 'qamar', meaning: 'moon', tile: 'lapis' },
      { parts: ['ك', 'ت', 'ا', 'ب'], translit: 'kitāb', meaning: 'book', tile: 'saffron' },
    ],
  },
  {
    code: 'ur',
    name: 'Urdu',
    dir: 'rtl',
    hint: 'Urdu letters lean into each other and slope down the line.',
    size: 'text-6xl sm:text-7xl',
    words: [
      { parts: ['پ', 'ا', 'ن', 'ی'], translit: 'pānī', meaning: 'water', tile: 'lapis' },
      { parts: ['د', 'و', 'س', 'ت'], translit: 'dost', meaning: 'friend', tile: 'pomegranate' },
      { parts: ['چ', 'ا', 'ن', 'د'], translit: 'chānd', meaning: 'moon', tile: 'saffron' },
    ],
  },
  {
    code: 'hi',
    name: 'Hindi',
    dir: 'ltr',
    hint: 'Hindi letters hang from one line, and vowels attach to them as signs.',
    size: 'text-7xl sm:text-8xl',
    words: [
      { parts: ['न', 'म', 'स्ते'], translit: 'namaste', meaning: 'hello', tile: 'pomegranate' },
      { parts: ['पा', 'नी'], translit: 'pānī', meaning: 'water', tile: 'teal' },
      { parts: ['कि', 'ता', 'ब'], translit: 'kitāb', meaning: 'book', tile: 'lapis' },
    ],
  },
]

/** Tap letters in reading order and see how they change as they join. */
export function WordJoiner() {
  const [language, setLanguage] = useState(LANGUAGES[0])
  const [wordIndex, setWordIndex] = useState(0)
  const [placed, setPlaced] = useState(0)
  const word = language.words[wordIndex]
  const done = placed === word.parts.length
  const wordKey = `${language.code}-${wordIndex}`

  return (
    <div>
      <div role="group" aria-label="Demo language" className="mb-3 flex gap-1">
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            type="button"
            aria-pressed={l === language}
            onClick={() => {
              setLanguage(l)
              setWordIndex(0)
              setPlaced(0)
            }}
            className={cn(
              'min-h-11 rounded-xl px-4 font-medium transition-colors',
              l === language ? 'bg-foreground text-background' : 'hover:bg-muted'
            )}
          >
            {l.name}
          </button>
        ))}
      </div>

      <div data-tile={word.tile} className="overflow-hidden rounded-3xl border bg-card">
        <div className="grid h-52 place-items-center bg-tile px-6 text-tile-ink transition-colors duration-500 sm:h-64">
          {placed === 0 ? (
            <p className="max-w-56 text-center text-lg text-balance">
              Tap the letters from {language.dir === 'rtl' ? 'right to left' : 'left to right'} to join them
            </p>
          ) : (
            <span
              key={`${wordKey}-${placed}`}
              lang={language.code}
              dir={language.dir}
              className={cn('font-target animate-pop', language.size)}
            >
              {word.parts.slice(0, placed).join('')}
            </span>
          )}
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div dir={language.dir} className="flex justify-center gap-2 sm:gap-3">
            {word.parts.map((part, i) => (
              <button
                key={`${wordKey}-${i}`}
                type="button"
                lang={language.code}
                aria-label={`Letter ${i + 1} of ${word.parts.length}: ${part}`}
                disabled={i !== placed}
                onClick={() => setPlaced(i + 1)}
                className={cn(
                  'font-target grid h-20 w-16 place-items-center rounded-xl text-3xl transition-colors sm:w-20',
                  i < placed && 'bg-muted text-muted-foreground opacity-50',
                  i === placed && 'glaze bg-tile text-tile-ink',
                  i > placed && 'border-2 border-input bg-card'
                )}
              >
                {part}
              </button>
            ))}
          </div>

          <div className="flex min-h-12 items-center justify-between gap-4" aria-live="polite">
            {done ? (
              <>
                <p>
                  <span className="font-semibold">{word.meaning}</span>
                  <span className="block text-sm text-muted-foreground">{word.translit}</span>
                </p>
                <TileButton
                  onClick={() => {
                    setWordIndex((wordIndex + 1) % language.words.length)
                    setPlaced(0)
                  }}
                >
                  Next word
                </TileButton>
              </>
            ) : (
              <p className="w-full text-center text-sm text-muted-foreground">{language.hint}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
