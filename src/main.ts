import './ui/base.css'
import {Menu} from './ui/menu'
import {settings} from './simulation/save'
const menu=new Menu(settings(),()=>{},()=>{},()=>{},()=>{},()=>{})
menu.show('main')
window.addEventListener('keydown',e=>menu.key(e))
