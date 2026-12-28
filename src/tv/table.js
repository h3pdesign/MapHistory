// The experiments of the science section and the exhibits in its halls, for the Apple TV app. They run with the code of the website:
// src/labs/bench.js and src/exhibits/stage.js build their elements in src/tv/browser.js. The app asks for a picture, gets the
// sliders, buttons and readings as a list, and tells what was pressed. TV/TableTV.swift shows them.
import {apart} from './browser.js'
import {closeBody,moveBody,openBody} from './body.js'
import {drawn,flush} from './canvas.js'
import {language,setLanguage} from '../i18n.js'
import {makeBench} from '../labs/bench.js'
import {labs} from '../scienceLabs.js'
import {exhibits} from '../exhibits/list.js'
import {HIGH,WIDE,stage} from '../exhibits/stage.js'
import {animal,endCreature,moveCreature} from './creature.js'
import {element,endInvention,invention,lights,moveInvention,object,stand} from './invention.js'
import {labById} from '../chemistry/labList.js'
import {heard} from './inventionSound.js'
import {closeLife,moveLife,openLife} from './life.js'
import {beginnings,touches} from '../biology/touchList.js'
import {equip,spaceOpen,spaceShot,turnSpace} from './space.js'
import {amounts,closeMix,openMix,outcome} from './mix.js'
import {openDesk} from './workshop.js'
import {benches} from '../workshop/list.js'

