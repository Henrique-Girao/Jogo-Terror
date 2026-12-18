import { browser, url, errors } from './browser.mjs'
const { p, b, shot } = await browser()
try {
  await p.goto(url + 'local-ui.html')
  await p.waitForFunction(() => !!window.openPanel)
  let suffix = '',
    last = ''
  for (const item of process.argv.slice(2)) {
    if (item.includes('x') && /^\d+x\d+$/.test(item)) {
      const [width, height] = item.split('x').map(Number)
      await p.setViewportSize({ width, height })
      suffix = '-' + width
      continue
    }
    const [key, ...ops] = item.split(':')
    await p.evaluate((name) => {
      window.openPanel(name)
    }, key)
    for (const op of ops)
      await p
        .locator('[data-do="' + op + '"]')
        .last()
        .click({ timeout: 2500 })
    await p.waitForTimeout(ops.includes('sweep') ? 4100 : 80)
    await shot('ui-' + item.replaceAll(':', '-') + suffix)
    const crop = await p.evaluate(() =>
      [...document.querySelectorAll('.leaf,.tray,.desk-surface,.puzzle-board')].map((t) => [
        t.className,
        t.scrollWidth - t.clientWidth,
        t.scrollHeight - t.clientHeight,
      ]),
    )
    console.log(item + suffix, JSON.stringify(crop.filter((v) => v[1] > 3 || v[2] > 4)))
  }
} finally {
  await b.close()
}
if (errors.length) process.exitCode = 1
