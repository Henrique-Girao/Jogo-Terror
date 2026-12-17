import {phases,type State} from './progress'
const saveKey='casa-errada/campanha-v1',configKey='casa-errada/opcoes-v1',endingKey='casa-errada/desfecho'
export const defaultSettings={
 sound:78,voices:90, muted:false, ambient:83, sensitivity:48, bright:100, resolution:0,
 fov:67, invert:false, motion:true, safe:true, size:100, captions:true, hints:true, dot:true,unlocked:false
}
export type Settings=typeof defaultSettings
export function settings(){
 const value={...defaultSettings,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}
 try{const v=JSON.parse(localStorage.getItem(configKey)||'{}');for(const k in value)if(typeof v[k]===typeof value[k as keyof Settings])Object.assign(value,{[k]:v[k]})}catch{/* private browsing */}
 return value
}
export function storeSettings(cfg:Settings){
 try{localStorage.setItem(configKey,JSON.stringify(cfg))}catch{/* optional */}
}
let backup:State|null=null
export function persist(s:State){
 s.date=Date.now()
 const raw=JSON.stringify(s)
 backup=JSON.parse(raw)
 try{localStorage.setItem(saveKey,raw);return true}catch{return false}
}
export function restore():State|null{
 try{
  const data=backup?structuredClone(backup):JSON.parse(localStorage.getItem(saveKey)||'null')
  if(data?.version===1&&phases.includes(data.stage)&&data.pose?.at?.every(Number.isFinite)&&Array.isArray(data.pages)&&data.motion&&Array.isArray(data.flags)){
   data.album=Array.isArray(data.album)?data.album.filter((p:{image?:string})=>p?.image?.startsWith('data:image/jpeg;base64,')).slice(0,12):[]
   if(data.stage==='danger'){
    data.pose={at:[4.92,3.1,2.438],yaw:0,pitch:-.219}
    data.areaTime=0
   }
   return data
  }
 }catch{/* An unreadable save must not block the menu. */}
 return null
}
export function hasEnded(){try{return localStorage.getItem(endingKey)==='1'}catch{return false}}
export function complete(){try{localStorage.setItem(endingKey,'1')}catch{/* optional */}}
