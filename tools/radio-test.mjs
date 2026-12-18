import { browser, errors, url } from './browser.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const route = JSON.parse(readFileSync('.cache/tour.json', 'utf8'))
const index = route.findIndex((x) => x.stage === 'tune' && x.id === 'radio')
const state = JSON.parse(readFileSync('.cache/at-' + index + '.json', 'utf8'))
const { at, yaw, pitch } = route[index]
state.pose = { at, yaw, pitch }
const { p, b, shot } = await browser(1136, 650)
const until = (fn) => p.waitForFunction(fn, null, { timeout: 30000 })
const key = (k) => p.keyboard.press(k)
const press = (id) =>
  p
    .locator('[data-do=' + id + ']:visible')
    .last()
    .click()
const turn = async (frequency) => {
  const band = p.locator('.radio-shell .band')
  const box = await band.boundingBox()
  const left = box.x + box.width * 0.036
  const x = left + ((frequency - 880) * box.width * 0.928) / 200
  const y = box.y + box.height * 0.47
  await p.mouse.move(left, y)
  await p.mouse.down()
  await p.mouse.move(x, y, { steps: 5 })
  await p.mouse.up()
  const shown = parseFloat((await p.locator('.radio-shell output').innerText()).replace(',', '.'))
  assert.ok(Math.abs(shown * 10 - frequency) <= 1)
}
const line = (id) => p.waitForFunction((id) => g.saying === id, id, { timeout: 11000 })
const hasPage = (id) => p.evaluate((id) => g.s.pages.includes(id), id)
try {
  await p.goto(url)
  await p.evaluate(
    (data) => localStorage.setItem('casa-errada/campanha-v1', JSON.stringify(data)),
    state,
  )
  await p.reload()
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
  })
  await p.locator('[data-action=continue]').click()
  await p.waitForFunction(() => g.active && g.world.select()?.id === 'radio', null, { timeout: 64000 })
  await key('e')
  await p.locator('.puzzle-radio').waitFor()
  await press('hear')
  await p.locator('.device-note.error').waitFor()
  await turn(931)
  await press('hear')
  await until(() => g.sound.layers.get('swing')?.level.gain.value > 0.37)
  await shot('radio-melody')
  await p.setViewportSize({ width: 390, height: 844 })
  await turn(973)
  await press('hear')
  await line('score1')
  await shot('radio-mobile')
  await key('Escape')
  await until(() => !g.busy && !g.saying && !g.sound.receiver)
  assert.equal(await hasPage('score'), false)
  await key('e')
  await p.locator('.puzzle-radio').waitFor()
  await p.setViewportSize({ width: 1136, height: 650 })
  await turn(973)
  await press('hear')
  await line('score1')
  await until(() => g.sound.layers.has('poolroom'))
  await press('hear')
  await line('score2')
  await shot('radio-billiards')
  for (const name of ['score2', 'score3', 'score4']) {
    await line(name)
    await key('Space')
  }
  await until(() => g.s.pages.includes('score') && !g.playing)
  assert.equal(await p.evaluate(() => g.s.stage), 'tune')
  await shot('radio-note')
  await key('j')
  await press('viewscore')
  await p.locator('.item-score').waitFor()
  await shot('radio-entry')
  await key('e')
  await key('j')
  await p.locator('.puzzle-radio:visible').waitFor()
  await turn(1017)
  await press('hear')
  await until(() => g.sound.layers.has('ident'))
  for (const name of ['storm1', 'storm2', 'storm3', 'storm4']) {
    await line(name)
    await press('hear')
  }
  await p.locator('.item-radio').waitFor()
  await key('e')
  await until(() => g.s.stage === 'letter')
  await until(
    () =>
      !g.sound.receiver && !['swing', 'poolroom', 'ident', 'snow'].some((id) => g.sound.layers.has(id)),
  )
  assert.equal(await p.evaluate(() => g.s.pages.filter((id) => id === 'score').length), 1)
  assert.equal(errors.length, 0)
  console.log(
    'Três estações, ruído, volume, escuta interrompida, placar no caderno e retorno ao boletim',
  )
} catch (error) {
  console.error(String(error).slice(0, 580))
  console.log(
    await p.evaluate(() => ({
      stage: g.s.stage,
      radio: g.sound.receiver,
      line: g.saying,
      layers: [...g.sound.layers.keys()],
      note: document.querySelector('.device-note')?.textContent,
    })),
  )
  await shot('radio-error')
  process.exitCode = 1
} finally {
  await b.close()
}
