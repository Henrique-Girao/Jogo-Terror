import { browser, errors, url } from './browser.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const { p, b, shot } = await browser(1130, 655)
const route = JSON.parse(readFileSync('.cache/tour.json', 'utf8'))
const basement = route.find((s) => s.id === 'directory').path
const stairs = route.find((s) => s.id === 'viewer').path
const until = (fn) => p.waitForFunction(fn, null, { timeout: 26000 })
const face = async (at, target) =>
  p.evaluate(({ at, target }) => g.world.setPose(at, target), { at, target })
try {
  await p.goto(url)
  await p.evaluate(async (at) => {
    const { fresh, go } = await import('/src/simulation/progress.ts')
    const s = fresh()
    go(s, 'lookup')
    s.flags.push('mail', 'camera', 'clockPrint', 'washed', 'defer')
    s.motion.labDoor = s.motion.spareDoor = 1
    s.pose = { at, yaw: 0.1, pitch: -0.02 }
    localStorage.setItem('casa-errada/campanha-v1', JSON.stringify(s))
  }, basement[12])
  await p.reload()
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
  })
  await p.locator('[data-action=continue]').click()
  await p.waitForFunction(() => g.active && g.s.areaTime > 4.4, null, { timeout: 61000 })
  assert.ok(await p.evaluate(() => !g.s.seen.includes('man') && g.world.actor))
  await face(basement[22], [-0.69, -1.235, 4.133])
  await until(() => g.s.seen.includes('man') && Math.abs(g.world.actor?.turn || 0) > 0.54)
  await shot('sight-cellar')
  await until(() => !g.world.actor)
  await p.waitForTimeout(1320)
  await shot('sight-gone')
  await p.evaluate(async () => {
    const { go } = await import('/src/simulation/progress.ts')
    go(g.s, 'overlay')
  })
  await face(stairs[34], [0.305, 4.74, -5.31])
  await until(() => g.s.seen.includes('windowFigure'))
  await shot('sight-stairs')
  await face(stairs[40], [0.305, 4.74, -5.31])
  await until(() => g.s.areaTime > 4.1)
  assert.ok(await p.evaluate(() => Math.abs(g.world.actor?.turn || 0) > 1))
  await shot('sight-window')
  const initial = await p.evaluate(() => g.s.album.length)
  await p.keyboard.press('v')
  await until(() => g.lens.active)
  await p.waitForTimeout(820)
  await shot('sight-lens')
  await p.keyboard.press('e')
  await p.locator('.snapshot').waitFor()
  await p.waitForTimeout(1600)
  await shot('sight-print')
  assert.equal(await p.evaluate(() => g.s.album.length), initial + 1)
  assert.equal(await p.evaluate(() => g.s.album.at(-1).tag), 'empty')
  await p.keyboard.press('e')
  await until(() => g.playing)
  assert.match(await p.locator('#subtitle').textContent(), /frente/)
  await p.keyboard.press('e')
  await until(() => !g.playing && !g.busy)
  await p.waitForTimeout(1100)
  await shot('sight-empty')
  assert.equal(await p.evaluate(() => g.world.visitor.root.visible), false)
  await p.keyboard.press('p')
  const seen = await p.evaluate(() => JSON.parse(localStorage.getItem('casa-errada/campanha-v1')).seen)
  assert.ok(seen.includes('man') && seen.includes('windowFigure'))
  assert.equal(errors.length, 0)
  console.log('Duas aparições, olhar desviado, giro da cabeça, imagem vazia e persistência')
} catch (err) {
  console.error(String(err).slice(0, 520))
  process.exitCode = 1
  console.log(
    await p.evaluate(() => ({
      phase: g.s.stage,
      area: g.world.room,
      at: g.s.pose.at,
      seen: g.s.seen,
      actor: g.world.actor,
    })),
  )
  await shot('sight-error')
} finally {
  await b.close()
}
