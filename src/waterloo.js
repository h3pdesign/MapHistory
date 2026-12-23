import {language,t as tr,extraTexts,onLanguage,languageButton,translateTemplate} from './i18n.js'
import {periodMusic} from './periodMusic.js'
import {createElement,ArrowLeft,ChevronLeft,ChevronDown,ChevronRight,Play,Pause,RotateCcw,Swords,Music,Hand,X,Plus,Minus,Scan} from 'lucide'
import {mapDetail} from './mapDetail.js'
import {tonePicker,onTone} from './battles/tones.js'
import {demCredit} from './export.js'
import './waterloo.css'

// Play one battle of the Napoleonic theme. Data modules live in src/battles.
const number=n=>n==null?'—':typeof n==='string'?tr(n):n.toLocaleString(language)
function report([army,,name],{records,campaign}){
  const [code,leader,strength,losses,scope]=records[name]
  const split=Array.isArray(losses)
  const total=split?losses.reduce((a,b)=>a+b):losses
  if(!campaign){
    const known=(value,label,missing)=>value?tr(label)+' '+number(value):tr(missing)
    return {code,leader,strength:number(strength),loss:number(losses),
      figures:known(strength,'Strength','Strength unavailable'),
      lossText:known(losses,'Losses','Casualties unavailable')+(scope?'<br>'+tr(scope):'')}
  }
  const period=army===2?'18 June':'Campaign'
  const detail=split?'<br>'+losses.map((n,i)=>number(n)+' '+tr(['killed','wounded','missing'][i])).join(' · '):''
  const figures=(scope?tr(scope)+' · ':'')+(strength?number(strength)+' '+tr('campaign troops'):tr('Strength unavailable'))
  const lossText=total?tr(period)+' '+tr('casualties')+' '+number(total)+detail:tr('Casualties unavailable')
  return {code,leader,strength:number(strength),loss:number(total),figures,lossText}
}
// Keep the troop type legible beside the unit code when infantry forms square.
function unitGlyph(type,code){
  const insignia={
    Infantry:'',
    Cavalry:'<path d="M-19 6l12 -12M-6 -8v16"/>',
    Square:'<rect x="-18" y="-5" width="10" height="10" fill="none"/>',
    Artillery:'<path d="M-20 0h14"/><circle cx="-16" r="2"/><circle cx="-10" r="2"/>'
  }[type]
  return `<rect x="-21" y="-9" width="42" height="18" rx="2"/>
    <g stroke="white" stroke-width="1.6">${insignia}</g>
    <text x="${insignia?7:0}" y="4">${code}</text>`
}
// Waterloo ends at phase 13 for most routes. Later phases show direction arrows only.
const lastKey=unit=>unit[5]??13
function position(unit,t){
  const path=unit[3]
  if(t<0||t>lastKey(unit))return null
  const next=path.findIndex(([phase])=>phase>t)
  if(next===0)return null
  if(next<0)return path.at(-1).slice(1)
  const [a,x,y]=path[next-1],[b,u,v]=path[next]
  const k=(t-a)/(b-a)
  return [x+(u-x)*k,y+(v-y)*k]
}

// The new battles share one kind of plan and one way of registering it.
const planSources=({plan,links,notes})=>`
      <p>Selected formations, schematic movements and compressed time. Positions are interpreted from the accounts below and the printed plan. They are not measured. Symbols do not show troop strength.</p>
      ${notes.map(note=>`<p>${note}</p>`).join('')}
      <p>Accounts ·${links.map(([name,url])=>` <a target="_blank" rel="noopener" href="${url}">${name}</a>`).join(' ·')}</p>
      <p>Plan · A. K. Johnston, <a target="_blank" rel="noopener" href="https://www.davidrumsey.com/luna/servlet/detail/${plan.sheet}">Atlas to Alison’s History of Europe</a>, Edinburgh 1852. Scan © Cartography Associates, David Rumsey Map Collection.</p>
      <p>3D uses modern <a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noopener">Copernicus GLO-30</a> elevations. Modern lakes, quarries and embankments are included. Landmarks used for the fit: <b>${plan.landmarks}</b>. Average error: <b>${plan.rms}</b> m.</p>
      <p>DEM ${demCredit}</p>`
