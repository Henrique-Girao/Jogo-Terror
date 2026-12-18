import { browser, url } from './browser.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
/**
 * Render an ID buffer with and without room/mesh culling. This catches
 * disappearing walls from both sides of thresholds and on every staircase.
 */
const poses = []
const tour = JSON.parse(readFileSync('.cache/tour.json', 'utf8'))
for (const { id, at, yaw, pitch } of tour) poses.push([id, at, yaw, pitch])
for (const [i, step] of tour.entries()) {
  for (let j = 0; j < step.path.length - 1; j += 17) {
    const [x, y, z] = step.path[j],
      [a, , c] = step.path[j + 1]
    const name = 'route-' + i + '-' + j
    const facing = Math.atan2(x - a, z - c)
    poses.push([name, [x, y, z], facing, -0.17])
  }
}
for (const [x, h, top] of [
  [1.32, -2.85, 0],
  [1.32, 0, 3.1],
  [-1.32, 3.1, 6.2],
]) {
  for (let j = -1; j <= 9; j++) {
    const z = 3.8 - 0.6 * j,
      level = h + (top - h) * Math.max(0, Math.min(1, j / 8))
    for (const dir of [0, Math.PI, 1.42, -1.42])
      poses.push(['stairs-' + h + '-' + j, [x, level, z], dir, Math.cos(dir) * 0.41 - 0.188])
    for (const dir of [0, Math.PI])
      poses.push(['crouch-' + h + '-' + j, [x, level, z], dir, Math.cos(dir) * 0.52 - 0.16, 1.097])
  }
}
const { b, p } = process.argv.includes('--show') ? await browser(918, 515) : await browser(214, 120)
try {
  await p.goto(url + 'local-scene.html')
  await p.waitForFunction(() => !!window.v)
  if (process.argv.includes('--show')) {
    const sample = JSON.parse(readFileSync('.cache/visibility.json', 'utf8')).errors
    for (const [i, record] of sample.slice(0, 9).entries()) {
      await p.evaluate(([, at, yaw, pitch, height = 1.609]) => {
        const v = window.v
        v.camera.fov = 76
        v.camera.updateProjectionMatrix()
        for (const [id, { def }] of v.moving)
          if (def.type === 'hinge' || def.type === 'slide') v.set(id, 1)
        v.renderer.setClearColor(0xff00af)
        v.pose([at[0], at[1] + height, at[2]], yaw, pitch)
        v.draw(0)
      }, record.pose)
      await p.screenshot({ path: 'artifacts/gap' + i + '.jpg', quality: 100 })
    }
  } else {
    const report = await p.evaluate((poses) => {
      const v = window.v,
        r = v.renderer,
        c = v.camera,
        gl = r.getContext(),
        w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight
      c.fov = 76
      c.updateProjectionMatrix()
      const names = ['void']
      const objects = v.objects,
        matIds = new Set()
      const amount = {}
      for (const [id, { def }] of v.moving)
        if (def.type === 'hinge' || def.type === 'slide') {
          v.set(id, 1)
          amount[id] = 1
        }
      for (const o of objects) {
        const mat = o.material
        if (matIds.has(mat)) continue
        matIds.add(mat)
        const value = names.push(o.userData.room) - 1
        mat.uniforms.uId = { value: value / 255 }
        mat.vertexShader = 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
        mat.fragmentShader = 'uniform float uId;out vec4 color;void main(){color=vec4(uId,0.,0.,1.);}'
        mat.needsUpdate = true
      }
      r.setClearColor(0x000000)
      const ids = new Uint8Array(w * h * 4)
      function read(target) {
        r.render(v.scene, c)
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, ids)
        for (let i = 0; i < w * h; i++) target[i] = ids[4 * i]
      }
      const refs = []
      for (const o of objects) o.visible = true
      for (const part of v.visibility.tiles.values()) part.update([])
      for (const [, at, yaw, pitch, height = 1.609] of poses) {
        v.pose([at[0], at[1] + height, at[2]], yaw, pitch)
        const frame = new Uint8Array(w * h)
        read(frame)
        refs.push(frame)
      }
      const failures = []
      const errors = []
      const frame = new Uint8Array(w * h)
      for (const [k, pose] of poses.entries()) {
        const [name, at, yaw, pitch, height = 1.609] = pose
        v.pose([at[0], at[1] + height, at[2]], yaw, pitch)
        v.visibility.update(c, objects, amount)
        read(frame)
        const ref = refs[k]
        let missing = 0,
          holes = 0,
          geometry = 0,
          same = 0
        const pairs = {}
        for (let j = 0; j < w * h; j++) {
          if (ref[j] === 0) holes++
          if (frame[j] === ref[j]) continue
          const before = names[ref[j]],
            after = names[frame[j]]
          if (before === after) {
            same++
            continue
          }
          if (after === 'void') missing++
          else geometry++
          const key = before + '→' + after
          pairs[key] = (pairs[key] || 0) + 1
        }
        const record = { loss: missing + geometry, missing, geometry, holes, same, pairs, pose }
        if (holes > 13) errors.push(record)
        if (missing + geometry > 9) failures.push(record)
      }
      return {
        w,
        h,
        frames: poses.length,
        errors: errors.sort((a, b) => b.holes - a.holes),
        failures: failures.sort((a, b) => b.loss - a.loss),
      }
    }, poses)
    writeFileSync('.cache/visibility.json', JSON.stringify(report))
    const { frames, w, h, errors, failures } = report
    console.log({ frames, w, h, holes: errors.length, overculled: failures.length })
    for (const f of failures.slice(0, 8))
      console.log(
        f.loss,
        f.pairs,
        f.pose[0],
        f.pose[1].map((n) => n.toFixed(2)),
        f.pose[2].toFixed(2),
      )
    assert.equal(failures.length, 0)
  }
} finally {
  await b.close()
}
