import { availableLanguages, catalog, loadCourse, type Course } from '../src/content'
import { buildLessonSteps, buildPracticeSteps, type Step } from '../src/lib/exercises'

/** Checks every course pack, then generates each lesson many times to prove its exercises are solvable. */

const ROUNDS = 40
const problems: string[] = []
const fail = (where: string, message: string) => problems.push(`${where}: ${message}`)

function checkStep(course: Course, where: string, step: Step) {
  if (step.type === 'choice') {
    if (step.options.length !== 4) fail(where, `${step.id} has ${step.options.length} options`)
    if (!step.options.some((o) => o.id === step.item.id)) fail(where, `${step.id} is missing its answer`)
    if (new Set(step.options.map((o) => o.gloss)).size !== step.options.length) fail(where, `${step.id} repeats a meaning`)
    if (new Set(step.options.map((o) => o.target)).size !== step.options.length) fail(where, `${step.id} repeats a target`)
  }
  if (step.type === 'build' || step.type === 'spell') {
    const tiles = step.tiles.map((t) => t.text)
    for (const part of step.answer) {
      const at = tiles.indexOf(part)
      if (at < 0) fail(where, `${step.id} cannot be solved with its tiles`)
      else tiles.splice(at, 1)
    }
    if (step.type === 'spell' && step.answer.join('') !== course.plain(step.item.target)) fail(where, `${step.id} spells wrong`)
  }
  if (step.type === 'match' && new Set(step.items.map((i) => i.gloss)).size !== step.items.length) {
    fail(where, `${step.id} has two identical meanings`)
  }
}

function checkCourse(course: Course) {
  const lessons = course.units.flatMap((u) => u.lessons)
  if (new Set(lessons.map((l) => l.id)).size !== lessons.length) fail(course.code, 'lesson ids repeat')
  const taught = new Set(lessons.flatMap((l) => l.itemIds))
  for (const id of Object.keys(course.items)) if (!taught.has(id)) fail(course.code, `item "${id}" is never taught`)
  for (const id of course.scriptGuide?.sections.flatMap((s) => s.itemIds) ?? []) {
    if (!course.items[id]) fail(course.code, `script guide uses unknown item "${id}"`)
  }

  for (const lesson of lessons) {
    const where = `${course.code}/${lesson.id}`
    const missing = lesson.itemIds.filter((id) => !course.items[id])
    if (missing.length > 0) {
      fail(where, `unknown items: ${missing.join(', ')}`)
      continue
    }
    for (let i = 0; i < ROUNDS; i++) {
      for (const canListen of [true, false]) {
        const steps = [
          ...buildLessonSteps(course, lesson, { canListen }),
          ...buildPracticeSteps(course, lesson.itemIds, { canListen }),
        ]
        for (const step of steps) checkStep(course, where, step)
      }
    }
  }
  console.log(`${course.name}: ${course.units.length} units, ${lessons.length} lessons, ${taught.size} items`)
}

async function run() {
  for (const code of availableLanguages) {
    if (!catalog.some((c) => c.code === code)) fail(code, 'has a loader but is not in the catalog')
    checkCourse(await loadCourse(code))
  }
  const unique = [...new Set(problems)]
  if (unique.length > 0) {
    console.error(`\n${unique.length} problems:\n${unique.join('\n')}`)
    process.exit(1)
  }
  console.log('All course content is valid.')
}

run()