const totalsTable=({totals,colours})=>`<details class="battleTotals" open><summary>Forces and losses</summary>
      ${totals.map(([name,strength,losses],i)=>`<div><i style="background:${colours[i]}"></i><b>${name}</b><span>Strength</span><span>${strength}</span><span>Losses</span><span>${losses}</span></div>`).join('')}</details>`

export function createBattle(data,battles,choose){
  const {start,phases,armies,colours,units,places,clashes,sectors,joins,barrages}=data
  const height=data.plan.height
  const {date}=battles.find(b=>b.id===data.id)
  extraTexts({...data.de,[date[0]]:date[1]})
  const el=document.createElement('dialog')
  el.id='battle'
  el.classList.toggle('engraved',!data.campaign)
  el.setAttribute('aria-label',data.title)
  const icon=i=>createElement(i).outerHTML
  el.innerHTML=`
    <svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true">
      <filter id="plateInk" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">
        <feConvolveMatrix order="3" kernelMatrix="0 -0.5 0 -0.5 3 -0.5 0 -0.5 0" preserveAlpha="true"/>
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude="1.02" exponent="1.85" offset="0"/>
          <feFuncG type="gamma" amplitude="1.02" exponent="1.85" offset="0"/>
          <feFuncB type="gamma" amplitude="1.02" exponent="1.65" offset="0"/>
        </feComponentTransfer>
      </filter>
    </svg>
    <div class="battleTop"><button aria-label="All battles" title="All battles" id="backBattle">${icon(ArrowLeft)}</button>
      <h1><select id="battleChoice" aria-label="Battle">${battles.map(b=>`<option value="${b.id}"${b.id===data.id?' selected':''}>${b.year} · ${b.name[0]}</option>`).join('')}</select></h1><span>${date[0]}</span><div class="spacer"></div>
      <button id="battleMusic" ${data.music?'':'hidden'} aria-label="Music · The British Grenadiers" title="The British Grenadiers · US Army Strings" aria-pressed="false">${icon(Music)}</button>
      <button id="battleMode" aria-pressed="false">3D terrain</button>
      <button id="plateOnly" aria-pressed="false">Original map</button></div>
    <div class="field"><div class="battleInfo" hidden><button aria-label="Close troop details" hidden>${icon(X)}</button><div class="unitReport"></div></div></div>
    <div class="field reliefField" hidden>
      <div class="reliefTools">
        <label>Relief <select id="battleGain">${[1,4,8,12,16].map(n=>`<option${n===data.gain?' selected':''}>${n}</option>`).join('')}</select>×</label>
        <label><input id="battleContours" type="checkbox">Contours</label>
      </div>
      <div class="detailControls">
        <button aria-label="Zoom in">${icon(Plus)}</button>
        <button aria-label="Zoom out">${icon(Minus)}</button>
        <button aria-label="Reset terrain">${icon(Scan)}</button>
      </div>
    </div>
    <details class="battleLegend" ${matchMedia('(min-width:1100px) and (min-height:690px)').matches?'open':''}>
      <summary>Map legend <span class="keySwatches" aria-hidden="true">${colours.map(c=>`<i style="background:${c}"></i>`).join('')}</span>${icon(ChevronDown)}</summary>
      <div class="keyContent">
        <div class="armyKey">${armies.map((name,i)=>`<span><i style="background:${colours[i]}"></i>${name}</span>`).join('')}</div>
        <div class="battleKey">${data.samples.map(([type,code])=>`<span><svg class="glyph" viewBox="-22 -10 44 20" aria-hidden="true">${unitGlyph(type,code)}</svg>${type}</span>`).join('')}</div>
        <div class="actionKey">
          <label><input type="checkbox" id="showActions" checked>Show battle actions</label>
          <div class="battleKey">
            <span><b>➤</b>Moving</span><span><i></i>Engaging</span>
            <span><i class="shot"></i>Firing</span><span>${icon(Swords)}Fighting</span>
            <span><em></em>Gunfire</span><span><em class="trail"></em>Past route</span>
          </div>
        </div>
        <div class="keyHint"></div>
      </div>
    </details>
    <div class="battlePanel">
      <label class="markerPicker">Markers <select id="unitMode"><option>Activity</option><option>Commanders</option><option>Troops</option><option>Casualties</option></select></label>
      <div class="markerNote"></div>
      <p class="troopHint">Click a unit to keep its report open.</p>
      <div class="battleKicker">Battle phases · approximate times</div>
      <div class="phaseList">${phases.map(([time,name],i)=>`<button data-phase="${i}"><time>${time}</time>${name}</button>`).join('')}</div>
      ${data.totals?totalsTable(data):''}
      <details><summary>Sources and interpretation</summary>
      ${data.sources||planSources(data)}</details>
    </div>
    <div class="battlePlayer">
      <div class="transport"><button id="prevPhase" aria-label="Previous phase">${icon(ChevronLeft)}</button><button id="playBattle"></button><button id="nextPhase" aria-label="Next phase">${icon(ChevronRight)}</button>
      <input type="range" min="0" max="${phases.length-1}" step=".001" value="0" aria-label="Battle progress">
      <select aria-label="Playback speed"><option value=".5">½×</option><option selected value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select></div>
      <h2></h2><p></p>
    </div>`
  document.body.append(el)
  const get=s=>el.querySelector(s)
  const stopMusic=periodMusic(get('#battleMusic'),()=>el.open)
  const field=get('.field'),scene=document.createElement('div')
  scene.innerHTML=`<img alt="${data.plan.alt}" src="${data.plan.image}" draggable="false">
    <svg viewBox="0 0 1200 ${height}" preserveAspectRatio="none" class="formations">
      <g class="pursuit" pointer-events="none">${(data.campaign?['French retreat','Prussian pursuit']:[]).map((name,i)=>`<g><path fill="${colours[i+1]}" stroke="white" d="M-5 -25h10v30h8L0 25 -13 5h8Z"/><text y="-31">${name}</text></g>`).join('')}</g>
      <g class="marches">${units.map(([army])=>`<path stroke="${colours[army]}"/>`).join('')}</g>
      <g class="combat">
        ${barrages.map(([, ,unit])=>`<g class="fire"><title>${unit[2]} · artillery fire</title><path/><path/><circle r="5"/></g>`).join('')}
        ${clashes.map(([,,, ,name])=>`<g class="clash"><title>Fighting · ${name}</title><circle r="14"/><circle r="11"/><g transform="translate(-8 -8)">${icon(Swords)}</g></g>`).join('')}
      </g>
      ${places.map(([x,y,name])=>`<text x="${x}" y="${y}">${name}</text>`).join('')}
      ${units.map(([army,,name])=>`<g role="button" tabindex="0" aria-label="${name}" color="${colours[army]}"><g class="unitBadge"><line stroke="currentColor" stroke-width="2"/><g class="badgeBody"><rect x="-22" y="-10" width="44" height="20" fill="transparent" stroke="none"/><g class="glyph" aria-hidden="true"></g><g class="flags" aria-hidden="true"><path class="moving" fill="#163d39" d="M11 0L-7 -7 -4 0 -7 7Z"/><circle class="engaged" cx="-19" cy="-12" r="5" fill="#c63709"/></g></g></g><g class="tag" aria-hidden="true"><line stroke="currentColor" stroke-width="2"/><rect height="18" y="-9" rx="5"/><text y="4"></text></g></g>`).join('')}
    </svg>`
  const stopDetail=mapDetail(field,scene,data.plan.ratio,data.plan.scan)
  const layer=get('.formations'),info=get('.battleInfo')
  const relief=get('.reliefField'),mode=get('#battleMode')
  const labels=layer.querySelectorAll(':scope > text')
  const fights=layer.querySelectorAll('.clash'),fire=layer.querySelectorAll('.fire')
  let terrain
  const screen=p=>relief.hidden?p:terrain.project(p)
  const directions=layer.querySelectorAll('.pursuit g')
  function action(){
    directions.forEach((g,i)=>{
      const morning=t<0
      g.style.display=morning||t>13?'':'none'
      if(g.style.display)return
      const caption=tr(morning?(i?'Wavre approach':'Genappe road'):(i?'Prussian pursuit':'French retreat'))
      if(g.lastElementChild.textContent!==caption)g.lastElementChild.textContent=caption
      const x=morning?(i?1080-(t+2)*45:562):(i?640:524)
      const y=morning?(i?350:600-(t+2)*45):440+(t-13)*79-i*47
      const [a,b]=screen([x,y]),[c,d]=screen(morning?(i?[x-10,y]:[x,y-10]):[x,y+10])
      g.setAttribute('transform','translate('+a+' '+b+')')
      g.firstElementChild.setAttribute('transform','rotate('+Math.atan2(a-c,d-b)*180/Math.PI+')')
    })
    clashes.forEach(([from,to,x,y],i)=>{
      const g=fights[i]
      g.style.display=t>=from&&t<to?'':'none'
      if(g.style.display)return
      g.setAttribute('transform','translate('+screen([x,y]).join(' ')+')')
      g.children[1].setAttribute('r',14+3*Math.sin(t*22))
    })
    barrages.forEach(([from,to,unit,target],i)=>{
      const g=fire[i]
      g.style.display=t>=from&&t<to?'':'none'
      if(g.style.display)return
      const start=screen(position(unit,t)),end=screen(target)
      const path='M'+start.join(' ')+'L'+end.join(' ')
      const [,outline,line,shot]=g.children
      outline.setAttribute('d',path)
      line.setAttribute('d',path)
      const k=(t*4)%1
      shot.setAttribute('cx',start[0]+(end[0]-start[0])*k)
      shot.setAttribute('cy',start[1]+(end[1]-start[1])*k)
    })
  }
  get('#showActions').onchange=e=>layer.classList.toggle('hideActions',!e.target.checked)
  const trails=layer.querySelectorAll('.marches path')
  const nodes=[...layer.querySelectorAll('[role=button]')]
  const list=[...el.querySelectorAll('[data-phase]')]
  const play=get('#playBattle'),range=get('.transport input'),speed=get('.transport select'),end=phases.length-1
  let t=start,phase=-1,frame=0,last,selected=-1
  let reports=units.map(unit=>report(unit,data))
  const picker=get('#unitMode')
  function markers(){
    const mode=picker.value
    get('.markerNote').innerHTML=tr({
      Activity:'➤ '+tr('Moving')+' · <i></i> '+tr('Engaging')+' · <i></i> '+tr('Firing'),
      Commanders:'Initial command or assault leader',
      Troops:data.strengthNote||'Campaign strength · parent units overlap · — unavailable',
      Casualties:data.campaign?'Final losses · campaign totals except Prussia (18 June) · — unavailable':'Losses where a source gives them · — unavailable'
    }[mode])
    get('.keyHint').textContent=mode==='Activity'?tr('Click a code for the full unit report.'):get('.markerNote').textContent
    layer.classList.toggle('hasTags',mode!=='Activity')

    nodes.forEach((node,i)=>{
      const {leader,strength,loss}=reports[i]
      const text=mode==='Commanders'?(data.campaign?leader:tr(leader)).split(' · ')[0].split(' (')[0].replace(/^(Gen |Lt Col |Prince (of )?|Major |Marshal |Archduke |Grand Duke |Crown Prince |General |Marschall |Fürst |Erzherzog |Großfürst |Kronprinz |Erbprinz (von )?)/,''):mode==='Troops'?strength:loss
      const tag=node.querySelector('.tag')
      const width=Math.max(26,text.length*7+10)
      tag.children[1].setAttribute('width',width)
      tag.children[1].setAttribute('x',-width/2)
      tag.lastElementChild.textContent=text
    })
  }
  picker.onchange=()=>{if(layer.style.display)original(false);markers();draw(t-start)}
  // Keep the unit anchored. Offset only overlapping tags and draw a leader back to the position.
  function placeTag(node,[x,y],boxes){
    const activity=picker.value==='Activity'
    const tag=node.querySelector(activity?'.unitBadge':'.tag')
    const [line,rect,label]=tag.children
    const radius=activity?21:Number(rect.getAttribute('width'))/2
    let dx=0,dy=0
    const columns=activity?[0,-45,45]:[0]
    search: for(let n=0;n<units.length*2;n++){
      dy=(n%2?1:-1)*Math.ceil(n/2)*21
      for(const offset of columns){
        if(!boxes.some(b=>Math.abs(x+offset-b.x)<radius+b.radius+2&&Math.abs(y+dy-b.y)<20)){
          dx=offset
          break search
        }
      }
    }
    boxes.push({x:x+dx,y:y+dy,radius})
    line.setAttribute('x2',dx)
    line.setAttribute('y2',dy)
    if(activity){
      rect.setAttribute('transform','translate('+dx+' '+dy+')')
      return
    }
    rect.setAttribute('y',dy-9)
    label.setAttribute('y',dy+4)
  }
  markers()
  const closeReport=info.querySelector('button'),reportBody=info.querySelector('.unitReport')
  let pinned=false
  closeReport.onclick=()=>select(-1)
  function select(i){
    if(selected>=0)nodes[selected].classList.remove('tracked')
    selected=i
    if(i<0)pinned=false
    info.hidden=i<0
    closeReport.hidden=!pinned
    if(i>=0){
      const [army,,name]=units[i]
      const {code,leader,figures,lossText}=reports[i]
      const node=nodes[i]
      node.classList.add('tracked')
      const officer=pinned&&leader.endsWith(' · army command')?'':' · '+tr(leader)
      const heading='<strong>'+code+' · '+tr(name)+'</strong><br>'+tr(armies[army])+' · '+tr(node.dataset.type)+officer
      const activity='<br><b>'+node.dataset.activity+'</b>'
      const areas=Object.keys(sectors).filter(area=>sectors[area].includes(name))
      const command=tr(data.commands[army])
      const extra=pinned?'<hr>'+tr('Army command')+' · '+command+(areas.length?'<br>'+tr('Actions')+' · '+areas.map(tr).join(' / '):''):''
      reportBody.innerHTML=heading+activity+'<br>'+figures+'<br>'+lossText+extra
      info.style.borderLeftColor=colours[army]
    }
  }
  function pin(i){pinned=true;select(i)}
  nodes.forEach((node,i)=>{
    node.onclick=()=>pin(i)
    node.onpointerenter=e=>{if(e.pointerType==='mouse'&&!pinned)select(i)}
    node.onfocus=()=>{if(!pinned)select(i)}
    node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pin(i)}}
  })
  let press
  el.addEventListener('pointerdown',e=>{
    press=e.button===0&&e.isPrimary&&e.target.closest('.field')&&!e.target.closest('button,[role=button],.battleInfo,.reliefTools')?e:null
  })
  el.addEventListener('pointerup',e=>{
    if(!press||press.pointerId!==e.pointerId)return
    const distance=Math.hypot(e.clientX-press.clientX,e.clientY-press.clientY)
    press=null
    if(distance>5)return
    select(-1)
  })
  function transport(){
    play.innerHTML=icon(frame?Pause:t===end+start?RotateCcw:Play)
    play.setAttribute('aria-label',tr(frame?'Pause':t===end+start?'Replay':'Play'))
  }
  function draw(value){
    t=Math.min(end,Math.max(0,value))+start
    range.value=t-start
    range.style.setProperty('--pct',(t-start)/end*100+'%')
    get('#prevPhase').disabled=t===start
    const index=Math.floor(t-start)
    if(index!==phase){
      phase=index
      const [time,name,note]=phases[phase].map(tr)
      list.forEach((b,i)=>b.setAttribute('aria-current',i===phase))
      if(frame){
        const panel=get('.battlePanel'),btn=list[phase]
        const offset=btn.getBoundingClientRect().bottom-panel.getBoundingClientRect().bottom
        if(phase===0)panel.scrollTop=0
        else if(offset>0)panel.scrollTop+=offset+8
      }
      get('.battlePlayer h2').textContent=time+' · '+name
      get('.battlePlayer p').textContent=note
      range.setAttribute('aria-valuetext',time+' · '+name)
      get('#nextPhase').disabled=t===end+start
      transport()
    }
    action()
    const boxes=[]
    nodes.forEach((node,i)=>{
      const route=units[i]
      const pos=position(route,t)
      const prev=position(route,t-.35)
      const trail=trails[i]
      if(prev&&pos&&Math.hypot(pos[0]-prev[0],pos[1]-prev[1])>20){
        trail.setAttribute('d','M'+screen(prev).join(' ')+'L'+screen(pos).join(' '))
      }else trail.removeAttribute('d')
      node.style.display=pos?'':'none'
      if(!pos){if(i===selected)select(-1);return}
      const point=screen(pos)
      node.setAttribute('transform','translate('+point.join(' ')+')')
      placeTag(node,point,boxes)
      const square=units[i][4]
      const type=square&&t>=(square[0]??7)&&t<(square[1]??11)?'Square':units[i][1]
      const name=units[i][2]
      const next=position(route,Math.min(lastKey(route),t+.001))
      const moving=next&&(next[0]!==pos[0]||next[1]!==pos[1])
      const fight=clashes.find(([from,to,,,sector])=>t>=from&&t<to&&t>=(joins[name]??0)&&sectors[sector].includes(name))
      const firing=barrages.some(([from,to,u])=>u===units[i]&&t>=from&&t<to)
      const activity=[moving?tr('Moving'):'',fight?tr('Engaging')+' · '+tr(fight[4]):firing?tr('Firing'):''].filter(Boolean).join(' · ')||tr('Holding')
      if(moving){
        const [a,b]=point,[c,d]=screen(next)
        node.querySelector('.moving').setAttribute('transform','translate(19 -14) rotate('+Math.atan2(d-b,c-a)*180/Math.PI+')')
      }
      if(node.dataset.type!==type||node.dataset.activity!==activity){
        node.dataset.activity=activity
        node.setAttribute('aria-description',[tr(reports[i].leader),activity,reports[i].figures,reports[i].lossText.replace('<br>',' · ')].join(' · '))
        node.classList.toggle('advancing',!!moving)
        node.classList.toggle('fighting',!!fight)
        node.classList.toggle('firing',firing)
        if(node.dataset.type!==type){
          node.dataset.type=type
          node.querySelector('.glyph').innerHTML=unitGlyph(type,reports[i].code)
        }
        if(i===selected)select(i)
      }
    })
  }
  function refresh(){
    if(!relief.hidden)layer.setAttribute('viewBox','0 0 '+relief.clientWidth+' '+relief.clientHeight)
    else layer.setAttribute('viewBox','0 0 1200 '+height)
    labels.forEach((label,i)=>{
      const [x,y]=screen(places[i])
      label.setAttribute('x',x)
      label.setAttribute('y',y+(relief.hidden?0:data.labelOffsets?.[i]??0))
    })
    draw(t-start)
  }
  mode.onclick=async()=>{
    mode.disabled=true
    const active=relief.hidden
    try{
      if(!terrain){
        mode.textContent=tr('Loading…')
        const {battleTerrain}=await import('./battleTerrain.js')
        terrain=await battleTerrain(relief,get('.field img'),refresh,data)
        if(!el.isConnected)return terrain.dispose()
      }
      field.hidden=active
      relief.hidden=!active
      mode.setAttribute('aria-pressed',active)
      syncHand()
      if(active){
        relief.append(info,layer)
        terrain.resize()
      }else{
        field.append(info)
        scene.append(layer)
        refresh()
      }
    }catch(error){
      console.error(error)
      info.hidden=false
      reportBody.textContent=tr('Unable to load 3D terrain. The 2D plan remains available.')
    }finally{
      mode.disabled=false
      mode.textContent=tr(relief.hidden?'3D terrain':'2D map')
    }
  }
  const [plus,minus,reset]=relief.querySelectorAll('button')
  const hand=document.createElement('button')
  hand.innerHTML=icon(Hand)
  hand.title='Pan map with left mouse button'
  hand.setAttribute('aria-label',hand.title)
  hand.setAttribute('aria-pressed','true')
  relief.querySelector('.detailControls').prepend(hand)
  // A drag that starts on a unit moves the terrain below it.
  let held,dragged=false
  relief.addEventListener('pointerdown',e=>{
    if(!e.isTrusted)return
    dragged=false
    held=e.button===0&&e.target.closest('.formations [role=button]')?e:null
  })
  relief.addEventListener('pointermove',e=>{
    if(held?.pointerId!==e.pointerId||Math.hypot(e.clientX-held.clientX,e.clientY-held.clientY)<6)return
    dragged=true
    relief.querySelector('canvas').dispatchEvent(new PointerEvent('pointerdown',held))
    held=null
  })
  relief.addEventListener('pointerup',()=>{held=null})
  relief.addEventListener('click',e=>{if(dragged&&e.target.closest('[role=button]'))e.stopPropagation()},true)
  function syncHand(){
    terrain?.panMode(hand.getAttribute('aria-pressed')==='true')
  }
  hand.onclick=()=>{
    hand.setAttribute('aria-pressed',hand.getAttribute('aria-pressed')!=='true')
    syncHand()
  }
  plus.onclick=()=>terrain.zoom(1.4)
  minus.onclick=()=>terrain.zoom(1/1.4)
  reset.onclick=()=>terrain.reset()
  get('#battleGain').onchange=get('#battleContours').onchange=()=>{
    terrain.set(+get('#battleGain').value,get('#battleContours').checked)
  }
  function pause(){cancelAnimationFrame(frame);frame=0;transport()}
  function tick(now){
    const elapsed=Math.min(100,now-last)
    last=now
    draw(t-start+elapsed*Number(speed.value)/5500)
    if(t===end+start)pause()
    else frame=requestAnimationFrame(tick)
  }
  function original(on){
    layer.style.display=on?'none':''
    get('#plateOnly').setAttribute('aria-pressed',on)
    if(on){select(-1);pause()}
  }
  function seek(value){pause();original(false);draw(value)}
  play.onclick=()=>{
    if(frame)return pause()
    original(false)
    if(t===end+start)draw(0)
    last=performance.now()
    frame=requestAnimationFrame(tick)
    transport()
  }
  get('#plateOnly').onclick=()=>original(!layer.style.display)
  get('#prevPhase').onclick=()=>seek(Math.ceil(t-start)-1)
  get('#nextPhase').onclick=()=>seek(Math.floor(t-start)+1)
  range.oninput=()=>seek(+range.value)
  list.forEach((b,i)=>b.onclick=()=>seek(i))
  get('#backBattle').onclick=()=>el.close()
  el.onclose=()=>{
    select(-1)
    stopMusic()
    pause()
  }
  for(const option of picker.options)option.value=option.textContent
  const renderLabels=translateTemplate(el)
  const tones=tonePicker()
  get('.battlePanel').prepend(tones.label)
  const stopTone=onTone(()=>{if(layer.style.display)original(false)})
  get('#battleChoice').onchange=e=>choose(e.target.value,!relief.hidden)
  const stopButton=languageButton(get('.battleTop'))
  const stopLabels=onLanguage(()=>{
    renderLabels()
    el.setAttribute('aria-label',tr(data.title))
    mode.textContent=tr(relief.hidden?'3D terrain':'2D map')
    reports=units.map(unit=>report(unit,data))
    nodes.forEach(node=>delete node.dataset.activity)
    fights.forEach((g,i)=>g.querySelector('title').textContent=tr('Fighting')+' · '+tr(clashes[i][4]))
    fire.forEach((g,i)=>g.querySelector('title').textContent=tr(barrages[i][2][2])+' · '+tr('artillery fire'))
    markers()
    phase=-1
    draw(t-start)
    if(terrain)syncHand()
  })
  el.destroy=()=>{
    stopMusic()
    pause()
    stopButton()
    stopLabels()
    stopDetail()
    tones.stop()
    stopTone()
    terrain?.dispose()
    el.remove()
  }
  return el
}
