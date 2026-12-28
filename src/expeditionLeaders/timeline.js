import {button,make,of,t} from '../biology/parts.js'
import {kinds} from './charts.js'

// All journeys as circles, one lane for each way of travel, from the first to the last year. A period is as wide as it holds journeys, since most lie after 1400.
const svg=(tag,attributes)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attributes))el.setAttribute(k,v);return el}

/** Places circles side by side without overlap, each as near to the middle of its lane as it can be. spots: [{x,r}] get y, and the lane its height. */
export function swarm(spots,gap=1){
  const placed=[]
  for(const s of spots.toSorted((a,b)=>b.r-a.r)){
    const near=placed.filter(p=>Math.abs(p.x-s.x)<p.r+s.r+gap),tries=[0]
    for(const p of near){const reach=p.r+s.r+gap,h=Math.sqrt(reach*reach-(p.x-s.x)**2);tries.push(p.y+h,p.y-h)}
    s.y=tries.sort((a,b)=>Math.abs(a)-Math.abs(b)).find(y=>near.every(p=>(p.x-s.x)**2+(p.y-y)**2>=(p.r+s.r+gap)**2-.01))
    placed.push(s)
  }
  return {up:Math.max(...placed.map(p=>p.r-p.y)),down:Math.max(...placed.map(p=>p.r+p.y))}
}
/** The x of a year, and where each period starts. */
export function scale(periods,from,to,even=.75){
  const weights=periods.map(p=>Math.max(8,p.rows.length)**even),sum=weights.reduce((a,b)=>a+b),starts=[]
  let x=from
  for(const w of weights){starts.push(x);x+=w/sum*(to-from)}
  // The oldest period begins with its first journey, the newest ends with its last.
  const years=periods.map((p,i)=>i?+p.names[0].match(/\d{3,4}/)[0]:Math.min(...p.rows.map(r=>r.year))),last=Math.max(...periods.at(-1).rows.map(r=>r.year))
  return {starts,at(year){
    const i=Math.max(0,years.findLastIndex(y=>y<=year)),end=years[i+1]??last+1,right=starts[i+1]??to
    return starts[i]+(year-years[i])/(end-years[i])*(right-starts[i])
  }}
}

export function timeline({rows,periods,km,state,watch,open,words,portrait,wall}){
  const box=make('div','elSwarm'),picture=svg('svg',{role:'group',tabindex:0}),card=make('div','elPicked')
  picture.setAttribute('aria-label',t('Time line of all journeys. The arrow keys lead from one to the next, Enter opens it.','Zeitachse aller Reisen. Die Pfeiltasten führen von einer zur nächsten, Enter öffnet sie.'))
  const ids=Object.keys(kinds),sorted=rows.toSorted((a,b)=>a.year-b.year)
  let spots=[],chosen=rows.find(r=>r.id===state.seen)||rows.find(r=>r.id==='endeavour')||sorted[0],width=0
  card.setAttribute('aria-live','polite')

  function pick(row,again){
    if(row===chosen&&!again)return
    chosen=row;state.seen=row.id
    const {name,title,note}=words(row),el=button('',open(row.id),make('span','elThumb',portrait(row)),make('span','',make('strong','',name),make('span','',title),make('small','',note)))
    el.style.cssText=`--wall:${wall(row)};--mark:var(--${row.kind})`
    card.replaceChildren(el)
    mark()
  }
  function mark(){
    picture.querySelector('.picked')?.classList.remove('picked')
    const own=spots.find(s=>s.row===chosen)
    own?.el.classList.add('picked')
  }
  function paint(){
    const w=box.clientWidth
    if(!w||w===width)return
    width=w
    const phone=w<620,most=phone?10:19,far=Math.max(...rows.map(km)),{starts,at}=scale(periods,most*.6,w-most*.8,phone?.5:.75)
    spots=rows.map(row=>({row,x:at(row.year),r:Math.max(phone?2.1:3,Math.sqrt(km(row)/far)*most)}))
    const marks=svg('g',{}),grid=svg('g',{class:'elAges'})
    let y=phone?40:46
    const lanes=ids.map(id=>{
      const own=spots.filter(s=>s.row.kind===id),{up,down}=swarm(own),label=svg('text',{x:0,y:y+13,class:'elLane'})
      const top=y+24+up
      label.textContent=of(kinds[id])+' · '+own.length
      for(const s of own)s.y+=top
      y=top+down+(phone?12:18)
      return label
    })
    const height=Math.ceil(y)
    periods.forEach((p,i)=>{
      const x=Math.round(i?starts[i]:0)+.5,year=svg('text',{x:x+(i?5:0),y:13}),n=svg('text',{x:x+(i?5:0),y:29,class:'elMany'})
      year.textContent=p.short;n.textContent=p.rows.length
      if(i)grid.append(svg('line',{x1:x,x2:x,y1:0,y2:height}))
      grid.append(year,n)
    })
    for(const s of spots){s.el=svg('circle',{cx:s.x.toFixed(1),cy:s.y.toFixed(1),r:s.r.toFixed(1),fill:`var(--${s.row.kind})`});marks.append(s.el)}
    picture.setAttribute('viewBox',`0 0 ${w} ${height}`);picture.style.height=height+'px'
    picture.replaceChildren(grid,marks,...lanes)
    mark()
  }
  // The nearest circle counts, as the small ones are hard to hit.
  const nearest=e=>{
    const frame=picture.getBoundingClientRect(),x=e.clientX-frame.left,y=e.clientY-frame.top
    let best,close=26
    for(const s of spots){const d=Math.hypot(s.x-x,s.y-y)-s.r;if(d<close){close=d;best=s}}
    return best?.row
  }
  picture.onpointermove=e=>{if(e.pointerType==='touch')return;const row=nearest(e);picture.style.cursor=row?'pointer':'';if(row)pick(row)}
  let touch=false
  picture.onpointerdown=e=>{touch=e.pointerType==='touch'}
  // A finger covers the circle, so a tap only shows whose it is.
  picture.onclick=e=>{const row=nearest(e);if(!row)return;pick(row);if(!touch)open(row.id)()}
  picture.onkeydown=e=>{
    const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]
    if(step){e.preventDefault();pick(sorted[Math.min(sorted.length-1,Math.max(0,sorted.indexOf(chosen)+step))])}
    else if(e.key==='Enter')open(chosen.id)()
  }
  box.append(picture)
  watch(box,paint)
  pick(chosen,true)
  return [card,box]
}
