import type { Item } from './types'

/** Short forms for writing course packs. */

export type Entry = [id: string, target: string, translit: string, gloss: string, note?: string]

export const toItems = (kind: 'word' | 'phrase', set: string, entries: Entry[]): Item[] =>
  entries.map(([id, target, translit, gloss, note]) => ({ id, kind, set, target, translit, gloss, note }))

const DIGIT_NAMES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

/** Ten numerals, from zero to nine. Turn off `traceZero` when zero is only a dot. */
export const toNumerals = (digits: string, names: string[], note: string, traceZero = true): Item[] =>
  Array.from(digits).map((target, n) => ({
    id: `numeral-${n}`,
    kind: 'character',
    set: 'numerals',
    target,
    gloss: DIGIT_NAMES[n],
    translit: names[n],
    note,
    traceable: n > 0 || traceZero,
  }))

export const withPrefix = (prefix: string) => (...ids: string[]) => ids.map((id) => `${prefix}-${id}`)

export const byId = (items: Item[]): Record<string, Item> => Object.fromEntries(items.map((item) => [item.id, item]))