const native=globalThis.native,make=(tag,name)=>Object.assign(document.createElement(tag),{className:name})
let host,table=null,desk=null,turn=0,waiting=[],nodes=new Map(),told='',said='',mark=-1,made=[],held=null
/** What a browser has for things that move. The other scenes of the app have their own, so it is set for each picture. */
// The short tones of the exhibits. The app makes them, see TV/ToneSound.swift.
let tones=[]
class Level{setValueAtTime(v){this.value??=v} exponentialRampToValueAtTime(v){this.top=Math.max(this.top??0,v);this.end=v}}
class Speaker{
  currentTime=0;destination={}
  resume(){}
  createOscillator(){
    const own={type:'sine',frequency:new Level,connect:next=>own.next=next,start(){},stop(long){tones.push({type:own.type,from:own.frequency.value,to:own.frequency.end??own.frequency.value,loud:own.next?.gain?.top??.1,long})}}
    return own
  }
  createGain(){const own={gain:new Level,connect:next=>next};return own}
}
const seen=class{constructor(run){this.run=run}observe(){this.run([{isIntersecting:true}])}disconnect(){}}
const take=()=>Object.assign(globalThis,{
  requestAnimationFrame:run=>waiting.push(run),cancelAnimationFrame(){waiting=[]},
  matchMedia:()=>({matches:false,addEventListener(){}}),IntersectionObserver:seen,ResizeObserver:seen,AudioContext:Speaker
})
/** Canvases keep their pictures in the app, so those of a table are emptied when it is cleared. */
function within(run){
  const plain=document.createElement
  document.createElement=tag=>{const node=plain(tag);if(tag==='canvas')made.push(node);return node}
  try{return apart(run)}finally{document.createElement=plain}
}
export function closeTable(){
  turn++
  within(()=>table?.dispose())
  endInvention();endCreature();closeBody();closeLife();closeMix();heard();typing=null;tick=0;facts=null;seenBefore=new Map()
  for(const canvas of made)canvas.width=1
  flush()
  table=desk=null;held=null;seenShot='';tones=[];made=[];nodes=new Map();told=said='';mark=-1
}
// Of an invention: what is still to be typed, the time of the last picture, what the app has to know of the model, and the small pictures beside it.
// Kinds of models that stand as such in the picture: how each moves on, and how it is cleared away.
const moves={invention:moveInvention,object:moveInvention,element:moveInvention,animal:moveCreature,body:moveBody,life:moveLife,space:moveInvention},modelled=()=>kindOf in moves
let kindOf='',seenShot='',typing=null,tick=0,facts=null,seenBefore=new Map()
const staged=kind=>kind==='exhibit'||kind==='touch'
/** An exhibit of the museum of biology, which has the same stage as those of science. */
const touching=id=>{const early=beginnings.some(e=>e.id===id);return {...(early?beginnings:touches).find(e=>e.id===id),load:()=>early?import('../biology/beginning.js'):import('../biology/touch.js')}}
/** text holds {kind:'mix' (see src/tv/mix.js), 'lab', 'chemistry', 'exhibit', 'touch', 'object', 'element', 'animal', 'body', 'life' or 'invention',id,title and sub for the plate of an invention,german,wide,high,dense}: the size of the picture in points of the website and its pixels to a point. */
export function openTable(text){
  const {kind,id,title,sub,german,wide,high,dense,preset,saved}=JSON.parse(text),lang=german?'de':'en',made=kind==='animal'?animal:kind==='object'?object:kind==='element'?element:kind==='body'?openBody:kind==='life'&&openLife,own=made?{title:[title,title],load:async()=>made(id,title,sub,preset)}:kind==='touch'?touching(id):kind==='invention'?{title:[title,title],load:()=>invention(id,title,sub)}:kind==='lab'?labs.find(l=>l.id===id):kind==='chemistry'?labById(id):exhibits.find(e=>e.id===id)
  closeTable()
  if(!own&&kind!=='bench'&&kind!=='mix')return
  // What stands in space, or is a model on a stand with buttons beside it.
  kindOf=own?.space?'space':kind
  if(language!==lang)setLanguage(lang)
  take()
  globalThis.devicePixelRatio=dense
  const mine=turn
  if(kind==='mix'){
    within(()=>{host=openMix(id,wide,high);table={dispose(){host.replaceChildren()}}})
    return
  }
  // A bench of the open laboratory has a page of its own, see workshop.js.
  if(kind==='bench'){
    benches.find(own=>own.id===id).load().then(code=>{
      if(mine===turn)within(()=>{host=make('div','');host.room=[wide,high];desk=openDesk(host,code.default,{preset,saved})})
    }).catch(error=>{console.error(error);if(mine===turn)said='lost'})
    return
  }
  const name=own.title[+german]
  own.load().then(code=>{
    if(mine!==turn)return
    within(()=>{
      host=make('div','')
      host.room=!staged(kind)?[wide,high]:[wide,wide*HIGH/WIDE]
      if(kindOf==='space'){
        table=makeBench(host,name)
        equip(table,(made,...words)=>within(()=>{facts=stand({felt:'#24443a',pose(){},use(){},state:{},...made},...words)(table)}))
        code(table)
      }else if(modelled())facts=code(table=makeBench(host,name))
      else if(kind==='lab'||kind==='chemistry')code(table=makeBench(host,name))
      else{
        told=own.hint[+german]
        code[id](table=stage(host,{label:name,tell:next=>{if(table?.touched)told=next}}))
      }
    })
  }).catch(error=>{console.error(error);if(mine===turn)said='lost'})
}

