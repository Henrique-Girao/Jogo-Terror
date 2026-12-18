import { browser, errors } from './browser.mjs'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
const { b, p, shot } = await browser(1280, 720)
const base = 'http://localhost:3000/Casa-Errada.html',
  requests = []
try {
  await p.route('**/*', (route) => {
    const u = route.request().url()
    if (u === base)
      return route.fulfill({
        path: resolve('dist/Casa-Errada.html'),
        contentType: 'text/html; charset=utf-8',
      })
    requests.push(u.slice(0, 120))
    return route.abort()
  })
  await p.goto(base, { waitUntil: 'load', timeout: 75000 })
  await p.locator('[data-action=new]').click()
  await p.waitForSelector('#hud:not([hidden])', { timeout: 45000, state: 'attached' })
  await p.waitForTimeout(2200)
  await shot('portable-hall')
  await p.keyboard.press('j')
  await p.locator('.journal').waitFor()
  await shot('portable-journal')
  await p.keyboard.press('j')
  await p.keyboard.press('p')
  await p.locator('.pause').waitFor()
  const s = await p.evaluate(() => JSON.parse(localStorage.getItem('casa-errada/campanha-v1')))
  assert.equal(s.stage, 'home')
  await p.reload()
  await p.locator('[data-action=continue]').click()
  await p.waitForSelector('#hud:not([hidden])', { timeout: 45000, state: 'attached' })
  await p.keyboard.press('p')
  const save = await p.evaluate(() => JSON.parse(localStorage.getItem('casa-errada/campanha-v1')))
  assert.equal(save.pose.at.join(','), s.pose.at.join(','))
  console.log('Extra requests', requests, 'save restored', s.pose.at)
  assert.equal(requests.length, 0)
  assert.equal(errors.length, 0)
} finally {
  await b.close()
}
