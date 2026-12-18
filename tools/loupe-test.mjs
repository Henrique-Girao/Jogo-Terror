import { browser, url, errors } from './browser.mjs'
import { solve } from './solutions.mjs'
import assert from 'node:assert/strict'

const { p, b, shot } = await browser(1280, 720, { hasTouch: true })
const key = (code) => p.keyboard.press(code)
const frame = p.locator('.proof-print')
const marks = () => p.locator('.proof-ink .marked').count()
const keep = p.locator('[data-do=keep]')
async function open(clear = false) {
  await p.evaluate((clear) => {
    const ui = window.ui
    if (clear) ui.game.s.flags = []
    window.openPanel('loupe')
  }, clear)
  await p.locator('.proof-base').evaluate((i) => i.decode())
}
const repeat = async (code, n) => {
  for (let i = 0; i < n; i++) await key(code)
}
async function tap(x, y) {
  const r = await frame.boundingBox()
  await p.touchscreen.tap(r.x + x * r.width, r.y + y * r.height)
}
try {
  await p.goto(url + 'local-ui.html')
  await p.waitForFunction(() => !!window.openPanel)
  await open(true)
  await shot('loupe-start')
  await key('e')
  assert.equal(await marks(), 0)
  assert.equal(await keep.isDisabled(), true)
  await repeat('ArrowLeft', 11)
  await repeat('ArrowUp', 2)
  await key('e')
  assert.equal(await marks(), 1)
  await shot('loupe-sign')
  await key('Escape')
  await frame.waitFor({ state: 'detached' })
  await p.evaluate(async () => {
    const { decodeSave } = await import('/src/simulation/save.ts')
    const s = window.ui.game.s
    Object.assign(s, decodeSave(JSON.stringify(s)))
  })
  await open()
  assert.equal(await marks(), 1)
  await key('h')
  await p.locator('[data-do=ref-photo]').click()
  await key('r')
  await p.locator('.turned').waitFor()
  await key('Escape')
  await frame.waitFor()
  await repeat('ArrowRight', 7)
  await repeat('ArrowDown', 2)
  await key('e')
  assert.equal(await marks(), 2)
  await repeat('ArrowDown', 4)
  await key('Space')
  assert.equal(await marks(), 3)
  assert.equal(await keep.isEnabled(), true)
  await shot('loupe-complete')
  await key('e')
  await frame.waitFor({ state: 'detached' })
  await open(true)
  await solve(p, 'loupe')
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [667, 375],
    [844, 390],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    await open(true)
    await tap(0.86, 0.68)
    await tap(0.76, 0.45)
    await tap(0.15, 0.24)
    assert.equal(await marks(), 3)
    assert.equal(await keep.isEnabled(), true)
    const issues = await p.evaluate(() => {
      const failures = []
      for (const block of document.querySelectorAll(
        '.proof-border,.proof-tools,[data-do="keep"],.sheet-tools,.device-note',
      )) {
        const r = block.getBoundingClientRect()
        if (r.x < 0 || r.y < 0 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1)
          failures.push(block.className)
      }
      return failures
    })
    await shot('loupe-' + width)
    assert.deepEqual(issues, [], width + 'x' + height)
    await keep.tap()
    await frame.waitFor({ state: 'detached' })
  }
  await p.evaluate(() => {
    window.openPanel('page-print')
  })
  await p.locator('.marked-copy .print').evaluate((i) => i.decode())
  assert.equal(await p.locator('.marked-copy [data-mark]').count(), 3)
  await shot('loupe-archived')
  await key('z')
  await shot('loupe-revisit')
  await key('r')
  await p.locator('.turned').waitFor()
  assert.equal(await p.locator('.marked-copy').count(), 0)
  assert.equal(errors.length, 0)
  console.log(
    'Lupa, três anotações, consulta ao verso, retomada, setas, mouse e toque em cinco tamanhos',
  )
} catch (error) {
  await shot('loupe-error')
  throw error
} finally {
  await b.close()
}
