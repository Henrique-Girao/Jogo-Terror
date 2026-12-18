import { browser, errors, url } from './browser.mjs'
import assert from 'node:assert/strict'
const { p, b, shot } = await browser(1240, 720)
p.on('console', (m) => {
  if (m.type() === 'warning') console.log('warning', m.text().slice(0, 120))
})
const status = () =>
  p.evaluate(() => ({
    size: [document.querySelector('canvas').width, document.querySelector('canvas').height],
    pose: window.g?.s?.pose,
    locked: !!document.pointerLockElement,
    stage: window.g?.s.stage,
    frames: window.g?.world?.v?.renderer?.info.render.frame,
    panel: window.g?.ui.top?.name,
    focus: window.g?.world?.target?.id,
  }))
try {
  await p.goto(url)
  if (!url.startsWith('file:'))
    await p.evaluate(async () => {
      window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
    })
  await shot('fresh-title')
  const then = Date.now()
  await p.click('[data-action="new"]')
  await p.waitForSelector('#hud:not([hidden])', { timeout: 70000, state: 'attached' })
  console.log('Loaded', Date.now() - then, await status())
  await p.waitForTimeout(1800)
  await shot('first-hall')
  console.log('Hall', await status())
  await p.keyboard.down('w')
  await p.waitForTimeout(1140)
  await p.keyboard.up('w')
  console.log('Walked', await status())
  const before = (await status()).pose
  await p.keyboard.down('Alt')
  await p.keyboard.down('ArrowLeft')
  await p.waitForFunction((start) => window.g.s.pose.yaw > start + 0.03, before.yaw, { timeout: 5000 })
  assert.equal(await p.evaluate(() => window.g.input.axis(0.1).a.toFixed(3)), '0.084')
  await p.keyboard.up('ArrowLeft')
  await p.keyboard.up('Alt')
  assert.equal(p.url(), url)
  await p.keyboard.press('j')
  await p.waitForSelector('.journal')
  await shot('first-tasks')
  await p.getByRole('button', { name: 'Buscar a roupa suja' }).click()
  await p.locator('.floor-nav .marked.destination').filter({ hasText: 'Andar de cima' }).waitFor()
  await shot('first-chosen')
  await p.keyboard.press('j')
  await p.locator('.hint-goal').filter({ hasText: 'Buscar a roupa suja' }).waitFor()
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage.getItem('casa-errada/campanha-v1')).tracked),
    'hamper',
  )
  await p.keyboard.press('m')
  await p.locator('.floor-nav button.destination').filter({ hasText: 'Andar de cima' }).waitFor()
  await p.locator('.entry.marked').filter({ hasText: 'Buscar a roupa suja' }).waitFor()
  await shot('first-map')
  await p.keyboard.press('m')
  await p.keyboard.press('p')
  await p.waitForSelector('.pause')
  await shot('first-pause')
  console.log('Paused', await status())
  await p.click('[data-action=resume]')
  await p.waitForTimeout(560)
  console.log('Resumed', await status())
} finally {
  await b.close()
}
if (errors.length) process.exitCode = 1
