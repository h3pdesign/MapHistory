// The questions of the quiz, made from what the museums hold already. Free of the page, so that they can be tested.
// A question: {id, kind, ask, title?, place?, image?, look?, options, right, after}. All texts are [English, German].
// look is how the picture hangs: scene, drawing, painting or face. options: [{name, note?}], right: the index of the true one.
// where has points as well, one for each option. order has items to sort, and right lists their indices from the earliest to the latest.
import {battles} from '../battles/index.js'
import {castles3d} from '../castles/index.js'
import {engines} from '../engines/list.js'
import {links} from '../links.js'
import {startCities} from '../startCities.js'
import {startShipDetails} from '../startShipDetails.js'

export const kinds=[
  {id:'castle',name:['Which castle is this?','Welche Burg ist das?'],short:['Castles','Burgen']},
  {id:'where',name:['Where did it happen?','Wo geschah es?'],short:['On the map','Auf der Karte']},
  {id:'when',name:['When was it?','Wann war das?'],short:['Years','Jahre']},
  {id:'art',name:['Who painted this?','Wer hat das gemalt?'],short:['Paintings','Gemälde']},
  {id:'thing',name:['What is this?','Was ist das?'],short:['Ships, machines, places','Schiffe, Maschinen, Orte']},
  {id:'face',name:['Who is this?','Wer ist das?'],short:['Portraits','Bildnisse']},
  {id:'order',name:['What came first?','Was kam zuerst?'],short:['In order','Der Reihe nach']}
]

// A number for each pair of seed and name, the same on every device.
export function hash(text){
  let h=2166136261
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)
  h=Math.imul(h^h>>>16,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35)
  return (h^h>>>16)>>>0
}
const mixed=(list,seed,id=x=>x.id)=>list.map(x=>[hash(seed+'|'+id(x)),x]).sort((a,b)=>a[0]-b[0]).map(([,x])=>x)
const first=(list,seed)=>list.reduce((best,x)=>{const n=hash(seed+'|'+x.id);return best&&best[0]<=n?best:[n,x]},null)[1]
const drawn=new WeakMap(),span=60
/**
 * What each day of its span of 60 draws, one after the other, without what the month before has drawn. Before the span only the lowest numbers
 * of the last days count, so that the list begins anew at the same place for everyone.
 */
function ofDay(list,day,salt){
  if(!drawn.has(list))drawn.set(list,new Map())
  const own=drawn.get(list),start=day-day%span,many=Math.min(30,Math.floor(list.length*.6)),key=salt+start
  if(!own.has(key)){
    const row=Array.from({length:many},(_,i)=>first(list,salt+(start-many+i)))
    for(let d=start;d<start+span;d++){
      const out=new Set(many?row.slice(-many):[])
      row.push(first(list.filter(x=>!out.has(x)),salt+d))
    }
    own.set(key,row.slice(many))
  }
  return own.get(key)[day-start]
}
/**
 * One of a list. A draw is {day} for the question of a day, or {seed,seen} to practise. Each entry draws a number and the lowest wins,
 * so a new castle changes few days. seen: ids left out in practice, as long as others remain.
 */
function draw(list,{seed,day,seen},salt){
  if(day!==undefined)return ofDay(list,day,salt)
  const left=list.filter(x=>!seen?.has(x.id))
  return first(left.length?left:list,salt+seed)
}
const seedOf=({seed,day},salt)=>salt+(day??seed)
/** The true answer and three others that fit beside it and beside each other, in mixed order. */
function choices(answer,others,seed,fits=()=>true,name=x=>x.name){
  const taken=[answer]
  for(const x of mixed(others,seed+'other'))if(taken.length<4&&x.id!==answer.id&&taken.every(y=>name(y)[0]!==name(x)[0]&&name(y)[1]!==name(x)[1]&&fits(x,y)))taken.push(x)
  const all=mixed(taken,seed+'place')
  return [all,all.indexOf(answer)]
}

