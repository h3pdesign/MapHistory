import {moodAt,wear} from './moods.js'
import {withPro} from './pro.js'
import {detailPage,onEscape} from './closeDetail.js'
import {language,t as tr,extraTexts,onLanguage,languageButton,translateTemplate} from './i18n.js'
import {setScene} from './music.js'
import {musicButton} from './musicSwitch.js'
import {gunSound} from './gunSound.js'
import {battleSound,calibreOf,distanceIn} from './battleSound.js'
import {fielded,movingAt} from './motors.js'
import {createElement,Volume2,VolumeX,ChevronLeft,ChevronDown,ChevronRight,Play,Pause,RotateCcw,Swords,Hand,X,Plus,Minus,Scan,Globe,Rotate3d,Building2} from 'lucide'
import {mapDetail} from './mapDetail.js'
import {tonePicker,onTone} from './battles/tones.js'
import {demCredit} from './export.js'
import {fleetOf} from './fleet.js'
import {sceneFleet} from './seaScenes.js'
import {battleOf,yearText} from './battles/index.js'
import {openLink} from './links.js'
import {gunsOf} from './battles/guns.js'
import {modelsOf} from './battles/unitModels.js'
import {along} from './battles/path.js'
import {locate} from './files.js'
import {photoStage} from './photoStage.js'
import './waterloo.css'

// Play one battle. Data modules live in src/battles.
const number=n=>n==null?'—':typeof n==='string'?tr(n):n.toLocaleString(language)
function report([army,,name],{records,campaign,sea}){
  if(sea){
    const [code,leader,guns,losses,split,fate]=records[name]
    return {code,leader:leader||'—',strength:number(guns),loss:number(losses),fate,figures:tr(sea.men?'Men on board':'Guns')+' '+number(guns),
      lossText:losses==null?tr('Casualties unavailable'):tr('Losses')+' '+number(losses)+(split?'<br>'+split.map((n,i)=>number(n)+' '+tr(['killed','wounded'][i])).join(' · '):'')}
  }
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
    Archers:'<path fill="none" d="M-17 -6q8 6 0 12ZM-19.5 0h10"/>',
    Square:'<rect x="-18" y="-5" width="10" height="10" fill="none"/>',
    Artillery:'<path d="M-20 0h14"/><circle cx="-16" r="2"/><circle cx="-10" r="2"/>',
    Airborne:'<path fill="none" d="M-19 -1a6 5 0 0 1 12 0ZM-19 -1l6 6 6 -6"/>',
    Armour:'<rect x="-19" y="-3.5" width="12" height="7" rx="3.5" fill="none"/>',
    Ships:'<path fill="none" d="M-20 1h13l-2.5 4h-8ZM-14 1v-6"/>'
  }[type]
  return `<rect x="-21" y="-9" width="42" height="18" rx="2"/>
    <g stroke="white" stroke-width="1.6">${insignia}</g>
    <text x="${insignia?7:0}" y="4">${code}</text>`
}
// A ship from above, bow to the right. Its deck is pale once the flag is down.
const bows={'Three-decker':[11,3.2],'Two-decker':[9.6,2.8],'Frigate or brig':[7.4,2.1],'Gunboat or boat':[4.6,1.5],'Hulk or battery':[7.6,2.7],Fort:[7,5],Battleship:[12,2.7],Battlecruiser:[13,2.4],'Aircraft carrier':[13,2.6],Cruiser:[9,1.5],'Destroyer or torpedo boat':[6,.95],Ironclad:[9,2.6],Steamer:[7,1.8],
  Trireme:[6.6,1.1],'Great galley':[8,1.7],'Light galley':[5.4,1],Galley:[7.4,1.1],'Flagship galley':[8.8,1.5],Galleass:[9.2,2.2],Galleon:[9,2.7],'Merchant ship':[7,2.4],'Light vessel':[5,1.6],Panokseon:[6.8,2.4],Atakebune:[7,2.2],Sekibune:[5.6,1.4]}
// Ships that row show their oars.
const rowers=new Set(['Trireme','Great galley','Light galley','Galley','Flagship galley','Galleass','Panokseon','Atakebune','Sekibune'])
function shipGlyph(type){
  const [a,b]=bows[type]
  if(type==='Fort')return `<path class="hull" d="M-7 -2.5L-4 -5H4L7 -2.5V2.5L4 5H-4L-7 2.5Z"/>`
  // Steel ships have turrets and funnels instead of masts.
  const steel={Battleship:[.66,.44,-.44,-.66],Battlecruiser:[.62,.4,-.6],'Aircraft carrier':[],Cruiser:[.6,-.62],Ironclad:[.3],Steamer:[]}[type],masted=!steel&&type!=='Hulk or battery'&&type!=='Destroyer or torpedo boat'
  if(rowers.has(type))return `<path class="hull" d="M${-a} 0L${-a*.8} ${-b}H${a*.6}L${a} 0L${a*.6} ${b}H${-a*.8}Z"/><path class="masts" d="${[-.62,-.36,-.1,.16,.42].map(x=>`M${a*x} ${-b-1.7}V${-b}M${a*x} ${b}V${b+1.7}`).join('')}"/>`
  return `<path class="hull" d="M${-a} ${-b*.72}Q${-a*.3} ${-b*1.1} ${a*.35} ${-b}Q${a*.8} ${-b*.7} ${a} 0Q${a*.8} ${b*.7} ${a*.35} ${b}Q${-a*.3} ${b*1.1} ${-a} ${b*.72}Z"/>
    ${!masted?steel?`<path class="masts" d="${steel.map(x=>`M${a*x-1} 0H${a*x+1}`).join('')}M${a*.1} 0h.1M${-a*.14} 0h.1"/>`:'':`<path class="masts" d="${[.42,-.05,-.55].map(x=>`M${a*x} ${-b*1.5}V${b*1.5}`).join('')}"/>`}`
}
// Waterloo ends at phase 13 for most routes. Later phases show direction arrows only.
const lastKey=unit=>unit[5]??13
function position(unit,t){
  return t<0||t>lastKey(unit)?null:along(unit[3],t)
}

// The part of a wide plan where the battle is: centre and width.
function frameAt(frames,t){
  const next=frames.findIndex(f=>f[0]>t)
  if(next<1)return frames.at(next).slice(1)
  const a=frames[next-1],b=frames[next],k=(t-a[0])/(b[0]-a[0]),s=k*k*(3-2*k)
  return [a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s,a[3]*(b[3]/a[3])**s]
}

