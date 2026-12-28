'use client'

import { useState } from 'react'
import { TileButton } from '@/components/brand/tile-button'
import { cn } from '@/lib/utils'

const WORDS = [
  { letters: ['س', 'ل', 'ا', 'م'], translit: 'salām', meaning: 'peace', tile: 'teal' },
  { letters: ['ق', 'م', 'ر'], translit: 'qamar', meaning: 'moon', tile: 'lapis' },
  { letters: ['ب', 'ي', 'ت'], translit: 'bayt', meaning: 'house', tile: 'pomegranate' },
  { letters: ['ك', 'ت', 'ا', 'ب'], translit: 'kitāb', meaning: 'book', tile: 'saffron' },
]

/** Tap letters from right to left and see how each one changes shape as it joins. */
export function WordJoiner() {
  const [wordIndex, setWordIndex] = useState(0)
  const [placed, setPlaced] = useState(0)
  const word = WORDS[wordIndex]
  const done = placed === word.letters.length

  return (
    <div data-tile={word.tile} className="overflow-hidden rounded-3xl border bg-card">
      <div className="grid h-52 place-items-center bg-tile px-6 text-tile-ink transition-colors duration-500 sm:h-64">
        {placed === 0 ? (
          <p className="max-w-56 text-center text-lg text-balance">Tap the letters from right to left to join them</p>
        ) : (
          <span key={`${wordIndex}-${placed}`} lang="ar" dir="rtl" className="font-target animate-pop text-8xl sm:text-9xl">
            {word.letters.slice(0, placed).join('')}
          </span>
        )}
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div dir="rtl" className="flex justify-center gap-2 sm:gap-3">
          {word.letters.map((letter, i) => (
            <button
              key={`${wordIndex}-${i}`}
              type="button"
              lang="ar"
              aria-label={`Letter ${i + 1} of ${word.letters.length}: ${letter}`}
              disabled={i !== placed}
              onClick={() => setPlaced(i + 1)}
              className={cn(
                'font-target grid h-20 w-16 place-items-center rounded-xl text-4xl transition-colors sm:w-20',
                i < placed && 'bg-muted text-muted-foreground opacity-50',
                i === placed && 'glaze bg-tile text-tile-ink',
                i > placed && 'border-2 border-input bg-card'
              )}
            >
              {letter}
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
                  setWordIndex((wordIndex + 1) % WORDS.length)
                  setPlaced(0)
                }}
              >
                Next word
              </TileButton>
            </>
          ) : (
            <p className="w-full text-center text-sm text-muted-foreground">
              Most Arabic letters change shape when they meet a neighbour.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
