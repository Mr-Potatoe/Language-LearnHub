import type { Course } from './types'

export * from './types'

export interface CatalogEntry {
  code: string
  name: string
  nativeName: string
  dir: 'ltr' | 'rtl'
}

/** Every language shown in the app. It becomes selectable once it has a loader below. */
export const catalog: CatalogEntry[] = [
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
  { code: 'tl', name: 'Tagalog', nativeName: 'Tagalog', dir: 'ltr' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', dir: 'ltr' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', dir: 'ltr' },
]

/** Course packs load on demand, so adding languages does not slow down the others. */
const loaders: Record<string, () => Promise<Course>> = {
  ar: () => import('./ar').then((m) => m.default),
  ur: () => import('./ur').then((m) => m.default),
  hi: () => import('./hi').then((m) => m.default),
}

export const availableLanguages = Object.keys(loaders)

export function isAvailable(code: string): boolean {
  return Object.hasOwn(loaders, code)
}

export async function loadCourse(code: string): Promise<Course> {
  if (!isAvailable(code)) throw new Error(`No course for language "${code}"`)
  return loaders[code]()
}
