import {landModels,landPicture} from './land/register.js'
import {airshipModels,planeModels} from './airRegister.js'
import {carModels} from './cars/data.js'
import {trainModels} from './trains/data.js'
import {craft,rockets} from './modelsData.js'

// Everything that src/compare.js can put side by side. The list comes from the registers, so a new ship, tank or aircraft appears by itself.
const lunar='https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_18-12_Launch_Vehicle-Spacecraft_Key_Facts.htm',scale='https://sovietspaceprogram.com/scale-of-soviet-spacecraft/',smithsonian='https://www.si.edu/object/',catalogue='https://nssdc.gsfc.nasa.gov/',chandrayaan='https://www.eoportal.org/satellite-missions/chandrayaan-3'
/* The models of src/moon/craft.js are about one unit in size. Metres for one unit along x, y and z, or one number for all; then the published measure
   they rest on and its source. Without one the scale follows general knowledge and the size counts as estimated.
   size are the outer measures that were published, as length, width and height. */
export const craftScale={
  sputnik1:[1.16,['Sphere 0.58 m across','Kugel mit 0,58 m Durchmesser'],scale],
  sputnik2:[2.937,['4 m high','4 m hoch'],'https://daviddarling.info/encyclopedia/S/Sputnik.html',{h:4}],
  explorer1:[1.765,['2.03 m long','2,03 m lang'],'https://www.nasa.gov/missions/explorer/explorer-1-fast-facts/'],
  vanguard1:[.38,['Sphere 15.2 cm across','Kugel mit 15,2 cm Durchmesser'],smithsonian+'satellite-vanguard-1-replica:nasm_A19830244000'],
  luna2:[1.7],luna3:[1.41],luna10:[1.18],
  ranger:[2.54,['4.6 m across the solar panels, 3.1 m high','4,6 m über die Sonnensegel, 3,1 m hoch'],smithsonian+'lunar-probe-ranger-block-iii:nasm_A19770993000'],
  zond:[4.99,['9 m across the solar panels','9 m über die Sonnensegel'],'https://russianspaceweb.com/l1.html'],
  vostok:[4.26,['Capsule 2.3 m across','Kapsel mit 2,3 m Durchmesser'],scale],
  mercury:[2.65],
  csm:[[9.78,8.73,9.78],['11 m long, 3.9 m across','11 m lang, 3,9 m Durchmesser'],catalogue+'nmc/spacecraft/display.action?id=1969-059A',{h:11}],
  apollo:[[6.93,7.28,6.93],['6.99 m high, 9.45 m across the legs','6,99 m hoch, 9,45 m über die Beine'],lunar,{l:9.45,w:9.45,h:6.99}],
  orion:[9.25,['Heat shield 5.03 m across. The solar wings are shown too short, they span 18.9 m','Hitzeschild mit 5,03 m Durchmesser. Die Sonnensegel sind zu kurz gezeigt, sie spannen 18,9 m'],'https://www.nasa.gov/reference/orion-components'],
  luna9:[3.1,['About 2.7 m high with its rocket stage','Mit der Raketenstufe etwa 2,7 m hoch'],scale],
  lunokhod:[4],luna16:[4],change:[4.2],changereturn:[4.2],vikram:[4],novac:[3.54],smalllander:[2.8],
  surveyor:[[3.59,2.53,3.59],['3 m high, 4.3 m across the legs','3 m hoch, 4,3 m über die Beine'],smithsonian+'lunar-lander-surveyor:nasm_A19700294000'],
  slim:[4.47,['2.4 by 1.7 by 2.7 m','2,4 mal 1,7 mal 2,7 m'],'https://global.jaxa.jp/countdown/slim/SLIM-mediakit-EN_2310.pdf'],
  blueghost:[[3.47,2.3,3.47],['About 3.5 m wide and 2 m high','Etwa 3,5 m breit und 2 m hoch'],'https://www.americaspace.com/2025/02/28/a-comprehensive-guide-to-nasas-simultaneous-clps-missions/'],
  'rover-apollorover':[2.85,['3.1 m long','3,1 m lang'],catalogue+'planetary/lunar/apollo_lrv.html',{l:3.1}],'rover-lunokhod':[2.4],'rover-change':[1.7],
  'rover-vikram':[1.695,['0.92 m long','0,92 m lang'],chandrayaan]
}
const night=new Set(['launcher','craft']),landGroups={tank:'arms',cannon:'arms',torpedo:'ordnance',mine:'ordnance',bomb:'ordnance',rocket:'ordnance',shell:'ordnance'}
/** All models as {id,n,group,kind,type,y,picture,link,model,size,between,rough,basis}. size holds the published measures l, w and h in metres, model what src/compareStage.js builds. */
export function compareList({ships,details,airships}){
  const facts=s=>({...details.ships[s.id],...details.classes[details.ships[s.id].as]})
  const land=landModels.map(s=>{
    const group=landGroups[s.k]||'units',[l,w,h]=s.land.facts.size||[group==='ordnance'?s.l||undefined:undefined]
    return {id:s.id,n:s.n,group,kind:s.k,type:s.type,b:s.b,y:s.y,picture:landPicture(s.id),link:'#ships?ship='+s.id,model:{land:s.id},land:s.land,size:{l,w,h}}
  })
  const air=[...planeModels,...airshipModels(airships)].map(s=>({id:s.id,n:s.n,group:s.k==='airship'?'airships':'planes',kind:s.k,type:s.type,b:s.b,y:s.y,picture:s.picture,link:'#ships?ship='+s.id,model:{air:s.id},land:s.land,size:{l:s.land.facts.length,w:s.land.facts.span||s.land.facts.wide}}))
  // Of a whole train only the leading car is modelled, so the published length does not hold for it.
  const trains=trainModels.map(s=>({id:s.id,n:s.n,group:'trains',kind:s.k,type:s.land.head?[s.type[0]+', leading car',s.type[1]+', nur der Kopf']:s.type,b:s.b,y:s.y,picture:s.picture,link:'#ships?ship='+s.id,model:{train:s.id},land:s.land,size:{l:s.land.head?undefined:s.l}}))
  const cars=carModels.map(s=>({id:s.id,n:s.n,group:'cars',kind:s.k,type:s.type,b:s.b,y:s.y,picture:s.picture,link:'#ships?ship='+s.id,model:{car:s.id},land:s.land,size:{l:s.l,w:s.land.facts.wide,h:s.land.facts.high}}))
  return [
    ...ships.map(s=>{
      const d=facts(s),[l,w]=d.size||[]
      return {id:s.id,n:s.n,group:'ships',kind:s.k,b:s.b,y:s.y,picture:`./ships/models/${s.p}.webp`,link:'#ships?ship='+s.id,model:{ship:d.model},ship:{...s,type:d.type?.[0],arms:details.arms[d.arms],rig:d.rig,crew:d.crew},size:{l,w},between:!!d.between,rough:!!d.rough,known:!s.t&&!!d.story}
    }),
    ...air,...cars,...trains,...land,
    ...rockets.map(([id,n,type])=>({id:'rocket-'+id,n,group:'space',kind:'launcher',type,picture:`./models/rocket-${id}.webp`,link:'#models?space=rocket-'+id,model:{rocket:id},size:{}})),
    ...craft.map(([id,n,type])=>({id:'craft-'+id,n:id==='apollo'?['Apollo lunar module','Mondfähre der Apollo-Flüge']:n,group:'space',kind:'craft',type,picture:`./models/craft-${id}.webp`,link:'#models?space=craft-'+id,model:{craft:id},size:craftScale[id][3]||{},basis:craftScale[id].slice(1,3)}))
  ].map(m=>({...m,night:night.has(m.kind)}))
}
/** Pairs to begin with. */
export const pairs=[['trireme-greek','iowa'],['rail-bigboy','rail-locomotion'],['car-mini','car-eldorado'],['hoplite-sparta','tiger1'],['titanic','air-lz129'],['mayflower','queen-mary-2'],['rocket-saturnv','yamato'],['air-spirit','air-dox'],['kontiki','bismarck'],['craft-vostok','craft-orion'],['ro-v2','jagdtiger']]
/**
 * Length, width and height of an entry as {l,w,h}, each {m, sure, model}: metres, whether they were published, and those of the model where it differs.
 * box are the outer measures of the model in metres.
 */
export function measuresOf(entry,box){
  const units=entry.group==='units',out={}
  for(const k of ['l','w','h']){
    if(units&&k!=='h')continue
    const given=entry.size[k],fixed=k==='h'&&entry.kind==='launcher'
    out[k]=given?{m:given,sure:!entry.rough,...Math.abs(box[k]/given-1)>.05&&{model:box[k]}}:{m:box[k],sure:fixed}
  }
  return out
}
