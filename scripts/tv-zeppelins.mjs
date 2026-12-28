// The Zeppelins for the TV app: words and figures as src/zeppelins.js puts them together for the website. TV/ZeppelinsTV.swift shows them.
// The flyovers are drawn in the app by src/tv/zeppelins.js, the models by src/tv/stand.js.
import {mkdir,readFile} from 'node:fs/promises'
import {startFlights} from '../src/startFlights.js'
import {driveText,motorOf} from '../src/motors.js'

/** 1917-11-21 08:30 in words, as exact as it is given. */
function moment(text,de,month='long'){
  const [day,time]=text.split(' '),[y,m,d]=day.split('-')
  const said=!m?y:new Date(`${y}-${m}-${d||'01'}T12:00Z`).toLocaleDateString(de?'de':'en-GB',{...d&&{day:'numeric'},month,year:'numeric',timeZone:'UTC'})
  return time?`${said}, ${time}${de?' Uhr':''}`:said
}
const both=run=>[run(false),run(true)]
const number=(v,de,digits=0)=>v.toLocaleString(de?'de':'en',{maximumFractionDigits:digits})

/** The engines of an airship as TV/MotorSound.swift starts them. */
function engines(id){
  const m=motorOf('air-'+id)
  return m?{order:JSON.stringify(m),words:both(de=>driveText(m,(en,german)=>de?german:en,n=>number(n,de))),engine:true}:undefined
}

export async function packZeppelins({save,copy,out}){
  const {ships,flights,people}=JSON.parse(await readFile('public/zeppelins/zeppelins.json','utf8')),page=await readFile('src/zeppelins.js','utf8')
  const table=name=>Function(page.match(new RegExp(`^const ${name}=(?:[\\[{].*[\\]}]|\\[\\n[\\s\\S]*?\\n\\])$`,'m'))[0]+`\nreturn ${name}`)()
  const groups=table('groups'),cameras=table('cameras'),journeys=table('journeys'),shipOf=f=>ships.find(s=>s.id===f.ship)
  for(const folder of ['photos','ships'])await mkdir(`${out}/zeppelins/${folder}`,{recursive:true})
  await copy('zeppelins/zeppelins.json')
  for(const s of ships)await copy(`zeppelins/ships/${s.id}.webp`)
  for(const id of new Set([...ships,...flights,...people].flatMap(x=>x.pic?[x.pic[0]]:[])))await copy(`zeppelins/photos/${id}.webp`)
  const said=(en,de)=>[en,de],facts=rows=>rows.filter(r=>r[1]).map(([name,text])=>({name,text}))
  const common=x=>({id:x.id,name:x.n,lead:x.t,text:x.p,picture:x.pic&&`zeppelins/photos/${x.pic[0]}.webp`,credit:x.pic?.[1],source:x.src[0],
    life:x.life?.map(([d,en,de])=>({when:both(german=>moment(d,german,'short')),text:[en,de]}))})
  await save('zeppelins/index',{
    groups:groups.map(([id,name])=>({id,name})),
    cameras:cameras.map(([id,name,long])=>({id,name,long})),
    start:startFlights.map(([id,year,...name])=>({id,year,name})),
    flights:flights.map(f=>{
      const told=f.way.filter(s=>s.length>4),end=s=>both(de=>`${s[de?3:2]}, ${moment(s[4],de)}`)
      return {...common(f),group:f.war?'war':shipOf(f).g,ship:f.ship,year:f.y,journey:journeys[f.id],km:f.km,
        told:told.map(s=>({name:[s[2],s[3]],when:both(de=>moment(s[4],de)),text:[s[5],s[6]]})),
        // How the ship was held at her stops, each place once, as moorings() in src/zeppelins.js.
        held:[...new Map(f.way.filter(s=>s[7]?.t).map(s=>[s[2]+s[7].t[0],{name:[s[2],s[3]],text:s[7].t}])).values()],
        facts:facts([[said('Start','Start'),end(told[0])],[said('End','Ende'),end(told.at(-1))],[said('Distance','Strecke'),both(de=>(de?'etwa ':'about ')+number(f.km,de)+' km')]])}
    }),
    ships:ships.map(s=>{
      const [long,wide,gas]=s.size,m=(v,digits=1)=>both(de=>number(v,de,digits)+' m')
      return {...common(s),drive:engines(s.id),group:s.g,year:s.a.slice(0,4),long,length:m(long),
        facts:facts([[said('Number','Baunummer'),s.no&&[s.no,s.no]],[said('First flight','Erste Fahrt'),both(de=>moment(s.a,de))],[said('End','Ende'),s.g!=='today'&&/^\d/.test(s.z||'')&&both(de=>moment(s.z,de))],
          [said('Length','Länge'),m(long)],[said('Diameter','Durchmesser'),m(wide)],[said('Gas','Gas'),both(de=>number(gas,de)+' m³')],[said('Engines','Motoren'),s.engines],[said('Top speed','Höchsttempo'),s.v&&both(()=>s.v+' km/h')],[said('On board','An Bord'),s.people]])}
    }),
    people:people.map(p=>({...common(p),years:p.y,facts:[]}))
  })
}
