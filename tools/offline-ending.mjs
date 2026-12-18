import { browser, errors } from './browser.mjs'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { solve } from './solutions.mjs'

// Test the single-file distribution through its public menus. A transfer from
// the campaign test places Henry at the last reachable stop on the stairs.
const route = JSON.parse(readFileSync('.cache/tour.json', 'utf8'))
const index = route.findIndex((s) => s.id === 'highLamp' && s.stage === 'height')
assert.ok(index > 0)
const state = JSON.parse(readFileSync('.cache/at-' + index + '.json', 'utf8'))
const { at, yaw, pitch } = route[index]
state.pose = { at, yaw, pitch }
const { b, p, shot } = await browser(1200, 700)
const path = 'http://localhost:3000/Casa-Errada.html'
const requests = []
const click = (key) =>
  p
    .locator('[data-action="' + key + '"]:visible')
    .first()
    .click()
try {
  await p.route('**/*', (r) => {
    if (r.request().url() === path)
      return r.fulfill({
        path: resolve('dist/Casa-Errada.html'),
        contentType: 'text/html; charset=utf-8',
      })
    requests.push(r.request().url().slice(0, 120))
    return r.abort()
  })
  await p.goto(path, { waitUntil: 'load', timeout: 72000 })
  assert.equal(await p.locator('[data-action=table]').count(), 0)
  await click('copies')
  await p.locator('input[type=file]').setInputFiles({
    name: 'Casa-Errada.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(state)),
  })
  await click('open')
  await p.locator('.use-hint').filter({ hasText: 'Trocar a lâmpada' }).waitFor({ timeout: 72000 })
  await p.waitForTimeout(1740)
  await shot('offline-height')
  await p.keyboard.press('e')
  await p.waitForTimeout(1340)
  await shot('offline-stool')
  await p.locator('.puzzle-bulb').waitFor()
  await p.keyboard.press('Escape')
  await p.locator('.use-hint').filter({ hasText: 'Trocar a lâmpada' }).waitFor()
  await p.keyboard.press('e')
  await p.locator('.puzzle-bulb').waitFor()
  await shot('offline-bulb')
  await p.evaluate(() => {
    const film = document.querySelector('#cinema')
    const seen = new Set()
    const records = (window.framesSeen = { captions: [], images: 0, corrupt: 0 })
    new MutationObserver(() => {
      const shot = film.querySelector('.memory img'),
        caption = film.querySelector('.memory-text')?.textContent
      if (shot && !seen.has(shot)) {
        seen.add(shot)
        records.images++
        if (!shot.naturalWidth || !shot.src.startsWith('data:image/webp')) records.corrupt++
      }
      if (caption && !records.captions.includes(caption)) records.captions.push(caption)
    }).observe(film, { childList: true, subtree: true })
  })
  await solve(p, 'bulb')
  await p.waitForTimeout(570)
  await shot('offline-light')
  await p.locator('.memory').waitFor()
  await p.locator('.memory-text').filter({ hasText: 'Blue Heron' }).waitFor()
  await shot('offline-film')
  await p.locator('.ending').waitFor({ timeout: 125000 })
  const report = await p.evaluate(() => window.framesSeen)
  assert.equal(report.images, 19)
  assert.equal(report.corrupt, 0)
  assert.match(report.captions.at(-1), /Eu nunca me engano/)
  assert.equal(requests.length, 0)
  assert.equal(errors.length, 0)
  await p.locator('.ending button').click()
  await p.reload()
  await p.locator('[data-action=new]').waitFor()
  assert.equal(await p.locator('[data-action=continue]').count(), 0)
  await click('table')
  await p.locator('.light-view img').evaluate((i) => i.decode())
  assert.equal(await p.locator('.contact-roll button').count(), 16)
  await p.keyboard.press('End')
  assert.match(await p.locator('.light-legend').innerText(), /paletó/)
  await p.keyboard.press('ArrowRight')
  await p.locator('.light-view img').evaluate((i) => i.decode())
  assert.match(await p.locator('.light-legend').innerText(), /Blue Heron/)
  await shot('offline-reel')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('[data-roll="7"]').click()
  await p.locator('.light-view img').evaluate((i) => i.decode())
  await shot('offline-reel-mobile')
  await p.locator('[data-roll="album"]').click()
  const [jpeg] = await Promise.all([p.waitForEvent('download'), p.locator('.light-legend a').click()])
  assert.equal(readFileSync(await jpeg.path()).readUInt16BE(0), 0xffd8)
  await shot('offline-gallery')
  await p.keyboard.press('Escape')
  await click('new')
  await p.locator('.confirm').waitFor()
  await click('back')
  assert.equal(await p.locator('[data-action=table]').count(), 1)
  assert.equal(requests.length, 0)
  assert.equal(errors.length, 0)
  console.log(
    'Final portátil após importação, cancelamento e nova tentativa',
    report.images,
    'imagens locais,',
    report.captions.length,
    'legendas,',
    requests.length,
    'pedidos externos',
  )
} catch (e) {
  await shot('offline-failed').catch(() => {})
  console.error(String(e).slice(0, 620))
  process.exitCode = 1
} finally {
  await b.close()
}