// The new battles share one kind of plan and one way of registering it.
const planSources=({plan,links,notes})=>`
      <p>Selected formations, schematic movements and compressed time. Positions are interpreted from the accounts below${plan.drawn||plan.survey||plan.source&&!plan.troops?'':' and the printed plan'}. They are not measured. Symbols do not show troop strength.</p>
      ${notes.map(note=>`<p>${note}</p>`).join('')}
      <p>Accounts ·${links.map(([name,url])=>` <a target="_blank" rel="noopener" href="${url}">${name}</a>`).join(' ·')}</p>
      ${plan.source?`<p>Map · <a target="_blank" rel="noopener" href="${plan.source[1]}">${plan.source[0]}</a></p>
      ${plan.laser?'<p><span>Heights measured by laser and air photo of 1950 to 1965</span> · <a href="https://cartes.gouv.fr/" target="_blank" rel="noopener">IGN</a>, Licence Ouverte</p>':`<p>3D uses modern <a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noopener">Copernicus GLO-30</a> elevations. Modern buildings, quarries and embankments are included.</p>
      <p>DEM ${demCredit}</p>`}`:plan.drawn?plan.chart?'<p>Chart · Drawn for this map. The coast is that of today, from <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>, public domain.</p>':`<p>Chart · Drawn for this map${plan.later?'':', because the atlas of 1852 has no plan of this battle'}.</p>${plan.coast?`<p>Coast and hills are those of today, from <a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noopener">Copernicus GLO-30</a>.</p><p>DEM ${demCredit}</p>`:''}`:plan.survey?`<p>Map · <a target="_blank" rel="noopener" href="https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_SCAN-EM-40K">Carte de l’état-major 1:40,000</a>, surveyed between 1820 and 1866. IGN, Licence Ouverte. It shows the ground, not the troops.</p>
      <p>3D uses modern <a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noopener">Copernicus GLO-30</a> elevations. Modern buildings, quarries and embankments are included.</p>
      <p>DEM ${demCredit}</p>`:`<p>Plan · A. K. Johnston, <a target="_blank" rel="noopener" href="https://www.davidrumsey.com/luna/servlet/detail/${plan.sheet}">Atlas to Alison’s History of Europe</a>, Edinburgh 1852. Scan © Cartography Associates, David Rumsey Map Collection.</p>`}
      ${plan.landmarks?`<p>3D uses modern <a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noopener">Copernicus GLO-30</a> elevations. Modern lakes, quarries and embankments are included. Landmarks used for the fit: <b>${plan.landmarks}</b>. Average error: <b>${plan.rms}</b> m.</p>
      <p>DEM ${demCredit}</p>`:''}`
const totalsTable=({totals,colours})=>`<details class="battleTotals" open><summary>Forces and losses</summary>
      ${totals.map(([name,strength,losses],i)=>`<div><i style="background:${colours[i]}"></i><b>${name}</b><span>Strength</span><span>${strength}</span><span>Losses</span><span>${losses}</span></div>`).join('')}</details>`

