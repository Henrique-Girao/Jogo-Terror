import { browser, errors, url } from './browser.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// A final save created by the first edition must survive a new file path and
// restricted local storage. Include a full contact sheet, not just one photo.
const route = JSON.parse(readFileSync('.cache/tour.json', 'utf8'))
const i = route.findIndex((stop) => stop.id === 'highLamp' && stop.stage === 'height')
const complete = JSON.parse(readFileSync('.cache/at-' + i + '.json', 'utf8'))
complete.stage = 'end'
const source = complete.album[0]
for (let n = 1; n < 12; n++)
  complete.album.push({ ...source, tag: 'room', stamp: '20:' + String(10 + n) })
const { p, b, shot } = await browser(1152, 672)
const key = 'casa-errada/campanha-v1'
const click = (id) =>
  p
    .locator('[data-action=' + id + ']:visible')
    .first()
    .click()
const importCopy = (data) =>
  p
    .locator('input[type=file]')
    .setInputFiles({ name: 'Casa-Errada-1996.json', mimeType: 'application/json', buffer: data })
const backup = async () => {
  const [file] = await Promise.all([p.waitForEvent('download'), click('export')])
  return readFileSync(await file.path())
}
try {
  await p.goto(url)
  await p.evaluate(({ key, complete }) => localStorage.setItem(key, JSON.stringify(complete)), {
    key,
    complete,
  })
  await p.reload()
  await click('copies')
  await p.locator('.copy-summary').filter({ hasText: 'Campanha concluída' }).waitFor()
  await shot('complete-export')
  const copy = await backup()
  assert.deepEqual(JSON.parse(copy).album, complete.album)
  await p.evaluate(() => localStorage.clear())
  await p.reload()
  assert.equal(await p.locator('[data-action=table]').count(), 0)
  await click('copies')
  await importCopy(copy)
  await p.locator('.replace').waitFor()
  await shot('complete-import')
  await click('open')
  await p.locator('.light-table').waitFor()
  await p.locator('[data-roll=album]').click()
  assert.equal(await p.locator('.contact-roll button').count(), 12)
  await p.keyboard.press('End')
  await p.locator('.light-view img').evaluate((i) => i.decode())
  await shot('complete-album')
  await p.reload()
  assert.equal(await p.locator('[data-action=table]').count(), 1)
  assert.equal(await p.locator('[data-action=continue]').count(), 0)
  assert.deepEqual(
    await p.evaluate((key) => JSON.parse(localStorage.getItem(key)).album, key),
    complete.album,
  )
  await p.evaluate(() => localStorage.clear())
  await p.addInitScript(() => {
    const put = Storage.prototype.setItem
    Storage.prototype.setItem = function (name, value) {
      if (name.startsWith('casa-errada/'))
        throw new DOMException('No local storage', 'QuotaExceededError')
      return put.call(this, name, value)
    }
  })
  await p.reload()
  await click('copies')
  await importCopy(copy)
  await click('open')
  await p.locator('.light-table').waitFor()
  await p.keyboard.press('Escape')
  await click('copies')
  await p.locator('.file-status').filter({ hasText: 'bloqueou' }).waitFor()
  await shot('complete-volatile')
  assert.equal(await p.evaluate((k) => localStorage.getItem(k), key), null)
  const again = await backup()
  assert.deepEqual(JSON.parse(again).album, complete.album)
  assert.equal(errors.length, 0)
  console.log(
    'Campanha concluída, 12 fotos, cópia de',
    again.length,
    'bytes e restauração com ou sem armazenamento local.',
  )
} catch (error) {
  console.error(String(error).slice(0, 390))
  await shot('complete-error')
  process.exitCode = 1
} finally {
  await b.close()
}
