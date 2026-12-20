import {createElement,ArrowLeft,ChevronLeft,ChevronRight,Play,Pause,RotateCcw} from 'lucide'
import {mapDetail} from './mapDetail.js'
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
    <div class="battleTop"><button aria-label="Back to terrain" id="backBattle">${icon(ArrowLeft)}</button>
      <h1>Waterloo</h1><span>18 June 1815</span><div class="spacer"></div>
      <button id="plateOnly" aria-pressed="false">Original map</button></div>
    <div class="field"><div class="battleInfo" hidden></div></div>
    <div class="battlePanel">
      <div class="battleKicker">Battle phases · approximate times</div>
      <div class="phaseList">${phases.map(([time,name],i)=>`<button data-phase="${i}"><time>${time}</time>${name}</button>`).join('')}</div>
      <div class="battleKey">${armies.map((name,i)=>`<span><i style="background:${colours[i]}"></i>${name}</span>`).join('')}</div>
      <div class="battleKey">${Object.entries(symbols).map(([name,s])=>`<span><svg viewBox="-21 -14 42 28" aria-hidden="true">${s}</svg>${name}</span>`).join('')}</div>
      <details><summary>Sources and interpretation</summary>
      <p>Selected formations, schematic movements and compressed time. Dashed trails show recent movement. Symbols do not show troop strength. The printed positions on the <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Plan_of_the_Battle_Field_of_Waterloo.jpg">1908 plan</a> remain fixed. Select Original map to inspect them.</p>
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
  scene.innerHTML=`<img alt="Plan of the battle field of Waterloo, 1908" src="./waterloo.webp" draggable="false">
    <svg viewBox="0 0 1200 702" class="formations">
      <g class="marches">${units.map(([army])=>`<path stroke="${colours[army]}"/>`).join('')}</g>
      ${places.map(([x,y,name])=>`<text x="${x}" y="${y}">${name}</text>`).join('')}
      ${units.map(([army,type,name])=>`<g role="button" tabindex="0" aria-label="${name}" color="${colours[army]}"><rect x="-22" y="-16" width="44" height="32" fill="transparent" stroke="none"/><g>${symbols[type]}</g></g>`).join('')}
    </svg>`
  mapDetail(field,scene,1200/702)
  const layer=get('.formations'),info=get('.battleInfo')
  const trails=layer.querySelectorAll('.marches path')
  const nodes=[...layer.querySelectorAll('[role=button]')]
  const list=[...el.querySelectorAll('[data-phase]')]
  const play=get('#playBattle'),range=get('input'),speed=get('select'),end=phases.length-1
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
  field.addEventListener('pointerdown',e=>{if(!e.target.closest('[role=button]'))select(-1)})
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
    nodes.forEach((node,i)=>{
      const route=units[i][3]
      const pos=position(route,t)
      const prev=position(route,Math.max(0,t-.35))
      const trail=trails[i]
      if(prev&&pos&&Math.hypot(pos[0]-prev[0],pos[1]-prev[1])>20){
        trail.setAttribute('d','M'+prev.join(' ')+'L'+pos.join(' '))
      }else trail.removeAttribute('d')
      node.style.display=pos?'':'none'
      if(!pos){if(i===selected)select(-1);return}
      node.setAttribute('transform','translate('+pos.join(' ')+')')
      const type=units[i][4]&&t>=7&&t<11?'Square':units[i][1]
      if(node.dataset.type!==type){
        node.dataset.type=type
        node.lastElementChild.innerHTML=symbols[type]
        if(i===selected)select(i)
      }
    })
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
    if(location.hash==='#waterloo')history.replaceState(null,'',location.pathname+location.search)
  }
  draw(0)
  return el
}
