// Parts that many cars share: wheels, lamps, seats, bumpers and the wells of the wheels. x points forward, y up, z to the right hand of the driver, in metres.
import * as T from 'three'
import {landKit} from '../land/kit.js'
import {coach} from './shell.js'
import {named} from '../partMarks.js'
// The parts that a tap on a model can name
wheel=named('wheel',wheel);lamp=named('headlamp',lamp);seat=named('seat',seat);steering=named('helm',steering);bumper=named('bumper',bumper)
plate=named('numberplate',plate)

export const chrome=['#d8dadc','chrome'],nickel=['#cfc6b0','chrome'],brass=['#c79b3b','chrome'],steel=['#8d9196','metal'],black=['#141414','paint'],rubber=['#1b1b1c','rubber'],dark=['#0b0b0c','shade'],glass=['#8fa5a2','pane'],lens=['#f3f6f4','lens'],amber=['#d9730f','gem'],red=['#a80f12','gem']
const turn=[0,Math.PI/2,0]

/**
 * A wheel that stands at the origin and turns round z, its outer side towards +z. r and wide are those of the tyre, rim the radius of the rim.
 * style: disc (pressed steel with a hub cap), wire, wood, spokes (cast or forged with n arms). white: radius from which the tyre is white, up to whiteTo.
 */
export function wheel({r,wide,rim,style='disc',colour=chrome,cap=chrome,capR,white,whiteTo,spokes=48,n=8,tread=true,beaded=false,draw,tyre=rubber}){
  const kit=landKit(),{at,turned,bar,ball,ring,box}=kit,h=wide/2,tall=r-rim,across=(rows,look,n)=>turned(rows,look,{n:n||64,turn:[0,-Math.PI/2,0]})
  // Its side bulges a little, the tread is almost flat
  const side=beaded?[[.5,.01],[.86,.1],[1,.34],[.96,.62],[.72,.88],[.3,1]]:[[.76,.0],[.93,.16],[1,.42],[.97,.66],[.9,.84],[.74,.955],[.62,.99]],half=side.map(([x,y])=>[x*h,rim+tall*y])
  const treads=[];if(tread&&!beaded)for(const x of [.5,.26,.02])treads.push([x*h+.004,r],[x*h+.0035,r-.006],[x*h-.0035,r-.006],[x*h-.004,r]);else treads.push([h*.3,r],[-h*.3,r])
  const mirror=half.map(([x,y])=>[-x,y]).reverse()
  across([[h*.7,rim-.004],...half,...treads,...mirror,[-h*.7,rim-.004]],tyre,72)
  if(tread&&!beaded)for(let i=0;i<60;i++){const a=i/60*Math.PI*2;for(const s of [-1,1])at([Math.cos(a)*(r-.0085),Math.sin(a)*(r-.0085),s*h*.7],[0,0,a],()=>box([0,0,0],[.008,.006,h*.26],['#101011','rubber'],[0,0,0]))}
  if(white)across([[half[1][0]+.0015,white],[half[2][0]+.002,rim+tall*.42],[half[3][0]+.002,Math.min(whiteTo||r,rim+tall*.68)],[half[3][0]-.004,Math.min(whiteTo||r,rim+tall*.68)-.001],[h*.6,white]],['#e9e6dc','rubber'])
  const rimmed=(look,deep=.02)=>across([[h*.8,rim+.006],[h*.84,rim-.004],[h*.78,rim-.012],[h*.5,rim-.02],[h*.42,rim-deep-.02],[-h*.42,rim-deep-.02],[-h*.5,rim-.02],[-h*.8,rim-.01],[-h*.84,rim+.004],[-h*.8,rim+.008]],look)
  const R=capR||rim*.62
  if(style==='disc'){
    rimmed(colour)
    // The dish runs back from the rim and out again below the cap, with slots round it.
    across([[h*.4,rim-.03],[h*.22,rim-.045],[h*.2,rim*.7],[h*.36,R],[h*.38,.02],[h*.3,.02],[h*.28,R],[h*.12,rim*.7],[h*.14,rim-.05],[h*.36,rim-.036]],colour)
    for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2;at([Math.cos(a)*(rim*.5+R*.5),Math.sin(a)*(rim*.5+R*.5),h*.235],[0,0,a],()=>box([0,0,0],[rim*.05,rim*.26,.012],dark))}
    if(cap)across([[h*.36,R],[h*.5,R*.985],[h*.66,R*.86],[h*.78,R*.6],[h*.83,R*.36],[h*.86,R*.3],[h*.88,R*.14],[h*.88,.001]],cap)
  }else if(style==='wire'){
    rimmed(colour)
    const hub=.034,inner=rim-.034
    across([[h*.95,.001],[h*.95,.02],[h*.8,.036],[h*.45,.038],[h*.4,.052],[h*.3,.052],[h*.25,.036],[-h*.6,.045],[-h*.65,.06],[-h*.75,.06],[-h*.8,.03]],colour)
    for(let i=0;i<spokes;i++){
      const a=i/spokes*Math.PI*2,out=i%2,b=a+(i%4<2?1:-1)*(.62+.2*out),z=out?h*.4:-h*.55
      bar([Math.cos(b)*hub*1.3,Math.sin(b)*hub*1.3,z],[Math.cos(a)*inner,Math.sin(a)*inner,out?-h*.12:h*.2],.0021,colour,.0021,5)
    }
    // The knock-off nut with its two ears
    at([0,0,h*.96],[0,0,.5],()=>{ball([0,0,0],[.024,.024,.014],colour);for(const s of [-1,1])at([s*.034,0,.004],[0,0,0],()=>ball([0,0,0],[.022,.009,.008],colour))})
  }else if(style==='wood'){
    across([[h*.72,rim+.004],[h*.78,rim-.006],[h*.7,rim-.014],[-h*.7,rim-.014],[-h*.78,rim-.006],[-h*.72,rim+.004]],steel)
    across([[h*.52,rim-.014],[h*.6,rim-.03],[h*.5,rim-.048],[-h*.5,rim-.048],[-h*.6,rim-.03],[-h*.52,rim-.014]],colour)
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);kit.tube([[c*.05,s*.05,0],[c*rim*.35,s*rim*.35,0],[c*rim*.75,s*rim*.75,0],[c*(rim-.03),s*(rim-.03),0]],[[.019,.019],[.017,.014],[.013,.011],[.017,.014]],colour,{n:10,steps:2})}
    across([[h*.7,.001],[h*.72,.035],[h*.5,.04],[h*.45,.075],[-h*.45,.075],[-h*.5,.04]],cap||black)
    for(let i=0;i<6;i++){const a=(i+.5)/6*Math.PI*2;ball([Math.cos(a)*.061,Math.sin(a)*.061,h*.46],.007,steel,{n:8})}
  }else rimmed(colour)
  draw?.({kit,h,rim,across,coach:coach(kit)})
  // The drum or disc of the brake
  if(style!=='wood')across([[-h*.1,rim*.72],[-h*.1,.03],[-h*.9,.03],[-h*.9,rim*.72]],['#3b3b3d','iron'],40)
  return kit.made()
}

