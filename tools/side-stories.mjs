import { browser, errors, url } from './browser.mjs'
import assert from 'node:assert/strict'
const { p, b, shot } = await browser(1180, 702)
const key = 'casa-errada/campanha-v1'
const until = (fn, timeout = 24000) => p.waitForFunction(fn, null, { timeout })
const act = async (k) => p.keyboard.press(k)
async function free() {
  await until(() => !g.busy && !g.ui.top)
}
try {
  await p.goto(url)
  await p.evaluate(async (key) => {
    const { fresh, go } = await import('/src/simulation/progress.ts')
    const s = fresh()
    s.flags.push('mail', 'camera', 'clockPrint')
    s.pages.push('post', 'photo', 'pub', 'file')
    go(s, 'tune')
    s.pose = { at: [-0.64, 0, 1.109], yaw: Math.PI / 2, pitch: 0.104 }
    localStorage.setItem(key, JSON.stringify(s))
  }, key)
  await p.reload()
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
  })
  await p.locator('[data-action=continue]').click()
  await until(() => g.active && g.s.seen.includes('voice'))
  await free()
  await p.waitForTimeout(1200)
  const target = await p.evaluate(() => g.world.select()?.id)
  assert.equal(target, 'family')
  await shot('frame-hall')
  await act('e')
  await p.locator('.item-frame').waitFor()
  await act('r')
  await shot('frame-back')
  await act('e')
  await free()
  await act('v')
  await until(() => g.lens.active)
  await act('e')
  await p.locator('.snapshot').waitFor()
  await p.waitForTimeout(1800)
  await shot('frame-camera')
  await act('e')
  await until(() => g.playing)
  assert.match(await p.locator('#subtitle').textContent(), /carvalho/)
  await act('e')
  await free()
  await p.evaluate(() => {
    g.world.setPose([-0.64, 0, 2.26], [-1.736, 0.993, 2.26])
  })
  await until(() => g.world.target?.id === 'phone')
  await act('j')
  assert.match(await p.locator('.journal').innerText(), /Ligar para Evan/)
  await shot('call-note')
  await act('j')
  await act('e')
  await p.locator('.puzzle-phone').waitFor()
  await act('Enter')
  await p.locator('[data-do=ref-file]').click()
  await p.locator('.item-file').waitFor()
  await act('e')
  for (const d of '5550138') await act(d)
  await act('Enter')
  assert.match(await p.locator('.device-note').innerText(), /ocupado/)
  for (const d of '5550141') await act(d)
  await shot('call-number')
  await act('Enter')
  await p.locator('.decision').waitFor()
  await shot('call-choice')
  await act('1')
  await until(() => g.saying === 'machine4', 31000)
  await shot('call-echo')
  await p.locator('.item-returnCall').waitFor()
  await shot('call-record')
  await act('e')
  await free()
  assert.ok(
    await p.evaluate(
      () =>
        g.s.motion.receiver === 0 &&
        g.s.stage === 'tune' &&
        g.s.pages.includes('frame') &&
        g.s.flags.includes('dialed') &&
        g.s.flags.includes('warned'),
    ),
  )
  await act('e')
  await p.locator('.item-returnCall').waitFor()
  await act('e')
  await free()
  await p.evaluate(async () => {
    const { go } = await import('/src/simulation/progress.ts')
    go(g.s, 'quiet')
    g.scenes.calm()
    g.world.setPose([-0.64, 0, 1.109], [-2.087, 1.757, 1.109])
  })
  await until(() => g.world.target?.id === 'family')
  await p.waitForTimeout(1800)
  await shot('frame-normal')
  await act('e')
  await until(() => g.playing)
  assert.match(await p.locator('#subtitle').textContent(), /carvalho/)
  assert.equal(errors.length, 0)
  console.log('Moldura, cópia, ficha, número errado, ligação, gravação e volta à normalidade')
} catch (err) {
  console.error(String(err).slice(0, 800))
  process.exitCode = 1
  await shot('side-error')
} finally {
  await b.close()
}
