import { browser, url, errors } from './browser.mjs'
const { p, b, shot } = await browser()
try {
  await p.goto(url)
  await p.waitForSelector('.brand')
  await p.waitForLoadState('networkidle')
  await shot('title')
  for (const label of ['options', 'controls', 'credits']) {
    await p.locator('[data-action=' + label + ']').click()
    await shot(label)
    await p.keyboard.press('Escape')
  }
  for (const [width, height] of [
    [1920, 1080],
    [1024, 768],
    [390, 844],
    [812, 375],
    [320, 568],
  ]) {
    await p.setViewportSize({ width, height })
    await shot('title' + width)
  }
  if (errors.length) throw Error(errors.join(','))
} finally {
  await b.close()
}
