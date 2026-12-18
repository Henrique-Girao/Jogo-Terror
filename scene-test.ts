import { Torch } from './src/render/torch'
import { Visitor } from './src/render/visitor'
import { View } from './src/render/view'
const v = new View(document.querySelector('canvas')!)
;(async () => {
  await v.load()
  const u = v.mat.uniforms,
    torch = new Torch()
  const guest = new Visitor(v.scene)
  await guest.load()
  Object.assign(window, {
    v,
    run: (
      x = -0.42,
      y = 1.594,
      z = 5.692,
      a = -0.074,
      b = -0.126,
      d = 1,
      l = 1,
      f = 0,
      picture = 0,
      g = 0,
    ) => {
      v.resize()
      v.set('post', 1 - picture)
      v.set('foreign', picture)
      v.pose([x, y, z], a, b)
      u.uDay.value = d
      u.uPower.value = l
      u.uFlash.value = f
      if (g) {
        guest.place([-0.41, 0, 3.64], Math.PI)
        guest.update(0.15, 0, 0, g, 0.2)
      } else guest.hide()
      v.draw(0)
      if (f) torch.draw(v.renderer, v.camera.aspect, f, l, d, 0, 1)
      return v.renderer.info.render
    },
  })
  ;(window as any).run()
})().catch((e) => console.error(e))
