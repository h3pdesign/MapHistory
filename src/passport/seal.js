import {createElement,Award,BookOpen,BookOpenCheck,CalendarCheck,CalendarDays,CalendarRange,Castle,Church,CircleQuestionMark,Compass,Crown,Footprints,Globe,Hourglass,KeyRound,Landmark,LibraryBig,Map as Chart,Shield,Stamp,Trophy,Waves} from 'lucide'
import './seal.css'

const icons={stamp:Stamp,wayfarer:Footprints,explorer:Compass,forty:KeyRound,hundred:Castle,borders:Chart,grandtour:Globe,centuries:Hourglass,rhine:Waves,loire:Crown,orders:Shield,churches:Church,listener:BookOpen,teller:BookOpenCheck,chronicle:LibraryBig,question:CircleQuestionMark,perfect:Trophy,three:CalendarDays,week:CalendarRange,month:CalendarCheck,home:Landmark}
// A wax seal with a wavy rim.
const rim=Array.from({length:120},(_,i)=>{const a=i*Math.PI/60,r=46+2.4*Math.cos(a*20);return (50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1)}).join('L')
/** The seal of a badge, in the colour of its group. */
export function seal({id,group}){
  const el=document.createElement('span')
  el.className='badgeSeal '+group
  el.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M${rim}Z"/><circle cx="50" cy="50" r="37"/></svg>`
  el.append(createElement(icons[id]||Award))
  return el
}
