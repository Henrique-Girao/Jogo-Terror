import { browser, errors, url } from './browser.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const { p, b, shot } = await browser(1040, 600)
const name = 'casa-errada/campanha-v1'
const see = async (id, at) => {
  const f = await p.evaluate(
    ({ id, at }) => {
      const focus = g.house.focus.find((f) => f.id === id)
      g.world.setPose(at, focus.at)
      return g.world.select()?.id
    },
    { id, at },
  )
  assert.equal(f, id)
  await p.waitForTimeout(370)
}
const use = async () => {
  await p.keyboard.press('e')
  await p.waitForFunction(() => !g.busy)
}
const picture = async (label, room) => {
  await p.evaluate((room) => {
    const master = room === 'master'
    g.world.setPose(
      master ? [-4.32, 3.1, 2.982] : [-0.016, 0, 3.96],
      master ? [-7.24, 4.3, 2.98] : [-1.26, 1.34, 1.282],
    )
  }, room)
  await p.waitForTimeout(1450)
  await shot('lamps-' + label)
}
async function brightness(label) {
  const src = sharp('artifacts/lamps-' + label + '.jpg')
  const stats = await src.greyscale().raw().toBuffer({ resolveWithObject: true })
  const {
    data,
    info: { width, height },
  } = stats
  const sum = [0, 0]
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) sum[x < width / 2 ? 0 : 1] += data[y * width + x]
  return sum.map((t) => Math.round((t * 200) / width / height) / 100)
}
try {
  await p.goto(url)
  await p.evaluate(async (key) => {
    const { fresh, go } = await import('/src/simulation/progress.ts')
    const s = fresh()
    s.flags.push('mail', 'camera', 'clockPrint', 'washed')
    go(s, 'quiet')
    localStorage.setItem(key, JSON.stringify(s))
  }, name)
  await p.reload()
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
  })
  await p.locator('[data-action=continue]').click()
  await p.waitForFunction(() => g.active, null, { timeout: 60000 })
  await picture('all', 'hall')
  await see('hallLamp', [-0.41, 0, 2.219])
  await use()
  assert.deepEqual(await p.evaluate(() => g.s.off), ['hallLamp'])
  await picture('ceiling', 'hall')
  await see('swHall', [-0.84, 0, 3.152])
  await use()
  await picture('dark', 'hall')
  await see('hallLamp', [-0.41, 0, 2.219])
  await use()
  await picture('table', 'hall')
  assert.deepEqual(await p.evaluate(() => g.s.off), ['hall'])
  await see('swMaster', [-3.71, 3.1, 4.02])
  await use()
  await picture('both', 'master')
  await see('bedside', [-5.93, 3.1, 4.58])
  await use()
  await picture('right', 'master')
  await see('bedsideB', [-5.93, 3.1, 1.72])
  await use()
  await picture('none', 'master')
  await p.keyboard.press('p')
  const data = await p.evaluate((key) => JSON.parse(localStorage.getItem(key)), name)
  assert.deepEqual(data.off, ['hall', 'master', 'bedside', 'bedsideB'])
  await p.reload()
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
  })
  await p.locator('[data-action=continue]').click()
  await p.waitForFunction(() => g.active, null, { timeout: 60000 })
  assert.deepEqual(await p.evaluate(() => g.s.off), data.off)
  const light = {}
  for (const key of ['all', 'ceiling', 'table', 'dark', 'both', 'right', 'none'])
    light[key] = await brightness(key)
  console.log('Brilho médio por lado', light)
  assert.ok(light.all[0] > light.table[0] && light.all[0] > light.ceiling[0])
  assert.ok(light.table[0] > light.dark[0] + 1 && light.ceiling[0] > light.dark[0] + 1)
  assert.ok(light.both[0] > light.right[0] + 2 && light.right[1] > light.none[1] + 2)
  assert.equal(errors.length, 0)
} catch (e) {
  console.log(String(e).slice(0, 680))
  await shot('lamps-error')
  process.exitCode = 1
} finally {
  await b.close()
}
