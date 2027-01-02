import {geoDistance} from 'd3-geo'
import {createElement,ArrowRight,Play} from 'lucide'
import {language} from './i18n.js'
import {explorer} from './explorers.js'
import {begin,read,slim,vectors} from './vectorMap.js'

// What a click or tap on a route opens. While a map draws, it adds a mark for each route to view.marks
// through tappable() in vectorMap.js:
//   about  what the card says, one lasting object for each route:
//            names, dates  English and German. dates or years, first and last
//            colour, points (longitudes and latitudes in turn), and what else is known: kind as in kinds below,
//            side and campaign as names, stops as [file,campaign,number] in public/stops, people,
//            text for further words, told for the words that mark a route known from stories alone, expedition for its id in Discovering the World
//   lines  its shapes, trace its line on the screen, or box the space of its name
//   theme  the map that it belongs to, from view.theme
//   quiet  true for a network without names. It only counts where there is nothing else
//   pick   in place of about, for networks of thousands of roads: gives what the card says about one of its lines
const t=(en,de)=>language==='de'?de:en
const pick=names=>names[Number(language==='de')]
const kinds={a:['Advance','Vormarsch'],r:['Retreat','Rückzug'],j:['Journey or trade','Reise oder Handel'],d:['Deportation','Deportation'],s:['By sea','Zur See'],l:['By air','Aus der Luft'],f:['Front','Front'],t:['Trade route','Handelsroute'],e:['Transport of enslaved people','Transport versklavter Menschen'],o:['Road','Straße'],b:['Railway','Eisenbahn'],x:['Expedition','Expedition']}
const year=y=>Math.abs(y)+(y<0?t(' BCE',' v. Chr.'):'')
export const spanText=([from,to])=>from===to?year(from):(from<0&&to<0?-from:year(from))+'–'+year(to)+(from<0&&to>0?t(' CE',' n. Chr.'):'')

function toSegment(x,y,ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay,k=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)))
  return Math.hypot(x-ax-k*dx,y-ay-k*dy)
}
// The routes within reach of a point on the screen, nearest first. One that is clearly nearer than the rest
// comes alone.
export function nearby(marks,view,x,y,reach){
  if(!marks.length)return []
  const {place,seen}=begin(null,view),at=[0,0,0],found=new Map(),quiet=new Map()
  function distance({lines,trace,box}){
    if(box)return [x>=box[0]&&x<=box[2]&&y>=box[1]&&y<=box[3]?0:Infinity]
    let best=Infinity,line
    if(trace)for(let i=1;i<trace.length;i++)best=Math.min(best,toSegment(x,y,...trace[i-1],...trace[i]))
    else for(const item of lines)if(seen(item)){
      const v=vectors(item,view.globe),turn=place.turn?.(item)
      let ax,ay,open=false
      for(let i=0;i<v.length;i+=3){
        place(v,i,at,turn)
        const [bx,by,front]=at
        // A mark of a single point has no line.
        const near=front>0?open?toSegment(x,y,ax,ay,bx,by):v.length===3?Math.hypot(x-bx,y-by):Infinity:Infinity
        if(near<best){best=near;line=item}
        ax=bx;ay=by;open=front>0
      }
    }
    return [best,line]
  }
  for(const mark of marks){
    const [near,line]=distance(mark),into=mark.quiet?quiet:found
    if(near>reach)continue
    const about=mark.about||mark.pick(line)
    if(near<(into.get(about)?.near??Infinity))into.set(about,{about,theme:mark.theme||about.theme,near})
  }
  // Several maps can draw the same campaign or expedition.
  const names=new Set(),all=[...(found.size?found:quiet).values()].sort((a,b)=>a.near-b.near)
    .filter(({about:{names:[name],dates,years}})=>{const key=name+(dates?.[0]||years);return !names.has(key)&&names.add(key)})
  return all[1]&&all[1].near-all[0].near>reach/2?all.slice(0,1):all
}
// Marks the chosen route on the map.
export function highlight(ctx,view,marks,about){
  // It stays stronger than the others, so that it stands out from afar too.
  const {size,seen,line}=begin(ctx,view),less=Math.sqrt(slim(size,3))
  ctx.save()
  ctx.lineJoin=ctx.lineCap='round'
  ctx.setLineDash([])
  ctx.beginPath()
  if(about.item&&seen(about.item))line(about.item,true)
  for(const mark of marks)if(mark.about&&(mark.about===about||about.expedition&&mark.about.expedition===about.expedition)&&!mark.box&&!mark.quiet){
    if(mark.trace)mark.trace.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
    else for(const item of mark.lines)if(seen(item))line(item,true)
  }
  ctx.globalAlpha=.6;ctx.strokeStyle='#ffc93c';ctx.lineWidth=10*less;ctx.stroke()
  ctx.globalAlpha=1;ctx.strokeStyle=about.colour;ctx.lineWidth=3*less;ctx.stroke()
  ctx.restore()
}

