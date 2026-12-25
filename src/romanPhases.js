import {language} from './i18n.js'
import {begin,read,shape,strength,veil} from './vectorMap.js'
import {outline} from './cover.js'
import {landYear} from './phoeniciaMap.js'

// The Roman state for any year from 91 BCE to 395 CE: provinces, client states, land held for a few
// years, and rival rulers in the civil wars. scripts/romephases.py builds the data.
const tints=['#c98a63','#8faa6c','#d6b85f','#7fa48f','#b78fa6']
const powers=['#b5543c','#7d8f3f','#c99a2e','#7a4f93','#2f7a75']
const ink={border:'#5d4034',edge:'#a02a1f',halo:'#fbf5e4',won:'#cf6a35'}
const first=-91,last=395
export function romanPhases(draw){
  let data,loading,detail,wanted=false,chosen,state=null,past=null,note
  const load=()=>loading??=read('rome/phases').then(d=>{
    data={
      units:d.units,rulers:d.rulers,founded:d.founded,
      areas:d.areas.map(rings=>rings.map(r=>shape(r,1000))),
      lines:d.lines.map(([a,b,...line])=>({a,b,...shape(line,1000)}))
    }
    draw()
  }).catch(()=>{loading=null})
  function refine(){
    if(wanted)return
    wanted=true
    read('rome/phases-detail').then(d=>{detail=d.areas.map(rings=>rings.map(r=>shape(r,10000)));draw()}).catch(()=>{})
  }
  const at=(rows,year)=>rows.filter(([from,to])=>from<=year&&year<=to)
  // Rulers of the last visible year, or else the division among most rulers that began in the visible years.
  function division([from,to]){
    const now=at(data.rulers,to)
    if(now.length||to-from>50)return now
    const starts=[...new Set(data.rulers.map(r=>r[0]))].filter(year=>year>=from&&year<=to)
    return starts.map(year=>data.rulers.filter(r=>r[0]===year)).reduce((most,next)=>next.length>most.length?next:most,[])
  }
  // Runs once for each change of the visible years.
  function choose([from,to]){
    const owner=new Map(),power=new Map(),shown=division([from,to])
    // A division counts for its own year, not for the end of the phase.
    const year=shown.length?Math.min(to,shown[0][1]):to
    const close=to-from<=160,before=close?new Set(at(data.units,from).filter(u=>u[2]==='r').flatMap(u=>u[7])):null
    const units=[]
    for(const [,,status,name,lon,lat,tint,areas,reach] of at(data.units,year)){
      const label=name.toUpperCase()
      // Several rows can describe parts of one province. The first gives the place of its name.
      let unit=units.find(u=>u.name===label&&u.status===status)
      if(!unit)units.push(unit={name:label,at:[lon,lat],status,tint,areas:[],reach:0})
      unit.reach=Math.max(unit.reach,reach)
      for(const a of areas){
        unit.areas.push(a)
        owner.set(a,unit)
      }
    }
    const rest=shown.find(r=>!r[5].length)
    for(const row of shown)for(const a of row[5])power.set(a,row)
    if(rest)for(const a of owner.keys())if(!power.has(a))power.set(a,rest)
    const fills=[]
    for(const unit of units){
      const group=new Map()
      if(unit.status==='o')continue
      for(const a of unit.areas){
        const ruler=power.get(a),won=unit.status==='r'&&before&&!before.has(a)
        const colour=ruler?powers[ruler[4]]:won?ink.won:tints[unit.tint],opacity=unit.status==='r'?ruler||won?.9:.5:ruler?.35:.2
        const id=colour+opacity
        if(!group.has(id))group.set(id,{colour,opacity,areas:[]})
        group.get(id).areas.push(a)
      }
      fills.push(...group.values())
    }
    // Land held only for a time: given up again within the chosen years or soon after.
    const lost=units.filter(u=>u.status==='o').flatMap(u=>u.areas)
    if(close)for(const u of data.units)if(u[2]!=='c'&&u[0]>from&&u[1]<to)lost.push(...u[7].filter(a=>!owner.has(a)&&!lost.includes(a)))
    const lines={border:[],edge:[],client:[],power:[]}
    for(const l of data.lines){
      const a=owner.get(l.a),b=owner.get(l.b)
      if(a===b)continue
      const x=a?.status==='r',y=b?.status==='r'
      if(x&&y)lines[power.get(l.a)===power.get(l.b)?'border':'power'].push(l)
      else if(x||y)lines.edge.push(l)
      else lines.client.push(l)
    }
    return {year,close,units,fills,lost,lines,founded:data.founded,rulers:shown,won:fills.some(f=>f.colour===ink.won)}
  }
  function pick(years){
    if(!years||years[1]<first||years[1]>last){
      // Before 91 BCE romanMap.js shows the lands of another map.
      const land=years&&years[1]<first?Math.min(landYear(years),-146):null
      if(chosen||land!==past){chosen=state=null;past=land;explain()}
      return null
    }
    load()
    if(!data)return null
    const next=years.join()
    if(next!==chosen){chosen=next;past=null;state=choose(years);explain()}
    return state
  }
  function base(ctx,view){
    const {size,seen,line,ring}=begin(ctx,view),fade=veil(size),alpha=view.alpha*fade,solid=strength(view.alpha),{fills,lost,lines}=state
    if(size>26)refine()
    const areas=size>26&&detail||data.areas
    function trace(list){
      const rings=list.flatMap(a=>areas[a]).filter(seen)
      if(!rings.length)return false
      ctx.beginPath()
      rings.forEach(ring)
      return true
    }
    for(const {colour,opacity,areas:list} of fills){
      if(!trace(list))continue
      ctx.globalAlpha=alpha*.3;ctx.fillStyle='#f6ecd2';ctx.fill('evenodd')
      ctx.globalAlpha=alpha*opacity;ctx.fillStyle=colour;ctx.fill('evenodd')
    }
    if(lost.length&&trace(lost)){
      ctx.globalAlpha=alpha*.4;ctx.fillStyle=ink.won;ctx.fill('evenodd')
      ctx.globalAlpha=solid*.8;ctx.strokeStyle=ink.edge;ctx.lineWidth=1.2;ctx.setLineDash([4,4]);ctx.stroke()
    }
    function stroke(items,colour,width,opacity,dash=[]){
      ctx.beginPath()
      for(const l of items)if(seen(l))line(l,!dash.length)
      ctx.globalAlpha=solid*opacity;ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.setLineDash(dash)
      ctx.stroke()
    }
    const thick=Math.min(2.2,1+Math.max(0,Math.log2(size/8))*.25)
    stroke(lines.client,ink.border,.9,.6,[2,3])
    stroke(lines.border,ink.halo,thick+1.8,.55)
    stroke(lines.border,ink.border,thick,.9,[7,3,1.5,3])
    stroke(lines.edge,ink.edge,thick+4,.22)
    stroke(lines.edge,ink.edge,thick,.9)
    stroke(lines.power,ink.halo,thick+4,.9)
    stroke(lines.power,ink.border,thick+.8,1)
    ctx.setLineDash([])
  }
  // The land that the map draws, in which it leads over other maps of these years, see cover.js.
  function cover(years,size){
    const now=pick(years)
    if(!now)return
    const fine=size>26&&detail?'fine':'rough'
    return outline((now.led??={})[fine]??=[...now.units.flatMap(u=>u.areas),...now.lost].flatMap(a=>(fine==='fine'?detail:data.areas)[a]))
  }
  // Year and colours of the territory, below the buttons for the phases.
  function key(host){
    host.querySelector('.atlasHeading').textContent=language==='de'?'Phasen':'Phases'
    note=document.createElement('div')
    note.className='campaignKey'
    host.append(note)
    explain()
  }
  function explain(){
    if(!note)return
    const german=language==='de',year=state?.year??past??200
    const when=german?Math.abs(year)+(year<0?' v. Chr.':' n. Chr.'):Math.abs(year)+(year<0?' BCE':' CE')
    const small=text=>Object.assign(document.createElement('small'),{textContent:text})
    note.replaceChildren(small((german?'Gebiet im Jahr ':'Territory in ')+when))
    if(!state)return
    const colours=state.rulers.map(r=>[powers[r[4]],r[german?3:2]])
    if(state.won)colours.push([ink.won,german?'In diesen Jahren gewonnen':'Gained in these years'])
    note.append(...colours.map(([tone,text])=>{
      const name=Object.assign(document.createElement('span'),{textContent:text})
      name.style.setProperty('--tone',tone)
      return name
    }))
    const parts=[
      state.units.some(u=>u.status==='c')&&(german?'Blass: verbündete oder abhängige Staaten.':'Pale: allied or client states.'),
      state.year>=297&&(german?'Farben: Diözesen, die Gruppen der Provinzen.':'Colours: dioceses, the groups of provinces.'),
      state.lost.length&&(german?'Gestrichelt: nur zeitweise gehalten.':'Dashed: held only for a time.')
    ].filter(Boolean)
    if(parts.length)note.append(small(parts.join(' ')))
  }
  return {pick,base,key,cover}
}
