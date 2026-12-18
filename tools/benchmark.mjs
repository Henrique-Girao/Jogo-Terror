import { browser, url, errors } from './browser.mjs'
const { b, p, shot } = await browser(1024, 600)
try {
  await p.goto(url + 'local-scene.html')
  await p.waitForFunction(() => !!window.run)
  const results = await p.evaluate(async () => {
    const v = window.v,
      gl = v.renderer.getContext(),
      sample = new Uint8Array(4)
    const measure = (scale, r = 3) => {
      const readings = []
      v.resize(scale)
      for (let j = 0; j < r; j++) {
        const t = performance.now()
        v.pose([-0.4, 1.609, 5.85], 0.02 * j, -0.105)
        v.draw(j)
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, sample)
        readings.push(Math.round(performance.now() - t))
      }
      return {
        scale,
        times: readings,
        triangles: v.renderer.info.render.triangles,
        calls: v.renderer.info.render.calls,
      }
    }
    const a = [measure(0.35), measure(0.6), measure(1, 2)]
    const m = v.mat.rooms
    const top = v.objects
      .filter((x) => x.visible)
      .map((x) => [x.name, x.geometry.index.count / 3])
      .sort((p, q) => q[1] - p[1])
      .slice(0, 12)
    return { a, top }
  })
  console.log(JSON.stringify(results))
  await shot('benchmark' + (process.argv[2] || ''))
} finally {
  await b.close()
}
if (errors.length) process.exitCode = 1
