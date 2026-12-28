import {createElement,ArrowUpRight,Box,Landmark,LayoutGrid,Map as MapIcon,Maximize,Minus,Plus} from 'lucide'
import {button,make,of,t} from '../biology/parts.js'
import {planSure,sureMark} from '../certainty.js'
import {enlargeable} from '../enlarge.js'
import {links,openLink} from '../links.js'
import {inner,openPart,stands,withParts} from '../plans.js'
import {read,records} from '../records.js'
import {spanText} from '../routeCard.js'
import {stagesOf} from '../stages.js'
import {around,extent,metric,scaled,sheet} from './drawing.js'

// The page of one site: its ground plan in every stage, with what each part was, and what happened there.
const dated=year=>year<0?-year+t(' BCE',' v. Chr.'):year<1000?year+t(' CE',' n. Chr.'):String(year)
const icon=createElement,most=8
const escaped=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt()};`)
/** The events within the frame of a plan, the weightiest ones, in order of time. */
export async function eventsAt({box:[w,s,e,n],span:[from,to]}){
  const by=.004,found=(await records()).filter(r=>r[5]>w-by&&r[5]<e+by&&r[6]>s-by&&r[6]<n+by&&r[0]>=from-300&&r[0]<=to)
  // What was dug, built and fought here says more than who was born here.
  const weight=r=>r[4]+(r[2].includes('ű')?2:0)-(r[3]==='D'||r[3]==='L'?1:0)
  const chosen=found.toSorted((a,b)=>weight(b)-weight(a)).slice(0,most).sort((a,b)=>a[0]-b[0])
  return Promise.all(chosen.map(async row=>{
    const [en,de,url,source]=(await read('notes-'+row.note[0]))[row.note[1]]
    return {row,text:[en,de],url,source}
  }))
}
/** visit(id) opens another site, home() the halls. Returns the element, dispose(), and redraw() for a new size. */
export function sitePage(site,hall,{visit,home}){
  const {plan}=site,ids=hall.sites.map(s=>s.id),here=ids.indexOf(site.id)
  const view=make('div','seSheet'),strip=make('div','seStages'),told=make('div','seTold'),zoom=make('div','seZoom'),list=make('div','seParts'),happened=make('div','seEvents'),mark=make('p','seSure')
  let live=true,parts=[],unit,stages=[],at=0,year=plan.usual,whole,box,chosen=null
  view.textContent=t('The plan is being drawn…','Der Plan wird gezeichnet…')
  told.setAttribute('role','status')
  const size=()=>[Math.max(300,view.clientWidth),Math.max(240,view.clientHeight)]
  const named=()=>parts.map((p,i)=>({...p,i})).filter(p=>p.row[5]&&stands(p.row,year)).sort((a,b)=>a.rank-b.rank||(b.row[9]||0)-(a.row[9]||0))
  /** Where a part lies in the metres of the sheet: middle and half its width. */
  const place=({areas,lines,at})=>{
    let w=Infinity,e=-Infinity,n=Infinity,s=-Infinity
    for(const points of [...areas,...lines])for(let i=0;i<points.length;i+=2){w=Math.min(w,points[i]);e=Math.max(e,points[i]);n=Math.min(n,points[i+1]);s=Math.max(s,points[i+1])}
    return Number.isFinite(w)?{x:(w+e)/2,y:(n+s)/2,half:Math.max(e-w,s-n)/2}:at.every(Number.isFinite)?{x:at[0],y:at[1],half:0}:null
  }
  /** Names of the main parts, as many as find room. The chosen one comes first. */
  function names(W,H){
    const {metre,mx,my,cy}=scaled(box,W,H),taken=[],lang=t(5,6)
    let out=''
    const all=named(),first=all.find(p=>p.i===chosen)
    for(const p of [...first?[first]:[],...all.filter(p=>p!==first)]){
      const spot=place(p),text=p.row[lang]
      if(!spot||taken.length>13&&p!==first)continue
      const x=(spot.x-mx)*metre+W/2,big=spot.half*metre>70,y=(spot.y-my)*metre+cy+(big?4:Math.min(spot.half*metre,30)+13),half=text.length*3.3+5
      const b=[x-half,y-12,x+half,y+4]
      if(b[0]<4||b[2]>W-4||b[1]<4||b[3]>H-32||taken.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]))continue
      taken.push(b)
      out+=`<text data-part="${p.i}" x="${x.toFixed(1)}" y="${y.toFixed(1)}"${p===first?' class="on"':''}>${escaped(text)}</text>`
    }
    return out
  }
  function draw(){
    if(!parts.length)return
    const [W,H]=size()
    view.innerHTML=sheet(parts,{box,year,W,H,live:true,over:names(W,H)})
    const svg=view.firstChild
    svg.setAttribute('role','img')
    svg.setAttribute('aria-label',t(`Ground plan of ${plan.name[0]}, ${dated(year)}`,`Grundriss von ${plan.name[1]}, ${dated(year)}`))
    if(chosen!==null)view.querySelector(`g[data-part="${chosen}"]`)?.classList.add('on')
  }
  function pick(i,near=false){
    chosen=i
    if(i===null){told.hidden=true;draw();return}
    const part=parts[i],{names:words,dates,text}=openPart(part.row,unit).about,spot=place(part)
    told.hidden=false
    told.replaceChildren(make('strong','',of(words)),make('small','',of(dates)),make('p','',of(text)))
    if(near&&spot){const far=Math.max(40,spot.half*2.6,(whole[2]-whole[0])*(spot.half?.08:.25));box=[spot.x-far,spot.y-far*.7,spot.x+far,spot.y+far*.7]}
    draw()
  }
  function go(index){
    at=index
    year=stages[at].year
    if(chosen!==null&&!stands(parts[chosen].row,year))chosen=null
    told.hidden=chosen===null
    drawStages();drawParts();draw()
  }
  function drawStages(){
    strip.hidden=stages.length<2
    strip.setAttribute('role','group');strip.setAttribute('aria-label',t('Stages of the site','Phasen der Stätte'))
    strip.replaceChildren(...stages.map((s,i)=>{const b=button('',()=>go(i),make('b','',dated(s.year)));b.setAttribute('aria-pressed',String(i===at));return b}))
    const on=strip.children[at]
    if(on)strip.scrollLeft=on.offsetLeft-strip.offsetLeft-(strip.clientWidth-on.offsetWidth)/2
  }
  /** What stands in this stage. What it adds is marked. */
  function drawParts(){
    const now=named(),before=stages[at]?.since??null,once=[...new Map(now.map(p=>[p.row[5],p]).reverse()).values()].reverse()
    const sure=planSure(parts.filter(p=>stands(p.row,year)&&p.kind!=='R'&&!inner(p.row)).map(p=>p.row[4]||0))
    mark.replaceChildren(...sure?[sureMark('plan',sure.level,sure.why)]:[],...plan.note?[make('small','',of(plan.note))]:[])
    list.replaceChildren(make('h3','',t(`On the plan, ${dated(year)}`,`Auf dem Plan, ${dated(year)}`)),
      once.length?make('div','seChips',...once.slice(0,40).map(p=>button(before!==null&&p.row[2]>before?'fresh':'',()=>pick(p.i,true),p.row[t(5,6)]))):make('p','',t('The plan names no part for this time.','Für diese Zeit nennt der Plan keinen Teil.')))
  }
  function scale(by){
    const x=(box[0]+box[2])/2,y=(box[1]+box[3])/2
    box=[x-(x-box[0])*by,y-(y-box[1])*by,x+(box[2]-x)*by,y+(box[3]-y)*by]
    draw()
  }
  for(const [sign,name,run] of [[Plus,['Closer','Näher heran'],()=>scale(.62)],[Minus,['Farther','Weiter weg'],()=>scale(1/.62)],[Maximize,['Whole site','Ganze Stätte'],()=>{box=whole;pick(null)}]]){
    const b=button('icon',()=>parts.length&&run(),icon(sign))
    b.title=of(name);b.setAttribute('aria-label',of(name))
    zoom.append(b)
  }
  // Drag moves the sheet, a tap tells what lies there.
  let held=null
  view.onpointerdown=e=>{if(parts.length&&e.isPrimary&&e.button===0){held={x:e.clientX,y:e.clientY,moved:false};view.setPointerCapture(e.pointerId)}}
  view.onpointermove=e=>{
    if(!held)return
    const x=e.clientX-held.x,y=e.clientY-held.y
    if(Math.hypot(x,y)>5)held.moved=true
    if(held.moved)view.firstChild.style.transform=`translate(${x}px,${y}px)`
  }
  view.onpointerup=e=>{
    if(!held)return
    const {x,y,moved}=held
    held=null
    if(moved){
      const {metre}=scaled(box,...size()),right=(e.clientX-x)/metre,down=(e.clientY-y)/metre
      box=[box[0]-right,box[1]-down,box[2]-right,box[3]-down]
      return draw()
    }
    const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-part]')
    pick(hit?+hit.dataset.part:null)
  }
  view.onpointercancel=()=>{held=null;draw()}

  withParts(plan).then(data=>{
    if(!live)return
    unit=data.unit
    parts=metric(data)
    whole=box=site.at?around(site.at,plan.view):extent(parts.filter(p=>stands(p.row,year)),plan.view[2])
    stages=stagesOf(data)
    at=Math.max(0,stages.findLastIndex(s=>s.first<=plan.usual))
    // The plan opens in its usual year, so its stage carries that one.
    if(stages[at])stages[at]={...stages[at],year:plan.usual}
    drawStages();drawParts();draw()
  }).catch(e=>{console.warn(e);if(live)view.textContent=t('The plan could not be loaded.','Der Plan konnte nicht geladen werden.')})
  eventsAt(plan).then(events=>{
    if(!live||!events.length)return
    happened.append(make('h3','',t('What happened here','Was hier geschah')),make('ol','',...events.map(({row,text,url,source})=>make('li','',make('small','',dated(row[0])),make('strong','',row[t(9,10)]),make('p','',of(text)),
      make('div','seSource',Object.assign(make('a','',source||new URL(url).hostname.replace(/^www\./,''),icon(ArrowUpRight)),{href:url,target:'_blank',rel:'noopener'}),button('',()=>openLink('#history?event='+encodeURIComponent(row[0]+' '+row[9])),t('On the map','Auf der Karte')))))))
  }).catch(console.warn)

  const next=[...hall.sites.slice(here+1),...hall.sites.slice(0,here)].slice(0,4),{model}=site
  const words=make('article','sePage',make('p','seKicker',of(site.land)),make('h2','',of(plan.name)),make('p','seLead',of(site.about)),mark,
    make('div','seWays',model&&button('main',()=>openLink(model.link),icon(Box),t('Walk around it in 3D','In 3D umhergehen')),button('',()=>openLink(`${links.history}?area=${site.area||'ű'}&plan=${site.id}`),icon(MapIcon),t('On the map','Auf der Karte'))),
    model&&button('seModel',()=>openLink(model.link),Object.assign(new Image(960,600),{src:model.picture,alt:'',loading:'lazy',decoding:'async'}),make('span','',make('strong','',of(model.name)),spanText(model.years))),
    list,site.old.length>0&&make('div','seOld',make('h3','',t('Old plans and views','Alte Pläne und Ansichten')),...site.old.map(o=>make('figure','',enlargeable(Object.assign(new Image(),{src:`./plans/sheets/${o.file}-small.avif`,alt:`${of(o.title)}, ${of(o.year)}`,loading:'lazy'}),`./plans/sheets/${o.file}.avif`),
      make('figcaption','',`${of(o.title)}, ${of(o.year)} · `,Object.assign(make('a','',o.credit),{href:o.link,target:'_blank',rel:'noopener'}))))),
    happened,
    next.length&&make('h3','',t('Next in this hall','Als Nächstes in diesem Saal')),
    next.length&&make('div','seNext',...next.map(s=>button('',()=>visit(s.id),Object.assign(new Image(640,480),{src:s.picture,alt:'',loading:'lazy',decoding:'async'}),make('strong','',of(s.name)),make('small','',of(s.land))))),
    make('div','seWays',button('',home,icon(Landmark),t(`Hall ${hall.number}: `,`Saal ${hall.number}: `)+of(hall.title)),button('',()=>home(''),icon(LayoutGrid),t('All halls','Alle Säle'))))
  told.hidden=true
  const el=make('div','seSite',make('div','seStand',view,zoom,told,strip),words),watch=new ResizeObserver(draw)
  el.style.setProperty('--wall',hall.wall)
  watch.observe(view)
  return {el,dispose(){live=false;watch.disconnect()}}
}
