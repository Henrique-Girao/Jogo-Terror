import { browser, url, errors } from './browser.mjs'
import { solve, solutions } from './solutions.mjs'
import assert from 'node:assert/strict'
const { p, b, shot } = await browser(1060, 660)
let name = ''
try {
  await p.goto(url + 'local-ui.html')
  await p.waitForFunction(() => !!window.openPanel)
  for (name of Object.keys(solutions).slice(
    Math.max(0, Object.keys(solutions).indexOf(process.argv[2])),
  )) {
    await p.evaluate((name) => {
      window.openPanel(name)
      window.outcome = null
      window.ui.top.result.then((r) => (window.outcome = r))
    }, name)
    await solve(p, name)
    assert.equal(await p.evaluate(() => window.outcome), 'ok', name)
    console.log('PASS', name)
  }
  assert.equal(errors.length, 0)
} catch (error) {
  await shot('failed-' + name)
  throw error
} finally {
  await b.close()
}
