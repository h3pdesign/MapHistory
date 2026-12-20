import {createElement,ArrowLeft,ChevronLeft,ChevronRight,Play,Pause,RotateCcw,Swords,Plus,Minus,Scan} from 'lucide'
import {mapDetail} from './mapDetail.js'
import {demCredit} from './export.js'
import './waterloo.css'

const phases=[
  ['06:00','Deployment','Wellington shelters much of his army behind the ridge. Hougoumont, La Haye Sainte and Papelotte guard the approaches. Napoleon deploys south of the valley.'],
  ['11:30','Hougoumont','Jérôme’s infantry pushes through the wood on the French left. British Guards and their allies defend the walled farm. Fighting here continues for most of the day.'],
  ['12:30','The north gate','French troops enter the courtyard before the defenders shut the gate behind them. Reille commits more men as the attack spreads around the orchard.'],
  ['13:00','Grand Battery','Guns massed east of the Brussels road bombard the ridge. The reverse slope shields many of Wellington’s men. Prussians approach from the east.'],
  ['13:30','D’Erlon advances','French I Corps crosses the valley in dense columns. The attack strikes the Allied left between La Haye Sainte and Papelotte. Picton’s infantry contests the crest.'],
  ['14:15','Heavy cavalry counterattack','The Union and Household brigades break into the French columns. Some horsemen continue downhill towards the guns, far beyond their supporting infantry.'],
  ['15:00','French counterstroke','French cavalry catches the scattered Allied horsemen. Both sides regroup. La Haye Sainte still blocks the direct approach along the Brussels road.'],
  ['16:00','Ney’s cavalry charges','French cavalry surges up the slope west of the road. Allied battalions form hollow squares. The horsemen repeatedly pass between them without breaking the line.'],
  ['16:30','Bülow enters the battle','Prussian IV Corps emerges from the woods near Frischermont and advances towards Plancenoit. Lobau turns east to protect the French right and rear.'],
  ['17:30','Pressure on two fronts','More French cavalry joins the attacks on the ridge. Bülow drives Lobau back towards Plancenoit. Napoleon sends the Young Guard to defend the village.'],
  ['18:15','La Haye Sainte falls','Short of ammunition, the King’s German Legion withdraws from the farm. French guns move close to the ridge. Plancenoit changes hands as the Prussians attack.'],
  ['19:00','The Guard advances','With Plancenoit briefly secured, Napoleon sends battalions of the Imperial Guard uphill. Zieten’s Prussians reinforce Wellington’s left around Papelotte.'],
  ['19:45','The Guard recoils','Allied infantry meets the Guard with close volleys and attacks its flank. The French assault breaks. Wellington orders a general advance.'],
  ['20:30','Retreat and pursuit','Plancenoit falls to the Prussians. The French army streams south as the Allies advance. Wellington and Blücher meet near La Belle Alliance, and the Prussians pursue into the night.']
]
// Coordinates in the 1200 × 702 printed plate. Each key is a phase index.
// Intermediate keys show reversals within a phase, not measured positions.
const armies=['Anglo-Allied','French','Prussian']
const colours=['#be392b','#154e9e','#126749']
const symbols={
  Infantry:'<rect x="-18" y="-6" width="36" height="12"/>',
  Cavalry:'<rect x="-9" y="-9" width="18" height="18"/><path d="M-8 8L8 -8" fill="none"/>',
  Artillery:'<path d="M-18 -5v10M18 -5v10M-18 0H18" stroke="currentColor" stroke-width="4"/><circle cx="-11" r="4"/><circle r="4"/><circle cx="11" r="4"/>',
  Square:'<path fill-rule="evenodd" d="M-11 -11h22v22h-22Z M-5 -5v10h10v-10Z"/>'
}
const units=[
  [0,'Infantry','Guards at Hougoumont',[[0,390,350],[1,384,365],[2,391,353],[12,391,353],[13,430,449]]],
  [0,'Infantry','King’s German Legion',[[0,542,248],[9,542,248],[10,506,185],[12,506,185],[13,553,342]]],
  [0,'Infantry','Nassau at Papelotte',[[0,758,194],[4,744,175],[6,758,194],[11,758,194],[13,710,327]]],
  [0,'Infantry','Picton’s division',[[0,628,173],[4,622,202],[5,625,177],[12,625,177],[13,657,367]]],
  [0,'Infantry','British Foot Guards',[[0,451,194],[6,451,194],[7,443,218],[11,443,218],[12,449,244],[13,516,402]],true],
  [0,'Infantry','Alten’s division',[[0,500,213],[6,500,213],[7,501,228],[10,486,200],[12,500,225],[13,554,393]],true],
  [0,'Infantry','Clinton’s division',[[0,347,195],[6,347,195],[7,385,241],[11,385,241],[12,386,279],[13,379,424]],true],
  [0,'Artillery','Allied ridge batteries',[[0,574,208],[10,574,208],[12,574,208],[13,583,311]]],
  [0,'Cavalry','Union Brigade',[[0,627,138],[4,627,138],[4.5,649,233],[5,663,309],[6,693,132],[12,693,132],[13,745,357]]],
  [0,'Cavalry','Household Brigade',[[0,513,153],[4,513,153],[5,512,314],[6,463,131],[12,463,131],[13,474,380]]],
  [1,'Infantry','Jérôme’s division',[[0,348,428],[1,353,386],[2,359,338],[3,355,374],[12,355,374],[13,339,535]]],
  [1,'Infantry','Reille’s II Corps',[[0,454,437],[2,425,379],[10,421,346],[12,421,346],[13,461,557]]],
  [1,'Artillery','Grand Battery',[[0,646,372],[3,636,328],[5,612,366],[6,636,328],[10,578,255],[12,578,255],[13,608,480]]],
  [1,'Infantry','D’Erlon · left columns',[[0,619,398],[3,619,398],[4,594,237],[5,602,307],[6,602,371],[9,580,296],[10,542,248],[12,542,248],[13,593,556]]],
  [1,'Infantry','D’Erlon · right columns',[[0,727,346],[3,727,346],[4,690,212],[5,717,279],[6,727,346],[10,706,262],[12,718,281],[13,678,460]]],
  [1,'Cavalry','French right cavalry',[[0,788,354],[5,713,332],[6,674,263],[7,763,365],[9,720,398],[12,708,400],[13,648,535]]],
  [1,'Cavalry','Milhaud’s cuirassiers',[[0,645,435],[6,617,402],[7,472,251],[7.5,484,340],[8,466,205],[8.5,494,341],[9,470,246],[10,490,399],[12,490,399],[13,512,549]]],
  [1,'Cavalry','Kellermann’s cavalry',[[0,423,478],[7,423,478],[8,403,310],[9,414,218],[10,457,374],[12,457,374],[13,398,536]]],
  [1,'Infantry','Lobau’s VI Corps',[[0,550,469],[5,667,438],[7,775,417],[8,799,433],[9,748,475],[10,678,497],[12,681,503],[13,613,600]]],
  [1,'Infantry','Young Guard',[[0,534,549],[8,534,549],[9,664,545],[10,703,530],[11,724,515],[12,708,530],[13,574,615]]],
  [1,'Infantry','Imperial Guard · assault',[[0,577,550],[9,577,550],[10,542,399],[11,498,298],[11.5,465,233],[12,483,329],[13,532,595]]],
  [2,'Infantry','Bülow’s IV Corps',[[7,1050,390],[8,852,423],[9,789,487],[10,732,507],[11,780,527],[12,753,520],[13,690,552]]],
  [2,'Artillery','Prussian batteries',[[7,1067,451],[8,902,461],[10,828,485],[13,768,546]]],
  [2,'Infantry','Pirch’s II Corps',[[9,1020,501],[11,842,565],[12,776,565],[13,657,597]]],
  [2,'Infantry','Zieten’s I Corps',[[10,1048,158],[11,829,190],[12,783,245],[13,751,413]]]
]
const places=[[390,397,'Hougoumont'],[547,276,'La Haye Sainte'],[768,164,'Papelotte'],[722,582,'Plancenoit'],[553,420,'La Belle Alliance'],[552,110,'Mont-Saint-Jean']]
// Phase intervals describe sectors of engagement, not individual volleys.
const clashes=[
  [1,12.25,382,378,'Hougoumont'],[2,2.7,384,333,'North gate'],
  [3.8,5.5,643,219,'Allied left'],[4.6,6.2,681,294,'Cavalry counterattack'],
  [6.85,9.7,452,245,'Cavalry against squares'],[8,9.3,794,459,'Eastern flank'],
  [9,12.95,725,547,'Plancenoit'],[9.2,10.4,522,249,'La Haye Sainte'],
  [11,12.4,762,217,'Papelotte'],[11.2,12.25,467,223,'Guard repulsed']
]
const barrages=[
  [1,2.8,'Grand Battery',[394,360]],[3,4.2,'Grand Battery',[602,192]],
  [3.6,5,'Allied ridge batteries',[644,303]],[6.4,9.6,'Allied ridge batteries',[486,327]],
  [7.6,9.5,'Prussian batteries',[763,430]],[9.5,12.6,'Prussian batteries',[714,510]],
  [10,11.9,'Grand Battery',[525,177]],[11,12.2,'Allied ridge batteries',[484,290]]
].map(([from,to,name,target])=>[from,to,units.find(u=>u[2]===name),target])
function position(path,t){
  const next=path.findIndex(([phase])=>phase>t)
  if(next===0)return null
  if(next<0)return path.at(-1).slice(1)
  const [a,x,y]=path[next-1],[b,u,v]=path[next]
  const k=(t-a)/(b-a)
  return [x+(u-x)*k,y+(v-y)*k]
}

