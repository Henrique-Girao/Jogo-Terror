import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
mkdirSync('artifacts', { recursive: true })
const b = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: [
    '--no-sandbox',
    '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage',
    '--use-gl=angle',
    '--use-angle=swiftshader',
  ],
})
const p = await b.newPage({ viewport: { width: +process.env.W || 1180, height: +process.env.H || 665 } })
p.on('pageerror', (e) => console.log(e.message))
p.on('console', (m) => {
  if (m.type() !== 'debug') console.log(m.type(), m.text().slice(0, 1800))
})
p.on('response', (r) => {
  if (!r.ok()) console.log('Error', r.url())
})
try {
  await p.goto('http://localhost:3000/local-scene.html')
  await p.waitForFunction(() => window.run !== undefined, null, { timeout: 25000 })
  for (const [name, coords] of Object.entries(JSON.parse(process.argv[2] || '{"hall":[]}'))) {
    console.log(name, await p.evaluate((args) => window.run(...args), coords))
    await p.screenshot({ path: 'artifacts/' + name + '.jpg', quality: 95 })
  }
} finally {
  await b.close()
}
