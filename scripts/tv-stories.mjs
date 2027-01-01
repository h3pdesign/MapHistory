// The guided stories of the website (src/stories) for the TV app. TV/StoryTV.swift plays them.
// Each address of a step becomes a view that the app opens itself, and an address it does not know stops the build.
import {mkdir} from 'node:fs/promises'
import {pieces} from '../src/napoleonMuseum/halls.js'
import {stories} from '../src/stories/index.js'
import {voyages} from '../src/voyages.js'

const parse=link=>{const [page,rest='']=link.slice(1).split('?');return {page,asked:new URLSearchParams(rest)}}
const numbers=text=>text?.split(',').map(Number)
const span=text=>text?.match(/^(-?\d+)-(-?\d+)$/)?.slice(1).map(Number)

/** The places where steps stand in a city in 3D, as longitude and latitude. */
export async function cityPlaces(city){
  const steps=(await Promise.all(stories.map(s=>s.load()))).flatMap(m=>m.default)
  return steps.map(s=>parse(s.to)).filter(({page,asked})=>page===city+'-3d'&&asked.has('at')).map(({asked})=>asked.get('at'))
}
/** What a step shows. known gives the number of an event by its year and English title. */
export function viewOf(link,known){
  const {page,asked}=parse(link),number=k=>asked.has(k)?+asked.get(k):undefined
  const event=key=>{
    const cut=key.indexOf(' '),found=known.get(key.slice(0,cut)+key.slice(cut+1))
    if(!found)throw Error('Unknown event of a story: '+key)
    return found
  }
  if(page==='history'){
    const area=asked.get('area')
    if(asked.has('inventions'))return {kind:'map',area:'9',event:event(asked.get('inventions')),zoom:5}
    if(asked.has('days')){
      const id=asked.get('days').split(':')[1]
      if(!voyages.some(v=>v.id===id))throw Error('Unknown campaign of a story: '+id)
      return {kind:'map',area,days:id,moment:number('moment')}
    }
    const years=span(asked.get('years'))
    if(asked.has('event'))return {kind:'map',area,event:event(asked.get('event')),years,zoom:number('zoom')}
    if(years)return {kind:'map',area,years,at:numbers(asked.get('at'))}
  }
  if(page==='napoleon'&&asked.get('piece')==='march')return {kind:'march',moment:number('step')}
  if(page==='napoleon'&&asked.has('piece')){
    if(!pieces.has(asked.get('piece')))throw Error('Unknown piece of a story: '+link)
    return {kind:'piece',id:asked.get('piece')}
  }
  if(page==='art'&&asked.has('work'))return {kind:'art',id:asked.get('work')}
  if(page==='ships'&&asked.has('ship'))return {kind:'ship',id:asked.get('ship')}
  if(page==='battlefields'&&asked.has('battle'))return {kind:'battle',id:asked.get('battle'),phase:0}
  if(page.endsWith('-3d')&&asked.has('year'))return {kind:'city',id:page.slice(0,-3),years:[number('year'),number('year')],place:asked.get('at')||undefined}
  if(page.endsWith('-3d'))return {kind:'battle',id:page.slice(0,-3),phase:number('phase')||0}
  throw Error('The TV app cannot show this step of a story: '+link)
}
// Where the endings lead that the app has under another name.
const ways={'#rulers?show=emperors':['museum','rulers','rome'],'#ships?view=museum':['ships'],'#battlefields?kind=sea':['battles'],'#napoleon':['museum','napoleon'],'#napoleon?hall=marshals':['museum','napoleon'],'#science?astronomers':['museum','astronomers']}
export async function packStories({out,save,copy,known}){
  await mkdir(out+'/stories',{recursive:true})
  const packed=[]
  for(const {load,large,image,more,...story} of stories){
    const {default:steps}=await load()
    await copy(image,'stories/'+story.id+'.webp')
    packed.push({...story,
      more:more.map(([name,link])=>{
        if(!ways[link]&&!/-3d$|^#history\?area=|^#castles\?castle=|^#forster\?route=|^#worldwars\?war=|^#sites\?hall=|^#moon$/.test(link))throw Error('Unknown way on from a story: '+link)
        return {name,go:ways[link],link:ways[link]?undefined:link}
      }),
      steps:steps.map(({name,when,text,stay,to,flat,tv})=>({name,when,text,stay,view:viewOf(tv||to,known),flat:flat?viewOf(flat,known):undefined}))})
  }
  await save('stories/stories',packed)
  return packed
}
