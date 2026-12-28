// The Greek and Roman historians for the TV app, with the figures and words of src/historians.js. TV/HistoriansTV.swift shows them.
import {copyFile,mkdir,readFile} from 'node:fs/promises'
import {startHistorians} from '../src/startHistorians.js'
import {booksLeft,length,marks,ownTime} from '../src/historianYears.js'

const load=async name=>JSON.parse(await readFile('public/historians/'+name+'.json','utf8'))
/** The points of a path of M, l and z, each line as x, y, x, y and so on. */
function lines(d){
  if(/[^Mlz\d\s.-]/.test(d))throw Error('Unknown path of a journey')
  return d.split('M').slice(1).map(part=>{
    const [first,rest='']=part.replace('z','').split('l'),points=first.trim().split(/\s+/).map(Number),moves=rest.trim().split(/\s+/).filter(Boolean).map(Number)
    let [x,y]=points
    for(let n=0;n<moves.length;n+=2)points.push(x+=moves[n],y+=moves[n+1])
    return points
  })
}
const both=run=>['en','de'].map((l,i)=>run((en,de)=>i?de:en,l)),round=n=>+n.toFixed(4)
const named=(year,t)=>year<0?-year+t(' BCE',' v. Chr.'):String(year),span=([a,b],t)=>a===b?named(a,t):b<0?-a+'–'+named(b,t):a<0?named(a,t)+'–'+b+t(' CE',' n. Chr.'):a+'–'+b
/** Figures, the line of the years told and the places of a life, worked out as src/historianProfile.js does it. */
function profile(i,{people,places,passages},[land,dots],trip){
  const [,,,,,,born,died,,,homes,{covers,works,used,journey}]=people[i],[a,b]=covers,told=passages.filter(p=>p[5]===i).map(p=>p[0])
  const inLife=year=>year>=born&&year<=died,near=told.filter(inLife).length,later=people.filter(p=>p[11].used.includes(i)).length
  const tiles=[],tile=(tone,sign,value,label,note)=>tiles.push({tone,sign,value,label,note:note||undefined})
  const counted=works.filter(w=>w[5]),total=counted.reduce((n,w)=>n+w[5][0],0),left=counted.reduce((n,w)=>n+booksLeft(w[5][1]),0)
  tile(0,'hourglass',both((t,l)=>length(a,b).toLocaleString(l)+t(' years',' Jahre')),['of history told','Geschichte erzählt'],both(t=>span([a,b],t)))
  if(total)tile(1,'book',both(t=>left===total?t(`all ${total}`,`alle ${total}`):left?t(`${left} of ${total}`,`${left} von ${total}`):t(`none of ${total}`,`keins von ${total}`)),['books are left','Büchern erhalten'])
  if(told.length)tile(3,'quote.opening',both(()=>String(told.length)),told.length===1?['passage on the map','Textstelle auf der Karte']:['passages on the map','Textstellen auf der Karte'],near>0&&[`${near} from his lifetime`,`${near} aus seiner Lebenszeit`])
  if(later)tile(2,'person.2',both(()=>String(later)),later===1?['later writer here used him','späterer Autor hier benutzte ihn']:['later writers here used him','spätere Autoren hier benutzten ihn'])
  if(journey)tile(4,'point.topleft.down.to.point.bottomright.curvepath',['Traveller','Reisender'],['his journey is on the map','seine Reise ist auf der Karte'])
  const from=Math.min(a,born,...told),to=Math.max(b,died,...told),low=from-(to-from)*.03,wide=(to-from)*1.06,at=year=>round((year-low)/wide),stacks=new Map()
  const share=ownTime([a,b],born,died),percent=Math.round(share*100),before=b<=born&&Math.max(1,length(b,born))
  return {tiles,line:{told:[at(a),at(b)],life:[at(born),at(died)],near,
    dots:told.map(year=>{const slot=Math.round(at(year)*62.5),up=stacks.get(slot)||0;stacks.set(slot,up+1);return {at:at(year),own:inLife(year),up}}),
    axis:marks(low,low+wide).filter(year=>at(year)>.06&&at(year)<.94).map(year=>({at:at(year),value:year===1?['1 CE','1 n. Chr.']:both(t=>named(year,t))})),
    note:share>=.995?['All of it falls in his own lifetime.','Alles davon fällt in seine eigene Lebenszeit.']
      :before?[`All of it lies before his birth, the last of it ${before} years.`,`Alles davon liegt vor seiner Geburt, das Letzte ${before} Jahre.`]
      :percent<1?['Less than one percent of these years falls in his own lifetime.','Weniger als ein Prozent dieser Jahre fällt in seine eigene Lebenszeit.']
      :[`About ${percent} % of these years fall in his own lifetime.`,`Etwa ${percent} % dieser Jahre fallen in seine eigene Lebenszeit.`]},
    land,dots,homes:homes.map(([place,c,d,guess])=>({when:both(t=>(guess?t('c. ','um '):'')+span([c,d],t)),name:places[place].slice(2),text:['','']})),
    way:trip&&frame(trip[7])}
}
/** The part of the map with all stops, at least 12 degrees wide and in the shape 16 to 9: x, y, width. */
function frame(stops){
  const xs=stops.map(s=>s[0]),ys=stops.map(s=>s[1]),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),low=Math.max(...ys)
  const wide=Math.max(940,(right-left)*1.2,(low-top)*1.25*16/9)
  return [(left+right-wide)/2,(top+low-wide*9/16)/2,wide].map(Math.round)
}
export async function packHistorians({out,save,known}){
  const {groups,people,places,meetings,passages,pictures}=await load('map'),{size,land,travels}=await load('travels'),lives=await load('lives')
  const event=(year,title)=>{
    const found=known.get(year+title)
    if(!found)throw Error('No event for the historians: '+year+' '+title)
    return found
  }
  await mkdir(out+'/historians',{recursive:true})
  for(const key of Object.keys(pictures))await copyFile(`public/art/people/${key}.webp`,`${out}/historians/${key}.webp`)
  const events=new Map()
  for(const [year,en,de,,,by,work,werk,at,text,wort] of passages){
    const id=event(year,en)
    if(!events.has(id))events.set(id,{event:id,year,name:[en,de],passages:[]})
    events.get(id).passages.push({by,text:[text,wort],from:[work+' '+at,werk+' '+at]})
  }
  await save('historians/index',{
    groups:groups.map(([tone,...name])=>({tone,name})),
    people:people.map(([id,group,en,de,name,voll,born,died,text,wort,homes,{dates,covers:[a,b,...tells],works,used,quote,journey,source}])=>{
      const image=pictures[id],licence=image?.[2]
      return {id,group,short:[en,de],name:[name,voll],life:[born,died],text:[text,wort],dates,covers:[a,b],tells,used,journey:Boolean(journey),source:source[0],
        homes:homes.map(([place,c,d,guess])=>({name:places[place].slice(2),years:[c,d],guess:Boolean(guess)})),
        works:works.map(([title,titel,about,kurz,,books])=>({title:[title,titel],text:[about,kurz],books:books&&{total:books[0],left:books[1]}})),
        quote:quote&&{text:quote.slice(0,2),from:[quote[2]+' '+quote[4],quote[3]+' '+quote[4]]},
        picture:image&&{shows:image.slice(4),credit:[licence,licence==='Public domain'?'Gemeinfrei':licence].map(l=>[image[1],l,'Wikimedia Commons'].filter(Boolean).join(' · '))}}
    }),
    events:[...events.values()],
    lives:meetings.map(([year,who,,,en,de,text,wort])=>({event:event(year,en),who,year,name:[en,de],text:[text,wort]})),
    map:{size,land:lines(land)},
    trips:Object.entries(travels).map(([id,[,dates,en,de,about,kurz,way,stops]])=>({id,dates:[dates,dates.replace('BCE','v. Chr.').replace('c. ','um ')],name:[en,de],text:[about,kurz],lines:lines(way),
      stops:stops.map(([x,y,...name])=>({at:[x,y],name:name.slice(0,2)}))})),
    start:startHistorians.map(([id])=>id)
  })
  await save('historians/pages',Object.fromEntries(people.map(([id],i)=>[id,profile(i,{people,places,passages},lives[id],travels[id])])))
}
