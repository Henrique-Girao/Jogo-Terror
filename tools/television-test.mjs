import { browser, url, errors } from './browser.mjs'
import assert from 'node:assert/strict'
const { p, b, shot } = await browser(1152, 666)
const until = (fn) => p.waitForFunction(fn, null, { timeout: 55000 })
const screen = () => p.evaluate(() => g.world.v.mat.uniforms.uSignal.value)
const next = async (stage) =>
  p.evaluate(async (stage) => {
    const { go } = await import('/src/simulation/progress.ts')
    go(g.s, stage)
  }, stage)
const key = (k) => p.keyboard.press(k)
try {
  await p.goto(url)
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
  })
  await p.locator('[data-action=new]').click()
  await p.waitForFunction(() => g.active, null, { timeout: 78000 })
  await p.evaluate(() => {
    g.world.setPose([-4.57, 0, 2.09], [-4.38, 1.04, 1.12])
    g.hud.introTime = 0
    g.hud.reminder = 0
  })
  await until(() => g.world.target?.id === 'tv')
  await p.waitForTimeout(1450)
  assert.equal(await screen(), 0)
  await shot('tv-off')
  await key('e')
  await until(() => g.sound.layers.get('forecast')?.level.gain.value > 0.05)
  assert.equal(await screen(), 2)
  await p.waitForTimeout(740)
  assert.ok(
    await p.locator('.use-hint').evaluate((n) => n.getBoundingClientRect().top > innerHeight * 0.71),
  )
  await shot('tv-weather')
  await until(() => g.world.time % 21 >= 8 && g.world.time % 21 < 13)
  await shot('tv-forecast')
  await until(() => g.world.time % 21 >= 14)
  await shot('tv-advisory')
  await next('drip')
  await p.waitForTimeout(320)
  assert.equal(await screen(), 2)
  await key('e')
  await until(() => g.world.v.mat.uniforms.uSignal.value === 0)
  await next('signal')
  await until(() => g.world.v.mat.uniforms.uSignal.value === 1)
  await until(() => !g.sound.layers.has('forecast'))
  await shot('tv-signal')
  await key('e')
  await p.locator('.puzzle-screen').waitFor()
  await key('6')
  await p.locator('[data-name=vhold]').evaluate((t) => {
    t.value = '7'
    t.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await p.locator('[data-do=off]').click()
  await p.locator('.device-note').filter({ hasText: 'ao lado dele' }).waitFor()
  await shot('tv-close')
  await until(() => g.s.stage === 'portrait')
  await key('e')
  await until(() => !g.busy && g.world.v.mat.uniforms.uSignal.value === 0)
  await shot('tv-unplugged')
  await next('quiet')
  await p.evaluate(() => {
    g.scenes.calm()
    g.world.time = 1
  })
  await until(() => g.world.select()?.id === 'tv')
  await key('e')
  await until(() => g.world.v.mat.uniforms.uSignal.value === 2)
  await p.waitForTimeout(1380)
  await shot('tv-cleared')
  await key('e')
  await until(() => !g.sound.layers.has('forecast') && g.world.v.mat.uniforms.uSignal.value === 0)
  assert.equal(errors.length, 0)
  console.log('Boletim em três telas, chiado, transmissão, foto no hall e tempo aberto depois da chuva')
} catch (error) {
  console.error(String(error).slice(0, 480))
  console.log(
    await p.evaluate(() => [
      g.s.stage,
      g.world?.time,
      g.world?.target?.id,
      g.world?.v.mat?.uniforms.uSignal.value,
    ]),
  )
  await shot('tv-error')
  process.exitCode = 1
} finally {
  await b.close()
}