// The years in a text such as "April–June 1796", "1805–06" or "87 BCE", as far as they lie in the given span.
export function yearsIn(text,[from,to]){
  const sign=text.includes('BCE')?-1:1,found=[]
  for(const [,first,second] of text.replace(/\d+(st|nd|rd|th)\b/g,'').matchAll(/(\d+)(?:[–-](\d+))?/g)){
    found.push(sign*first)
    if(second)found.push(sign*(first.length>second.length&&sign>0?first.slice(0,-second.length)+second:second))
  }
  const years=found.filter(y=>y>=from&&y<=to)
  return years.length?[Math.min(...years),Math.max(...years)]:[from,to]
}
export function kilometres(points){
  let sum=0
  for(let i=2;i<points.length;i+=2)sum+=geoDistance([points[i-2],points[i-1]],[points[i],points[i+1]])
  return sum*6371
}
// The most important dated events beside a route, in order of time. A route in use for a long time has none,
// because most of what happened near it then has nothing to do with it.
const MOST=8,LONG=40
export function eventsAlong(rows,points,[from,to]){
  if(to-from>LONG)return []
  const wide=Math.max(.12,Math.min(.8,kilometres(points)/111*.04)),found=[]
  for(const row of rows){
    if(row[0]<from||row[0]>to||row[3]==='d'||row[2].includes('9')||row[2]==='œ')continue
    const [lon,lat]=[row[5],row[6]],flat=Math.cos(lat*Math.PI/180)
    // Longitudes of a route can continue beyond the date line.
    const near=[-360,0,360].some(turn=>{
      for(let i=2;i<points.length;i+=2)if(toSegment(0,0,(points[i-2]-lon-turn)*flat,points[i-1]-lat,(points[i]-lon-turn)*flat,points[i+1]-lat)<wide)return true
      return false
    })
    if(near)found.push(row)
  }
  return found.sort((a,b)=>b[4]-a[4]).slice(0,MOST).sort((a,b)=>a[0]-b[0])
}

