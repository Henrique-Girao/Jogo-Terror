import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
export const url = process.env.GAME_URL || 'http://127.0.0.1:3000/'
export const errors = []
export async function browser(width = 1366, height = 768, opts = {}) {
  mkdirSync('artifacts', { recursive: true })
  const b = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME || '/usr/bin/chromium',
    args: [
      '--enable-unsafe-swiftshader',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=swiftshader',
    ],
  })
  const p = await b.newPage({ viewport: { width, height }, ...opts })
  p.on('pageerror', (e) => {
    console.log(e.message.slice(0, 2400))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (
      m.type() === 'error' ||
      (m.type() === 'warning' && /GL_INVALID|WebGL: INVALID|Shader Error/.test(m.text()))
    ) {
      console.log(m.text().slice(0, 1400))
      errors.push(m.text())
    }
  })
  p.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) console.log('Error', r.url().slice(0, 180))
  })
  const shot = async (name) => {
    await p.evaluate(() => document.fonts.ready)
    await p.screenshot({ path: 'artifacts/' + name + '.jpg', quality: 94, animations: 'disabled' })
  }
  return { p, b, shot }
}
