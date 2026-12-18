import { browser, errors, url } from './browser.mjs'
import assert from 'node:assert/strict'

// Simulate a phone, including real multitouch pointer ownership. No direct access
// to the simulation. Position checks use the game's own autosave after pausing.
const { p, b, shot } = await browser(390, 844, {
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 1.25,
})
const tap = (sel) =>
  p
    .locator(sel + ':visible')
    .first()
    .tap({ timeout: 11000 })
const control = (key) => tap('[data-input=' + key + ']')
const button = (key) => tap('[data-do=' + key + ']')
const menu = (key) => tap('[data-action=' + key + ']')
const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('casa-errada/campanha-v1')))
const phone = await p.context().newCDPSession(p)
const touch = (type, touchPoints) => phone.send('Input.dispatchTouchEvent', { type, touchPoints })
async function swipe(x, y, dx, dy, hold = 100) {
  await touch('touchStart', [{ x, y, id: 0 }])
  for (let i = 1; i <= 4; i++)
    await touch('touchMove', [{ x: x + (dx * i) / 4, y: y + (dy * i) / 4, id: 0 }])
  await p.waitForTimeout(hold)
  await touch('touchEnd', [])
}
try {
  await p.goto(url, { waitUntil: 'load' })
  await shot('touch-menu')
  await menu('new')
  await p.waitForSelector('#hud:not([hidden]) .keys-touch', { state: 'visible', timeout: 70000 })
  await p.waitForTimeout(1600)
  await shot('touch-portrait')
  await control('book')
  await p.locator('.journal').waitFor()
  await shot('touch-book')
  await button('tip')
  await shot('touch-hint')
  await button('map')
  await shot('touch-map')
  await button('close')
  await p.setViewportSize({ width: 844, height: 390 })
  await p.waitForTimeout(990)
  await shot('touch-landscape')
  await swipe(372, 67, 346, 255)
  await p.waitForSelector('.use-hint:not([hidden])', { timeout: 5500 })
  assert.match(await p.locator('.use-hint').textContent(), /correspondência/)
  await shot('touch-mail')
  await control('use')
  await p.locator('.item-post').waitFor()
  await shot('touch-post')
  await button('scroll')
  await p.locator('.read-next').waitFor({ state: 'hidden' })
  assert.ok(await p.locator('.tray').evaluate((t) => t.scrollTop > 0))
  await shot('touch-post-end')
  await button('flip')
  await p.locator('.turned').waitFor()
  await shot('touch-back')
  await button('take')
  await p.locator('#subtitle:not([hidden])').waitFor()
  await control('use')
  await p.waitForTimeout(480)
  await swipe(721, 323, -346, -255)
  await touch('touchStart', [{ x: 142, y: 282, id: 0 }])
  await touch('touchMove', [{ x: 142, y: 244, id: 0 }])
  await p.locator('.joystick').waitFor({ state: 'visible' })
  await touch('touchStart', [
    { x: 142, y: 244, id: 0 },
    { x: 472, y: 126, id: 1 },
  ])
  await touch('touchMove', [
    { x: 142, y: 244, id: 0 },
    { x: 536, y: 116, id: 1 },
  ])
  await p.waitForTimeout(580)
  await shot('touch-pad')
  await touch('touchEnd', [])
  await p.locator('.joystick').waitFor({ state: 'hidden' })
  await p.waitForTimeout(510)
  await control('flash')
  await control('book')
  await button('clues')
  await p.locator('[data-do=viewpost]').waitFor()
  await shot('touch-clues')
  await button('close')
  await control('pause')
  await p.locator('.pause').waitFor()
  const s = await saved()
  assert.ok(s.pose.at[2] < 5.63, JSON.stringify(s.pose.at))
  assert.ok(s.flash && s.flags.includes('mail'))
  await shot('touch-pause')
  await menu('resume')
  await p.locator('.keys-touch').waitFor()
  assert.equal(errors.length, 0)
  console.log('Toque em retrato e paisagem, planta, carta, movimento, lanterna e pausa', s.pose.at)
} catch (err) {
  console.log(String(err).slice(0, 640))
  await shot('touch-error')
  process.exitCode = 1
} finally {
  await b.close()
}
