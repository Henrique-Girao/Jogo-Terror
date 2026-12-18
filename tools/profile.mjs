import { browser, errors, url } from './browser.mjs'
const { p, b, shot } = await browser(1024, 600)
try {
  await p.goto(url + 'local-scene.html')
  await p.waitForFunction(() => !!window.v)
  const test = await p.evaluate(() => {
    const v = window.v,
      r = v.renderer,
      gl = r.getContext(),
      buffer = new Uint8Array(4)
    const field = [...v.mat.rooms.values()]
    const sources = field.map((mat) => ({ mat, f: mat.fragmentShader, v: mat.vertexShader }))
    const set = (frag, vert, full = false) => {
      for (const { mat, f, v } of sources) {
        mat.fragmentShader = frag ? frag(f) : f
        mat.vertexShader = vert ? vert(v) : v
        mat.defines = full ? {} : { MOBILE_LITE: 1 }
        mat.needsUpdate = true
      }
    }
    const iterations = (label, limit = 1) => {
      const result = {}
      for (const scale of [0.35, 0.82]) {
        const readings = []
        v.resize(scale)
        for (let j = -1; j < 3; j++) {
          v.pose([-0.4, 1.609, 5.85], 0.02 * j, -0.105)
          const t = performance.now()
          v.visibility.update(v.camera, v.objects, v.amount)
          if (limit > 1)
            for (const o of v.objects) {
              if (o.userData.room !== 'hall') o.visible = false
            }
          r.render(v.scene, v.camera)
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, buffer)
          if (j !== -1) readings.push(performance.now() - t)
        }
        result[scale] = {
          ms: Math.round(readings.sort((a, b) => a - b)[1]),
          tris: r.info.render.triangles,
        }
      }
      return { label, ...result }
    }
    const photos = []
    photos.push(iterations('actual'))
    photos.push(iterations('hall only', 2))
    set((f) =>
      f
        .replace(
          'vec3 color=pow(curve(base*uBright),vec3(.46));',
          'vec3 c=sqrt(curve(base*uBright));vec3 color=c+c*(1.-c)*.126;',
        )
        .replace('pow(1.-abs(dot(N,V)),4.)', 'pow(sat(1.-abs(dot(N,V))),4.)'),
    )
    photos.push(iterations('sqrt'))
    set(
      (f) => 'out vec4 outColor;void main(){outColor=vec4(.45,.4,.3,1.);}',
      (v) => 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    )
    photos.push(iterations('unshaded'))
    set(null, null, true)
    v.draw(1)
    return photos
  })
  console.log(JSON.stringify(test))
  await shot('full-shader')
} finally {
  await b.close()
}
if (errors.length) process.exitCode = 1
