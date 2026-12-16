import {View} from './src/render/view'
const v=new View(document.querySelector('canvas')!)
;(async()=>{
 await v.load()
 const u=v.mat.uniforms
 Object.assign(window,{v,run:(x=-.42,y=1.594,z=5.692,a=-.074,b=-.126,d=1,l=1,f=0,picture=0)=>{
  v.resize();v.set('post',1-picture);v.set('foreign',picture);v.pose([x,y,z],a,b);u.uDay.value=d;u.uPower.value=l;u.uFlash.value=f
  v.draw(0)
  return v.renderer.info.render
 }})
 ;(window as any).run()
})().catch(e=>console.error(e))
