// The running engines of src/engines for the Apple TV app. Their drawings are SVG text that moves through a few functions of the page, so a small
// tree of elements takes the place of the page here and tells the app what has changed. scripts/tv-maps.mjs packs it apart from the maps, so that the
// engines start at once. TV/EngineRunner.swift runs it, TV/EngineDrawing.swift draws it, TV/EngineTV.swift is the page, scripts/tv-engines.mjs packs the words.
import {TAU} from '../engines/kit.js'
import {engines} from '../engines/list.js'
import css from '../engines/page.css?raw'

const machines={}
export const ready=Promise.all(engines.map(async({id,load})=>{machines[id]=(await load()).machine}))
// The looks of src/engines/page.css as attributes: [tag, class or name, attributes]. They win over the attributes of the drawing, as on the website.
const looks=[...css.matchAll(/^\.engineDrawing (\w*)(?:\.(\w+)|\[data-at=(\w+)\])\{([^}]*)\}/gm)].map(([,tag,kind,at,rules])=>({tag,kind,at,
  set:rules.split(';').map(rule=>rule.split(':')).filter(([name])=>/^(fill|stroke)/.test(name))})).filter(look=>look.set.length)

let changes=[]
class Element{
  constructor(tag,attributes={}){this.tag=tag;this.attributes=attributes;this.children=[];this.fixed=new Set()}
  get dataset(){return this.data??=Object.fromEntries(Object.entries(this.attributes).filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5),v]))}
  setAttribute(name,value){
    value=String(value)
    if(this.fixed.has(name)||this.attributes[name]===value)return
    this.attributes[name]=value
    if(this.id!==undefined)changes.push([this.id,name,value])
  }
  *all(){for(const child of this.children){yield child;yield*child.all()}}
  /** Knows [data-name] and [data-name=value] alone. */
  querySelectorAll(wanted){
    const [,name,value]=wanted.match(/^\[data-(\w+)(?:=(\w+))?\]$/)
    return [...this.all()].filter(el=>name in el.dataset&&(value===undefined||el.dataset[name]===value))
  }
  querySelector(wanted){return this.querySelectorAll(wanted)[0]}
  set innerHTML(text){this.children=parse(text)}
}
function parse(text){
  const root=new Element('root'),open=[root]
  for(const [,end,tag,attributes,closed,words] of text.matchAll(/<(\/?)(\w+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>|([^<]+)/g)){
    if(words!==undefined){if(words.trim())open.at(-1).text=words.trim();continue}
    if(end){open.pop();continue}
    const el=new Element(tag,Object.fromEntries([...attributes.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]])))
    const kinds=(el.attributes.class||'').split(' ')
    for(const look of looks)if((!look.tag||look.tag===tag)&&(look.kind?kinds.includes(look.kind):el.attributes['data-at']===look.at)){
      for(const [name,value] of look.set){el.attributes[name]=value;el.fixed.add(name)}
    }
    open.at(-1).children.push(el)
    if(!closed)open.push(el)
  }
  if(open.length!==1)throw Error('The drawing has an open element')
  return root.children
}

let now
const line=points=>points.filter((_,i)=>!(i%4)||i===points.length-1).map(point=>point.map(v=>+v.toFixed(4)))
/** Opens an engine and gives its drawing: a list of elements [parent, tag, attributes, text], each after its parent. For a cover it comes without the
    house and the words, as in src/startEngines.js, and stands where it shows most. */
export function engine(order){
  const {id,german,cover}=JSON.parse(order),machine=machines[id]
  if(!machine)return null
  const [svg]=parse(machine.drawing('',german?(en,de)=>de:en=>en)),run=machine.create(),draw=machine.animate(svg)
  // Some rounds first, so that gauges and diagram have values from the start.
  for(let i=0;i<30;i++)run.run(.2)
  if(cover&&machine.shown)run.turnTo(machine.shown)
  draw(run.state,0)
  const list=[]
  const add=(el,parent,house)=>{
    house||=(el.attributes.class||'').split(' ').includes('house')
    if(cover&&house&&['image','text','rect'].includes(el.tag))return
    el.id=list.length
    list.push([parent,el.tag,el.attributes,el.text])
    for(const child of el.children)add(child,el.id,house)
  }
  add(svg,-1,false)
  changes=[]
  now={machine,run,draw,time:0,cycle:machine.cycle||TAU,start:machine.start||0,last:null}
  return JSON.stringify(list)
}
/** Moves the engine on by some seconds. step is a step of the tour that it goes to first, to a place in its round, from 0 to 1, and load what it
    drives. The changes come as one text, id name value|id name value, which the app reads much faster than a list. */
export function engineFrame(order){
  if(!now)return null
  const {machine,run,draw,cycle,start}=now,s=run.state,{by,speed,step,to,load,brief}=JSON.parse(order)
  if(load!==undefined)s[machine.load.key]=load
  const at=step===undefined?to:machine.tour[step][7]
  if(typeof at==='function')at(s)
  else if(at!==undefined)run.turnTo((start+at*cycle)%cycle)
  if(by>0){now.time+=by*machine.pulse(speed);run.run(by*speed)}
  changes=[]
  const joints=draw(s,now.time),moved=changes.map(change=>change.join(' ')).join('|')
  if(brief)return JSON.stringify({changes:moved})
  const fresh=s.last!==now.last
  now.last=s.last
  return JSON.stringify({
    changes:moved,phrase:machine.phrase(s),load:s[machine.load.key],turn:((s.turn-start+cycle)%cycle)/cycle,gauges:machine.gauges.map(([,,read])=>read(s)),
    signs:machine.parts.map(([,at])=>(typeof at==='function'?at(joints):at).slice(0,2)),
    loop:fresh&&s.last?line(s.last):undefined,trace:line(s.trace),at:s.trace.at(-1)||s.last?.at(-1)||[0,0]
  })
}