/** A round lamp that looks along +x: a bowl, a chrome ring and glass in front. bowl is the look of what stands behind it, tilt turns it up, yaw outwards. */
export function lamp(kit,[x,y,z],r,{tilt=0,yaw=0,look=lens,ringed=chrome,bowl,deep=.05,dome=.22,bulb=true}={}){
  const {at,turned,ball,ring}=kit
  at([x,y,z],[0,-yaw,tilt],()=>{
    if(bowl)turned([[-r*1.6,.001],[-r*1.5,r*.3],[-r*1.05,r*.72],[-r*.45,r*.97],[0,r*1.03],[.004,r]],bowl,{n:36})
    turned([[-deep,.001],[-deep,r*.4],[-deep*.55,r*.8],[0,r*.97]],chrome,{n:36})
    if(ringed)ring([0,0,0],r,r*.075,ringed,[0,Math.PI/2,0],40)
    if(bulb)ball([-deep*.4,0,0],r*.13,['#fff6d8','metal'],{n:10})
    turned([[0,r*.98],[r*dome*.45,r*.84],[r*dome*.8,r*.55],[r*dome,r*.2],[r*dome*1.02,.001]],look,{n:36})
    // The ribs that spread the light
    for(let i=-4;i<=4;i++){const w=i*r*.2,l=Math.sqrt(r*r*.88-w*w);kit.tube([[.002+r*dome*.25,-l*.9,w],[r*dome*(1-(w/r)**2)*.97,0,w],[.002+r*dome*.25,l*.9,w]],r*.012,look,{n:4,steps:4})}
  })
}
/** A closed can, h long along the axis x, y or z. */
export const can=(kit,centre,r,h,look,axis='y')=>kit.turned([[-h/2,.001],[-h/2,r*.94],[-h/2+Math.min(h,r)*.06,r],[h/2-Math.min(h,r)*.06,r],[h/2,r*.94],[h/2,.001]],look,{centre,turn:axis==='x'?[]:axis==='y'?[0,0,Math.PI/2]:[0,Math.PI/2,0],n:32})
/** A seat with a back, pleated. wide across, look of the leather. */
export function seat(kit,[x,y,z],wide,look,{deep=.5,back=.55,lean=.3,thick=.13,pleats=6,piping}={}){
  const {at,pad,tube}=kit,w=wide/pleats
  at([x,y,z],[],()=>{
    pad([0,0,0],[deep,thick,wide],look,[0,0,.1],.05)
    for(let i=0;i<pleats;i++)pad([.02,thick*.47,(i-(pleats-1)/2)*w*.86],[deep*.78,.04,w*.82],look,[0,0,.1],.018)
    at([-deep*.48,thick*.3,0],[0,0,lean],()=>{
      pad([0,back/2,0],[thick*.85,back,wide],look,[],.055)
      for(let i=0;i<pleats;i++)pad([thick*.4,back*.47,(i-(pleats-1)/2)*w*.86],[.035,back*.72,w*.82],look,[],.016)
      if(piping)tube([[thick*.4,.05,-wide*.47],[thick*.4,back*.9,-wide*.47],[thick*.4,back*.97,-wide*.4],[thick*.4,back*.97,wide*.4],[thick*.4,back*.9,wide*.47],[thick*.4,.05,wide*.47]],.006,piping,{n:6,steps:3})
    })
  })
}
/** A steering wheel round its column. lean is the angle of its plane to the upright. */
export function steering(kit,[x,y,z],r,{lean=.45,look=['#1c1a18','leather'],arms=3,metal=chrome,column=.5,thick=.011,horn}={}){
  const {at,ring,bar,ball}=kit
  at([x,y,z],[0,0,-lean],()=>{
    ring([0,0,0],r,thick,look,[0,Math.PI/2,0],48)
    if(horn)ring([.012,0,0],r*.55,thick*.35,metal,[0,Math.PI/2,0],36)
    for(let i=0;i<arms;i++){const a=i/arms*Math.PI*2-Math.PI/2;bar([.03,0,0],[0,Math.sin(a)*r,Math.cos(a)*r],.006,metal,.005,8)}
    ball([.02,0,0],[.02,.03,.03],metal);bar([.02,0,0],[column,0,0],.016,black,.016,10)
  })
}
/** The dark well above a wheel: a half barrel from the skin inwards. */
export function well(draw,edge,deep){
  draw.grid([edge,edge.map(([x,y,z])=>[x,y,z-Math.sign(z)*deep])],dark)
}
/** A bumper round an end of the car. points: from its end on the right side to the middle. r: half its height, thin: half its depth against that. */
export function bumper(draw,points,{r=.058,thin=.5,look=chrome,tip=.34}={}){
  const all=[...points.map(([x,y,z])=>[x,y,z]),...points.toReversed().map(([x,y,z])=>[x,y,-z])].filter((p,i,l)=>!i||Math.abs(p[2]-l[i-1][2])>1e-4)
  const way=new T.CatmullRomCurve3(all.map(p=>new T.Vector3(...p)),false,'centripetal').getSpacedPoints(48),ahead=Math.sign(points.at(-1)[0])
  draw.strip(way.map((p,i)=>{const a=way[Math.max(0,i-1)],b=way[Math.min(48,i+1)],d=b.clone().sub(a);return [p.toArray(),[Math.abs(d.z)*ahead,0,-d.x*Math.sign(d.z)*ahead]]}),k=>r*(tip+(1-tip)*Math.min(1,Math.min(k,1-k)*14)),look,{n:12,flat:thin})
}
/** A plate with letters and numbers would name an owner, so plates stay blank. */
export function plate(kit,[x,y,z],size,look=['#1a1a1a','paint'],turned=[]){kit.pad([x,y,z],[.008,size[1],size[0]],look,turned,.004)}

