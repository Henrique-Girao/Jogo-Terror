import { spawn } from 'node:child_process'
import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'
import { once } from 'node:events'

/** End-to-end checks use an isolated dev server. Only public game actions and test fixtures are used. */
const server = await createServer({
  server: { host: '127.0.0.1', port: 3704, open: false },
  logLevel: 'error',
})
const run = async (name, ...args) => {
  console.log('\n' + name)
  const task = spawn(process.execPath, [...args, name], {
    stdio: 'inherit',
    env: { ...process.env, GAME_URL: server.resolvedUrls.local[0] },
  })
  const [code, signal] = await once(task, 'exit')
  if (code !== 0) throw new Error(name + ' · ' + (signal || code))
}
try {
  mkdirSync('.cache', { recursive: true })
  await server.listen()
  await run('tools/route.ts', '--import', 'tsx')
  await run('tools/first-run.mjs')
  await run('tools/touch-test.mjs')
  await run('tools/layout.mjs')
  await run('tools/reading-test.mjs')
  await run('tools/loupe-test.mjs')
  await run('tools/campaign.mjs')
  await run('tools/album-test.mjs')
  await run('tools/side-stories.mjs')
  await run('tools/sightings.mjs')
  await run('tools/radio-test.mjs')
  await run('tools/television-test.mjs')
  await run('tools/voice-test.mjs')
  await run('tools/lighting-test.mjs')
  await run('tools/torch-test.mjs')
  await run('tools/transfer-test.mjs')
  await run('tools/completed-test.mjs')
  await run('tools/shelter-test.mjs')
  await run('tools/visibility.mjs')
  if (process.argv.includes('--portable')) {
    await run('tools/offline-test.mjs')
    await run('tools/offline-ending.mjs')
  }
} finally {
  await server.close()
}
