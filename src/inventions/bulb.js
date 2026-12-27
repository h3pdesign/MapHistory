import * as T from 'three'
import {brass,copper,dark,glass,oak,post,steel,upright} from './tools.js'
export const motion=['Switch on','Einschalten'],look=[20,10,1]
const coal=['#241a14','shade']
export function draw(k){
  k.pad([0,.06,0],[1.05,.12,.8],dark,[],.04);k.pad([0,.135,0],[.9,.03,.66],dark)
  upright(k,[[.15,0],[.15,.25],[.18,.26],[.2,.22],[.25,.17],[.42,.15],[.46,.18],[.5,.18],[.52,.15],[.52,0]],oak,[0,0,0],40)
  for(const y of [.29,.36])k.ring([0,y,0],.163,.006,brass,[Math.PI/2,0,0],40)
  // The glass, blown with a long neck and closed at the top with a point
  const shape=[[.5,.12],[.62,.125],[.78,.14],[.9,.2],[1.02,.3],[1.16,.38],[1.32,.415],[1.48,.39],[1.62,.31],[1.74,.18],[1.8,.08],[1.84,.03],[1.9,.012],[1.92,0]],line=new T.SplineCurve(shape.map(([y,r])=>new T.Vector2(y,r))).getPoints(48).map(p=>[p.x,Math.max(0,p.y)])
  upright(k,line,['#e8f3f4','pane'],[0,0,0],48)
  // The inner stem of glass with the wires melted in
  upright(k,[[.5,0],[.5,.1],[.62,.085],[.82,.04],[.95,.05],[.98,.03],[.98,0]],glass,[0,0,0],24)
  for(const s of [-1,1]){
    k.tube([[s*.03,.52,0],[s*.028,.8,0],[s*.034,.98,0],[s*.1,1.08,0],[s*.115,1.14,0]],.0075,steel,{n:8})
    k.box([s*.115,1.155,0],[.03,.055,.03],copper);k.turned(drumlet,brass,{centre:[s*.115,1.155,0],turn:[0,Math.PI/2,0],n:12})
    post(k,s*.36,.15,.12,1.25);k.tube([[s*.36,.24,.12],[s*.28,.2,.1],[s*.21,.24,.05],[s*.14,.31,0]],.011,copper,{n:8})
  }
  // The horseshoe of charred paper
  k.tube([[-.115,1.17,0],[-.118,1.3,0],[-.095,1.42,0],[-.05,1.485,0],[0,1.5,0],[.05,1.485,0],[.095,1.42,0],[.118,1.3,0],[.115,1.17,0]],.0085,coal,{n:8,steps:8})
}
const drumlet=[[-.026,0],[-.026,.009],[.026,.009],[.026,0]]
/** The thread glows, and the glass and the board are lit by it. */
export function finish({group}){
  const thread=group.children.find(m=>m.userData.key.includes(coal[0])),light=new T.PointLight('#ffb765',0,0,1.7),halo=glow()
  thread.castShadow=false;thread.material.emissive.set('#ff8420');thread.material.emissiveIntensity=0
  light.position.set(0,1.36,0);halo.position.copy(light.position);halo.scale.setScalar(1.5);group.add(light,halo)
  return {glow(power){thread.material.emissiveIntensity=power*power*3.4;light.intensity=power*power*3.2;halo.material.opacity=power*.75},free(){halo.material.map.dispose();halo.material.dispose()}}
}
function glow(){
  const canvas=Object.assign(document.createElement('canvas'),{width:128,height:128}),c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffd08a');g.addColorStop(.18,'#ffa64a90');g.addColorStop(.5,'#ff8f302e');g.addColorStop(1,'#ff8f3000');c.fillStyle=g;c.fillRect(0,0,128,128)
  return new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}))
}