export const yearText=(y,about)=>{
  const n=String(Math.abs(y))
  return [(about?'c. ':'')+n+(y<0?' BCE':y<1000?' CE':''),(about?'um ':'')+n+(y<0?' v. Chr.':y<1000?' n. Chr.':'')]
}
const distance=([a,b],[c,d])=>{
  const r=Math.PI/180,s=Math.sin((d-b)*r/2)**2+Math.cos(b*r)*Math.cos(d*r)*Math.sin((c-a)*r/2)**2
  return 12742*Math.asin(Math.sqrt(s))
}

// Of these the museum has enough to choose from.
const sorts=['maya','egypt','churches','towers','monasteries']
const landOf=c=>c.place.map(p=>p.split(', ').at(-1))
// What stands in the museum of castles without being one.
const others=['monasteries','churches','towers','maya','egypt','vikings','forts','inca']
const castles=castles3d.filter(c=>!others.includes(c.list))
const regions=[...new Set(castles.map(c=>c.list))].map(id=>({id,all:castles.filter(c=>c.list===id)}))
const castleAfter=c=>({text:c.about,to:c.link,go:['See it in 3D','In 3D ansehen']})
/** The question of the start page too, so it needs no file. */
export function castle(from){
  // Region first, or France and Germany would take three days of four.
  const region=draw(regions,{...from,seen:undefined},'region'),c=draw(region.all,from,'castle'),seed=seedOf(from,'castle')
  const [all,right]=choices(c,castles,seed,(a,b)=>landOf(a)[0]!==landOf(b)[0])
  return {id:c.id,kind:'castle',ask:['Which castle or palace is this?','Welche Burg oder welches Schloss ist das?'],image:c.picture,look:'scene',options:all.map(x=>({name:x.name,note:x.place})),right,after:castleAfter(c)}
}

// Happenings off the ground, or on a whole journey, have no place to find.
const nowhere=/Moon|space|Sputnik|Pluto|black hole|telegraph|World Wide Web/
const eventAfter=e=>({text:e.text,to:links.history+'?event='+encodeURIComponent(e.year+' '+e.name[0]),go:['Show it on the globe','Auf dem Globus zeigen']})
const battleAfter=b=>({text:b.outcome,to:'#'+b.id,go:['Follow the battle','Der Schlacht folgen']})
const fights=battles.map(b=>({id:b.id,name:b.name,place:b.place,year:b.year,at:b.at,sides:b.sides,image:`./battles/tables/${b.id}.webp`,after:battleAfter(b)}))

