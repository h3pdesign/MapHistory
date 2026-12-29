// The parts of a browser that the drawn maps use, for the Apple TV app. It runs src/tv/maps.js in JavaScriptCore,
// which has no page, no canvas and no network. TV/MapEngine.swift provides `native`. Import this file first.
import './base64.js'
import {Canvas,Path,flush} from './canvas.js'

const native=globalThis.native
// Tells when the elements changed, so that the app shows them anew.
let tell=()=>{},muted=false
const changed=()=>{if(!muted)tell()}
export const onChange=run=>{tell=run}
/** Runs something whose elements the maps do not show, so that nothing is told of them. */
export function apart(run){
  const before=muted
  muted=true
  try{return run()}finally{muted=before}
}
export const pressable=new Map()
let count=0

class Style{
  setProperty(name,value){this[name]=value;changed()}
}
class Element{
  constructor(tag){
    this.tagName=tag
    this.childNodes=[]
    this.parent=null
    this.style=new Style()
    this.dataset={}
    this.attributes={}
    this.className=''
    if(tag==='input')this.value=''
    this.key=++count
  }
  get hidden(){return !!this.veiled}
  set hidden(value){this.veiled=!!value;changed()}
  get children(){return this.childNodes.filter(n=>n instanceof Element)}
  // Of a list to choose from.
  get options(){return this.children.flatMap(n=>n.tagName==='optgroup'?n.children:[n])}
  get childElementCount(){return this.children.length}
  get firstElementChild(){return this.children[0]||null}
  get parentElement(){return this.parent}
  get parentNode(){return this.parent}
  get isConnected(){return this.rooted===true||!!this.parent?.isConnected}
  get textContent(){return this.childNodes.map(n=>typeof n==='string'?n:n.textContent).join('')}
  set textContent(text){this.replaceChildren(...text===''||text==null?[]:[String(text)])}
  take(nodes){
    return nodes.flat().map(node=>{
      if(!(node instanceof Element))return String(node)
      node.remove()
      node.parent=this
      return node
    })
  }
  get classList(){
    const names=()=>this.className.split(' ').filter(Boolean)
    return {
      contains:name=>names().includes(name),
      toggle:(name,on=!names().includes(name))=>{this.className=[...names().filter(n=>n!==name),...on?[name]:[]].join(' ')},
      add:(...more)=>{this.className=[...new Set([...names(),...more])].join(' ')},
      remove:(...less)=>{this.className=names().filter(n=>!less.includes(n)).join(' ')}
    }
  }
  click(){this.onclick?.()}
  append(...nodes){this.childNodes.push(...this.take(nodes));changed()}
  // The icon set adds its lines with this.
  appendChild(node){this.append(node);return node}
  prepend(...nodes){this.childNodes.unshift(...this.take(nodes));changed()}
  before(...nodes){
    const home=this.parent
    if(!home)return
    const added=home.take(nodes)
    home.childNodes.splice(home.childNodes.indexOf(this),0,...added)
    changed()
  }
  after(...nodes){
    const next=this.nextSibling,home=this.parent
    if(next)next.before(...nodes)
    else home?.append(...nodes)
  }
  get nextSibling(){return this.parent?.childNodes[this.parent.childNodes.indexOf(this)+1]||null}
  get firstChild(){return this.childNodes[0]||null}
  contains(node){return node===this||this.children.some(child=>child.contains(node))}
  focus(){}
  setPointerCapture(){}
  addEventListener(kind,run){(this.heard??={})[kind]=[...(this.heard[kind]||[]),run]}
  /** Lets an element hear an event as a browser does: first by its own handler, then by those that were added. */
  hear(kind,more={}){
    const event={type:kind,target:this,button:0,pointerId:1,isPrimary:true,pointerType:'touch',preventDefault(){},stopPropagation(){},...more}
    this['on'+kind]?.(event)
    for(const run of this.heard?.[kind]||[])run(event)
  }
  // Only what stands on a table has a size, see src/tv/table.js.
  get clientWidth(){return this.room?.[0]??this.parent?.clientWidth??0}
  get clientHeight(){return this.room?.[1]??this.parent?.clientHeight??0}
  // The pages of the app say how large their canvas or scene is.
  set clientWidth(w){this.room=[w,this.room?.[1]]}
  set clientHeight(h){this.room=[this.room?.[0],h]}
  getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight}}
  // Of a slider.
  get valueAsNumber(){return parseFloat(this.value)}
  replaceChildren(...nodes){
    for(const node of this.childNodes)if(node instanceof Element)node.parent=null
    this.childNodes=[]
    this.append(...nodes)
  }
  remove(){
    if(!this.parent)return
    this.parent.childNodes=this.parent.childNodes.filter(n=>n!==this)
    this.parent=null
    changed()
  }
  setAttribute(name,value){this.attributes[name]=String(value);changed()}
  getAttribute(name){return this.attributes[name]??null}
  /** All with a class. */
  querySelectorAll(wanted){return this.children.flatMap(child=>[...child.className.split(' ').includes(wanted.slice(1))?[child]:[],...child.querySelectorAll(wanted)])}
  // Only the forms in use: a class, or the name of an element, or one of these within another.
  querySelector(wanted){
    const cut=wanted.indexOf(' ')
    if(cut>0)return this.querySelector(wanted.slice(0,cut))?.querySelector(wanted.slice(cut+1))||null
    for(const child of this.children){
      if(wanted[0]==='.'?child.className.split(' ').includes(wanted.slice(1)):child.tagName===wanted)return child
      const deeper=child.querySelector(wanted)
      if(deeper)return deeper
    }
    return null
  }
}
// What the app shows of an element. Symbols from the icon set have no use there.
export function describe(node){
  if(typeof node==='string')return {tag:'text',text:node}
  if(node.hidden||node.tagName==='svg')return null
  const {tagName:tag,className,attributes}=node,run=node.onclick||tag==='summary'
  const out={tag,kind:className||undefined,on:attributes['aria-pressed']==='true'||undefined,tone:node.style['--tone']??(tag==='i'&&/^var/.test(node.style.background)?node.style.background:undefined)}
  if(run){out.press=node.key;pressable.set(node.key,node)}
  if(node.canvas)return {...out,image:node.canvas.id}
  if(tag==='img')return {...out,file:String(node.src).replace(/^\.\//,'')}
  if(tag==='select')return {...out,parts:choices(node)}
  if(tag==='details'&&!node.open){const head=node.querySelector('summary');out.parts=[describe(head)]}
  else out.parts=node.childNodes.map(describe).filter(Boolean)
  if(tag==='details')out.on=!!node.open
  if(out.parts.length===1&&out.parts[0].tag==='text'){out.text=out.parts[0].text;delete out.parts}
  return out
}
// A list to choose from, as groups of buttons. The first choice of the list clears it.
function choices(select){
  const entry=option=>{
    option.onclick=()=>{
      select.value=option.value
      select.onchange?.()
    }
    pressable.set(option.key,option)
    return {tag:'option',press:option.key,text:option.textContent,on:String(select.value??'')===String(option.value)||undefined}
  }
  return select.children.map(e=>e.tagName==='optgroup'?{tag:'optgroup',kind:e.label,parts:e.children.map(entry)}:entry(e))
}
export function press(key){
  const node=pressable.get(key)
  if(!node)return
  if(node.tagName==='summary'){
    const part=node.parent
    part.open=!part.open
    changed()
    return part.ontoggle?.()
  }
  node.onclick({preventDefault(){}})
}

const make=tag=>{
  const node=new Element(tag)
  if(tag==='canvas'){
    const canvas=node.canvas=new Canvas()
    for(const side of ['width','height'])Object.defineProperty(node,side,{get:()=>canvas[side],set(v){canvas[side]=v}})
    node.getContext=()=>canvas.getContext()
  }
  return node
}
// The pictures that maps draw on the globe, in the folders of the app. All others are only named in a card.
const photos={'./art/people/':'historians/','./danishcolonies/':'danishcolonies/','./plans/sheets/':'plans/sheets/','./ships/sprites/':'ships/sprites/'}
function image(){
  const node=make('img')
  let src=''
  Object.defineProperty(node,'src',{get:()=>src,set(address){
    src=address
    const folder=node.onload&&Object.keys(photos).find(f=>address.startsWith(f))
    if(!folder)return
    Promise.resolve().then(()=>{
      const canvas=new Canvas()
      flush()
      const size=native.photo(canvas.id,address.replace(folder,photos[folder]))
      if(!size)return
      ;[canvas.wide,canvas.high]=[node.naturalWidth,node.naturalHeight]=size
      node.canvas=canvas
      node.onload()
      native.redraw()
    })
  }})
  return node
}
const window=globalThis
Object.assign(globalThis,{
  window,Path2D:Path,Element,
  Image:function(){return image()},Option:function(text,value){return Object.assign(make('option'),{textContent:text,value})},
  document:{createElement:make,createElementNS:(_,tag)=>make(tag),documentElement:make('html'),hidden:false,addEventListener(){},removeEventListener(){},body:make('body')},
  navigator:{language:'en'},location:{hash:'',search:''},
  addEventListener(){},removeEventListener(){},
  // Links to other sections of the website, see src/links.js.
  CustomEvent:class{constructor(type,{detail}={}){this.type=type;this.detail=detail}},
  dispatchEvent(event){if(event.type==='openlink')native.post(JSON.stringify({link:event.detail}))},
  matchMedia:()=>({matches:false,addEventListener(){}})
})
globalThis.URL??=class{
  constructor(text){this.href=text;this.hostname=this.host=text.match(/^\w+:\/\/([^/?#]*)/)[1]}
}
globalThis.performance??={now:()=>Date.now()}
// JavaScriptCore has a console that nobody reads.
globalThis.console={log(){},warn(){},error:(...all)=>native.log(all.map(e=>e?.stack?e+'\n'+e.stack:String(e)).join(' '))}
const waiting=new Map()
let timers=0
globalThis.setTimeout=(run,ms=0)=>{waiting.set(++timers,run);native.after(timers,ms);return timers}
globalThis.clearTimeout=globalThis.clearInterval=id=>{waiting.delete(id)}
globalThis.setInterval=(run,ms=0)=>{
  const id=++timers,again=()=>{waiting.set(id,()=>{again();run()});native.after(id,ms)}
  again()
  return id
}
export function ring(id){
  const run=waiting.get(id)
  waiting.delete(id)
  run?.()
}
// Every file is in the app.
globalThis.fetch=file=>{
  const name=String(file).replace(/^\.\//,'')
  if(name.endsWith('.bin')){
    const bytes=native.bytes(name)
    return Promise.resolve({ok:!!bytes,status:bytes?200:404,arrayBuffer:async()=>bytes})
  }
  const text=native.read(name)
  return Promise.resolve({ok:text!=null,status:text==null?404:200,json:async()=>JSON.parse(text),text:async()=>text})
}
