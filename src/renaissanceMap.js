import {campaignMap} from './campaignMap.js'
import {language} from './i18n.js'
import {medievalMap} from './medievalMap.js'

// Europe in 1494: the realms and towns of scripts/renaissance.py below the journeys of artists and
// scholars and the campaigns of the Italian Wars.
const t=(en,de)=>language==='en'?en:de
const kinds={a:['#a3302a','Centre of art','Kunstzentrum'],t:['#1f6f78','First press','Erste Druckerei'],u:['#5b3a7a','University','Universität'],b:['#8a6a1c','Trade and banking','Handel und Banken']}
function about(notes){
  return notes.split(' ').map(n=>t(...kinds[n[0]].slice(1))+(n[1]?' '+n.slice(1):'')).join(' · ')
}
// Art comes first, then a university, then trade, then a press.
function mark(notes){
  const kind=['a','u','b','t'].find(k=>notes.split(' ').some(n=>n[0]===k))
  return kind&&[kind==='t'?'square':'dot',kinds[kind][0]]
}
export function renaissanceMap(draw){
  const land=medievalMap(draw,{folder:'renaissance',about,mark})
  const routes=campaignMap(draw,'renaissance',6,{heading:['Journeys and wars','Reisen und Kriege'],a:['By land','Zu Land']})
  return {
    load:()=>Promise.all([land.load(),routes.load()]),
    base(ctx,view){land.base(ctx,view);routes.base(ctx,view)},
    places(ctx,view,boxes=[]){
      const taken=[...boxes]
      routes.places(ctx,view,taken)
      land.places(ctx,view,taken)
    },
    controls(host,api){
      routes.controls(host,api)
      const key=document.createElement('div')
      key.className='campaignKey'
      key.append(...Object.values(kinds).map(([colour,...name])=>{
        const s=document.createElement('span')
        s.textContent=t(...name)
        s.style.setProperty('--tone',colour)
        return s
      }))
      host.append(key)
    }
  }
}
