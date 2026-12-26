// The bombing of Germany for the TV app: the words and figures that src/raidsOverview.js puts together for the website.
// TV/RaidsTV.swift shows them. The aircraft are built in the app by src/tv/stand.js.
import {copyFile,mkdir,readFile} from 'node:fs/promises'
import {setLanguage} from '../src/i18n.js'
import {dayText,forces,raidOf,townOf} from '../src/raidsMap.js'
import {planes,planesOf} from '../src/planeData.js'
import {className,classes,middle,shareText,toneOf} from '../src/raidsScale.js'
import {startRaids} from '../src/startRaids.js'

const START=Date.UTC(1940,0,1)
/** Runs with the website in each language, and gives back both texts. */
function both(run){
  const before=globalThis.document
  globalThis.document={documentElement:{}}
  try{return ['en','de'].map(l=>{setLanguage(l);return run(l==='de',(en,de)=>l==='de'?de:en)})}
  finally{setLanguage('en');globalThis.document=before}
}
const number=(n,de)=>n.toLocaleString(de?'de':'en')
// Two digits are as exact as the sources allow.
const round=(n,de)=>{const step=10**Math.max(0,Math.floor(Math.log10(n||1))-1);return number(Math.round(n/step)*step,de)}
const tons=(n,de)=>round(n,de)+(de?' Tonnen':' tonnes')
const count=(text,de)=>text.replace(/\d+/g,n=>number(+n,de))
const metres=(n,de)=>number(n,de)+' m'

export async function packRaids({out,save}){
  const data=JSON.parse(await readFile('public/bombing/map.json','utf8')),cities=data.cities.map(townOf),raids=data.raids.map(raidOf)
  for(const r of raids){r.town=cities[r.city];const c=planesOf(r.force,new Date(START+r.day*864e5).toISOString().slice(0,10));r.craft=[...c.bombers,...c.escorts]}
  await mkdir(out+'/raids',{recursive:true})
  for(const p of planes)await copyFile(`public/bombing/planes/${p.id}.webp`,`${out}/raids/${p.id}.webp`)
  const homes=c=>c.share===null?null:both(()=>shareText(c.share,c.exact)),all=data.months.reduce((sum,[,a,b])=>sum+a+b,0),late=data.months.reduce((sum,[m,a,b])=>sum+(m>=54?a+b:0),0)
  await save('raids/index',{
    classes:classes.map(([from,tone])=>({tone,name:both(()=>className(from))})),
    sides:Object.entries(forces).map(([id,[tone,...name]])=>({id,tone,name})),
    start:startRaids.map(([,de])=>de),
    total:both(de=>tons(all,de)),late:Math.round(late/all*100)+' %',months:data.months,
    cities:cities.map(c=>{
      const own=raids.filter(r=>r.town===c)
      return {key:c.names[1],name:c.names,lon:c.lon,lat:c.lat,people:c.people||0,bombs:c.raf+c.us,share:c.share===null?null:middle(c.share,c.exact),
        ring:c.share===null?null:c.exact?c.exact+' %':c.share===0?'< 20 %':c.share===80?'≥ 80 %':`${c.share}–${c.share+10}`,
        tone:c.share===null?'#6d6a66':toneOf(c.exact||c.share),homes:homes(c),inner:c.inner===null?null:both(()=>shareText(c.inner,c.core)),tons:both(de=>tons(c.raf+c.us,de)),
        facts:[
          [['People in 1939','Einwohner 1939'],c.people&&both(de=>(de?'etwa ':'about ')+number(c.people*1000,de))],
          // The lists of missions lack part of the raids that show no tonnes.
          [['Bombs','Bomben'],both((de,t)=>(own.some(r=>!r.tons)?t('at least ','mindestens '):t('about ','etwa '))+tons(c.raf+c.us,de))],
          [['British','Britisch'],both(de=>tons(c.raf,de))],[['American','Amerikanisch'],both(de=>tons(c.us,de))],
          [['Days with raids','Tage mit Angriffen'],both((de,t)=>number(c.raids,de)+t(' with 20 tonnes or more',' mit 20 Tonnen oder mehr'))]
        ].filter(f=>f[1]).map(([name,text])=>({name,text})),months:c.months.map(row=>row.slice(0,3))}
    }),
    raids:raids.map(r=>({town:r.town.names[1],side:r.force,day:both(()=>dayText(r.day)),short:both(()=>dayText(r.day,{month:'short',year:'numeric'})),name:r.names,text:r.text,craft:r.craft,book:r.book,
      about:both((de,t)=>[r.tons&&tons(r.tons,de)+t(' of bombs',' Bomben'),r.planes&&t('about ','etwa ')+round(r.planes,de)+t(' aircraft',' Flugzeuge'),r.dead&&t('about ','etwa ')+count(r.dead,de)+t(' dead',' Tote')].filter(Boolean).join(' · '))})),
    planes:planes.map(p=>({id:p.id,name:p.name,side:p.side,role:p.role,text:p.text,since:p.since,span:both((de,t)=>metres(p.span,de)+t(' span',' Spannweite')),
      facts:[
        [['Crew','Besatzung'],[p.crew,p.crew].map(String)],[['Wing span','Spannweite'],both(de=>metres(p.span,de))],[['Length','Länge'],both(de=>metres(p.length,de))],[['Engines','Motoren'],p.engine],[['Guns','Bewaffnung'],p.arms],
        [['Bombs','Bomben'],p.bombs&&both((de,t)=>t('up to ','bis ')+number(p.bombs,de)+' kg')],[['Top speed','Höchstgeschwindigkeit'],p.speed&&both((de,t)=>t('about ','etwa ')+number(p.speed,de)+' km/h')],
        [['Range','Reichweite'],p.range&&both((de,t)=>t('about ','etwa ')+number(p.range,de)+' km')],[['Built','Gebaut'],p.built]
      ].filter(f=>f[1]).map(([name,text])=>({name,text})),sources:p.links.map(([name])=>Array.isArray(name)?name:[name,name])}))
  })
}
