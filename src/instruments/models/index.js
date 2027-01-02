import * as T from 'three'
import {landKit} from '../../land/kit.js'
import {voices} from '../voices.js'
import {playing} from './parts.js'
// The models of the instruments, each loaded when its page opens. A model has draw(k,m,voice), which draws with k of landKit and tells m which parts sound, look for the
// first view, felt for the colour below it, and may have light(note) for places that glow and live(m,seconds,group).
const files={
  boneflute:()=>import('./first.js'),bulllyre:()=>import('./first.js'),lur:()=>import('./first.js'),
  bells:()=>import('./ancient.js'),kithara:()=>import('./ancient.js'),hydraulis:()=>import('./ancient.js'),
  oud:()=>import('./necks.js'),sitar:()=>import('./necks.js'),qin:()=>import('./world.js'),mbira:()=>import('./world.js'),gamelan:()=>import('./world.js'),siku:()=>import('./world.js'),
  hurdygurdy:()=>import('./bowed.js'),lute:()=>import('./necks.js'),
  violin:()=>import('./bowed.js'),harpsichord:()=>import('./keys.js'),organ:()=>import('./organ.js'),trumpet:()=>import('./winds.js'),
  fortepiano:()=>import('./keys.js'),armonica:()=>import('./keys.js'),timpani:()=>import('./winds.js'),saxophone:()=>import('./winds.js'),grand:()=>import('./keys.js'),
  theremin:()=>import('./electric.js'),guitar:()=>import('./necks.js'),minimoog:()=>import('./electric.js'),tr808:()=>import('./electric.js')
}
export const modelled=Object.keys(files)

const at=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u)
/** A soft round light. */
function shine(){
  const canvas=Object.assign(document.createElement('canvas'),{width:64,height:64}),c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#fff6d8');g.addColorStop(.25,'#ffd97ae0');g.addColorStop(.6,'#ffb84a50');g.addColorStop(1,'#ffb84a00');c.fillStyle=g;c.fillRect(0,0,64,64)
  return new T.CanvasTexture(canvas)
}
/**
 * Builds an instrument for src/planeStage.js. Besides what landKit gives it has: press(key,note) and release(key) for what is seen of a note (key: any name of the sounding voice),
 * find(ray,slack) for the note under a finger, place(note) for where the fingers of a neck go.
 */