// What the app shows beside the picture -----------------------------------------------------------
const small='−0123456789',above='⁻⁰¹²³⁴⁵⁶⁷⁸⁹'
const words=node=>typeof node==='string'?node:node.tagName==='svg'?'':node.tagName==='sup'?node.textContent.replace(/./g,d=>above[small.indexOf(d)]??d):node.childNodes.map(words).join('')
const keyed=node=>{nodes.set(node.key,node);return node.key}
const gone=node=>node.hidden||node.style.display==='none'
function control(node){
  if(typeof node==='string'||gone(node))return null
  const {tagName:tag,className:name,attributes}=node
  if(name.includes('labSlider')){
    const input=node.querySelector('input')
    return {kind:'slider',key:keyed(input),name:words(node.querySelector('label')),shown:words(node.querySelector('output')),low:+input.min,high:+input.max,step:+input.step||1,value:input.valueAsNumber,off:!!input.disabled||undefined}
  }
  if(tag==='canvas')return null
  if(name.includes('labChoice')||name==='useBits')return {kind:'choice',key:node.key,name:attributes['aria-label']||'',keys:node.children.filter(k=>!gone(k)).map(k=>({key:keyed(k),name:words(k),on:attributes['aria-label']?k.attributes['aria-pressed']==='true':undefined,off:!!k.disabled||undefined}))}
  if(tag==='button')return {kind:'button',key:keyed(node),name:words(node),main:name.includes('main')||undefined,off:!!node.disabled||undefined,on:attributes['aria-pressed']==='true'||undefined,hold:!!node.onpointerdown||undefined}
  const field=node.querySelector('input')
  if(field?.type==='text')return {kind:'field',key:keyed(field),name:words(node),text:field.value,most:field.maxLength}
  const text=words(node)
  return text?{kind:'text',key:node.key,name:text}:null
}
const sheets=()=>host?.querySelector('canvas'),drawings=()=>host.children[1].children[0].children.filter(n=>n.tagName==='canvas')
/** The drawing of an instrument, if that is what is seen. */
const sheetShown=()=>{const own=sheets();return own&&own.attributes.role==='img'&&!gone(own)?own:null}
function describe(){
  if(!table)return {}
  nodes=new Map()
  if(table.paint){
    const grips=host.children.filter(n=>n.tagName==='button')
    return {told,controls:grips.map(n=>({kind:n.className.includes('Grip')?'grip':'button',key:keyed(n),name:n.attributes['aria-label']}))}
  }
  // An instrument shows its drawing instead of the model.
  const flat=kindOf==='space'&&sheetShown()
  const [screen,...rest]=host.children,panel=rest.pop(),[controls,readings]=panel.children,canvas=sheets()
  return {
    flat:!!flat||undefined,turns:kindOf==='space'&&spaceOpen()||undefined,
    told:panel.children.filter(n=>n.className==='labTold').map(words).join().replace(/(Drag to turn it|Ziehen dreht es)\./,''),
    ...kindOf==='mix'&&{mix:outcome()},
    controls:[...rest.flatMap(control),...controls.childNodes.map(control),...kindOf==='mix'?amounts().map(({input,shown})=>({kind:'slider',key:keyed(input),name:input.attributes['aria-label'],shown,low:+input.min,high:+input.max,step:+input.step,value:input.valueAsNumber})):[]].filter(c=>c&&(!c.keys||c.keys.length)),
    readings:readings.children.filter(n=>!gone(n)).map(n=>n.children.map(words)),
    point:!!(canvas?.onclick||canvas?.heard?.click||kindOf==='chemistry'&&canvas?.onpointerup||drawings().some(n=>n.onpointerdown))||undefined
  }
}
/** Lets the time go on to now. Gives the canvas if it was painted anew, and the list beside it if that has changed. */
export function tableFrame(){
  if(said==='lost'){said='';return {lost:true}}
  if(desk){
    const now=performance.now(),past=tick?Math.min(.05,(now-tick)/1000):.016
    tick=now
    const out=within(()=>desk.frame(past))
    flush()
    return out
  }
  if(!table)return {}
  take()
  const now=performance.now(),runs=waiting
  waiting=[]
  within(()=>{for(const run of runs)run(now)})
  if(modelled())return frameOf(now)
  const state=JSON.stringify(describe()),canvas=sheets(),fresh=drawn(),out={}
  if(fresh!==mark&&canvas){flush();mark=drawn();out.canvas=canvas.canvas.id}
  if(state!==said)out.state=said=state
  if(tones.length){out.tones=tones;tones=[]}
  // Where the grips are: middle and size as shares of the width of the picture.
  if(table.paint)out.grips=host.children.filter(n=>n.className==='stageGrip').map(n=>{
    const [x,y]=n.style.transform.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number),size=parseFloat(n.style.width)
    return [n.key,(x+size/2)/host.clientWidth,(y+size/2)/host.clientWidth,size/host.clientWidth]
  })
  return out
}

