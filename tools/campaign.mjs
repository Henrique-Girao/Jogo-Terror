import { browser, errors, url } from './browser.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { solve } from './solutions.mjs'
import assert from 'node:assert/strict'
const stops = JSON.parse(readFileSync('.cache/tour.json', 'utf8'))
const { p, b, shot } = await browser(1040, 600)
if (process.env.TRACE) {
  p.on('console', (m) => {
    if (m.type() === 'debug' && m.text().startsWith('INPUT')) console.log(m.text().slice(0, 220))
  })
  await p.addInitScript(() => {
    function trace(label) {
      const g = window.g
      console.debug(
        'INPUT',
        Math.round(performance.now()),
        label,
        document.hasFocus(),
        document.hidden,
        !!document.pointerLockElement,
        g?.input?.pending,
        g?.input?.expected,
        g?.input?.cursorOpen,
        g?.paused,
        g?.ui.top?.name,
      )
    }
    for (const x of [
      'focus',
      'blur',
      'keydown',
      'pointerdown',
      'pointerlockchange',
      'pointerlockerror',
      'visibilitychange',
    ])
      window.addEventListener(
        x,
        (e) => {
          trace(x + ' ' + e.target.tagName + ' ' + (e.code || ''))
        },
        true,
      )
  })
}
const encounterShots = new Set()
const snap = async (name) => {
  if (!encounterShots.has(name)) {
    encounterShots.add(name)
    await shot(name)
  }
}
const status = () =>
  p.evaluate(() => ({
    stage: g.s.stage,
    lens: g.lens.active,
    playing: g.playing,
    busy: g.busy,
    voice: g.saying,
    pose: g.s.pose,
    look: g.world.target?.id,
    panel: g.ui.top?.name,
    mode: g.world.mode,
    active: g.active,
    paused: g.paused,
    elapsed: g.s.elapsed,
    objective: document.querySelector('.hint-goal')?.innerText,
    comment: document.querySelector('#subtitle')?.innerText,
    key: g.ui.top?.body.querySelector('.physical')?.className,
    ended: !!document.querySelector('.ending'),
  }))
async function runStage() {
  const start = Date.now()
  while (Date.now() - start < 188000) {
    const state = await status()
    const m = state.panel
    if (state.paused) {
      await p.keyboard.press('p')
      continue
    }
    if (state.ended) return
    if (state.lens && !state.busy) {
      await snap('camera-frame')
      await p.keyboard.press('e')
      continue
    }
    if (!state.busy && !m) return
    if (m?.startsWith('device puzzle-')) {
      const id = m.slice('device puzzle-'.length)
      if (['tape', 'align', 'lab', 'loupe', 'bulb'].includes(id)) await snap('campaign-' + id)
      await solve(p, id)
      continue
    }
    if (m === 'snapshot') {
      await p.waitForTimeout(1360)
      await snap('camera-' + state.stage)
      await p.keyboard.press('e')
    } else if (m === 'inspect') {
      if (/item-photo|item-print|item-case/.test(state.key)) await snap('read-' + state.stage)
      await p.keyboard.press('e')
    } else if (m === 'decision') {
      await snap('talk-' + state.stage)
      await p.keyboard.press('2')
    } else if (m === 'holding') {
      await p.keyboard.down('Space')
      await p.locator('.holding .pressed').waitFor({ state: 'attached' })
      await p.waitForTimeout(4000)
      await snap('inside-closet')
      await p.locator('.holding').waitFor({ state: 'detached', timeout: 34000 })
      await p.keyboard.up('Space')
    } else if (state.playing) {
      if (state.voice === 'stranger1' || state.voice === 'address1' || state.voice === 'final') {
        await snap('speech-' + state.voice)
        await p.waitForTimeout(290)
      }
      await p.keyboard.press('e')
    } else if (state.stage === 'fall') {
      const time = await p.evaluate(
        () => document.querySelector('.memory img')?.getAttribute('src') || '',
      )
      if (time.includes('film/2.') || time.includes('film/10.') || time.includes('film/16.'))
        await snap('memory-' + time.split('/').pop().split('.')[0])
      await p.waitForTimeout(280)
    } else await p.waitForTimeout(90)
  }
  throw Error('Timeout in scene')
}
let n = 0
const skipDoor = ['officeDoor', 'labDoor', 'bedDoor', 'pantryDoor', 'guestDoor']
async function start() {
  await p.goto(url, { waitUntil: 'load' })
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
  })
  if (process.argv[2]) {
    n = +process.argv[2]
    const data = readFileSync('.cache/at-' + n + '.json', 'utf8')
    await p.evaluate((data) => localStorage.setItem('casa-errada/campanha-v1', data), data)
    await p.reload()
    await p.evaluate(async () => {
      window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
    })
    await p.locator('[data-action=continue]').click()
  } else await p.locator('[data-action=new]').click()
  await p.waitForFunction(() => g.active, null, { timeout: 65000 })
}
try {
  await start()
  for (; n < stops.length; n++) {
    const { id, at, yaw, pitch, stage } = stops[n]
    const snapshot = await p.evaluate(() => g.s)
    writeFileSync('.cache/at-' + n + '.json', JSON.stringify(snapshot))
    if (skipDoor.includes(id) && snapshot.motion[id]) continue
    assert.equal(snapshot.stage, stage, 'phase before ' + id)
    await p.evaluate(
      ({ at, yaw, pitch }) => {
        g.s.pose = { at, yaw, pitch }
        g.world.furnish(0.72)
        g.world.room = g.world.walk.room(at)
        g.world.select()
      },
      { at, yaw, pitch },
    )
    await p.waitForTimeout(260)
    await runStage()
    if (
      ['breaker', 'visitor', 'photo', 'highLamp', 'washer', 'coat', 'develop', 'tv', 'index'].includes(
        id,
      )
    )
      await snap('approach-' + stage)
    const selected = await p.evaluate(() => g.world.select()?.id)
    assert.equal(selected, id, 'looking at ' + id + ' in ' + stage)
    console.log(n, id, stage)
    await p.keyboard.press('e')
    await p.waitForTimeout(90)
    await runStage()
    if (id === 'meal' && stage === 'meal') {
      await p.keyboard.press('p')
      await p.locator('[data-action=leave]').click()
      await p.locator('[data-action=return]').click()
      await p.locator('[data-action=continue]').click()
      await p.waitForFunction(() => g.active)
      assert.equal((await status()).stage, 'ring')
    }
  }
  console.log(await status())
  await p.waitForSelector('.ending', { timeout: 7000 })
  await p.waitForTimeout(3200)
  await snap('completed')
  assert.equal((await status()).stage, 'end')
  await p.locator('.ending button').click()
  assert.equal(await p.locator('[data-action=continue]').count(), 0)
  assert.equal(errors.length, 0)
  console.log('Finished from start to credits')
} catch (err) {
  console.log('FAILED at', n, stops[n]?.id)
  console.log(await status().catch(() => {}))
  await shot('failed-campaign').catch(() => {})
  console.log(String(err).slice(0, 1800))
  process.exitCode = 1
} finally {
  await b.close()
}
