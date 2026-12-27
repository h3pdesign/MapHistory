import * as T from 'three'
import './use.css'
import {makeBench,say} from '../labs/bench.js'
import {place} from './tools.js'

// How the models of inventions are used: buttons and sliders of the science museum's experiments below the model, and places on the model that can be pressed.
// The file of a model exports use(b,m). b is the bench of src/labs/bench.js. m, made here, moves and marks the model. use gives back a step(seconds) that is
// called for each picture while the model can be seen.
const make=(tag,name='',...parts)=>{const el=document.createElement(tag);if(name)el.className=name;el.append(...parts);return el}
/** A soft ring that shows where the model can be pressed. */
function mark(){
  const canvas=Object.assign(document.createElement('canvas'),{width:96,height:96}),c=canvas.getContext('2d')
  c.strokeStyle='#00000059';c.lineWidth=13;c.beginPath();c.arc(48,48,34,0,7);c.stroke();c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();c.arc(48,48,34,0,7);c.stroke();c.fillStyle='#ffffffb0';c.beginPath();c.arc(48,48,11,0,7);c.fill()
  return new T.CanvasTexture(canvas)
}
/** The bench around a model, before its stage is built. */
export const bench=(host,label)=>{host.classList.add('inUse');return makeBench(host,label)}
/** Starts the use of a model once it stands: model comes from buildInvention, stage from planeStage. */
export function start(b,model,stage){
  const {group,use,pose}=model,canvas=stage.canvas,ray=new T.Raycaster(),spot=new T.Vector3(),spots=[],owned=[],size=Math.max(model.box.max.y,model.length)
  let ringed=null,held=null,step=null,clock=0,touched=false
  const own=t=>{owned.push(t);return t}
  const at=e=>{const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),stage.camera)
    // The nearest of all places under the finger
    return spots.filter(s=>s.active()).map(s=>[s,ray.ray.distanceToPoint(spot.set(...s.at()))/s.r]).filter(([,far])=>far<(e.pointerType==='touch'?1.35:1)).sort((x,y)=>x[1]-y[1])[0]?.[0]}
  const quiet=()=>{if(!touched){touched=true;stage.settle()}}
  // Pressed before the stage takes the finger for a turn of the model
  b.screen.addEventListener('pointerdown',e=>{
    if(e.target!==canvas||e.button||!e.isPrimary)return
    const s=at(e);if(!s)return
    e.stopPropagation();e.preventDefault();quiet();s.seen=true;held=s;canvas.setPointerCapture(e.pointerId);s.press()
  },true)
  const up=()=>{const s=held;held=null;s?.release?.()}
  for(const kind of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(kind,up)
  canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons)canvas.style.cursor=at(e)?'pointer':''})
  b.screen.nextSibling.addEventListener('pointerdown',quiet);b.screen.nextSibling.addEventListener('keydown',e=>{quiet();if(e.key.startsWith('Arrow'))e.stopPropagation()})
  const m={
    group,canvas,own,s:model.state,
    glow:model.glow,
    /** Puts all moving parts as they stand after so many seconds of their movement. */
    at(seconds=clock){clock=seconds;pose(seconds)},
    get clock(){return clock},
    /** A place on the model that can be pressed: where (a list, or a function that gives one), how far around it, what happens. ring false shows no ring. */
    spot(where,r,press,{release,ring=true,active=()=>true}={}){
      const s={at:typeof where==='function'?where:()=>where,r,press,release,active};spots.push(s)
      if(ring){const map=ringed||=own(mark()),sign=s.sign=new T.Sprite(own(new T.SpriteMaterial({map,depthTest:false,transparent:true})));sign.renderOrder=9;sign.userData.key='';group.add(sign)}
      return s
    },
    /** A sheet to draw on, that lies in the model: wide and high in metres, px dots a metre. Gives back {mesh,c,w,h,changed()}. */
    sheet(wide,high,px,{shape,...look}={}){
      const paper=Object.assign(document.createElement('canvas'),{width:Math.round(wide*px),height:Math.round(high*px)}),map=own(new T.CanvasTexture(paper));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
      const mesh=new T.Mesh(own(shape||new T.PlaneGeometry(wide,high)),own(new T.MeshStandardMaterial({map,roughness:.9,...look})));mesh.receiveShadow=true;mesh.userData.key='';group.add(mesh)
      return {mesh,map,c:paper.getContext('2d'),w:paper.width,h:paper.height,changed(){map.needsUpdate=true}}
    },
    /** Lamps on the front of a machine, all in one picture: at and turn place its middle, dot(x,y,r,colour,power) lights one, y counts downwards from there. */
    lights(at,[wide,high],px,turn=[]){
      const sheet=Object.assign(document.createElement('canvas'),{width:Math.round(wide*px),height:Math.round(high*px)}),c=sheet.getContext('2d'),map=own(new T.CanvasTexture(sheet));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
      const mesh=new T.Mesh(own(new T.PlaneGeometry(wide,high)),own(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false})));mesh.applyMatrix4(place(...at,turn));mesh.userData.key='';group.add(mesh)
      const clear=()=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,sheet.width,sheet.height);c.setTransform(px,0,0,px,sheet.width/2,sheet.height/2)}
      clear()
      return {mesh,c,clear,changed(){map.needsUpdate=true},dot(x,y,r,colour,power=1){if(power<.03)return;c.fillStyle=colour;for(const [size,part] of [[2,.28],[1,1]]){c.globalAlpha=Math.min(1,power)*part;c.beginPath();c.arc(x,y,r*size,0,7);c.fill()}c.globalAlpha=1}}
    },
    /** A view beside the model, such as through a lens. draw(c,size) works in dots; the result draws again. */
    inset(name,draw,{round=true}={}){
      const canvas=make('canvas'),c=canvas.getContext('2d'),size=300;canvas.width=canvas.height=size;canvas.setAttribute('aria-hidden','true')
      b.screen.append(make('figure','useInset'+(round?' round':''),canvas,make('figcaption','',name)))
      return ()=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,size,size);draw(c,size)}
    },
    /** A line of text to type. changed(text) is called for each letter, entered() for the return key. */
    field(name,{value='',max=40,only=/[^]/g}={},changed=()=>{},entered=()=>{}){
      const input=Object.assign(make('input'),{type:'text',value,maxLength:max,autocomplete:'off',spellcheck:false,enterKeyHint:'done'}),box=make('label','useField',name,input)
      input.setAttribute('autocapitalize','characters')
      input.oninput=()=>{const clean=(input.value.match(only)||[]).join('');if(clean!==input.value)input.value=clean;changed(clean)}
      input.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation();if(e.key==='Enter'){e.preventDefault();entered()}}
      controls().prepend(box);return input
    },
    /** A button that works as long as it is held down, with the finger or the space bar. */
    hold(name,press,release){
      const key=b.button(name,()=>{});let down=false
      const on=e=>{if(!down){down=true;key.setPointerCapture?.(e.pointerId??-1);press()}},off=()=>{if(down){down=false;release()}}
      key.onpointerdown=e=>{if(!e.button)try{on(e)}catch{}};for(const kind of ['pointerup','pointercancel','lostpointercapture','blur'])key.addEventListener(kind,off)
      key.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();if(!down){down=true;press()}}};key.onkeyup=e=>{if(e.key===' '||e.key==='Enter')off()}
      key.oncontextmenu=e=>e.preventDefault()
      return key
    },
    /** Something else among the controls. */
    add(el){controls().append(el);return el}
  }
  const controls=()=>b.screen.nextSibling.querySelector('.labControls')
  model.glow=null
  step=use(b,m)
  let time=0
  model.live=past=>{
    step?.(past);time+=past
    for(const s of spots)if(s.sign){s.sign.visible=!s.seen&&s.active();s.sign.position.set(...s.at());s.sign.scale.setScalar(size*(.05+(b.calm?0:.006*Math.sin(time*3))));s.sign.material.opacity=.92}
  }
  b.onEnd(()=>{model.live=null;for(const t of owned)t.dispose()})
}
/**
 * For machines that only have to be turned: a slider for the speed, and a wheel that comes slowly up to it. turned(seconds,speed) is called for each picture.
 * show(speed) names the speed, speed 1 moves the model as fast as it was drawn.
 * A press on the place where, reach metres around it, starts and stops the machine.
 */
export function turning(b,m,name,{max=2,value=0,step=.05,show,slow=.8,where,reach=.2},turned){
  let goal=value,now=0
  const slider=b.slider(name,{min:0,max,step,value,show},v=>{goal=v})
  m.spot(where,reach,()=>{goal=slider.value=goal?0:max/2})
  return past=>{now+=(goal-now)*Math.min(1,past/slow);if(goal===0&&now<.004)now=0;m.at(m.clock+past*now);turned?.(past,now,slider)}
}
export {say}
