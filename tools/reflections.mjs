// Environment captures for the four old silvered mirrors, taken inside the game.
import { browser, url, errors } from './browser.mjs'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { p, b } = await browser(576, 576)
const frames = new Map()
const targets = {
  bath: [-4.901, 4.75, -0.116, 0],
  wc: [2.614, 1.65, -0.516, -Math.PI / 2],
  attic: [2.839, 7.049, -5.18, Math.PI - 0.454],
  master: [-2.346, 5.051, 2.387, Math.PI / 2],
  steam: [-4.901, 4.75, -0.15, 0.285, -0.084],
}
try {
  await p.goto(url + 'local-scene.html')
  await p.waitForFunction(() => !!window.v)
  for (const [name, at] of Object.entries(targets)) {
    if (name === 'steam') await p.setViewportSize({ width: 576, height: 748 })
    const frame = await p.evaluate(
      ([name, [x, y, z, yaw, pitch = 0]]) => {
        const v = window.v
        v.resize()
        v.camera.fov = name === 'steam' ? 46 : 116
        v.camera.updateProjectionMatrix()
        const u = v.mat.uniforms
        u.uPower.value = name === 'steam' ? 0.71 : 0.93
        u.uDay.value = 0.077
        v.pose([x, y, z], yaw, pitch)
        v.draw(0)
        return v.renderer.domElement.toDataURL('image/webp', 0.91).split(',')[1]
      },
      [name, at],
    )
    const raw = Buffer.from(frame, 'base64')
    assert.equal(raw.toString('ascii', 0, 4), 'RIFF')
    frames.set(name, raw)
    console.log(name, raw.length)
  }
  assert.equal(errors.length, 0)
  for (const [name, frame] of frames) writeFileSync('public/art/mirror-' + name + '.webp', frame)
} finally {
  await b.close()
}
