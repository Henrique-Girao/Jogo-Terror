import { browser, errors, url } from './browser.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const { p, b, shot } = await browser(1220, 690)
const key = 'casa-errada/campanha-v1'
const action = (k) => p.locator('[data-action="' + k + '"]:visible').click()
const keys = (k) => p.keyboard.press(k)
const choose = (buffer) =>
  p
    .locator('input[type=file]')
    .setInputFiles({ name: 'Casa-Errada.json', mimeType: 'application/json', buffer })
const getSave = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
const playable = () => p.waitForSelector('#hud:not([hidden])', { timeout: 60000, state: 'attached' })
try {
  const route = JSON.parse(readFileSync('.cache/tour.json', 'utf8'))
  const index = route.findIndex((t) => t.stage === 'prepare')
  const original = JSON.parse(readFileSync('.cache/at-' + index + '.json', 'utf8'))
  assert.equal(original.album.length, 1)
  await p.goto(url)
  await p.evaluate(({ key, s }) => localStorage.setItem(key, JSON.stringify(s)), { key, s: original })
  await p.reload()
  await shot('continue-title')
  await action('continue')
  await playable()
  await keys('p')
  await action('copies')
  await shot('copy-pause')
  const [file] = await Promise.all([p.waitForEvent('download'), action('export')])
  assert.match(file.suggestedFilename(), /^Casa-Errada-.*\.json$/)
  const backup = readFileSync(await file.path())
  const data = JSON.parse(backup)
  for (const k of ['album', 'stage', 'flags', 'pages', 'motion', 'pose'])
    assert.deepEqual(data[k], original[k], k)
  await keys('Escape')
  await action('leave')
  await action('return')
  await action('new')
  await action('accept')
  await playable()
  await keys('p')
  await action('leave')
  await action('return')
  assert.equal((await getSave()).stage, 'home')
  await action('copies')
  await choose(Buffer.from('{'))
  await p.locator('.file-status').filter({ hasText: 'inválida' }).waitFor()
  await shot('copy-failed')
  assert.equal((await getSave()).stage, 'home')
  await choose(backup)
  await p.locator('.replace').waitFor()
  await shot('copy-replace')
  await keys('Escape')
  await p.locator('.menu-page.copies').waitFor()
  assert.equal((await getSave()).stage, 'home')
  await p.setViewportSize({ width: 390, height: 844 })
  await shot('copy-mobile')
  await choose(backup)
  await p.locator('.replace').waitFor()
  await shot('copy-replace-mobile')
  await p.setViewportSize({ width: 1220, height: 690 })
  await action('open')
  await playable()
  const copy = await getSave()
  for (const k of ['album', 'stage', 'flags', 'pages', 'motion', 'pose'])
    assert.deepEqual(copy[k], data[k], k)
  await keys('j')
  await keys('v')
  assert.equal(await p.locator('.mini-print').count(), 1)
  await p.locator('.mini-print').first().click()
  assert.equal(
    await p.locator('.instant img').evaluate((i) => i.decode().then(() => i.naturalWidth)),
    848,
  )
  await shot('copy-restored')
  assert.equal(errors.length, 0)
  console.log(
    'JSON válido, arquivo inválido, cancelamento, nova partida e restauração de ' +
      copy.pages.length +
      ' pistas e foto com ' +
      copy.album[0].image.length +
      ' caracteres.',
  )
} catch (e) {
  console.error(String(e).slice(0, 640))
  await shot('transfer-error')
  process.exitCode = 1
} finally {
  await b.close()
}
