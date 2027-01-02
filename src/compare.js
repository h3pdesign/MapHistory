import {createElement,ArrowLeft,ArrowLeftRight,Maximize,Minimize,Minus,Plus,Search} from 'lucide'
import {language,onLanguage,languageButton} from './i18n.js'
import {musicButton} from './musicSwitch.js'
import {leaving} from './trail.js'
import {yearText} from './artData.js'
import {fetch} from './files.js'
import {fillScreen} from './fullScreen.js'
import {known} from './shipRegister.js'
import {compareList,measuresOf,pairs} from './compareData.js'
import {factLines,fillCard,heavy,kindButtons,pressKind} from './partCard.js'
import {twinOf} from './partFacts.js'
import {bodyOf,partWords} from './partWords.js'
import './compare.css'

// Up to four models of the atlas side by side at their true size.
const t=(en,de)=>language==='de'?de:en,of=([en,de=en])=>t(en,de)
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss').replaceAll('ø','o').replaceAll('æ','ae').replaceAll('ł','l').replace(/[ʻ’'“”„"]/g,'')
const make=(tag,name='',...parts)=>{
  const el=document.createElement(tag)
  el.className=name
  el.append(...parts.filter(Boolean))
  return el
}
const button=(name,action,...parts)=>Object.assign(make('button',name,...parts),{type:'button',onclick:action})
const figure=(n,digits)=>n.toLocaleString(language==='de'?'de':'en',{maximumFractionDigits:digits,minimumFractionDigits:0})
const metres=n=>figure(n,n<10?2:1)+' m'
const groups={ships:['Ships','Schiffe'],planes:['Aircraft','Flugzeuge'],airships:['Airships','Luftschiffe'],cars:['Cars','Autos'],trains:['Trains','Züge'],arms:['Tanks and guns','Panzer und Geschütze'],ordnance:['Torpedoes, bombs and shells','Torpedos, Bomben und Granaten'],units:['Soldiers','Soldaten'],space:['Space','Raumfahrt']}
const looks={over:['Overview','Übersicht'],side:['Side','Seite'],above:['Above','Oben'],front:['Front','Vorn']}
const MOST=60