/** Everything the quiz draws from. files: public/quiz/events.json, public/art/art.json, public/writers/writers.json. */
export function makeQuiz([rows,art,books]){
  const events=rows.map(([year,en,de,place,ort,lon,lat,text,german,about])=>({id:year+' '+en,year,about,name:[en,de],place:[place,ort],at:[lon,lat],text:[text,german]}))
  const placed=[...fights,...events.filter(e=>!nowhere.test(e.id)).map(e=>({...e,after:eventAfter(e)}))]
  // A battle of 1677 tells its year, and the lists of battles have further ones that few know.
  const dated=[...events.map(e=>({...e,after:eventAfter(e)})),...fights.filter(b=>!/\d/.test(b.name.join()))]
  const credit=(by,licence)=>[by,licence==='Public domain'?'':licence].filter(Boolean).join(', ')
  const paintings=art.works.filter(w=>'pf'.includes(w.k)&&w.p&&!w.by.startsWith('anon'))
  const artists=[...new Set(paintings.map(w=>w.by))].map(id=>({id,name:art.people[id].n,period:art.people[id].period}))
  const ofArt=(p,licences)=>credit(p[1],licences[p[2]]?.[0])
  const faces=[
    ...Object.entries(art.people).filter(([id,p])=>p.p&&!id.startsWith('anon')).map(([id,p])=>({id,group:p.kind,age:p.period,name:p.n,image:`./art/artists/${id}.webp`,credit:ofArt(p.p,art.licences),
      after:{text:p.t,to:(p.kind==='musician'?links.music:links.art)+'?person='+id,go:p.kind==='musician'?['Life and music','Leben und Musik']:['Life and works','Leben und Werke']}})),
    ...books.writers.filter(w=>w.portrait).map(w=>({id:'writer-'+w.id,group:'writer',age:w.hall,name:w.name,image:`./writers/people/${w.id}.webp`,credit:credit(w.portrait[1],books.licences[w.portrait[2]]?.[0]),
      after:{text:w.short,to:links.writers+'?writer='+w.id,go:['Life and books','Leben und Bücher']}}))
  ]
  const groups=[...new Set(faces.map(f=>f.group))].map(id=>({id,all:faces.filter(f=>f.group===id)}))
  // Each kind of thing has its own question and its own wrong answers.
  const things=[
    {id:'ship',ask:['Which ship is this?','Welches Schiff ist das?'],look:'drawing',
      // Sister ships look alike. They were built within a few years.
      fits:(a,b)=>Math.abs(a.year-b.year)>4,
      all:startShipDetails.map(([id,name,year])=>({id,name:[name,name],year,image:`./ships/${id}/cover.webp`,after:{title:[`${name}, ${year}`,`${name}, ${year}`],to:links.ships+'?special='+id,go:['Look inside','Hineinsehen']}}))},
    {id:'machine',ask:['Which machine is this?','Welche Maschine ist das?'],look:'drawing',
      // One that runs on steam would be a right answer beside another.
      fits:(a,b)=>!(a.steam&&b.steam),
      all:engines.map(({id,year,picture,kind})=>({id,name:kind,year,steam:/newcomen|watt|rocket|hammer|turbine/.test(id),image:picture,after:{title:[`${kind[0]}, ${year}`,`${kind[1]}, ${year}`],to:links.history+'?specials='+id,go:['Watch it run','In Bewegung sehen']}}))},
    {id:'city',ask:['Which city is this?','Welche Stadt ist das?'],look:'scene',
      all:startCities.map(([to,image,,name,text])=>({id:image,name,image:`./start/${image}.webp`,after:{text,to,go:['Fly over it in 3D','In 3D überfliegen']}}))},
    {id:'place',ask:['Which place is this?','Welcher Ort ist das?'],look:'scene',
      // Wrong answers of the same sort: a Maya city beside Maya cities. The view of Berlin shows the Reichstag as well.
      fits:(a,b)=>a.list===b.list,
      all:sorts.flatMap(list=>castles3d.filter(c=>c.list===list&&c.id!=='berlin')).map(c=>({id:c.id,name:c.name,list:c.list,note:c.place,image:c.picture,after:castleAfter(c)}))}
  ]

  const make={
    castle,
    where(from){
      const e=draw(placed,from,'where'),seed=seedOf(from,'where')
      // Near enough for a map on which the coasts can be told apart, and never two at one place.
      const near=placed.filter(x=>distance(x.at,e.at)<4500)
      const fits=(a,b)=>distance(a.at,b.at)>450,enough=choices(e,near,seed,fits)
      const [all,right]=enough[0].length>3?enough:choices(e,placed,seed,fits)
      return {id:e.id,kind:'where',ask:['Where did it happen?','Wo geschah es?'],title:e.name,place:yearText(e.year,e.about),points:all.map(x=>x.at),options:all.map(x=>({name:x.place})),right,after:e.after}
    },
    when(from){
      const e=draw(dated,from,'when'),seed=seedOf(from,'when'),at=hash(seed+'at')%4
      // The older, the wider apart.
      const step=Math.max(8,(2026-e.year)*.11)
      let years
      for(let turn=0;!years;turn++){
        // Late events have no room for three later years.
        const own=Math.max(at,e.year+(3-at)*step*1.3>2024?Math.ceil(3-(2024-e.year)/(step*1.3)):0)
        const tries=[0,1,2,3].map(i=>i===own?e.year:Math.round(e.year+(i-own)*step*(.8+hash(seed+turn+i)%1000/2000)))
        // Round where the true year is round, or it would stand out.
        const round=[100,50,10].find(n=>e.year%n===0&&n<step*.7)||1
        const even=tries.map(y=>y===e.year?y:Math.round(y/round)*round)
        if(even.every((y,i)=>y!==0&&y<2026&&(!i||y>even[i-1])))years=even
      }
      return {id:e.id,kind:'when',ask:['When was it?','Wann war das?'],title:e.name,place:e.place,image:e.image,look:'table',at:e.at,options:years.map(y=>({name:yearText(y,e.about)})),right:years.indexOf(e.year),after:e.after}
    },
    art(from){
      const w=draw(paintings,from,'art'),by=artists.find(a=>a.id===w.by),seed=seedOf(from,'art')
      const same=choices(by,artists.filter(a=>a.period===by.period),seed),[all,right]=same[0].length>3?same:choices(by,artists,seed)
      return {id:w.id,kind:'art',ask:['Who painted this?','Wer hat das gemalt?'],image:`./art/works/${w.id}-s.webp`,large:`./art/works/${w.id}.webp`,size:w.s,look:'painting',options:all.map(a=>({name:a.name})),right,
        after:{title:[`${w.n[0]}, ${yearText(w.y,w.ca)[0]}`,`${w.n[1]}, ${yearText(w.y,w.ca)[1]}`],text:w.t,to:links.art+'?work='+w.id,go:['See it in the museum','Im Museum ansehen'],credit:ofArt(w.p,art.licences)}}
    },
    thing(from){
      const thing=draw(things,{...from,seen:undefined},'things'),x=draw(thing.all,from,thing.id),[all,right]=choices(x,thing.all,seedOf(from,thing.id),thing.fits)
      return {id:x.id,kind:'thing',ask:thing.ask,image:x.image,look:thing.look,options:all.map(({name,note})=>({name,note})),right,after:x.after}
    },
    face(from){
      const {id:group,all:peers}=draw(groups,{...from,seen:undefined},'faces'),f=draw(peers,from,'face')
      const seed=seedOf(from,'face'),same=choices(f,peers.filter(x=>x.age===f.age),seed),[all,right]=same[0].length>3?same:choices(f,peers,seed)
      const world={artist:['art','Kunst'],musician:['music','Musik'],writer:['books','Bücher']}[group]
      const ask=[`Who is this, from the world of ${world[0]}?`,`Wer ist das, aus der Welt der ${world[1]}?`]
      return {id:f.id,kind:'face',ask,image:f.image,look:'face',options:all.map(x=>({name:x.name})),right,after:{...f.after,credit:f.credit}}
    },
    order(from){
      const start=draw(events,from,'order'),seed=seedOf(from,'order'),apart=(a,b)=>Math.abs(a.year-b.year)>=Math.max(12,(2026-Math.max(a.year,b.year))*.06)
      const [items]=choices(start,events,seed,apart)
      return {id:start.id,kind:'order',ask:['Put them in order, the earliest first','Bringen Sie sie in die richtige Reihenfolge, das Früheste zuerst'],
        items:items.map(e=>({name:e.name,place:e.place,when:yearText(e.year,e.about),to:eventAfter(e).to})),right:items.map((e,i)=>[e.year,i]).sort((a,b)=>a[0]-b[0]).map(([,i])=>i)}
    }
  }
  return {
    /** The seven questions of a day, the same for everyone. day: see dayNumber. */
    daily:day=>kinds.map(({id})=>make[id]({day})),
    /** A question to practise with. kind: one of kinds, or nothing for any. seen: a Set of ids that it fills itself. */
    any(kind,seen,seed=String(Math.random())){
      const q=make[kind||kinds[hash(seed+'kind')%kinds.length].id]({seed,seen})
      seen.add(q.id)
      return q
    }
  }
}
/** Whether an answer is right: the index of an option, or for order the list of indices. */
export const isRight=(q,answer)=>q.kind==='order'?q.right.every((x,i)=>x===answer[i]):answer===q.right