/** An invention: its parts move, letters are typed one after the other, and the small pictures beside it come when they are painted anew. */
function frameOf(now){
  const past=tick?Math.min(.05,(now-tick)/1000):.016,out={}
  tick=now
  within(()=>{
    if(typing&&now>=typing.next){
      const {node,text}=typing
      if(typing.at<text.length){node.value=text.slice(0,++typing.at);node.oninput?.({target:node});typing.next=now+130}
      else{typing=null;node.hear('keydown',{key:'Enter'})}
    }
    const moved=moves[kindOf](past)
    // Where the view goes: a place, how near, and from which side. An empty list goes back to the whole.
    if(moved?.aim)out.aim=moved.aim
    if(moved?.facts)facts=moved.facts
    const dark=lights()
    if(dark!==undefined)out.night=dark
  })
  if(kindOf==='space'){
    const shot=spaceShot(),sheet=sheetShown()
    if(shot&&seenShot!==shot.drawn){seenShot=shot.drawn;flush();out.scene={labels:shot.names}}
    if(sheet&&mark!==sheet.canvas.marks){flush();mark=sheet.canvas.marks;out.canvas=sheet.canvas.id}
  }
  const state=JSON.stringify(describe())
  if(state!==said)out.state=said=state
  const sounds=heard()
  if(sounds.length)out.tones=sounds
  if(facts){out.facts=JSON.stringify(facts);facts=null}
  // Beside the model: what is seen through a lens, the screen of a computer, or a sheet to draw on.
  const beside=host.children[0].children.filter(n=>n.className.startsWith('useInset')&&!gone(n)).map(n=>({node:n.children[0],name:words(n.children[1]),round:n.className.includes('round')}))
  beside.push(...drawings().map(node=>({node,name:node.attributes['aria-label'],round:false})))
  const fresh=beside.filter(({node:{key,canvas:{marks}}})=>{const old=seenBefore.get(key);seenBefore.set(key,marks);return old!==marks})
  if(fresh.length){flush();out.insets=beside.map(({node,name,round})=>({id:node.canvas.id,name,round,draw:!!node.onpointerdown}))}
  return out
}

/**
 * text holds {key,act,value,x,y}. act is press, slide or write for the controls, down and up for a button that is held,
 * take, move and drop for a grip, point for a press on the picture. x and y are shares of the picture.
 */
export function tableAct(text){
  const order=JSON.parse(text),{key,act,value,x=0,y=0}=order,node=nodes.get(key)
  if(desk){within(()=>desk.act(order));return}
  if(!table)return
  take()
  if(act==='turn'||act==='near'||act==='away'){turnSpace(act,x,y);return}
  within(()=>{
    const sheet=act==='point'&&drawings().find(n=>n.onpointerdown)
    if(sheet){sheet.room=[sheet.width,sheet.height];sheet.hear('pointerdown',{clientX:x*sheet.width,clientY:y*sheet.height});return}
    if(act==='point'){
      const spot={clientX:x*host.clientWidth,clientY:y*host.clientHeight},canvas=sheets()
      for(const name of kindOf==='chemistry'?['pointerdown','pointerup']:['click'])canvas?.hear(name,spot)
      return
    }
    if(!node||node.disabled)return
    if(act==='slide'){
      // A slider only stands at its steps, as in a browser.
      const low=+node.min,step=+node.step||1
      node.value=+(low+Math.round((Math.min(+node.max,Math.max(low,value))-low)/step)*step).toFixed(6)
      node.oninput?.({target:node})
    }else if(act==='write'&&modelled()){
      const more=value.startsWith(node.value)
      typing={node,text:value,at:more?node.value.length:0,next:0}
      if(!more){node.value='';node.oninput?.({target:node})}
    }else if(act==='write'){node.value=value;node.oninput?.({target:node})}
    else if(act==='press'){if(node.onpointerdown){node.hear('pointerdown');node.hear('pointerup')}node.hear('click')}
    else if(act==='down')node.hear('pointerdown')
    else if(act==='up')node.hear('pointerup')
    else if(act==='take'){held=[0,0];node.hear('pointerdown',{clientX:0,clientY:0})}
    else if(act==='move'&&held){held[0]+=x*host.clientWidth;held[1]+=y*host.clientWidth;node.hear('pointermove',{clientX:held[0],clientY:held[1]})}
    else if(act==='drop'&&held){held=null;node.hear('pointerup');node.hear('click')}
  })
}