export function createCompare(leave){
  const el=make('dialog')
  el.id='compare'
  el.innerHTML=`<header><button class="icon" data-back></button><h1></h1><div class="spacer"></div></header>
    <div class="comparePage">
      <div class="comparePair"><div></div><button class="compareSwap"></button><div></div></div>
      <div class="compareExtra"><div></div><div></div><button class="compareAdd"></button></div>
      <div class="comparePick" role="group" hidden><div><label><input type="search"></label><div class="compareGroups" role="group"></div><button data-close></button></div><div class="compareFound"></div></div>
      <div class="compareScene"><div class="compareStage"><div class="compareView"></div><svg aria-hidden="true"></svg><div class="compareNames" aria-hidden="true"></div>
        <input class="compareDivider" type="range" min="2" max="98" value="50" hidden><p class="compareWait" role="status"></p><div class="compareRuler" aria-hidden="true"><i></i><span></span></div>
        <div class="compareLooks" role="group"></div><button class="compareFull"></button><div class="compareNear" role="group"></div></div>
        <section class="partCard" aria-live="polite" hidden></section></div>
      <div role="separator" aria-orientation="horizontal" tabindex="0" aria-valuemin="260" aria-valuenow="500" class="compareResize"></div>
      <div class="partKinds" role="group"></div>
      <div class="compareText"><p class="compareSay" aria-live="polite"></p><table></table><div class="compareNotes"></div><h2></h2><div class="comparePairs"></div></div>
    </div>`
  document.body.append(el)
  const q=s=>el.querySelector(s),picker=q('.comparePick'),search=q('[type=search]'),found=q('.compareFound'),names=q('.compareNames'),lines=q('svg'),wait=q('.compareWait'),cards=[...el.querySelectorAll('.comparePair>div,.compareExtra>div')]
  musicButton(q('header'));languageButton(q('header'))
  q('[data-back]').append(createElement(ArrowLeft));q('.compareSwap').append(createElement(ArrowLeftRight));search.before(createElement(Search))
  let list=[],byId=new Map(),pair=[null,null],boxes=[null,null],parts=[[],[]],part=null,stage=null,slot=0,group='',busy=0,failed=false,mine=0
  const name=e=>of(e.n),kindText=e=>{const type=e.type?of(e.type):of(known.kinds[e.kind].slice(2));return [type,e.b&&of(known.builds[e.b]),e.y!==undefined&&yearText({y:e.y})].filter(Boolean).join(' · ')}
  const image=e=>Object.assign(new Image(432,288),{src:e.picture,alt:'',decoding:'async',loading:'lazy',className:e.night?'night':''})
  const measures=i=>boxes[i]&&measuresOf(pair[i],boxes[i])

  // Full screen for the picture alone. A phone that has none for a page still gives it the whole window.
  const whole=()=>el.classList.contains('immersive'),full=q('.compareFull')
  function screenLabel(){
    full.replaceChildren(createElement(whole()?Minimize:Maximize))
    full.title=whole()?t('Exit full screen','Vollbild beenden'):t('Full screen','Vollbild')
    full.setAttribute('aria-label',full.title)
  }
  function fullscreen(on){
    if(on===whole())return
    el.classList.toggle('immersive',on)
    screenLabel()
    fillScreen(q('.comparePage'),on,whole)
  }
  full.onclick=()=>{
    if(!picker.hidden){picker.hidden=true;drawCards()}
    fullscreen(!whole())
  }
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&whole()){el.classList.remove('immersive');screenLabel()}})

  const divider=q('.compareDivider'),add=q('.compareAdd')
  const handle=q('.compareResize'),viewport=q('.compareStage')
  const resizeHeight=y=>{
    const height=Math.round(Math.max(260,Math.min(innerHeight*.88,y)))
    viewport.style.setProperty('--stage-height',height+'px')
    handle.setAttribute('aria-valuenow',height)
  }
  handle.onpointerdown=e=>{
    e.preventDefault();handle.setPointerCapture(e.pointerId)
    const start=viewport.clientHeight-e.clientY
    handle.onpointermove=event=>resizeHeight(start+event.clientY)
  }
  handle.onlostpointercapture=()=>{handle.onpointermove=null}
  handle.onfocus=()=>handle.setAttribute('aria-valuenow',viewport.clientHeight)
  handle.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault();resizeHeight(viewport.clientHeight+(e.key==='ArrowUp'?-30:30))
  }
  handle.ondblclick=()=>viewport.style.removeProperty('--stage-height')
  divider.oninput=()=>{stage?.divider(divider.value/100);divider.parentElement.style.setProperty('--divide',divider.value+'%')}
  add.onclick=()=>pick(pair.length)
  function drawCards(){
    add.hidden=pair.length>=4
    add.textContent=t('+ Add a model','+ Modell hinzufügen')
    add.setAttribute('aria-expanded',String(!picker.hidden&&slot===pair.length))
    q('[data-look=split]').hidden=pair.length!==2
    if(pair.length!==2&&stage?.at==='split')stage.view('over',true)
    cards.forEach((card,i)=>{
      card.hidden=!pair[i]
      if(card.hidden){card.replaceChildren();return}
      const e=pair[i],b=button('compareCard',()=>pick(i),image(e),make('span','',make('small','',t('Model ','Modell ')+(i+1)),make('strong','',name(e)),make('span','',kindText(e))),make('em','',t('Change','Ändern')))
      b.dataset.slot=i
      b.setAttribute('aria-expanded',String(!picker.hidden&&slot===i))
      card.replaceChildren(b)
      if(i>1){
        const remove=button('compareRemove',()=>{picker.hidden=true;leaving();show(...pair.filter((_,index)=>index!==i))},'×')
        remove.setAttribute('aria-label',t('Remove ','Entfernen ')+name(e));card.append(remove)
      }
    })
  }
  function pick(i){
    const same=!picker.hidden&&slot===i
    if(same)return shut()
    slot=i
    picker.hidden=false
    search.value=''
    drawCards();filter()
    search.focus()
  }
  function shut(){
    picker.hidden=true
    drawCards()
    ;(cards[slot].firstChild||add).focus({preventScroll:true})
  }
  function filter(){
    const text=normalize(search.value.trim()),terms=text.split(/\s+/),rank=e=>{const n=e.names.findIndex(n=>n.startsWith(text));return text&&e.names.includes(text)?0:text&&n>=0?1:e.known||e.group!=='ships'?2:3}
    const all=list.filter(e=>(!group||e.group===group)&&terms.every(w=>e.words.includes(w))),best=all.map(e=>[rank(e),e]).sort((a,b)=>a[0]-b[0]).slice(0,MOST).map(r=>r[1])
    found.replaceChildren(...[...best.map(e=>button('compareTile',()=>{
      leaving()
      picker.hidden=true
      const next=[...pair];next[slot]=e
      show(...next)
      ;(cards[slot].firstChild||add).focus({preventScroll:true})
    },image(e),make('strong','',name(e)),make('small','',kindText(e)))),all.length>MOST&&make('p','',t(`${figure(all.length,0)} models match. Type more of the name to find the others.`,`${figure(all.length,0)} Modelle passen. Geben Sie mehr vom Namen ein, um die übrigen zu finden.`)),!all.length&&make('p','',t('No model matches. Try another word.','Kein Modell passt dazu. Versuchen Sie es mit einem anderen Wort.'))].filter(Boolean))
    found.scrollTop=0
    for(const b of q('.compareGroups').children)b.setAttribute('aria-pressed',String(b.dataset.group===group))
  }
  // The largest measure tells how big a thing is: a ship by its length, a rocket or a man by the height.
  const words={l:['long','lang'],w:['wide','breit'],h:['high','hoch']}
  const word=k=>t(...words[k])
  function sentence(){
    const all=pair.map((_,i)=>measures(i))
    if(all.some(m=>!m))return ''
    if(pair.length>2)return t('All models share one scale.','Alle Modelle haben denselben Maßstab.')
    const big=all.map((m,i)=>{const space=pair[i].group==='space',k=pair[i].group==='units'?'h':(space?['h','w','l']:['l','h','w']).reduce((a,b)=>m[b].m>m[a].m*(space?1.3:1.02)?b:a);return [k,m[k].m]}),i=big[0][1]>=big[1][1]?0:1,[a,b]=[big[i],big[1-i]],k=a[1]/b[1],times=figure(k,k<10?1:0),[x,y]=[pair[i],pair[1-i]].map(name)
    // What a soldier carries says little about his size.
    const n=pair.findIndex(e=>e.group!=='units')
    if(n>=0&&pair[1-n].group==='units'){
      const [k,m]=big[n],men=figure(m/1.75,m<17?1:0)
      return t(`${name(pair[n])} is ${metres(m)} ${word(k)}. That is ${men} times the height of a person of 1.75 m.`,`${name(pair[n])} ist ${metres(m)} ${word(k)}. Das ist ${men}-mal die Größe eines Menschen von 1,75 m.`)
    }
    if(a[0]===b[0])return k<1.05?t(`${x} and ${y} are about equally ${word(a[0])}.`,`${x} und ${y} sind etwa gleich ${word(a[0])}.`):t(`${x} is ${times} times as ${word(a[0])} as ${y}.`,`${x} ist ${times}-mal so ${word(a[0])} wie ${y}.`)
    return t(`${x} is ${metres(a[1])} ${word(a[0])}, ${y} ${metres(b[1])} ${word(b[0])}`,`${x} ist ${metres(a[1])} ${word(a[0])}, ${y} ${metres(b[1])} ${word(b[0])}`)+(k<1.05?'.':t(`. That is ${times} to 1.`,`. Das ist ${times} zu 1.`))
  }
  function drawText(){
    q('.compareSay').textContent=sentence()
    const all=pair.map((_,i)=>measures(i)),rows=[['l',['Length','Länge']],['w',['Width or span','Breite oder Spannweite']],['h',['Height','Höhe']]]
    const cell=(m,e,k)=>{
      if(!m)return make('td','','–')
      const v=m[k]
      if(!v)return make('td','','–')
      const extra=v.sure?k==='l'&&e.between?t('between the perpendiculars','zwischen den Loten'):'':v.model||e.rough&&k!=='h'?t('estimated','geschätzt'):t('estimated, from the model','geschätzt, nach dem Modell')
      return make('td','',make('span','',metres(v.m)),make('small','',[extra,v.model&&t(`model: ${metres(v.model)}`,`Modell: ${metres(v.model)}`)].filter(Boolean).join(', ')))
    }
    const table=q('table'),head=make('tr','',make('td'),...pair.map(e=>Object.assign(make('th','',Object.assign(make('a','',name(e)),{href:e.link})),{scope:'col'})))
    table.replaceChildren(make('thead','',head),make('tbody','',...rows.map(([k,n])=>make('tr','',Object.assign(make('th','',of(n)),{scope:'row'}),...pair.map((e,i)=>cell(all[i],e,k))))))
    const notes=[t('Heights of ships are measured from the water to the top of the masts. The orange figure is a person of 1.75 m. The picture has no perspective, so near and far things keep the same scale.','Die Höhe von Schiffen gilt vom Wasser bis zu den Mastspitzen. Die orange Figur ist ein Mensch von 1,75 m. Das Bild hat keine Perspektive, Nahes und Fernes haben denselben Maßstab.')]
    if(pair.some(e=>e.group==='units'))notes.push(t('The height of soldiers counts everything they carry, such as spears, flags and plumes, and their horses.','Die Höhe der Soldaten zählt alles mit, was sie tragen, etwa Speere, Fahnen und Federbüsche, und ihre Pferde.'))
    if(pair.some(e=>e.group==='ordnance'))notes.push(t('The height of torpedoes, bombs and shells counts the wooden chocks they lie on.','Die Höhe von Torpedos, Bomben und Granaten zählt die Holzklötze mit, auf denen sie liegen.'))
    if(pair.some(e=>e.kind==='tank'))notes.push(t('The published length of some tanks leaves out the gun. The model then shows it with the gun, and with its aerials.','Die veröffentlichte Länge mancher Panzer gilt ohne die Kanone. Das Modell zeigt ihn dann mit Kanone und mit Antennen.'))
    q('.compareNotes').replaceChildren(...notes.map(n=>make('p','',n)),...pair.filter(e=>e.kind==='craft').map(e=>{
      const [what,url]=e.basis
      return make('p','',what?make('span','',name(e)+': '+of(what)+'. ',Object.assign(make('a','',t('Source','Quelle')),{href:url,target:'_blank',rel:'noopener'})):t(`${name(e)}: no source for the size has been added yet, so its scale is estimated.`,`${name(e)}: Für die Größe fehlt noch eine Quelle, der Maßstab ist geschätzt.`))
    }))
  }
  // The names, the measures and the ruler lie over the picture and follow it.
  function overlay(){
    const {metre}=stage.scale,all=pair.map((_,i)=>measures(i)),w=names.clientWidth,h=names.clientHeight,used=[],out=[];let path='',told=false
    const place=(text,x,y,kind,slot)=>{
      const wide=text.length*(kind==='name'?7.4:6.6)+12,high=kind==='name'?24:18
      x=Math.max(wide/2+4,Math.min(w-wide/2-4,x));y=Math.max(high/2+54,Math.min(h-high/2-4,y))
      if(kind==='name')for(let n=0;n<4&&used.some(u=>Math.abs(u[0]-x)<(u[2]+wide)/2&&Math.abs(u[1]-y)<(u[3]+high)/2);n++)y+=y>90?-high:high*2
      else if(used.some(u=>Math.abs(u[0]-x)<(u[2]+wide)/2&&Math.abs(u[1]-y)<(u[3]+high)/2))return
      used.push([x,y,wide,high])
      const label=make('span',kind+(slot===undefined?'':' of'+slot),text)
      label.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`
      out.push(label)
    }
    divider.hidden=stage.at!=='split'
    const marks=divider.hidden?stage.marks():[],inside=(x,y)=>x>-20&&x<w+20&&y>-20&&y<h+20
    for(const m of marks.filter(m=>m.kind==='name'))if(inside(...m.at))place(name(pair[m.slot]),m.at[0],m.at[1]-16,'name',m.slot)
    for(const m of marks){
      if(m.kind==='name')continue
      const {from:[a,b],to:[c,d]}=m,long=Math.hypot(c-a,d-b),person=m.kind==='person'
      if(person){if(!told&&long>26&&inside(c,d)){place('1'+t('.',',')+'75 m',c,d-10,'person');told=true}continue}
      const v=all[m.slot]?.[m.kind];if(!v)continue
      const real=v.model||v.m
      // A measure that is seen nearly from its end says nothing.
      if(long<30||long<real*metre*.3)continue
      const nx=(d-b)/long*4,ny=-(c-a)/long*4
      path+=`M${a} ${b}L${c} ${d}M${a-nx} ${b-ny}L${a+nx} ${b+ny}M${c-nx} ${d-ny}L${c+nx} ${d+ny}`
      if(inside((a+c)/2,(b+d)/2))place(metres(real),(a+c)/2+(m.kind==='h'?-26:0),(b+d)/2+(m.kind==='h'?0:12),'measure',m.slot)
    }
    lines.innerHTML=`<path d="${path}"/>`
    names.replaceChildren(...out)
    const steps=[.1,.2,.5,1,2,5,10,20,50,100,200,500],want=steps.findLast(s=>s*metre<=Math.min(170,w*.35))||steps[0]
    q('.compareRuler i').style.width=want*metre+'px';q('.compareRuler span').textContent=figure(want,1)+' m'
    for(const b of q('.compareLooks').children)if(b.dataset.look)b.setAttribute('aria-pressed',String(b.dataset.look===stage.at))
  }
  // One part of a model, what it is for and what is known about it, beside the part of the other model that does the same work.
  // part is {slot, mark} after a tap, {kind} after a choice from the list below the picture.
  const like=(a,b)=>a?.bore&&b?.bore?a.bore===b.bore:!a?.cm||!b?.cm||Math.abs(Math.log(a.cm/b.cm))<.12
  function choose(next){
    part=next
    drawPart()
    // On a phone the card stands below the picture.
    if(part)q('.partCard').scrollIntoView({block:'nearest'})
    if(!part)return stage?.light()
    const {slot,mark,sides}=part
    stage.light((m,i)=>m===mark&&i===slot?partWords[m.kind].family==='body'?.4:.62:m.kind===sides[i]?.kind&&partWords[m.kind].family!=='body'&&like(m,sides[i])?mark?.3:.55:0)
  }
  function drawParts(){
    kindButtons(q('.partKinds'),parts.flat(),t('Tap a part of a model, or choose one:','Tippen Sie auf ein Teil eines Modells oder wählen Sie eines:'),choose)
    drawPart()
  }
  function drawPart(){
    const box=q('.partCard'),kinds=parts.map(p=>new Set(p.map(m=>m.kind)))
    box.hidden=!part
    pressKind(q('.partKinds'),part?.mark?.kind||part?.kind,part?.mark?.bore||part?.bore)
    if(!part)return
    const kind=part.mark?.kind||part.kind
    part.sides=pair.map((e,i)=>{
      if(i===part.slot)return part.mark
      const twin=twinOf(kind,[...kinds[i]],bodyOf(e))
      if(!twin)return
      const candidates=parts[i].filter(m=>m.kind===twin)
      const same=candidates.filter(m=>m.bore===part.bore)
      return heavy(!part.mark&&same.length?same:candidates,part.mark?.cm||part.bore/10)||{kind:twin}
    })
    fillCard(box,kind,pair.map((e,i)=>{
      const mark=part.sides[i]
      return make('div','of'+i,make('small','',name(e)),mark&&mark.kind!==kind&&make('strong','',of(partWords[mark.kind].n)),...factLines(e,mark))
    }),()=>{choose(null);stage?.canvas.focus({preventScroll:true})})
  }
  function say(){
    wait.hidden=!busy&&!failed
    wait.textContent=failed?t('The models could not be shown here.','Die Modelle können hier nicht gezeigt werden.'):t('Building the models','Modelle werden gebaut')
  }
  async function show(...next){
    const changed=next.map((e,i)=>e!==pair[i]||!boxes[i]),turn=++mine,removed=pair.length>next.length
    if(removed){stage?.trim(next.length);boxes.length=next.length}
    pair=next
    changed.forEach((c,i)=>{if(c)boxes[i]=null})
    el.dispatchEvent(new CustomEvent('comparechange',{detail:next.map((e,i)=>'abcd'[i]+'='+encodeURIComponent(e.id)).join('&')}))
    drawCards();drawText();drawNear()
    const slots=next.map((_,i)=>i),wanted=slots.filter(i=>changed[i]||!stage)
    if(!wanted.length&&!removed)return
    parts=next.map(()=>[]);choose(null);drawParts()
    busy=1;failed=false;say();lines.innerHTML='';names.replaceChildren()
    try{
      const {compareStage}=await import('./compareStage.js')
      if(turn!==mine||!el.open)return
      const fresh=!stage
      stage??=compareStage(q('.compareView'),{changed:()=>{if(!busy)overlay()},tapped:hit=>{if(!busy)choose(hit)}})
      label()
      for(const i of fresh?slots:wanted){
        // The page shows itself before each model is built.
        await new Promise(r=>setTimeout(r,30))
        if(turn!==mine||!stage)return
        const box=await stage.set(i,pair[i])
        if(turn!==mine)return
        if(box)boxes[i]=box
      }
      parts=slots.map(stage.parts)
      busy=0;say();drawText();overlay();drawParts()
    }catch(e){
      console.warn(e)
      if(turn===mine){busy=0;failed=true;say()}
    }
  }
  const label=()=>stage?.canvas.setAttribute('aria-label',t(`${pair.map(name).join(', ')} at the same scale. Turn them with the arrow keys, plus and minus bring them closer.`,`${pair.map(name).join(', ')} im selben Maßstab. Mit den Pfeiltasten drehen, mit Plus und Minus näher heran oder weiter weg.`))
  function drawNear(){
    q('.compareNear').replaceChildren(...pair.map((e,i)=>Object.assign(button('',()=>stage?.near(i),make('span','',name(e))),{title:t(`Come close to ${name(e)}`,`Nah heran an ${name(e)}`)})))
  }
  function render(){
    const title=t('Compare sizes','Größen vergleichen')
    el.setAttribute('aria-label',title);q('h1').textContent=title;q('h2').textContent=t('More pairs','Weitere Paare')
    q('[data-back]').title=t('Back','Zurück')
    const swap=q('.compareSwap');swap.title=t('Swap the two','Beide tauschen');swap.setAttribute('aria-label',swap.title)
    search.placeholder=t('Ship, aircraft, tank, soldier, rocket','Schiff, Flugzeug, Panzer, Soldat, Rakete');search.setAttribute('aria-label',t('Search the models','Modelle durchsuchen'))
    q('[data-close]').textContent=t('Close','Schließen')
    q('.compareGroups').setAttribute('aria-label',t('Kind of model','Art des Modells'))
    q('.compareGroups').replaceChildren(...[['',['All','Alle']],...Object.entries(groups)].map(([id,n])=>{const b=button('',()=>{group=id;filter()},of(n));b.dataset.group=id;return b}))
    screenLabel()
    q('.compareLooks').setAttribute('aria-label',t('View','Ansicht'));q('.compareNear').setAttribute('aria-label',t('Come closer','Näher heran'))
    const zoom=(k,icon,text)=>{const b=button('',()=>stage?.zoom(k),createElement(icon));b.title=text;b.setAttribute('aria-label',text);return b}
    handle.setAttribute('aria-label',t('Resize the model view','Modellansicht vergrößern oder verkleinern'))
    divider.setAttribute('aria-label',t('Slide to compare','Zum Vergleichen schieben'))
    q('.compareLooks').replaceChildren(...Object.entries({...looks,split:['Split','Teilen']}).map(([id,n])=>{const b=button('',()=>stage?.view(id),of(n));b.dataset.look=id;return b}),zoom(1.5,Plus,t('Closer','Näher')),zoom(1/1.5,Minus,t('Farther away','Weiter weg')))
    q('.comparePairs').replaceChildren(...pairs.map(ids=>ids.map(id=>byId.get(id))).map(([a,b])=>button('',()=>{leaving();show(a,b);q('.comparePage').scrollTo({top:0})},make('span','',image(a),image(b)),make('strong','',t(`${name(a)} and ${name(b)}`,`${name(a)} und ${name(b)}`)))))
    if(!pair[0])return
    drawCards();drawNear();drawText();label();say();drawParts()
    if(!picker.hidden)filter()
    if(stage&&!busy&&!failed)overlay()
  }
  let loading
  const load=()=>loading??=Promise.all(['ships/index','ships/details','zeppelins/zeppelins'].map(n=>fetch(`./${n}.json`).then(r=>{if(!r.ok)throw Error(t('The models could not be loaded.','Die Modelle konnten nicht geladen werden.'));return r.json()}))).then(([ships,details,airships])=>{
    list=compareList({ships,details,airships})
    for(const e of list){
      byId.set(e.id,e);e.names=e.n.map(normalize)
      e.words=[...e.names,normalize([...e.type||[],...known.kinds[e.kind]||[],...groups[e.group],e.y??''].join(' '))].join(' ')
    }
    onLanguage(render)
  }).catch(e=>{loading=null;throw e})
  search.oninput=filter
  q('[data-close]').onclick=shut
  q('.compareSwap').onclick=()=>show(pair[1],pair[0],...pair.slice(2))
  q('[data-back]').onclick=()=>leave()
  el.addEventListener('cancel',e=>{
    if(e.target!==el||picker.hidden&&!part&&!whole())return
    e.preventDefault()
    if(!picker.hidden)shut()
    else if(part)choose(null)
    else fullscreen(false)
  })
  el.addEventListener('keydown',e=>{if(e.key==='Escape'&&part&&picker.hidden){e.preventDefault();e.stopPropagation();choose(null)}})
  el.addEventListener('close',()=>{fullscreen(false);mine++;stage?.dispose();stage=null;boxes=[null,null];parts=[[],[]];part=null;drawParts();busy=0;picker.hidden=true})
  el.place=()=>{const was=[...pair];return ()=>was[0]&&show(...was)}
  el.start=async link=>{
    await load()
    if(!el.open)el.showModal()
    const query=new URLSearchParams(link.split('?')[1]),a=byId.get(query.get('a')),b=byId.get(query.get('b')),first=pairs[0].map(id=>byId.get(id))
    // One model alone meets the other one of the first pair, a small thing the large one and a large thing the small one.
    picker.hidden=true
    if(a&&!b)show(a,(a.size.l||0)>100||a===first[1]?first[0]:first[1])
    else show(a||pair[0]||first[0],b||pair[1]||first[1],...['c','d'].map(key=>byId.get(query.get(key))).filter(Boolean))
  }
  return el
}