export async function buildInstrument(id,bare=false){
  const {[id]:own}=await files[id](),voice=voices[id],k=landKit(),m=playing(k,voice.notes)
  k.cycle({state:t=>t,rolls:true})
  own.draw(k,m,voice)
  if(bare)return {k,m,own}
  const {cycle,...model}=k.made(),{group,parts}=model,moving=group.children.filter(x=>parts[x.userData.part]?.kind==='motion'),trash=[]
  const byPart=new Map();for(const mesh of moving){const i=mesh.userData.part;if(!byPart.has(i))byPart.set(i,[]);byPart.get(i).push(mesh)}
  const last=m.movers.map(x=>x.now())
  // Strings that swing are shown as a thin, see-through spindle between their ends.
  const spindle=new T.LatheGeometry(Array.from({length:17},(_,i)=>new T.Vector2(Math.sin(i/16*Math.PI),i/16-.5)),10),glowMap=shine(),swings=[],glows=[];trash.push(spindle,glowMap)
  const X=new T.Vector3(0,1,0),A=new T.Vector3(),B=new T.Vector3()
  const swing=i=>swings[i]||=(()=>{const q=new T.Mesh(spindle,new T.MeshBasicMaterial({transparent:true,opacity:.4,depthWrite:false}));q.userData.key='';q.userData.part=-1;group.add(q);trash.push(q.material);return q})()
  const glow=i=>glows[i]||=(()=>{const q=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending}));q.renderOrder=8;q.userData.key='';q.userData.part=-1;group.add(q);trash.push(q.material);return q})()
  const size=Math.max(model.length,model.box.max.y),heard=new Map()
  // Where a finger stops the string of a neck for a note: the string on which the hand stays lowest
  const stop=note=>{
    const list=voice.strings.map((open,i)=>[note-open,i]).filter(([up])=>up>-.01&&up<=(voice.frets||voice.reach)+.01).sort((a,b)=>a[0]-b[0])
    return list.length?{string:list[0][1],up:Math.max(0,list[0][0])}:null
  }
  function press(key,note,{string,loud=.8}={}){
    const neck=m.stops&&(string?{string,up:Math.max(0,note-voice.strings[string-1])}:stop(note));if(neck&&string)neck.string=string-1
    heard.set(key,{note,loud,age:0,held:true,neck,strings:m.strings.filter(s=>s.note===note)})
  }
  function release(key){const h=heard.get(key);if(h)h.held=false}
  const bend=(key,note)=>{const h=heard.get(key);if(!h)return;h.note=note;if(h.neck)h.neck.up=Math.max(0,note-voice.strings[h.neck.string])}
  const dies=voice.voice.kind==='tone'||voice.voice.kind==='synth'?.06:.55
  function live(past){
    m.clock.time+=past;let going=false
    for(const [key,h] of heard){h.age+=past;if(!h.held)h.quiet=(h.quiet||0)+past;going||=h.held;if((h.quiet||0)>(h.held?9:dies*5))heard.delete(key)}
    m.clock.going+=((going?1:0)-m.clock.going)*Math.min(1,past*7);if(m.clock.going>.01)m.clock.turn+=past*m.clock.going
    const want=new Map();for(const h of heard.values())if(h.held)want.set(h.note,1)
    for(const note of new Set([...want.keys(),...m.down.keys()])){const now=m.down.get(note)||0,to=want.get(note)||0,next=now+(to-now)*Math.min(1,past*(to?34:16));if(next<.004&&!to)m.down.delete(note);else m.down.set(note,next)}
    m.movers.forEach((x,i)=>{const v=x.now();if(v===last[i])return;last[i]=v;for(const mesh of byPart.get(i)||[])mesh.matrix.multiplyMatrices(parts[i].base,parts[i].pose(0))})
    let s=0,g=0
    for(const h of heard.values()){
      const strength=dies<.1?(h.held?1:Math.exp(-(h.quiet||0)/dies)):Math.exp(-h.age/(h.held?1.5:.9))*(h.held||voice.voice.release===undefined?1:Math.exp(-(h.quiet||0)/.12)),tremble=.75+.25*Math.sin(m.clock.time*61)
      const lines=h.neck?[(({a,b,wide,colour})=>({a:at(a,b,1-2**(-h.neck.up/12)),b,wide,colour}))(m.stops[h.neck.string])]:h.strings
      for(const line of lines){if(strength<.03)continue;const q=swing(s++);A.set(...line.a);B.set(...line.b);const l=A.distanceTo(B),w=line.wide*strength*tremble*(.5+h.loud*.6);q.position.copy(A).lerp(B,.5);q.quaternion.setFromUnitVectors(X,B.sub(A).normalize());q.scale.set(w,l,w);q.material.color.set(line.colour);q.material.opacity=.5;q.visible=true}
      if(h.neck&&h.neck.up>.05&&h.held){const q=glow(g++),{a,b}=m.stops[h.neck.string];q.position.set(...at(a,b,1-2**(-h.neck.up/12)));q.scale.setScalar(size*.05);q.material.opacity=.95;q.visible=true}
      const spots=own.light?.(h.note,m);if(spots&&strength>.05)for(const p of spots){const q=glow(g++);q.position.set(...p);q.scale.setScalar(size*(own.glow||.07));q.material.opacity=Math.min(1,strength*1.1);q.visible=true}
    }
    for(let i=s;i<swings.length;i++)swings[i].visible=false
    for(let i=g;i<glows.length;i++)glows[i].visible=false
    extra?.live?.(past,heard)
  }
  const extra=own.more?.({group,m,voice,size,trash})
  const P=new T.Vector3(),Q=new T.Vector3()
  function find(ray,slack=1){
    if(extra?.find){const f=extra.find(ray);if(f)return f}
    const [front]=ray.intersectObjects(moving,false)
    if(front){const x=m.movers[front.object.userData.part];if(x?.note!==undefined)return {note:x.side?x.side(front.point):x.note}}
    let best=null
    for(const [i,h] of (m.stops||m.hits).entries()){
      A.set(...h.a);B.set(...h.b);const far=Math.sqrt(ray.ray.distanceSqToSegment(A,B,P,Q))/((h.r||h.hit)*slack)
      if(far<1&&(!best||far<best.far)){
        best={far,note:h.note}
        if(m.stops){
          const open=voice.strings[i],u=Q.distanceTo(A)/A.distanceTo(B),reach=voice.frets||voice.reach,up=-12*Math.log2(Math.max(.01,1-u))
          // Beyond the end of the neck the string is plucked open.
          best.string=i+1;best.note=open+(up>reach+.6||u<.012?0:voice.frets?Math.min(reach,Math.ceil(up-.12)):Math.min(reach,up))
        }
      }
    }
    return best
  }
  live(0)
  return {...model,muzzles:[],felt:own.felt||'#3d4a45',look:own.look||[18,24,1],live,press,release,bend,find,extra,quiet(){for(const h of heard.values())h.held=false},heard,dispose(){model.dispose();extra?.dispose?.();for(const t of trash)t.dispose()}}
}
