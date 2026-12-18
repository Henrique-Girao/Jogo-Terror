import { browser, url, errors } from './browser.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { p, b, shot } = await browser(980, 559)
try {
  const tour = JSON.parse(readFileSync('.cache/tour.json', 'utf8'))
  const danger = tour.findIndex((t) => t.id === 'hide')
  const point = readFileSync('.cache/at-' + danger + '.json', 'utf8')
  await p.goto(url)
  await p.evaluate((data) => localStorage.setItem('casa-errada/campanha-v1', data), point)
  await p.reload()
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
  })
  await p.locator('[data-action=continue]').click()
  const ready = () =>
    p.waitForFunction(
      () =>
        g.active &&
        g.s.stage === 'danger' &&
        !g.busy &&
        g.world.mode === 'free' &&
        g.world.target?.id === 'hide',
      null,
      { timeout: 36000 },
    )
  await ready()
  await p.waitForTimeout(880)
  await shot('closet-return')
  await p.keyboard.press('e')
  await p.locator('.hold-air').waitFor()
  await p.locator('.lost').waitFor({ timeout: 28000 })
  await shot('closet-fail')
  await ready()
  assert.equal(await p.evaluate(() => g.s.deaths), 1)
  await p.keyboard.press('e')
  await p.locator('.hold-air').waitFor()
  await p.keyboard.press('p')
  await p.locator('.pause').waitFor()
  const time = await p.evaluate(() => g.s.elapsed)
  await p.waitForTimeout(440)
  assert.equal(await p.evaluate(() => g.s.elapsed), time)
  await p.locator('[data-action=resume]').click()
  await p.keyboard.down('Space')
  await p.waitForFunction(() => !!document.querySelector('.whisper')?.textContent)
  await shot('closet-whisper')
  await p.locator('.holding').waitFor({ state: 'detached', timeout: 33000 })
  await p.keyboard.up('Space')
  await p.waitForFunction(() => g.s.stage === 'attic')
  assert.equal(await p.evaluate(() => g.s.deaths), 1)
  assert.equal(errors.length, 0)
  console.log('Retomada, falha, pausa e nova tentativa concluídas')
} catch (err) {
  await shot('closet-error')
  console.error(String(err).slice(0, 780))
  process.exitCode = 1
} finally {
  await b.close()
}
