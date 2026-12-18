import { browser, url, errors } from './browser.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const { p, b, shot } = await browser(1120, 650)
const key = (k) => p.keyboard.press(k)
const until = (fn) => p.waitForFunction(fn, null, { timeout: 62000 })
const scene = (label) => shot('torch-' + label)
async function measure(label) {
  const { data } = await sharp('artifacts/torch-' + label + '.jpg')
    .extract({ left: 466, top: 210, width: 183, height: 224 })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return Math.round(data.reduce((a, b) => a + b, 0) / data.length)
}
try {
  await p.goto(url)
  await p.evaluate(async () => {
    window.g = (await import(document.querySelector('script[src*="/src/main.ts"]').src)).game
    const { fresh, go } = await import('/src/simulation/progress.ts')
    const s = fresh()
    s.flags.push('mail', 'clockPrint', 'camera', 'sash', 'washed')
    s.motion.sash = 0
    go(s, 'blackout')
    localStorage.setItem('casa-errada/campanha-v1', JSON.stringify(s))
    g.menu.show('main')
  })
  await p.locator('[data-action=continue]').click()
  await until(() => g.active && g.world.lastRaised)
  await p.evaluate(() => {
    g.world.setPose([1.32, 0, -1.82], [1.32, -1.44, 3.14])
    g.hud.reminder = 0
  })
  await p.waitForTimeout(1750)
  await scene('stairs')
  await p.evaluate(() => {
    const f = g.house.focus.find((f) => f.id === 'breaker')
    g.world.setPose([5.8, -2.85, -1.64], f.at)
  })
  await until(() => g.world.target?.id === 'breaker')
  await p.waitForTimeout(1450)
  await scene('up')
  assert.equal(await p.evaluate(() => g.world.v.renderer.getContext().getError()), 0)
  await key('f')
  await until(() => !g.world.lastRaised && g.world.v.mat.uniforms.uFlash.value < 0.001)
  await p.waitForTimeout(800)
  await scene('down')
  const on = await measure('up'),
    off = await measure('down')
  assert.ok(on > off + 20, 'A luz deve alcançar o quadro elétrico. ' + [on, off])
  await key('f')
  await until(() => g.world.lastRaised && g.world.v.mat.uniforms.uFlash.value > 0.99)
  await key('v')
  await until(() => g.lens.active && !g.world.lastRaised)
  await scene('lens')
  await key('e')
  await p.locator('.snapshot').waitFor()
  await p.waitForTimeout(1540)
  await scene('print')
  await key('e')
  await until(() => !g.busy && g.world.lastRaised)
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [1120, 650],
  ]) {
    await p.setViewportSize({ width, height })
    await until(() => Math.abs(g.world.torch.camera.aspect - innerWidth / innerHeight) < 0.001)
    const [left, top] = await p.evaluate(() => {
      const { held, camera } = g.world.torch,
        points = held.geometry.getAttribute('position')
      const v = held.position.clone()
      let left = 1,
        top = 1
      for (let i = 0; i < points.count; i++) {
        v.fromBufferAttribute(points, i).applyMatrix4(held.matrixWorld).project(camera)
        left = Math.min(left, 0.5 + 0.5 * v.x)
        top = Math.min(top, 0.5 - 0.5 * v.y)
      }
      return [left, top]
    })
    assert.ok(left > 0.53 && left < 0.86 && top > 0.71 && top < 0.92, width + ' projeção ' + [left, top])
    await p.waitForTimeout(680)
    await scene('aspect-' + width)
  }
  await key('p')
  await p.locator('#pause [data-action=options]').click()
  await p.locator('#pause [data-pref=showTorch]').uncheck()
  await key('Escape')
  await key('Escape')
  await until(() => !g.paused && g.s.flash && !g.world.lastRaised)
  await p.waitForTimeout(820)
  await scene('hidden')
  assert.ok(Math.abs((await measure('hidden')) - on) < 10)
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage.getItem('casa-errada/opcoes-v1')).showTorch),
    false,
  )
  assert.equal(errors.length, 0)
  console.log(
    'Lanterna, sombras, luminosidade no quadro',
    on,
    'acesa,',
    off,
    'apagada. Foto, três formatos e preferência de visibilidade.',
  )
} catch (error) {
  await scene('error')
  console.log(
    await p.evaluate(() => [g.s.stage, g.world?.lastRaised, g.paused, g.ui.top?.name, g.world?.room]),
  )
  throw error
} finally {
  await b.close()
}