export function createBattle(){
  const el=document.createElement('dialog')
  el.id='battle'
  el.setAttribute('aria-label','Battle of Waterloo')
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
    <div class="battleTop"><button aria-label="Back to terrain" id="backBattle">${icon(ArrowLeft)}</button>
      <h1>Waterloo</h1><span>18 June 1815</span><div class="spacer"></div>
      <button id="battleMode" aria-pressed="false">3D terrain</button>
      <button id="plateOnly" aria-pressed="false">Original map</button></div>
    <div class="field"><div class="battleInfo" hidden></div></div>
    <div class="field reliefField" hidden>
      <div class="reliefTools">
        <label>Relief <select id="battleGain"><option>1</option><option selected>4</option><option>8</option><option>12</option><option>16</option></select>×</label>
        <label><input id="battleContours" type="checkbox">Contours</label>
      </div>
      <div class="detailControls">
        <button aria-label="Zoom in">${icon(Plus)}</button>
        <button aria-label="Zoom out">${icon(Minus)}</button>
        <button aria-label="Reset terrain">${icon(Scan)}</button>
      </div>
    </div>
    <div class="battlePanel">
      <div class="battleKicker">Battle phases · approximate times</div>
      <div class="phaseList">${phases.map(([time,name],i)=>`<button data-phase="${i}"><time>${time}</time>${name}</button>`).join('')}</div>
      <div class="battleKey">${armies.map((name,i)=>`<span><i style="background:${colours[i]}"></i>${name}</span>`).join('')}</div>
      <div class="battleKey">${Object.entries(symbols).map(([name,s])=>`<span><svg viewBox="-21 -14 42 28" aria-hidden="true">${s}</svg>${name}</span>`).join('')}</div>
      <div class="battleKey actionKey"><label><input type="checkbox" id="showActions" checked>Action</label><span>${icon(Swords)} Fighting</span><span><b>➝</b> Gunfire</span></div>
      <details><summary>Sources and interpretation</summary>
      <p>Selected formations, schematic movements and compressed time. Dashed trails show recent movement. Symbols do not show troop strength. The printed positions on the <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Plan_of_the_Battle_Field_of_Waterloo.jpg">1908 plan</a> remain fixed. Select Original map to inspect them.</p>
      <p>Crossed swords show areas of fighting. Dashed gold lines indicate approximate directions of artillery fire. These are interpretive cues, not recorded shots.</p>
      <p>3D uses modern <a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noopener">Copernicus GLO-30</a> elevations, including later changes to the battlefield. Five landmarks give an approximate fit (39 m RMS). Drag to orbit, right-drag to pan, scroll to zoom, Shift + scroll to rotate.</p>
      <p>DEM ${demCredit}</p>
      <p>Symbols adapted from <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:PLAN_DU_CHAMP_DE_BATAILLE_DE_WATERLOO_(W.B._CRAAN,_1816).jpg">Craan’s 1816 key</a>, with a diagonal for cavalry and a hollow square for defensive formations. Army colours follow the 1908 plate.</p>
      <p>Timing varies between accounts. See <a target="_blank" rel="noopener" href="https://library.brown.edu/cds/askb/waterloo/battle.html">Brown University</a> and the <a target="_blank" rel="noopener" href="https://www.nam.ac.uk/explore/battle-waterloo">National Army Museum</a>.</p></details>
    </div>
    <div class="battlePlayer">
      <div class="transport"><button id="prevPhase" aria-label="Previous phase">${icon(ChevronLeft)}</button><button id="playBattle"></button><button id="nextPhase" aria-label="Next phase">${icon(ChevronRight)}</button>
      <input type="range" min="0" max="${phases.length-1}" step=".001" value="0" aria-label="Battle progress">
      <select aria-label="Playback speed"><option value=".5">½×</option><option selected value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select></div>
      <h2></h2><p></p>
    </div>`
  document.body.append(el)
  const get=s=>el.querySelector(s)
  const field=get('.field'),scene=document.createElement('div')
  scene.innerHTML=`<img alt="Plan of the battle field of Waterloo, 1908" src="./waterloo.jpg" draggable="false">
    <svg viewBox="0 0 1200 702" preserveAspectRatio="none" class="formations">
      <g class="marches">${units.map(([army])=>`<path stroke="${colours[army]}"/>`).join('')}</g>
      <g class="combat">
        ${barrages.map(([, ,unit])=>`<g class="fire"><title>${unit[2]} · artillery fire</title><path/><path/><circle r="5"/></g>`).join('')}
        ${clashes.map(([,,, ,name])=>`<g class="clash"><title>Fighting · ${name}</title><circle r="14"/><circle r="11"/><g transform="translate(-8 -8)">${icon(Swords)}</g></g>`).join('')}
      </g>
      ${places.map(([x,y,name])=>`<text x="${x}" y="${y}">${name}</text>`).join('')}
      ${units.map(([army,type,name])=>`<g role="button" tabindex="0" aria-label="${name}" color="${colours[army]}"><rect x="-22" y="-16" width="44" height="32" fill="transparent" stroke="none"/><g>${symbols[type]}</g></g>`).join('')}
    </svg>`
  mapDetail(field,scene,5172/3024,5172)
  const layer=get('.formations'),info=get('.battleInfo')
  const relief=get('.reliefField'),mode=get('#battleMode')
  const labels=layer.querySelectorAll('text')
  const fights=layer.querySelectorAll('.clash'),fire=layer.querySelectorAll('.fire')
  let terrain
  const screen=p=>relief.hidden?p:terrain.project(p)
  function action(){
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
      const start=screen(position(unit[3],t)),end=screen(target)
      const path='M'+start.join(' ')+'L'+end.join(' ')
      const [,outline,line,shot]=g.children
      outline.setAttribute('d',path)
      line.setAttribute('d',path)
      const k=(t*4)%1
      shot.setAttribute('cx',start[0]+(end[0]-start[0])*k)
      shot.setAttribute('cy',start[1]+(end[1]-start[1])*k)
    })
  }
  get('#showActions').onchange=e=>{get('.combat').style.display=e.target.checked?'':'none'}
  const trails=layer.querySelectorAll('.marches path')
  const nodes=[...layer.querySelectorAll('[role=button]')]
  const list=[...el.querySelectorAll('[data-phase]')]
  const play=get('#playBattle'),range=get('.transport input'),speed=get('.transport select'),end=phases.length-1
  let t=0,phase=-1,frame=0,last,selected=-1
  function select(i){
    selected=i
    info.hidden=i<0
    if(i>=0){
      const [army,,name]=units[i]
      info.textContent=name+' · '+armies[army]+' · '+nodes[i].dataset.type
      info.style.borderLeftColor=colours[army]
    }
  }
  nodes.forEach((node,i)=>{
    node.onclick=()=>select(i)
    node.onpointerenter=e=>{if(e.pointerType==='mouse')select(i)}
    node.onfocus=()=>select(i)
    node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(i)}}
  })
  el.addEventListener('pointerdown',e=>{if(!e.target.closest('[role=button]'))select(-1)})
  function transport(){
    play.innerHTML=icon(frame?Pause:t===end?RotateCcw:Play)
    play.setAttribute('aria-label',frame?'Pause':t===end?'Replay':'Play')
  }
  function draw(value){
    t=Math.min(end,Math.max(0,value))
    range.value=t
    range.style.setProperty('--pct',t/end*100+'%')
    get('#prevPhase').disabled=t===0
    const index=Math.floor(t)
    if(index!==phase){
      phase=index
      const [time,name,note]=phases[phase]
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
      get('#nextPhase').disabled=t===end
      transport()
    }
    action()
    nodes.forEach((node,i)=>{
      const route=units[i][3]
      const pos=position(route,t)
      const prev=position(route,Math.max(0,t-.35))
      const trail=trails[i]
      if(prev&&pos&&Math.hypot(pos[0]-prev[0],pos[1]-prev[1])>20){
        trail.setAttribute('d','M'+screen(prev).join(' ')+'L'+screen(pos).join(' '))
      }else trail.removeAttribute('d')
      node.style.display=pos?'':'none'
      if(!pos){if(i===selected)select(-1);return}
      node.setAttribute('transform','translate('+screen(pos).join(' ')+')')
      const type=units[i][4]&&t>=7&&t<11?'Square':units[i][1]
      if(node.dataset.type!==type){
        node.dataset.type=type
        node.lastElementChild.innerHTML=symbols[type]
        if(i===selected)select(i)
      }
    })
  }
  function refresh(){
    if(!relief.hidden)layer.setAttribute('viewBox','0 0 '+relief.clientWidth+' '+relief.clientHeight)
    else layer.setAttribute('viewBox','0 0 1200 702')
    labels.forEach((label,i)=>{
      const [x,y]=screen(places[i])
      label.setAttribute('x',x)
      label.setAttribute('y',y+(relief.hidden?0:[18,15,-14,18,18,-16][i]))
    })
    draw(t)
  }
  mode.onclick=async()=>{
    mode.disabled=true
    const active=relief.hidden
    try{
      if(!terrain){
        mode.textContent='Loading…'
        const {battleTerrain}=await import('./battleTerrain.js')
        terrain=await battleTerrain(relief,get('.field img'),refresh)
      }
      field.hidden=active
      relief.hidden=!active
      mode.setAttribute('aria-pressed',active)
      select(-1)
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
      info.textContent='Unable to load 3D terrain. The 2D plan remains available.'
    }finally{
      mode.disabled=false
      mode.textContent=relief.hidden?'3D terrain':'2D map'
    }
  }
  const [plus,minus,reset]=relief.querySelectorAll('button')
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
    draw(t+elapsed*Number(speed.value)/5500)
    if(t===end)pause()
    else frame=requestAnimationFrame(tick)
  }
  function original(on){
    layer.style.display=on?'none':''
    get('#plateOnly').setAttribute('aria-pressed',on)
    select(-1)
    if(on)pause()
  }
  function seek(value){pause();original(false);draw(value)}
  play.onclick=()=>{
    if(frame)return pause()
    original(false)
    if(t===end)draw(0)
    last=performance.now()
    frame=requestAnimationFrame(tick)
    transport()
  }
  get('#plateOnly').onclick=()=>original(!layer.style.display)
  get('#prevPhase').onclick=()=>seek(Math.ceil(t)-1)
  get('#nextPhase').onclick=()=>seek(Math.floor(t)+1)
  range.oninput=()=>seek(+range.value)
  list.forEach((b,i)=>b.onclick=()=>seek(i))
  get('#backBattle').onclick=()=>el.close()
  el.onclose=()=>{
    pause()
    if(location.hash.startsWith('#waterloo'))history.replaceState(null,'',location.pathname+location.search)
  }
  draw(0)
  return el
}