export function createBattle(data,battles,choose){
  const {start,phases,armies,colours,units,places,clashes,sectors,joins,barrages,sea,held:areas=[]}=data
  // At sea every unit is a ship with a heading; src/fleet.js knows where it is.
  const fleet=sea&&fleetOf(data),order=new Map(units.map((unit,i)=>[unit,i]))
  let ink=1,spread=1
  const place=(unit,t)=>{
    if(!fleet)return position(unit,t)
    const at=t<start?null:fleet.at(t,spread)[order.get(unit)]
    return at&&[at.x,at.y,at.h]
  }
  const height=data.plan.height
  const {date,...battle}=battles.find(b=>b.id===data.id)
  extraTexts({...data.de,[date[0]]:date[1],...Object.fromEntries(battles.map(b=>[`${yearText(b.year)} · ${b.name[0]}`,`${yearText(b.year,true)} · ${b.name[1]}`]))})
  const el=document.createElement('dialog')
  el.id='battle'
  el.classList.toggle('engraved',!data.campaign)
  el.classList.toggle('atSea',!!sea)
  el.classList.toggle('wideSea',!!sea?.ways)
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
    <div class="battleTop"><h1><select id="battleChoice" aria-label="Battle">${battles.map(b=>`<option value="${b.id}"${b.id===data.id?' selected':''}>${yearText(b.year)} · ${b.name[0]}</option>`).join('')}</select></h1><span>${date[0]}</span><div class="spacer"></div>
      <button id="battleMode" class="proSign" aria-pressed="false">${sea?'3D sea view':'3D terrain'}</button>
      <button id="plateOnly" ${data.plan.drawn?'hidden':''} aria-pressed="false">Original map</button><button aria-label="All battles" title="All battles" id="backBattle">${icon(X)}</button></div>
    <div class="field"><div class="battleInfo" hidden><button aria-label="Close troop details" hidden>${icon(X)}</button><div class="unitReport"></div></div></div>
    <div class="field reliefField" hidden>
      <div class="reliefTools">${sea?`
        <label><span>View</span> <select id="seaLook"><option value="follow">Follow the battle</option>${sea.views.map(([name,at],i)=>`<option value="${i}">${at?name:units[fleet.index[name]][2]}</option>`).join('')}<option value="free" hidden>Free view</option></select></label>
        <label><input id="seaNames" type="checkbox" checked>Names</label>`:`
        <label>Relief <select id="battleGain">${[1,4,8,12,16].map(n=>`<option${n===data.gain?' selected':''}>${n}</option>`).join('')}</select>×</label>
        <label><input id="battleContours" type="checkbox">Contours</label>
        <label><input id="battleModels" type="checkbox" checked>Models</label>
        <label><span>View</span> <select id="battleLand"><option value="map">Historical map</option><option value="land">Landscape</option></select></label>`}
      </div>
      <div class="detailControls">
        <button aria-label="Zoom in">${icon(Plus)}</button>
        <button aria-label="Zoom out">${icon(Minus)}</button>
        <button aria-label="Reset terrain">${icon(Scan)}</button>
      </div>
    </div>
    <details class="battleLegend" ${!sea&&!data.foldKey&&matchMedia('(min-width:1100px) and (min-height:690px)').matches?'open':''}>
      <summary>Map legend <span class="keySwatches" aria-hidden="true">${colours.map(c=>`<i style="background:${c}"></i>`).join('')}</span>${icon(ChevronDown)}</summary>
      <div class="keyContent">
        <div class="armyKey">${armies.map((name,i)=>`<span><i style="background:${colours[i]}"></i>${name}</span>`).join('')}</div>
        <div class="battleKey">${data.samples.map(([type,code])=>`<span><svg class="glyph" viewBox="${sea?'-12 -6 24 12':'-22 -10 44 20'}" aria-hidden="true">${sea?shipGlyph(type):unitGlyph(type,code)}</svg>${type}</span>`).join('')}${sea?.ships.some(s=>s.struck!==undefined)?`<span><svg class="glyph struck" viewBox="-12 -6 24 12" aria-hidden="true">${shipGlyph('Two-decker')}</svg>Flag struck</span>`:''}</div>
        <div class="actionKey">
          <label><input type="checkbox" id="showActions" checked>Show battle actions</label>
          <div class="battleKey">
            ${sea?'':'<span><b>➤</b>Moving</span><span><i></i>Engaging</span><span><i class="shot"></i>Firing</span>'}<span>${icon(Swords)}Fighting</span>
            ${sea||battles.find(b=>b.id===data.id).year>1450?'<span><em></em>Gunfire</span>':barrages.length?'<span><em></em>Arrows</span>':''}<span><em class="trail"></em>Past route</span>${areas.length?'<span><em class="ground"></em>Ground held</span>':''}
          </div>
        </div>
        <div class="keyHint"></div>
      </div>
    </details>
    <div class="battlePanel">
      <label class="markerPicker">Markers <select id="unitMode"><option>Activity</option><option>Commanders</option><option>${sea?sea.men?'Men on board':'Guns':'Troops'}</option><option>Casualties</option></select></label>
      <div class="markerNote"></div>
      <p class="troopHint">${sea?'Select a ship to keep its report open.':'Select a unit to keep its report open.'}</p>
      <div class="battleKicker">Battle phases · approximate times</div>
      <div class="phaseList">${phases.map(([time,name],i)=>`<button data-phase="${i}"><time>${time}</time>${name}</button>`).join('')}</div>
      ${data.totals?totalsTable(data):''}
      <div class="battleWays"><button type="button" data-map>${icon(Globe)}On the world map</button><a href="#ships?battle=${data.id}">${icon(Rotate3d)}${sea?'Ships of this battle':'Weapons and soldiers of this battle'}</a>${data.city?`<a href="${data.city[0]}">${icon(Building2)}${data.city[1]}</a>`:''}</div>
      <details><summary>Sources and interpretation</summary>
      ${data.sources||planSources(data)}</details>
    </div>
    <div class="battlePlayer">
      <div class="transport"><button id="prevPhase" aria-label="Previous phase">${icon(ChevronLeft)}</button><button id="playBattle"></button><button id="nextPhase" aria-label="Next phase">${icon(ChevronRight)}</button>
      <input type="range" min="0" max="${phases.length-1}" step=".001" value="0" aria-label="Battle progress">
      <select aria-label="Playback speed"><option value=".5">½×</option><option selected value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select><button id="battleSound" aria-label="Sound" title="Sound"></button></div>
      <h2></h2><p></p>
    </div>`
  wear(el.querySelector('.battlePlayer'),moodAt(battle.year,...battle.at))
  document.body.append(el)
  const get=s=>el.querySelector(s)
  // The events are loaded with the tap. Of several at the place of the battle the weightiest one is that of the battle.
  get('[data-map]').onclick=async()=>{
    const {records}=await import('./records.js'),rows=await records().catch(()=>[])
    const [row]=rows.filter(row=>battleOf(row)?.id===data.id).sort((a,b)=>b[4]-a[4])
    if(row)openLink('#history?event='+encodeURIComponent(row[0]+' '+row[9]))
  }
  const field=get('.field'),scene=document.createElement('div')
  scene.innerHTML=`<img alt="${data.plan.alt}" crossorigin="anonymous" src="${locate(data.plan.image)}" draggable="false">${sea?`<svg viewBox="0 0 1200 ${height}" preserveAspectRatio="none" class="paper"><path fill-rule="evenodd" d="M9 9H1191V${height-9}H9Z${sea.keep.map(([x,y,w,h])=>`M${x} ${y}h${w}v${h}h${-w}Z`).join('')}"/></svg>`:''}
    <svg viewBox="0 0 1200 ${height}" preserveAspectRatio="none" class="formations">
      <g class="pursuit" pointer-events="none">${(data.campaign?['French retreat','Prussian pursuit']:[]).map((name,i)=>`<g><path fill="${colours[i+1]}" stroke="white" d="M-5 -25h10v30h8L0 25 -13 5h8Z"/><text y="-31">${name}</text></g>`).join('')}</g>
      ${areas.length?`<g class="held">${armies.map((_,army)=>`<g fill="${colours[army]}" stroke="${colours[army]}">${areas.map(([side],i)=>side===army?`<path data-held="${i}"/>`:'').join('')}</g>`).join('')}</g>`:''}
      <g class="marches">${units.map(([army])=>`<path stroke="${colours[army]}"/>`).join('')}</g>
      <g class="combat">
        ${barrages.map(([, ,unit])=>`<g class="fire"><title>${unit[2]} · ${unit[1]==='Archers'?'arrows':'artillery fire'}</title><path/><path/><circle r="5"/></g>`).join('')}
        ${clashes.map(([,,, ,name])=>`<g class="clash"><title>Fighting · ${name}</title><circle r="14"/><circle r="11"/><g transform="translate(-8 -8)">${icon(Swords)}</g></g>`).join('')}
      </g>
      ${places.map(([x,y,name])=>`<text x="${x}" y="${y}">${name}</text>`).join('')}
      ${units.map(([army,,name])=>`<g role="button" tabindex="0" aria-label="${name}" color="${colours[army]}"><g class="unitBadge"><line stroke="currentColor" stroke-width="2"/><g class="badgeBody"><rect x="-22" y="-10" width="44" height="20" fill="transparent" stroke="none"/><g class="glyph" aria-hidden="true"></g><g class="flags" aria-hidden="true"><path class="moving" fill="#163d39" d="M11 0L-7 -7 -4 0 -7 7Z"/><circle class="engaged" cx="-19" cy="-12" r="5" fill="#c63709"/></g></g></g>${sea?'<text class="shipName" aria-hidden="true"></text>':''}<g class="tag" aria-hidden="true"><line stroke="currentColor" stroke-width="2"/><rect height="18" y="-9" rx="5"/><text y="4"></text></g></g>`).join('')}
    </svg>`
  const stopDetail=mapDetail(field,scene,data.plan.ratio,data.plan.scan,sea?.frames&&(()=>frameAt(sea.frames,t)))
  const layer=get('.formations'),info=get('.battleInfo')
  const relief=get('.reliefField'),mode=get('#battleMode')
  const labels=layer.querySelectorAll(':scope > text')
  const fights=layer.querySelectorAll('.clash'),fire=layer.querySelectorAll('.fire')
  const narrow=matchMedia('(max-width:850px)')
  let terrain
  // Signs and names grow with the zoom, but much more slowly than the ground, so that room opens up between them.
  // Land battles draw in pixels: wide is the width of the plan, scale the size of the signs.
  let wide=1200,scale=1,nameSize=14
  const grow=zoom=>zoom**.22
  const screen=(p,up=0)=>!relief.hidden?terrain.project(p,up):sea?p.slice(0,2):[p[0]*wide/1200,p[1]*wide/1200]
  const mode3D=sea?'3D sea view':'3D terrain'
  // In 3D the units stand on the terrain as small figures, below their signs.
  const guns=sea?[]:gunsOf(data)
  const fightOf=([,,name],t)=>clashes.find(([from,to,,,sector])=>t>=from&&t<to&&t>=(joins[name]??0)&&sectors[sector].includes(name))
  /** What a unit does now: where it stands and where it looks. */
  function unitState(i){
    const unit=units[i],at=place(unit,t)
    if(!at)return null
    const next=place(unit,Math.min(lastKey(unit),t+.01)),dx=next[0]-at[0],dy=next[1]-at[1],speed=Math.hypot(dx,dy)*100,fight=fightOf(unit,t),square=unit[4]&&t>=(unit[4][0]??7)&&t<(unit[4][1]??11)
    let toward
    const shooting=unit[1]==='Archers'&&barrages.some(([from,to,u])=>u===unit&&t>=from&&t<to)
    if(unit[1]==='Artillery'||unit[1]==='Ships'||shooting){
      // A battery points where it fires, or where it fires next or fired last.
      const wait=([from,to])=>t<from?from-t:t>=to?t-to+.01:0
      toward=barrages.filter(b=>b[2]===unit).sort((a,b)=>wait(a)-wait(b))[0]?.[3]
      if(unit[1]==='Ships')toward=speed>4?[at[0]+dx,at[1]+dy]:[at[0]+60,at[1]+22]
    }else if(fight&&speed<30&&Math.hypot(fight[2]-at[0],fight[3]-at[1])>9)toward=[fight[2],fight[3]]
    else if(speed>2)toward=[at[0]+dx,at[1]+dy]
    if(!toward){
      let near=1e9
      units.forEach(other=>{
        const p=other[0]!==unit[0]&&(place(other,t)||other[3][0].slice(1)),far=p?Math.hypot(p[0]-at[0],p[1]-at[1]):1e9
        if(far<near){near=far;toward=p}
      })
    }
    return {place:at,toward:toward||[at[0]+1,at[1]],moving:speed>1.5,fight:!!fight||shooting,square}
  }
  const play3D={guns,state:unitState,time:()=>t,playing:()=>!!frame,pace:()=>5.5/Number(speed.value),
    shots:()=>barrages.filter(([from,to])=>t>=from&&t<to).map(([, ,unit,target])=>({unit:order.get(unit),target,ship:unit[1]==='Ships'})),
    fights:()=>clashes.filter(([from,to])=>t>=from&&t<to).map(([, ,x,y])=>[x,y]),
    // On a very slow device the landscape gives way to the historical map.
    plain:()=>{get('#battleLand').value='map';setRelief()}}
  const directions=layer.querySelectorAll('.pursuit g')
  // The room that the arrows of the campaign and their names take
  let ways=[]
  function action(){
    ways=[]
    directions.forEach((g,i)=>{
      const morning=t<0
      g.style.display=morning||t>13?'':'none'
      if(g.style.display)return
      const caption=tr(morning?(i?'Wavre approach':'Genappe road'):(i?'Prussian pursuit':'French retreat'))
      if(g.lastElementChild.textContent!==caption)g.lastElementChild.textContent=caption
      const x=morning?(i?1080-(t+2)*45:562):(i?640:524)
      const y=morning?(i?350:600-(t+2)*45):440+(t-13)*79-i*47
      const [a,b]=screen([x,y]),name=g.lastElementChild,half=name.getComputedTextLength()*scale/2+6*scale,wide=relief.hidden?1200:relief.clientWidth
      // The name stays within the picture. Where the arrow lies outside, a part of its name would only be a riddle.
      name.style.visibility=!relief.hidden&&(a<0||a>wide)?'hidden':''
      name.setAttribute('x',(Math.min(wide-half,Math.max(half,a))-a)/scale)
      const [c,d]=screen(morning?(i?[x-10,y]:[x,y-10]):[x,y+10])
      g.setAttribute('transform','translate('+a+' '+b+') scale('+scale+')')
      g.firstElementChild.setAttribute('transform','rotate('+Math.atan2(a-c,d-b)*180/Math.PI+')')
      ways.push({x:a,y:b-8*scale,radius:Math.max(14,caption.length*4)*scale,high:32*scale})
    })
    clashes.forEach(([from,to,x,y],i)=>{
      const g=fights[i]
      g.style.display=t>=from&&t<to&&!(sea&&!relief.hidden)?'':'none'
      if(g.style.display)return
      g.setAttribute('transform','translate('+screen([x,y],relief.hidden?0:terrain.tall('Infantry')*3).join(' ')+')'+' scale('+(sea?ink:relief.hidden?scale:scale*.72)+')')
      g.children[1].setAttribute('r',14+3*Math.sin(t*22))
    })
    barrages.forEach(([from,to,unit,target],i)=>{
      const g=fire[i]
      g.style.display=t>=from&&t<to&&!(sea&&!relief.hidden)?'':'none'
      if(g.style.display)return
      const start=screen(place(unit,t)),end=screen(sea?place(target,t):target)
      // In 3D the shot flies in an arc.
      const flat=relief.hidden,gun=place(unit,t),top=flat?null:screen([0,1].map(k=>(gun[k]+target[k])/2),Math.hypot(target[0]-gun[0],target[1]-gun[1])*.22)
      const path='M'+start.join(' ')+(flat?'L':'Q'+top.join(' ')+' ')+end.join(' ')
      const [,outline,line,shot]=g.children
      outline.setAttribute('d',path)
      line.setAttribute('d',path)
      const k=(t*4)%1
      for(const [i,name] of ['cx','cy'].entries())shot.setAttribute(name,flat?start[i]+(end[i]-start[i])*k:(1-k)*(1-k)*start[i]+2*k*(1-k)*top[i]+k*k*end[i])
    })
  }
  // Ground an army holds, with round corners. Between two phases one outline grows into the next.
  const grounds=[...layer.querySelectorAll('[data-held]')]
  function ground(){
    for(const path of grounds){
      const [,stages]=areas[path.dataset.held],next=stages.findIndex(([phase])=>phase>t)
      if(next===0){path.removeAttribute('d');continue}
      const [a,from]=stages.at(next<0?-1:next-1),[b,to]=stages.at(next),k=b>a?(t-a)/(b-a):0
      const points=from.map(([x,y],i)=>screen([x+(to[i][0]-x)*k,y+(to[i][1]-y)*k]))
      const middle=points.map(([x,y],i)=>{const [u,v]=points[(i+1)%points.length];return (x+u)/2+' '+(y+v)/2})
      path.setAttribute('d','M'+middle.at(-1)+points.map((p,i)=>'Q'+p.slice(0,2).join(' ')+' '+middle[i]).join('')+'Z')
    }
  }
  get('#showActions').onchange=e=>layer.classList.toggle('hideActions',!e.target.checked)
  const trails=layer.querySelectorAll('.marches path')
  const nodes=[...layer.querySelectorAll('[role=button]')]
  const list=[...el.querySelectorAll('[data-phase]')]
  const play=get('#playBattle'),range=get('.transport input'),speed=get('.transport select'),end=phases.length-1
  let t=start,phase=-1,frame=0,last,selected=-1
  let reports=units.map(unit=>report(unit,data))
  const picker=get('#unitMode')
  const planSize=new ResizeObserver(()=>{if(relief.hidden&&scene.clientWidth)refresh()})
  planSize.observe(scene)
  function markers(){
    const mode=picker.value
    get('.markerNote').innerHTML=tr({
      Activity:sea?'Ships by name':'➤ '+tr('Moving')+' · <i></i> '+tr('Engaging')+' · <i></i> '+tr('Firing'),
      Commanders:'Initial command or assault leader',
      Guns:data.strengthNote,
      'Men on board':data.strengthNote,
      Troops:data.strengthNote||'Campaign strength · parent units overlap · — unavailable',
      Casualties:data.campaign?'Final losses · campaign totals except Prussia (18 June) · — unavailable':'Losses where a source gives them · — unavailable'
    }[mode])
    get('.keyHint').textContent=mode==='Activity'?tr(sea?'Select a ship to keep its report open.':'Select a code for the full unit report.'):get('.markerNote').textContent
    layer.classList.toggle('hasTags',mode!=='Activity'&&!sea)

    nodes.forEach((node,i)=>{
      const {leader,strength,loss}=reports[i]
      const text=mode==='Commanders'?(data.campaign?leader:tr(leader)).split(' · ')[0].split(' (')[0].replace(/^(Gen |Lt Col |Prince (of )?|Major |Marshal |Archduke |Grand Duke |Crown Prince |General |Marschall |Fürst |Erzherzog |Großfürst |Kronprinz |Erbprinz (von )?|Prinz (von |zu )?)/,''):mode==='Troops'||mode==='Guns'||mode==='Men on board'?strength:loss
      if(sea){node.querySelector('.shipName').textContent=mode==='Activity'?tr(sea.ships[i].label):mode==='Commanders'?tr(leader).split(' · ').at(-1):text;return}
      const tag=node.querySelector('.tag')
      const width=Math.max(26,text.length*7+10)
      tag.children[1].setAttribute('width',width)
      tag.children[1].setAttribute('x',-width/2)
      tag.lastElementChild.textContent=text
    })
  }
  picker.onchange=()=>{if(layer.style.display)original(false);markers();draw(t-start)}
  // A small sign is a plain mark without the code of the unit.
  function setTag(node,dx,dy,small=false){
    const activity=small||picker.value==='Activity'
    const [line,rect,label]=node.querySelector(activity?'.unitBadge':'.tag').children
    node.classList.toggle('small',small)
    line.setAttribute('x2',dx)
    line.setAttribute('y2',dy)
    if(activity){
      rect.setAttribute('transform','translate('+dx+' '+dy+')'+(small?' scale(.5)':''))
      return
    }
    rect.setAttribute('y',dy-9)
    label.setAttribute('y',dy+4)
  }
  // Every unit has a small mark at its place. It grows to the full sign where that covers no other unit,
  // the strongest units first, so zooming in names more and more of them.
  const around=(columns,rows,w,h)=>Array.from({length:(2*columns+1)*(2*rows+1)},(_,i)=>[(i%(2*columns+1)-columns)*w,(Math.floor(i/(2*columns+1))-rows)*h]).sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))
  const nudges=around(3,6,12,6),spots=around(2,4,22,11).filter(at=>Math.hypot(...at)<46)
  const power=([,,name])=>Number(data.records?.[name]?.[2])||0
  const byStrength=units.map((_,i)=>i).sort((a,b)=>power(units[b])-power(units[a]))
  const grown=[],shrunk=[]
  function placeSigns(points,boxes){
    const activity=picker.value==='Activity'
    const k=scale,small=k*10.5,low=k*4.5
    const hit=(x,y,radius,high,gap,own)=>boxes.some(b=>b!==own&&Math.abs(x-b.x)<radius+b.radius+gap&&Math.abs(y-b.y)<high+b.high+gap)
    const marks=points.map(([x,y],i)=>{
      const [dx,dy]=nudges.find(([dx,dy])=>!hit(x+k*dx,y+k*dy,small,low,1))||[0,0]
      const mark={i,x:x+k*dx,y:y+k*dy,dx,dy,radius:small,high:low}
      boxes.push(mark)
      return mark
    })
    for(const i of byStrength.toSorted((a,b)=>(b===selected)-(a===selected)||!!grown[b]-!!grown[a])){
      const mark=marks[i]
      if(!mark)continue
      const [x,y]=points[i],was=grown[i],node=nodes[i]
      const radius=k*(activity?21:Number(node.querySelector('.tag rect').getAttribute('width'))/2)
      // While the battle plays, a sign that has shrunk rests for a while and then needs more room to grow, so that it does not flicker.
      const free=at=>(activity||!at[0])&&!hit(x+k*at[0],y+k*at[1],radius,10*k,at===was?0:frame&&!was?6:2,mark)
      const rests=frame&&!was&&Math.abs(t-shrunk[i])<.4
      const at=was&&free(was)?was:!rests&&spots.find(free)||(i===selected?spots[0]:null)
      if(was&&!at)shrunk[i]=t
      grown[i]=at
      if(at)Object.assign(mark,{x:x+k*at[0],y:y+k*at[1],radius,high:10*k})
      setTag(node,...at||[mark.dx,mark.dy],!at)
    }
  }
  // A place name keeps clear of the units and of other names. Where there is no room it waits until the map is zoomed.
  const moved=[]
  function placeNames(boxes){
    const size=nameSize
    labels.forEach((label,i)=>{
      const [x,y]=screen(places[i]),at=y+(relief.hidden?0:data.labelOffsets?.[i]??0),half=label.textContent.length*size*.27+size*.14,was=moved[i]
      const spot=[0,-size*1.1,size*1.1].sort((a,b)=>(b===was)-(a===was)).find(dy=>{
        // A name needs some room to appear, so that it does not flicker.
        const more=dy===was?0:size*.2,middle=at+dy-size*.3
        return !boxes.some(b=>Math.abs(x-b.x)<half+b.radius+more&&Math.abs(middle-b.y)<size*.55+b.high+more)
      })
      moved[i]=spot
      label.classList.toggle('away',spot===undefined)
      if(spot===undefined)return
      label.setAttribute('x',x)
      label.setAttribute('y',at+spot)
      boxes.push({x,y:at+spot-size*.3,radius:half,high:size*.55})
    })
  }
  markers()
  const closeReport=info.querySelector('button'),reportBody=info.querySelector('.unitReport')
  let pinned=false
  closeReport.onclick=()=>pin(-1)
  /** Which soldiers and guns of the register stand for the unit. The register is loaded with the first report. */
  let models
  function modelLinks(i){
    if(!models){
      models=new Map()
      import('./land/register.js').then(({landModels})=>{models=new Map(landModels.map(s=>[s.id,s.n]));if(pinned&&selected>=0)select(selected)}).catch(console.error)
    }
    const links=[...guns.filter(g=>g[0]===i).map(g=>g[1]),...modelsOf(data.id,units[i])].filter(id=>models.has(id)).map(id=>`<a href="#ships?ship=${id}">${models.get(id)[language==='de'?1:0]}</a>`)
    return links.length?`<br>${language==='de'?'Modelle':'Models'} · ${links.join(', ')}`:''
  }
  function select(i){
    if(selected>=0)nodes[selected].classList.remove('tracked')
    selected=i
    if(i<0)pinned=false
    info.hidden=i<0
    closeReport.hidden=!pinned
    if(i>=0){
      const [army,type,name]=units[i]
      const {code,leader,figures,lossText,fate}=reports[i]
      const node=nodes[i]
      node.classList.add('tracked')
      const officer=pinned&&leader.endsWith(' · army command')?'':' · '+tr(leader)
      const heading='<strong>'+(sea?'':code+' · ')+tr(name)+'</strong><br>'+tr(armies[army])+' · '+tr(node.dataset.type)+officer
      const activity='<br><b>'+node.dataset.activity+'</b>'
      const areas=Object.keys(sectors).filter(area=>sectors[area].includes(name))
      const command=tr(data.commands[army])
      const extra=pinned?'<hr>'+tr(sea?'Fleet command':'Army command')+' · '+command+(areas.length?'<br>'+tr('Actions')+' · '+areas.map(tr).join(' / '):'')+(sea&&type!=='Fort'?`<br><a href="#ships?battle=${data.id}&name=${encodeURIComponent(name)}">${language==='de'?'Zum Schiff':'About the ship'}</a>`:'')+(sea?'':modelLinks(i)):''
      reportBody.innerHTML=heading+activity+'<br>'+figures+'<br>'+lossText+(fate?'<br>'+tr(fate):'')+extra
      info.style.borderLeftColor=colours[army]
    }
  }
  // The sign of the chosen unit grows to its full size at once.
  function pin(i){pinned=true;select(i);if(!sea)draw(t-start)}
  nodes.forEach((node,i)=>{
    node.onclick=()=>pin(i)
    node.onpointerenter=e=>{if(e.pointerType==='mouse'&&!pinned)select(i)}
    node.onfocus=()=>{if(!pinned)select(i)}
    node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pin(i)}}
  })
  let press,tapped=false
  el.addEventListener('pointerdown',e=>{
    tapped=false
    press=e.button===0&&e.isPrimary&&e.target.closest('.field')&&!e.target.closest('button,[role=button],.battleInfo,.reliefTools')?e:null
  })
  el.addEventListener('pointerup',e=>{
    if(!press||press.pointerId!==e.pointerId)return
    const distance=Math.hypot(e.clientX-press.clientX,e.clientY-press.clientY)
    press=null
    if(distance>5)return
    tapped=true
    pin(-1)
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
    if(relief.hidden)stopDetail.show?.()
    action()
    ground()
    // Clean paper covers the printed ships except at the moment they show.
    if(sea)get('.paper').style.opacity=Math.min(1,Math.abs(t-sea.printed)*3)
    const boxes=[],points=[]
    if(sea&&!relief.hidden)terrain?.request()
    if(sea)names()
    nodes.forEach((node,i)=>{
      const route=units[i]
      const pos=place(route,t)
      const prev=place(route,t-.35)
      const trail=trails[i]
      if(prev&&pos&&!(sea&&!relief.hidden)&&Math.hypot(pos[0]-prev[0],pos[1]-prev[1])>(sea?sea.ways?1:6:20)){
        // Over a wide sea the way of the last minutes bends.
        const between=sea?.ways?[.28,.21,.14,.07].map(d=>place(route,t-d)).filter(Boolean):[]
        trail.setAttribute('d','M'+[prev,...between,pos].map(p=>screen(p).join(' ')).join('L'))
      }else trail.removeAttribute('d')
      node.style.display=pos?'':'none'
      if(!pos){if(i===selected)select(-1);return}
      let point
      if(!sea){
        point=relief.hidden?screen(pos):screen(pos,terrain.tall(route[1]))
        if(!relief.hidden)point[1]-=13*scale
        node.setAttribute('transform','translate('+point.join(' ')+') scale('+scale+')')
        points[i]=point
      }else if(relief.hidden){
        node.setAttribute('transform','translate('+pos.slice(0,2).join(' ')+')')
        node.querySelector('.unitBadge').setAttribute('transform','scale('+ink+') rotate('+(pos[2]-90)+')')
      }
      const square=units[i][4]
      const type=square&&t>=(square[0]??7)&&t<(square[1]??11)?'Square':units[i][1]
      const name=units[i][2]
      const next=place(route,Math.min(lastKey(route),t+.001))
      const moving=next&&(sea?Math.hypot(next[0]-pos[0],next[1]-pos[1])>.008:next[0]!==pos[0]||next[1]!==pos[1])
      const down=sea&&t>=(sea.ships[i].struck??99)
      const fight=!down&&fightOf(route,t)
      const firing=barrages.some(([from,to,u])=>u===units[i]&&t>=from&&t<to)
      const activity=[down?tr('Flag struck'):'',moving&&!(sea&&(fight||firing))?tr('Moving'):'',fight?tr('Engaging')+' · '+tr(fight[4]):firing?tr('Firing'):''].filter(Boolean).join(' · ')||tr('Holding')
      if(moving&&!sea){
        const [a,b]=relief.hidden?point:screen(pos),[c,d]=screen(next)
        node.querySelector('.moving').setAttribute('transform','translate(19 -14) rotate('+Math.atan2(d-b,c-a)*180/Math.PI+')')
      }
      if(node.dataset.type!==type||node.dataset.activity!==activity){
        node.dataset.activity=activity
        node.setAttribute('aria-description',[tr(reports[i].leader),activity,reports[i].figures,reports[i].lossText.replace('<br>',' · ')].join(' · '))
        node.classList.toggle('advancing',!!moving)
        node.classList.toggle('fighting',!!fight)
        node.classList.toggle('firing',firing)
        node.classList.toggle('struck',down)
        if(node.dataset.type!==type){
          node.dataset.type=type
          node.querySelector('.glyph').innerHTML=sea?shipGlyph(type):unitGlyph(type,reports[i].code)
        }
        if(i===selected)select(i)
      }
    })
    if(!sea){boxes.push(...ways);placeSigns(points,boxes);placeNames(boxes)}
    if(!sea&&!relief.hidden)terrain.redraw()
  }
  // Names of ships, the most important first, where they do not cover one another.
  const rank=units.map((u,i)=>i).sort((a,b)=>weight(b)-weight(a))
  function weight(i){const s=sea?.ships[i];return s?(s.flag?3:0)+({'Three-decker':2,'Two-decker':1,Battleship:1.5,Battlecruiser:2,Cruiser:.5}[units[i][1]]||0)+(sea.views.some(([code])=>code===s.code)?4:0):0}
  const beside=[]
  function names(){
    const flat=relief.hidden,boxes=[],u=flat?1200/wide:1
    const box=(x,y,w,h)=>[x-w,y-h,x+w,y+h],hit=(b,own)=>flat&&(b[0]<0||b[2]>1200)||boxes.some(o=>o!==own&&b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1])
    // On the map a name stands beside its ship and keeps clear of the others.
    const here=flat?units.map(unit=>{
      const at=place(unit,t)
      if(!at)return null
      const r=bows[unit[1]][0]*ink,half=[Math.abs(Math.sin(at[2]*Math.PI/180))*r+2.5*ink,Math.abs(Math.cos(at[2]*Math.PI/180))*r+2.5*ink]
      const own=box(at[0],at[1],...half)
      boxes.push(own)
      return [...at,...half,own]
    }):[]
    if(!flat)layer.setAttribute('viewBox','0 0 '+relief.clientWidth+' '+relief.clientHeight)
    const all=flat||get('#seaNames').checked
    for(const i of selected<0?rank:[selected,...rank.filter(k=>k!==selected)]){
      const node=nodes[i],name=node.querySelector('.shipName')
      let at=flat?here[i]:terrain?.label(i)
      if(!flat)node.setAttribute('transform',at?'translate('+at[0]+' '+at[1]+')':'translate(-999 0)')
      // In 3D the names of near ships are larger than those far away.
      const size=flat?11.5*grow(zoomed())*u:13*Math.min(1.5,Math.max(.85,(500/(at?.[3]||500))**.22))
      const half=name.textContent.length*size*.29+2*u,was=beside[i]
      if(at&&!flat&&(at[2]>2600||at[1]<6||at[0]<0||at[0]>relief.clientWidth))at=null
      const spots=flat&&at?[[at[3]+half,0],[-at[3]-half,0],[0,-at[4]-size*.55],[0,at[4]+size*.55]]:[[0,-size*.7],[0,-size*1.85]]
      const spot=at&&(all||i===selected)&&(spots.map((s,k)=>k).sort((a,b)=>(b===was)-(a===was)).map(k=>[...spots[k],k]).find(([x,y,k])=>{
        // A name stays where it is as long as it can, and needs some room to appear, so that it does not flicker.
        const more=k===was?0:size*.35
        return !hit(box(at[0]+x,at[1]+y,half+more,size*.5+more),flat&&at[5])
      })||(i===selected?[...spots[0],0]:null))
      beside[i]=spot?.[2]
      name.classList.toggle('away',!spot)
      if(!spot)continue
      name.setAttribute('x',spot[0]);name.setAttribute('y',spot[1]+size*.35);name.style.fontSize=size+'px';name.style.strokeWidth=3*u+'px'
      boxes.push(box(at[0]+spot[0],at[1]+spot[1],half,size*.5))
    }
    if(flat)placeNames(boxes.map(([a,b,c,d])=>({x:(a+c)/2,y:(b+d)/2,radius:(c-a)/2,high:(d-b)/2})))
  }
  // How far the map is zoomed in, 1 when all of it fits, or the part where the ships of a wide sea are.
  function zoomed(){
    if(!relief.hidden)return terrain.zoomed?.()??1
    const fit=Math.max(1,Math.min(field.clientWidth,field.clientHeight*1200/height))
    return sea?.frames?Math.max(.6,wide/fit*frameAt(sea.frames,t)[2]/1200):Math.max(1,wide/fit)
  }
  function refresh(){
    if(relief.hidden)wide=scene.clientWidth||wide
    const u=1200/wide,size=grow(zoomed())
    scale=size*(narrow.matches?.85:1)
    nameSize=size*(narrow.matches?11:14)*(sea&&relief.hidden?u:1)
    layer.style.setProperty('--name',nameSize+'px')
    if(sea&&relief.hidden){
      // Symbols stay readable from afar and shrink to the true size of the ships on zooming in.
      const real=2.9/sea.metres
      ink=Math.max(real,Math.min(1.3,1.1*u)*(sea.ink??1))
      spread=ink/real
    }
    if(!relief.hidden)layer.setAttribute('viewBox','0 0 '+relief.clientWidth+' '+relief.clientHeight)
    else layer.setAttribute('viewBox',sea?'0 0 1200 '+height:'0 0 '+wide+' '+wide*height/1200)
    draw(t-start)
  }
  mode.onclick=()=>relief.hidden?withPro(switchMode):switchMode()
  async function switchMode(){
    if(!el.isConnected)return
    mode.disabled=true
    const active=relief.hidden
    try{
      if(!terrain){
        mode.textContent=tr('Loading…')
        if(sea)terrain=await openSea()
        else{
          const {battleTerrain}=await import('./battleTerrain.js')
          terrain=await battleTerrain(relief,get('.field img'),()=>{if(terrain&&!frame)refresh()},data,battles.find(b=>b.id===data.id),play3D)
          setRelief()
          // A tap on the figures of a unit opens its report, after the tap has closed the one before.
          relief.querySelector('canvas').addEventListener('click',e=>{
            if(!tapped)return
            const box=e.target.getBoundingClientRect(),reach=Math.max(16,terrain.manPixels()*3),near=units.map((unit,i)=>{
              const at=place(unit,t)
              if(!at)return [i,1e9]
              const [x,y]=screen(at,terrain.tall(unit[1])/2)
              return [i,Math.hypot(e.clientX-box.left-x,(e.clientY-box.top-y)*1.3)]
            }).sort((a,b)=>a[1]-b[1])[0]
            if(near?.[1]<reach)pin(near[0])
          })
        }
        if(!el.isConnected)return terrain.dispose()
      }
      field.hidden=active
      relief.hidden=!active
      hear()
      mode.setAttribute('aria-pressed',active)
      syncHand()
      layer.classList.toggle('overSea',!!sea&&active)
      if(active){
        relief.append(info,layer)
        terrain.resize()
        noPhoto||=forPhotos()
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
      mode.textContent=tr(relief.hidden?mode3D:'2D map')
    }
  }
  /** Makes the battle known to the photo mode. Its eye: time, on land also landscape or map and the relief, camera. */
  let noPhoto
  function forPhotos(){
    const own=battles.find(b=>b.id===data.id),land=()=>sea?[]:[+(get('#battleLand').value==='land'),+get('#battleGain').value]
    return photoStage({canvas:terrain.canvas,renderer:terrain.renderer,draw:terrain.picture,link:()=>`#${own.id}-3d`,name:()=>[tr(data.title),own.date[language==='de'?1:0]],
      eye:()=>[t,...land(),...terrain.view()],
      stand([time,...seen]){
        seek(time)
        if(!sea){
          const [whole,gain]=seen.splice(0,2)
          get('#battleLand').value=whole?'land':'map'
          if([...get('#battleGain').options].some(o=>+o.value===gain))get('#battleGain').value=gain
          setRelief()
        }
        terrain.restore(seen)
      }})
  }
  async function openSea(){
    const {seaView}=await import('./seaView.js')
    const view=get('#seaLook')
    const made=seaView(relief,{data,year:fought,fleet:sea.scenes?sceneFleet(data):fleet,time:()=>t,playing:()=>!!frame,free:()=>{view.value='free'},boom:(far,big,gun)=>{if(frame)big?sound.blast(far):gun?.muskets?sound.muskets(far):sound.guns(far,gun||{cal:.2,count:1})},engine:sound.engine,changed:names})
    view.onchange=()=>{
      if(view.value==='follow')return made.look('follow')
      const [at,...rest]=sea.views[+view.value]
      made.look(at&&rest.length?at:sea.views[+view.value][0],...rest)
    }
    get('#seaNames').onchange=names
    // A tap on the water closes the report first, then the ship under the finger opens its own.
    made.canvas.addEventListener('click',e=>{
      if(!tapped)return
      const box=made.canvas.getBoundingClientRect(),i=made.pick(e.clientX-box.left,e.clientY-box.top)
      if(i>=0)pin(i)
    })
    made.canvas.addEventListener('dblclick',()=>{if(selected>=0)showShip(selected)})
    return made
  }
  function showShip(i){
    const known=sea.views.findIndex(([code])=>code===sea.ships[i].code)
    pin(i)
    terrain.look(sea.ships[i].code)
    get('#seaLook').value=known<0?'free':known
  }
  const [plus,minus,reset]=relief.querySelectorAll('.detailControls button')
  const hand=document.createElement('button')
  hand.innerHTML=icon(Hand)
  hand.title='Pan map with left mouse button'
  hand.setAttribute('aria-label',hand.title)
  hand.setAttribute('aria-pressed',String(!sea))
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
  reset.onclick=()=>{terrain.reset();if(sea)get('#seaLook').value='follow'}
  // The historical map comes first; who prefers the landscape gets it in the next battle too.
  const kept='battle-ground'
  function setRelief(){terrain.set(+get('#battleGain').value,get('#battleContours').checked,get('#battleLand').value==='land',get('#battleModels').checked)}
  if(!sea){
    try{if(localStorage.getItem(kept)==='land')get('#battleLand').value='land'}catch{}
    try{if(localStorage.getItem('battle-models')==='off')get('#battleModels').checked=false}catch{}
    for(const id of ['#battleGain','#battleContours'])get(id).onchange=setRelief
    get('#battleModels').onchange=()=>{setRelief();refresh();try{localStorage.setItem('battle-models',get('#battleModels').checked?'on':'off')}catch{}}
    get('#battleLand').onchange=()=>{setRelief();try{localStorage.setItem(kept,get('#battleLand').value)}catch{}}
  }
  // The guns are heard while the battle plays, in step with the shots that leave each battery on the map.
  const fought=battles.find(b=>b.id===data.id).year,sound=battleSound({year:fought,sea:!!sea}),loud=get('#battleSound')
  function hear(){frame&&gunSound.on?sound.start(!!sea&&!relief.hidden):sound.stop()}
  function mark(){loud.innerHTML=icon(gunSound.on?Volume2:VolumeX);loud.setAttribute('aria-pressed',gunSound.on)}
  loud.onclick=()=>{gunSound.toggle();mark();hear()}
  mark()
  const batteries=barrages.map(([, ,unit])=>{
    const model=guns.find(([i])=>units[i]===unit)?.[1]
    return {model,cal:calibreOf(unit[1],model,fought)}
  })
  let heard=t,listened=0,nearest={}
  // Tanks, aircraft and ships of a land battle: the nearest of each is heard, asked eight times a second. The one heard before stays when another is about as near.
  function engines(ear){
    if(performance.now()-listened<120)return
    listened=performance.now()
    const near={}
    for(const {slot,id,drive,at} of movingAt(data.id,units,t,place)){
      const [far,pan]=ear(at),d=far*(nearest[slot]?.id===id?.7:1)
      if(d<(near[slot]?.d??1100))near[slot]={d,id,drive,far,pan}
    }
    for(const slot of ['air','land','sea'])sound.engine(slot,near[slot]?.id,()=>near[slot].drive,near[slot]?.far,near[slot]?.pan)
    nearest=near
  }
  function gunfire(){
    const from=heard
    heard=t
    if(!frame||t<=from||t-from>.2||sea&&(fought<1300||!relief.hidden))return
    const box=relief.hidden?layer.getBoundingClientRect():relief.getBoundingClientRect(),seen=relief.hidden?field.getBoundingClientRect():box
    // Where a place is heard: how far, and from which side
    const ear=at=>{
      const [x,y]=screen(at),k=relief.hidden?box.width/(sea?1200:wide):1,u=((box.left+x*k-seen.left)/seen.width-.5)*2,v=((box.top+y*k-seen.top)/seen.height-.5)*2
      return [distanceIn(u,v,zoomed()),u*.7]
    }
    if(fielded[data.id])engines(ear)
    const beats=(rate,shift)=>Math.floor(t*rate+shift)>Math.floor(from*rate+shift)
    // The dot of a barrage leaves its battery four times in each phase.
    if(beats(4,0)){
      const firing=barrages.map((b,i)=>[b,i]).filter(([b])=>t>=b[0]&&t<b[1])
      for(let n=0;n<4&&firing.length;n++){
        const [[,,unit],i]=firing.splice(Math.floor(Math.random()*firing.length),1)[0],at=place(unit,t)
        if(!at)continue
        const [far,pan]=ear(at)
        later(n*140,()=>unit[1]==='Archers'?sound.cold('arrow',far,pan):sound.guns(far,{...batteries[i],pan}))
      }
    }
    if(!sea)clashes.forEach(([a,b,x,y],i)=>{if(t>=a&&t<b&&beats(fought<1450?9:5,i*.37))fought<1450?sound.cold('clash',...ear([x,y])):sound.muskets(...ear([x,y]))})
  }
  const later=(ms,run)=>ms?setTimeout(run,ms):run()
  function pause(){cancelAnimationFrame(frame);frame=0;transport();hear()}
  function tick(now){
    const elapsed=Math.min(100,now-last)
    last=now
    draw(t-start+elapsed*Number(speed.value)/(sea?relief.hidden?9000:sea.pace??24000:5500))
    gunfire()
    if(t===end+start)pause()
    else frame=requestAnimationFrame(tick)
  }
  function original(on){
    layer.style.display=on?'none':''
    get('#plateOnly').setAttribute('aria-pressed',on)
    if(sea)get('.paper').style.display=on?'none':''
    if(on){select(-1);pause()}
  }
  function seek(value,whole){pause();original(false);if(whole)stopDetail.follow?.();draw(value)}
  play.onclick=()=>{
    if(frame)return pause()
    original(false)
    if(t===end+start)draw(0)
    last=performance.now()
    frame=requestAnimationFrame(tick)
    transport()
    heard=t
    hear()
  }
  get('#plateOnly').onclick=()=>original(!layer.style.display)
  get('#prevPhase').onclick=()=>seek(Math.ceil(t-start)-1)
  get('#nextPhase').onclick=()=>seek(Math.floor(t-start)+1)
  range.oninput=()=>seek(+range.value)
  list.forEach((b,i)=>b.onclick=()=>seek(i,true))
  const shut=detailPage({name:'battle',view:el,open:()=>'plan',close:()=>el.close()})
  get('#backBattle').onclick=shut
  // Escape closes the details of a unit before the battle.
  onEscape(el,()=>{
    if(!pinned)return shut()
    select(-1)
    return true
  })
  el.onclose=()=>{
    select(-1)
    pause()
  }
  for(const option of picker.options)option.value=option.textContent
  const renderLabels=translateTemplate(el)
  const tones=tonePicker()
  get('.battlePanel').prepend(tones.label)
  const stopTone=onTone(()=>{if(layer.style.display)original(false)})
  get('#battleChoice').onchange=e=>choose(e.target.value,!relief.hidden)
  const {year,sides}=battles.find(b=>b.id===data.id)
  setScene({area:sea?'n':'w',years:[year,year],first:data.music&&'grenadiers',sides:sea&&sides[0]})
  const dropMusic=musicButton(get('.battleTop'))
  const stopButton=languageButton(get('.battleTop'))
  get('.battleTop').append(get('#backBattle'))
  const stopLabels=onLanguage(()=>{
    renderLabels()
    el.setAttribute('aria-label',tr(data.title))
    mode.textContent=tr(relief.hidden?mode3D:'2D map')
    reports=units.map(unit=>report(unit,data))
    nodes.forEach(node=>delete node.dataset.activity)
    fights.forEach((g,i)=>g.querySelector('title').textContent=tr('Fighting')+' · '+tr(clashes[i][4]))
    fire.forEach((g,i)=>g.querySelector('title').textContent=tr(barrages[i][2][2])+' · '+tr(barrages[i][2][1]==='Archers'?'arrows':'artillery fire'))
    markers()
    phase=-1
    draw(t-start)
    if(terrain)syncHand()
  })
  el.place=()=>({time:t-start,relief:!relief.hidden})
  el.restore=({time,relief:solid})=>{
    seek(time)
    if(solid===relief.hidden&&!mode.disabled)return mode.onclick()
  }
  el.play=()=>{if(!frame)play.onclick()}
  el.destroy=()=>{
    dropMusic()
    pause()
    stopButton()
    stopLabels()
    stopDetail()
    tones.stop()
    stopTone()
    noPhoto?.()
    terrain?.dispose()
    sound.stop()
    planSize.disconnect()
    el.remove()
  }
  return el
}