/** Puts wheels [x, y, z, model, steer] beside a body and gives what src/planeStage.js shows. The wheels turn while the engine is heard. */
export function rolling(body,wheels,extra={}){
  const {group}=body,props=[],models=new Set(wheels.map(w=>w[3]))
  for(const [x,y,z,model,steer=0,lean=0] of wheels){
    const place=new T.Group(),axle=new T.Group(),own=new T.Group()
    place.position.set(x,y,z);place.rotation.set(lean*Math.sign(z),Math.PI/2+steer,0,'YXZ')
    // The axle lies along x of its own frame, and the wheel shows its outer side away from the car.
    own.rotation.y=z<0?Math.PI/2:-Math.PI/2
    for(const mesh of model.group.children){const m=new T.Mesh(mesh.geometry,mesh.material);m.castShadow=mesh.castShadow;m.receiveShadow=true;own.add(m)}
    axle.add(own);place.add(axle);group.add(place);props.push(axle)
  }
  group.updateMatrixWorld(true)
  const box=new T.Box3().setFromObject(group),size=box.getSize(new T.Vector3()),foot=new T.Box3()
  for(const [x,y,z,model] of wheels){foot.expandByPoint(new T.Vector3(x-model.length*.5,0,z));foot.expandByPoint(new T.Vector3(x+model.length*.5,0,z))}
  foot.expandByPoint(new T.Vector3(box.min.x*.96,0,box.min.z*.96));foot.expandByPoint(new T.Vector3(box.max.x*.96,0,box.max.z*.96))
  return {...body,group,props,parts:[],muzzles:[],box,foot,length:size.x,span:size.z,footed:true,parked:true,earth:['#54565a','#6c6e70'],...extra,dispose(){body.dispose();for(const m of models)m.dispose()}}
}
export {turn}
