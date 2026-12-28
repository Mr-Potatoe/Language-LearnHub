'use client'

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Eraser } from 'lucide-react'
import { TileButton } from '@/components/brand/tile-button'
import type { Course } from '@/content'
import { cn } from '@/lib/utils'

export interface TraceResult {
  ok: boolean
  hint: string
}

export interface TraceHandle {
  check: () => TraceResult
}

type Point = [x: number, y: number]

const GRID = 160
const GLYPH_SCALE = 0.6
const BRUSH = 0.075

/** Draws the glyph centred and scaled to fill the pad, whatever its natural size. */
function drawGlyph(ctx: CanvasRenderingContext2D, glyph: string, family: string, size: number, outline = 0) {
  ctx.textAlign = 'left'
  ctx.direction = 'ltr'
  const font = (px: number) => `600 ${px}px ${family}`
  ctx.font = font(100)
  let box = ctx.measureText(glyph)
  const width = box.actualBoundingBoxRight + box.actualBoundingBoxLeft
  const height = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent
  ctx.font = font((100 * GLYPH_SCALE * size) / Math.max(width, height, 1))
  box = ctx.measureText(glyph)
  const x = size / 2 - (box.actualBoundingBoxRight - box.actualBoundingBoxLeft) / 2
  const y = size / 2 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2
  ctx.fillText(glyph, x, y)
  if (outline > 0) {
    ctx.lineWidth = outline
    ctx.lineJoin = 'round'
    ctx.strokeText(glyph, x, y)
  }
}

function drawStrokes(ctx: CanvasRenderingContext2D, strokes: Point[][], size: number) {
  ctx.lineWidth = BRUSH * size
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const stroke of strokes) {
    ctx.beginPath()
    stroke.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * size, y * size) : ctx.lineTo(x * size, y * size)))
    // A tap leaves a dot.
    if (stroke.length === 1) ctx.lineTo(stroke[0][0] * size + 0.01, stroke[0][1] * size)
    ctx.stroke()
  }
}

function mask(draw: (ctx: CanvasRenderingContext2D) => void): Uint8Array {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = GRID
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  draw(ctx)
  const { data } = ctx.getImageData(0, 0, GRID, GRID)
  return Uint8Array.from({ length: GRID * GRID }, (_, i) => (data[i * 4 + 3] > 100 ? 1 : 0))
}

/** Splits a mask into connected shapes, so a letter's dots are checked separately from its body. */
function shapes(pixels: Uint8Array): number[][] {
  const seen = new Uint8Array(pixels.length)
  const found: number[][] = []
  for (let start = 0; start < pixels.length; start++) {
    if (!pixels[start] || seen[start]) continue
    const shape = [start]
    seen[start] = 1
    for (let i = 0; i < shape.length; i++) {
      const p = shape[i]
      const x = p % GRID
      for (const n of [x > 0 ? p - 1 : -1, x < GRID - 1 ? p + 1 : -1, p - GRID, p + GRID]) {
        if (n < 0 || n >= pixels.length || seen[n] || !pixels[n]) continue
        seen[n] = 1
        shape.push(n)
      }
    }
    if (shape.length > 12) found.push(shape)
  }
  return found.sort((a, b) => b.length - a.length)
}

export function scoreTrace(glyph: string, family: string, strokes: Point[][]): TraceResult {
  const letter = mask((ctx) => drawGlyph(ctx, glyph, family, GRID))
  const allowed = mask((ctx) => drawGlyph(ctx, glyph, family, GRID, BRUSH * GRID * 1.6))
  const ink = mask((ctx) => drawStrokes(ctx, strokes, GRID))

  const inkTotal = ink.reduce((sum, v) => sum + v, 0)
  const inkInside = ink.reduce((sum, v, i) => sum + (v && allowed[i] ? 1 : 0), 0)
  const covered = shapes(letter).map((shape) => shape.filter((p) => ink[p]).length / shape.length)

  if ((covered[0] ?? 0) < 0.7) return { ok: false, hint: 'Cover the whole letter, from end to end.' }
  if (covered.slice(1).some((c) => c < 0.4)) return { ok: false, hint: 'Do not forget the dots.' }
  if (inkInside / Math.max(inkTotal, 1) < 0.7) return { ok: false, hint: 'Stay closer to the letter.' }
  return { ok: true, hint: 'Well traced' }
}

/** A pad for tracing one character with a finger, pen or mouse. */
export function TracePad({
  course,
  glyph,
  disabled = false,
  onInk,
  className,
  ref,
}: {
  course: Course
  glyph: string
  disabled?: boolean
  onInk?: (hasInk: boolean) => void
  className?: string
  ref?: Ref<TraceHandle>
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const strokes = useRef<Point[][]>([])
  const drawing = useRef(false)
  const [hasInk, setHasInk] = useState(false)

  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const css = getComputedStyle(canvas)
    const size = canvas.clientWidth * window.devicePixelRatio
    if (canvas.width !== Math.round(size)) canvas.width = canvas.height = Math.round(size)
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = css.getPropertyValue('--input')
    drawGlyph(ctx, glyph, css.fontFamily, canvas.width)
    ctx.strokeStyle = css.getPropertyValue('--tile')
    ctx.globalAlpha = 0.85
    drawStrokes(ctx, strokes.current, canvas.width)
    ctx.globalAlpha = 1
  }, [glyph])

  useEffect(() => {
    const canvas = canvasRef.current!
    strokes.current = []
    setHasInk(false)
    let active = true
    document.fonts.load(`600 100px ${getComputedStyle(canvas).fontFamily}`, glyph).finally(() => active && redraw())
    const resize = new ResizeObserver(redraw)
    resize.observe(canvas)
    const theme = new MutationObserver(redraw)
    theme.observe(document.documentElement, { attributeFilter: ['class'] })
    return () => {
      active = false
      resize.disconnect()
      theme.disconnect()
    }
  }, [glyph, redraw])

  useImperativeHandle(ref, () => ({
    check: () => scoreTrace(glyph, getComputedStyle(canvasRef.current!).fontFamily, strokes.current),
  }))

  const point = (event: React.PointerEvent): Point => {
    const box = canvasRef.current!.getBoundingClientRect()
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height]
  }

  return (
    <div className={cn('relative mx-auto aspect-square w-full max-w-80', className)}>
      <canvas
        ref={canvasRef}
        lang={course.code}
        role="img"
        aria-label={`Drawing pad. Trace ${glyph}.`}
        className="font-target size-full touch-none rounded-2xl border-2 border-dashed border-input bg-card"
        onPointerDown={(event) => {
          if (disabled || drawing.current) return
          event.currentTarget.setPointerCapture(event.pointerId)
          drawing.current = true
          strokes.current.push([point(event)])
          setHasInk(true)
          onInk?.(true)
          redraw()
        }}
        onPointerMove={(event) => {
          if (!drawing.current) return
          strokes.current.at(-1)?.push(point(event))
          redraw()
        }}
        onPointerUp={() => (drawing.current = false)}
        onPointerCancel={() => (drawing.current = false)}
      />
      {hasInk && !disabled && (
        <TileButton
          variant="outline"
          size="icon"
          aria-label="Clear drawing"
          className="absolute top-3 right-3"
          onClick={() => {
            strokes.current = []
            setHasInk(false)
            onInk?.(false)
            redraw()
          }}
        >
          <Eraser className="size-5" />
        </TileButton>
      )}
    </div>
  )
}