// Fills the card of one route.
//   events()    promise of the rows of all events, and choose(row) opens one
//   row(b,row)  fills a button for an event
//   details(id) promise of {stops:[{name,date}],source,credit} of an expedition. follow(id) and open(id) play it
//               and show it in Discovering the World
//   region(id)  opens the region of a map, if that is not the one in use
// The ships of a squadron as words, those of the register as links to their pages there.
function crewList({count,ships},make){
  const n=Math.max(count,ships.length),list=make('p'),named=ships.filter(([name])=>name)
  named.forEach(([name,guns,id],i)=>{
    const ship=make(id?'a':'span',guns>0?name+' '+guns:name)
    if(id)ship.href='#ships?ship='+id
    list.append(i?', ':'',ship)
  })
  if(named.length&&n>named.length)list.append(t(` and ${n-named.length} more whose names this map does not know`,` und ${n-named.length} weitere, deren Namen diese Karte nicht kennt`))
  return [make('div',!ships.length||ships.some(([,guns])=>guns>0)?n===1?t('1 ship, with her guns','1 Schiff, mit Zahl der Geschütze'):t(n+' ships, with their guns',n+' Schiffe, mit Zahl der Geschütze'):n===1?t('1 ship','1 Schiff'):t(n+' ships',n+' Schiffe'),'atlasHeading'),...named.length?[list]:[]]
}
export async function routeCard(section,{about,theme},{events,choose,row,details,follow,open,region}){
  const make=(tag,text='',name='')=>Object.assign(document.createElement(tag),{textContent:text,className:name})
  const {names,dates,years,kind,side,campaign,people,text,stops,expedition,points,colour,told}=about
  const when=dates?pick(dates):years?spanText(years):''
  section.style.setProperty('--tone',colour)
  section.append(make('small',[when,side&&pick(side),kind&&pick(kinds[kind])].filter(Boolean).join(' · ')),make('h2',pick(names)))
  const facts=[people,campaign&&pick(campaign)!==pick(names)&&pick(campaign),text&&pick(text)].filter(Boolean)
  if(told)section.append(make('p',pick(told),'sagaNote'))
  if(points&&kind!=='f'){
    const long=kilometres(points),step=10**Math.max(0,Math.floor(Math.log10(long||1))-1)
    if(long>=1)facts.push(t('about ','etwa ')+(Math.round(long/step)*step).toLocaleString(language)+t(' km along the drawn line',' km entlang der gezeichneten Linie'))
  }
  if(facts.length)section.append(make('p',facts.join(' · ')))
  const halts=make('div','','routeStops'),beside=make('div','','routeEvents'),links=make('div','','tripLinks')
  if(about.crew)section.append(...crewList(about.crew,make))
  section.append(...expedition?[links,explorer(expedition),halts,beside]:[halts,beside,links])
  const heading=text=>make('div',text,'atlasHeading')
  const link=(words,where,href,run)=>{
    const a=make('a',words,'openRoute'),place=make('small',where)
    place.append(createElement(ArrowRight))
    a.href=href
    if(run)a.onclick=e=>{e.preventDefault();run()}
    else{a.target='_blank';a.rel='noopener'}
    a.append(place)
    links.append(a)
  }
  if(expedition){
    if(follow){
      const play=make('button',t('Follow the journey','Reise verfolgen'),'followRoute')
      play.prepend(createElement(Play))
      play.onclick=()=>follow(expedition)
      links.append(play)
    }
    if(open)link(t('All stops','Alle Stationen'),'Discovering the World','#forster?route='+expedition,()=>open(expedition))
  }
  if(theme?.area&&region)link(pick(theme.area.name),t('Open this theme','Dieses Thema öffnen'),'#history',()=>region(theme.area.id))
  if(theme?.source&&!expedition)link(t('Sources','Quellen'),theme.credit||'Orbiseum',theme.source)
  links.hidden=!links.childElementCount
  try{
    if(expedition&&details){
      const found=await details(expedition)
      if(!section.isConnected||!found)return
      const list=make('ol')
      list.append(...found.stops.map(({name,date,choose:go})=>{
        const li=make('li'),stop=make(go?'button':'span',name)
        if(go)stop.onclick=go
        li.append(make('time',date),stop)
        return li
      }))
      halts.append(heading(t('Stops','Stationen')+' · '+found.stops.length),list)
      if(found.source){
        const a=make('a',(found.credit?found.credit+' · ':'')+t('Source ↗︎','Quelle ↗︎'))
        a.href=found.source;a.target='_blank';a.rel='noopener'
        halts.append(a)
      }
      return
    }
    const rows=events?await events():[]
    if(stops){
      const [file,id,number]=stops,german=language==='de'&&new Map(rows.map(r=>[r[7].split(' · ')[0],r[8].split(' · ')[0]]))
      const found=((await read('stops/'+file).catch(()=>({})))[id]?.[number]||[]).map(name=>german?german.get(name)||(/^[a-z]/.test(name)?'':name):name).filter(Boolean)
      if(section.isConnected&&found.length)halts.append(heading(t('Route','Verlauf')),make('p',found.join(' – ')))
    }
    if(!points||!years||!section.isConnected)return
    // Beside a proven route stand proven events only.
    const near=eventsAlong(told?rows:rows.filter(r=>r[3]!=='t'),points,dates?yearsIn(dates[0],years):years)
    if(near.length)beside.append(heading(t('Events of that time along the route','Ereignisse dieser Zeit an der Route')),...near.map(item=>{
      const b=make('button')
      row(b,item)
      b.onclick=()=>choose(item)
      return b
    }))
  }catch(error){console.error(error)}
}
