// The experiments of the science section and the exhibits in its halls, for the Apple TV app. They run with the code of the website:
// src/labs/bench.js and src/exhibits/stage.js build their elements in src/tv/browser.js. The app asks for a picture, gets the
// sliders, buttons and readings as a list, and tells what was pressed. TV/TableTV.swift shows them.
import {apart} from './browser.js'
import {drawn,flush} from './canvas.js'
import {language,setLanguage} from '../i18n.js'
import {makeBench} from '../labs/bench.js'
import {labs} from '../scienceLabs.js'
import {exhibits} from '../exhibits/list.js'
import {HIGH,WIDE,stage} from '../exhibits/stage.js'

const native=globalThis.native,make=(tag,name)=>Object.assign(document.createElement(tag),{className:name})
let host,table=null,turn=0,waiting=[],nodes=new Map(),told='',said='',mark=-1,made=[],held=null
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
  for(const canvas of made)canvas.width=1
  flush()
  table=null;held=null;tones=[];made=[];nodes=new Map();told=said='';mark=-1
}
/** text holds {kind:'lab' or 'exhibit',id,german,wide,high,dense}: the size of the picture in points of the website and its pixels to a point. */
export function openTable(text){
  const {kind,id,german,wide,high,dense}=JSON.parse(text),lang=german?'de':'en',own=kind==='lab'?labs.find(l=>l.id===id):exhibits.find(e=>e.id===id)
  closeTable()
  if(!own)return
  if(language!==lang)setLanguage(lang)
  take()
  globalThis.devicePixelRatio=dense
  const mine=turn,name=own.title[+german]
  own.load().then(code=>{
    if(mine!==turn)return
    within(()=>{
      host=make('div','')
      host.room=kind==='lab'?[wide,high]:[wide,wide*HIGH/WIDE]
      if(kind==='lab')code(table=makeBench(host,name))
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
  if(name.includes('labChoice'))return {kind:'choice',key:node.key,name:attributes['aria-label']||'',keys:node.children.filter(k=>!gone(k)).map(k=>({key:keyed(k),name:words(k),on:attributes['aria-label']?k.attributes['aria-pressed']==='true':undefined,off:!!k.disabled||undefined}))}
  if(tag==='button')return {kind:'button',key:keyed(node),name:words(node),main:name.includes('main')||undefined,off:!!node.disabled||undefined,on:attributes['aria-pressed']==='true'||undefined,hold:!!node.onpointerdown||undefined}
  const field=node.querySelector('input')
  if(field?.type==='text')return {kind:'field',key:keyed(field),name:words(node),text:field.value,most:field.maxLength}
  const text=words(node)
  return text?{kind:'text',key:node.key,name:text}:null
}
const sheets=()=>host?.querySelector('canvas')
function describe(){
  if(!table)return {}
  nodes=new Map()
  if(table.paint){
    const grips=host.children.filter(n=>n.tagName==='button')
    return {told,controls:grips.map(n=>({kind:n.className.includes('Grip')?'grip':'button',key:keyed(n),name:n.attributes['aria-label']}))}
  }
  const [screen,...rest]=host.children,panel=rest.pop(),[controls,readings]=panel.children,canvas=sheets()
  return {
    told:panel.children.filter(n=>n.className==='labTold').map(words).join(),
    controls:[...rest.flatMap(control),...controls.childNodes.map(control)].filter(c=>c&&(!c.keys||c.keys.length)),
    readings:readings.children.filter(n=>!gone(n)).map(n=>n.children.map(words)),
    point:!!(canvas?.onclick||canvas?.heard?.click)||undefined
  }
}
/** Lets the time go on to now. Gives the canvas if it was painted anew, and the list beside it if that has changed. */
export function tableFrame(){
  if(said==='lost'){said='';return {lost:true}}
  if(!table)return {}
  take()
  const now=performance.now(),runs=waiting
  waiting=[]
  within(()=>{for(const run of runs)run(now)})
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

/**
 * text holds {key,act,value,x,y}. act is press, slide or write for the controls, down and up for a button that is held,
 * take, move and drop for a grip, point for a press on the picture. x and y are shares of the picture.
 */
export function tableAct(text){
  const {key,act,value,x=0,y=0}=JSON.parse(text),node=nodes.get(key)
  if(!table)return
  take()
  within(()=>{
    if(act==='point'){sheets()?.hear('click',{clientX:x*host.clientWidth,clientY:y*host.clientHeight});return}
    if(!node||node.disabled)return
    if(act==='slide'){
      // A slider only stands at its steps, as in a browser.
      const low=+node.min,step=+node.step||1
      node.value=+(low+Math.round((Math.min(+node.max,Math.max(low,value))-low)/step)*step).toFixed(6)
      node.oninput?.({target:node})
    }else if(act==='write'){node.value=value;node.oninput?.({target:node})}
    else if(act==='press'){if(node.onpointerdown){node.hear('pointerdown');node.hear('pointerup')}node.hear('click')}
    else if(act==='down')node.hear('pointerdown')
    else if(act==='up')node.hear('pointerup')
    else if(act==='take'){held=[0,0];node.hear('pointerdown',{clientX:0,clientY:0})}
    else if(act==='move'&&held){held[0]+=x*host.clientWidth;held[1]+=y*host.clientWidth;node.hear('pointermove',{clientX:held[0],clientY:held[1]})}
    else if(act==='drop'&&held){held=null;node.hear('pointerup');node.hear('click')}
  })
}
