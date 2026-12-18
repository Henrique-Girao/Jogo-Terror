import { browser, errors, url } from './browser.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const route = JSON.parse(readFileSync('.cache/tour.json', 'utf8'))
const index = route.findIndex((s) => s.id === 'visitor' && s.stage === 'encounter')
const state = JSON.parse(readFileSync('.cache/at-' + index + '.json', 'utf8'))
const { at, yaw, pitch } = route[index]
state.pose = { at, yaw, pitch }
const { b, p, shot } = await browser(1040, 600)
try {
  await p.goto(url)
  await p.evaluate(
    (data) => localStorage.setItem('casa-errada/campanha-v1', JSON.stringify(data)),
    state,
  )
  await p.reload()
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
    window.positions = []
    const record = () => {
      if (g.active && !g.paused && g.world.mode === 'talk') {
        window.positions.push([g.saying, g.world.visitor.mouth.morphTargetInfluences[0]])
      }
      requestAnimationFrame(record)
    }
    record()
  })
  await p.locator('[data-action=continue]').click()
  await p.waitForFunction(() => g.active && g.world.select()?.id === 'visitor', null, { timeout: 54000 })
  await p.keyboard.press('e')
  await p.waitForFunction(() => g.saying === 'stranger1')
  await p.locator('.decision').waitFor()
  await p.keyboard.press('1')
  await p.waitForFunction(() => g.saying === 'stranger2')
  await p.waitForFunction(
    () => g.saying === 'stranger2' && g.world.visitor.mouth.morphTargetInfluences[0] > 0.22,
  )
  await shot('speech-voice')
  await p.waitForFunction(() => g.playing && !g.saying && !window.positions.at(-1)[0])
  const data = await p.evaluate(() => window.positions)
  const utterance = data.filter((entry) => entry[0] === 'stranger2').map((entry) => entry[1])
  const silent = data.filter((entry) => !entry[0]).map((entry) => entry[1])
  assert.ok(utterance.length > 3)
  assert.ok(Math.max(...utterance) > 0.31 && Math.min(...utterance) < 0.05)
  assert.ok(silent.length > 0 && silent.at(-1) === 0, JSON.stringify(data.slice(-9)))
  assert.equal(errors.length, 0)
  console.log(
    'Articulação da visita',
    utterance.length,
    'amostras, abertura',
    Math.min(...utterance),
    Math.max(...utterance),
  )
} catch (error) {
  await shot('speech-failure')
  console.error(String(error).slice(0, 500))
  process.exitCode = 1
} finally {
  await b.close()
}
