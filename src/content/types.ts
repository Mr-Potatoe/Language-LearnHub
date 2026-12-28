/** Tile colours defined in globals.css. Each unit picks one. */
export type Tile = 'teal' | 'saffron' | 'pomegranate' | 'lapis'

export type ItemKind = 'character' | 'word' | 'phrase'

/** The smallest thing a learner can know: a letter, a word or a phrase. */
export interface Item {
  id: string
  kind: ItemKind
  /** Items in the same set are used as each other's wrong answers. */
  set: string
  /** Text in the language being learned. */
  target: string
  /** English meaning, or the name of a character. */
  gloss: string
  /** Pronunciation in Latin letters. */
  translit?: string
  note?: string
  /** How a character changes with its position in a word. */
  forms?: { label: string; text: string }[]
  example?: { target: string; translit: string; gloss: string }
  /** Set for characters that can be traced by hand. */
  traceable?: boolean
  /** Set when text-to-speech cannot say the item on its own. */
  silent?: boolean
}

export interface Lesson {
  id: string
  title: string
  itemIds: string[]
}

export interface Unit {
  id: string
  title: string
  /** The unit title in the language being learned. */
  nativeTitle: string
  description: string
  tile: Tile
  lessons: Lesson[]
}

export interface Course {
  code: string
  name: string
  nativeName: string
  dir: 'ltr' | 'rtl'
  /** BCP 47 tag used to pick a text-to-speech voice. */
  speechLocale: string
  /** Removes optional marks (such as Arabic vowels) so spelling can be compared. */
  plain: (text: string) => string
  items: Record<string, Item>
  units: Unit[]
  /** Reference page for the writing system. Leave out for languages that do not need one. */
  scriptGuide?: {
    navLabel: string
    title: string
    description: string
    sections: { title: string; itemIds: string[] }[]
  }
}
