import { NextResponse } from 'next/server'
import { z } from 'zod'
import { ApiError, limitAttempts } from '@/lib/api-route'
import { getCurrentUser } from '@/lib/auth'
import { hasVoice, speakText } from '@/lib/tts'

export const runtime = 'nodejs'

const schema = z.object({
  locale: z.string().refine(hasVoice, 'That language has no speech voice.'),
  text: z.string().trim().min(1, 'Nothing to say.').max(200, 'That text is too long to say.'),
})

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) throw new ApiError(401, 'Sign in to continue.')
    limitAttempts(`speech:${user.id}`, 240)

    const url = new URL(req.url)
    const { locale, text } = schema.parse({
      locale: url.searchParams.get('locale'),
      text: url.searchParams.get('text'),
    })
    const audio = await speakText(locale, text)
    return new NextResponse(new Uint8Array(audio), {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'private, max-age=86400',
      },
    })
  } catch (error) {
    if (error instanceof ApiError) return NextResponse.json({ error: error.message }, { status: error.status })
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? 'Check the request and try again.' }, { status: 400 })
    }
    console.error(error)
    return NextResponse.json({ error: 'Could not play that sound. Try again.' }, { status: 502 })
  }
}
