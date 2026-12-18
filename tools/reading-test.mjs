import { browser, url, errors } from './browser.mjs'
import assert from 'node:assert/strict'

const { p, b, shot } = await browser(844, 390)
const pane = p.locator('.tray')
const cue = p.locator('.read-next')
const page = (key) =>
  p.evaluate((key) => {
    window.openPanel('page-' + key)
  }, key)
const scroll = () => pane.evaluate((el) => [el.scrollLeft, el.scrollTop])
try {
  await p.goto(url + 'local-ui.html')
  await p.waitForFunction(() => !!window.openPanel)
  await page('post')
  await cue.waitFor()
  await shot('read-note')
  await p.keyboard.press('ArrowDown')
  assert.ok((await scroll())[1] > 0)
  await p.keyboard.press('Home')
  assert.equal((await scroll())[1], 0)
  await p.keyboard.press('PageDown')
  await cue.waitFor({ state: 'hidden' })
  await shot('read-foot')
  await p.keyboard.press('PageUp')
  await cue.waitFor()
  await cue.click()
  await cue.waitFor({ state: 'hidden' })
  await p.keyboard.press('r')
  await p.locator('.turned').waitFor()
  assert.equal((await scroll())[1], 0)
  await page('photo')
  await p.keyboard.press('z')
  await p.waitForFunction(() => document.querySelector('.tray.enlarged')?.scrollTop > 0)
  const [x, y] = await scroll()
  assert.ok(x > 1 && y > 4)
  await p.keyboard.press('ArrowLeft')
  await p.keyboard.press('ArrowUp')
  const [u, v] = await scroll()
  assert.ok(u < x && v < y)
  await shot('read-portrait')
  await page('post')
  await p.setViewportSize({ width: 1280, height: 800 })
  await cue.waitFor({ state: 'hidden' })
  await p.setViewportSize({ width: 667, height: 375 })
  await cue.waitFor()
  const pages = await p.evaluate(async () => {
    const { papers } = await import('/src/simulation/papers.ts')
    return Object.keys(papers)
  })
  for (const [width, height, size] of [
    [320, 568, 1.45],
    [667, 375, 1.45],
    [1366, 768, 1],
  ]) {
    await p.setViewportSize({ width, height })
    const results = await p.evaluate(
      async ({ pages, size }) => {
        const overflow = [],
          ends = []
        document.documentElement.style.setProperty('--scale', size)
        document.documentElement.classList.add('calm')
        const verify = (id) => {
          const pane = document.querySelector('.tray')
          const ink = pane.querySelector('.ink')
          if (pane.scrollWidth > pane.clientWidth + 3 || ink.scrollWidth > ink.clientWidth + 2)
            overflow.push(id)
          pane.scrollTop = pane.scrollHeight
          const line = ink.querySelector('footer') || ink.querySelector('.copy')
          if (line.getBoundingClientRect().bottom > pane.getBoundingClientRect().bottom + 2)
            ends.push(id)
        }
        for (const id of pages) {
          window.openPanel('page-' + id)
          const img = document.querySelector('.physical img')
          if (img) await img.decode()
          await document.fonts.ready
          verify(id)
          const button = document.querySelector('[data-do=flip]')
          if (button) {
            button.click()
            verify(id + ' verso')
          }
        }
        return { overflow, ends }
      },
      { pages, size },
    )
    console.log(width, height, size, pages.length, results)
    assert.deepEqual(results, { overflow: [], ends: [] })
  }
  assert.equal(errors.length, 0)
} catch (error) {
  console.error(String(error).slice(0, 460))
  await shot('read-error')
  process.exitCode = 1
} finally {
  await b.close()
}
