import { browser, url, errors } from './browser.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
import { solutions } from './solutions.mjs'

const { p, b, shot } = await browser(1280, 720)
const findings = []
try {
  await p.goto(url + 'local-ui.html')
  await p.waitForFunction(() => !!window.openPanel)
  await p.evaluate(() => document.fonts.ready)
  for (const [width, height] of [
    [1280, 720],
    [1024, 768],
    [844, 390],
    [667, 375],
    [390, 844],
    [360, 640],
    [320, 568],
  ]) {
    await p.setViewportSize({ width, height })
    const pages = [
      'journal',
      'map',
      'clues',
      'page-post',
      'page-tag',
      'page-photo',
      'page-tape',
      'page-tracks',
      'page-returnCall',
      'page-baths',
      'page-pool',
      'page-case',
    ]
    const issues = await p.evaluate(
      async (panels) => {
        const all = []
        for (const panel of panels) {
          window.openPanel(panel)
          await document.fonts.ready
          const root = window.ui.top.body
          const items = root.querySelectorAll(
            '.puzzle-board button,.puzzle-board input,.sheet-tools button,.journal-header button',
          )
          const problems = []
          for (const el of items) {
            const box = el.getBoundingClientRect()
            if (!box.width || !box.height || el.disabled || getComputedStyle(el).visibility === 'hidden')
              continue
            const name = el.dataset.do || el.dataset.name
            const x = box.left + box.width / 2,
              y = box.top + box.height / 2
            if (x < 1 || y < 1 || x >= innerWidth || y >= innerHeight) problems.push(name + ' outside')
            else if (!el.contains(document.elementFromPoint(x, y))) problems.push(name + ' covered')
          }
          const note = root.querySelector('.device-note')
          if (note && note.scrollHeight > note.clientHeight + 6) problems.push('instructions')
          if (problems.length) all.push({ panel, problems })
        }
        return all
      },
      [...Object.keys(solutions), ...pages],
    )
    console.log(width + 'x' + height, JSON.stringify(issues).slice(0, 560))
    findings.push({ width, height, issues })
    if (process.argv.includes('--show')) {
      for (const { panel } of issues) {
        await p.evaluate((key) => window.openPanel(key), panel)
        await shot('layout-' + width + '-' + panel)
      }
    }
  }
  mkdirSync('.cache', { recursive: true })
  writeFileSync('.cache/layout.json', JSON.stringify(findings, null, 2))
  if (errors.length || findings.some((set) => set.issues.length)) process.exitCode = 1
} finally {
  await b.close()
}
