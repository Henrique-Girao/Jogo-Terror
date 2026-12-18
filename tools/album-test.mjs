import { browser, errors, url } from './browser.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const { p, b, shot } = await browser(1270, 732)
const saveKey = 'casa-errada/campanha-v1'
async function resume() {
  await p.reload()
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
  })
  await p.locator('[data-action=continue]').click()
  await p.waitForFunction(() => window.g.active)
  await p.waitForTimeout(1280)
}
async function frame(id) {
  await p.keyboard.press('v')
  await p.waitForSelector('.finder:not([hidden])')
  await p.waitForTimeout(480)
  await shot('lens-' + id)
  await p.keyboard.press('e')
  await p.waitForSelector('.snapshot')
  await p.waitForTimeout(1720)
  await shot('lens-print-' + id)
  await p.keyboard.press('e')
  await p.waitForFunction(() => !g.ui.top)
  await p.waitForTimeout(240)
  if (await p.evaluate(() => g.playing)) await p.keyboard.press('e')
  await p.waitForFunction(() => !g.busy)
}
try {
  await p.goto(url)
  await p.evaluate(async (key) => {
    const { fresh } = await import('/src/simulation/progress.ts')
    const s = fresh()
    const clock = (await fetch('./house/planta.json').then((r) => r.json())).focus.find(
      (f) => f.id === 'clock',
    )
    s.pose = { at: [-0.184, 0, clock.at[2]], yaw: Math.PI / 2, pitch: 0.024 }
    s.flags.push('camera', 'mail')
    s.pages.push('post', 'camera')
    localStorage.setItem(key, JSON.stringify(s))
  }, saveKey)
  await resume()
  await frame('clock')
  assert.equal(await p.evaluate(() => g.s.album[0]?.tag), 'clock')
  assert.ok(await p.evaluate(() => g.s.flags.includes('clockPrint')))
  await p.evaluate(() => (g.s.pose.yaw = 0.14))
  await frame('hall')
  await p.reload()
  await p.locator('[data-action=continue]').waitFor()
  const before = await p.evaluate(
    (k) => JSON.parse(localStorage.getItem(k)).album.map((s) => s.image.length),
    saveKey,
  )
  assert.equal(before.length, 2)
  await resume()
  await p.keyboard.press('j')
  await p.keyboard.press('v')
  await p.locator('.contacts').waitFor()
  await shot('album-open')
  await p.locator('[data-do=instant1]').click()
  const [jpeg] = await Promise.all([p.waitForEvent('download'), p.locator('[data-do=save]').click()])
  const bytes = readFileSync(await jpeg.path())
  assert.equal(bytes.readUInt16BE(0), 0xffd8)
  assert.ok(bytes.length > 25000)
  await p.locator('[data-do=ask]').click()
  await p.locator('[data-do=cancel]').click()
  await p.locator('[data-do=ask]').click()
  await p.locator('[data-do=remove]').click()
  await p.locator('.snapshot').waitFor({ state: 'detached' })
  assert.equal(await p.locator('.mini-print').count(), 1)
  await p.locator('[data-do=instant0]').click()
  assert.equal(await p.locator('[data-do=ask]').count(), 0)
  await p.keyboard.press('z')
  await shot('album-zoom')
  await p.keyboard.press('e')
  await p.setViewportSize({ width: 390, height: 844 })
  await shot('album-narrow')
  await p.keyboard.press('j')
  await p.keyboard.press('v')
  await p.waitForTimeout(820)
  await shot('lens-narrow')
  assert.equal(errors.length, 0)
  console.log('Relógio, álbum, recarga, JPEG e remoção seletiva', before, bytes.length)
} catch (error) {
  await shot('album-error')
  console.error(String(error).slice(0, 980))
  process.exitCode = 1
} finally {
  await b.close()
}
