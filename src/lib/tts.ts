import 'server-only'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'

/** Neural voices for the languages the app teaches. */
const VOICES: Record<string, string> = {
  'ar-SA': 'ar-SA-ZariyahNeural',
  'ur-PK': 'ur-PK-UzmaNeural',
  'hi-IN': 'hi-IN-SwaraNeural',
}

const cache = new Map<string, Buffer>()
const CACHE_LIMIT = 400

export function hasVoice(locale: string) {
  return Object.hasOwn(VOICES, locale)
}

function escapeXml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

async function synthesizeOnce(voice: string, text: string) {
  const tts = new MsEdgeTTS()
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)
  const { audioStream } = await tts.toStream(escapeXml(text), { rate: 0.85 })
  const chunks: Buffer[] = []
  try {
    for await (const chunk of audioStream) chunks.push(Buffer.from(chunk))
  } catch (error) {
    // The service sometimes closes the socket after the audio has already arrived.
    if (chunks.length === 0) throw error
  }
  const audio = Buffer.concat(chunks)
  if (audio.length < 200) throw new Error('The speech service returned no audio.')
  return audio
}

/** Speaks a short phrase. Results are kept in memory so the same word is not fetched twice. */
export async function speakText(locale: string, text: string) {
  const voice = VOICES[locale]
  if (!voice) throw new Error(`No speech voice for ${locale}`)
  const key = `${locale}\n${text}`
  const cached = cache.get(key)
  if (cached) return cached

  let last: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const audio = await synthesizeOnce(voice, text)
      if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value!)
      cache.set(key, audio)
      return audio
    } catch (error) {
      last = error
      await new Promise((resolve) => setTimeout(resolve, 400))
    }
  }
  throw last
}
