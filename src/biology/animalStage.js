import {Box3,Color,IcosahedronGeometry,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,Vector3} from 'three'
import {creature} from './creature.js'
import {planOf,viewOf} from './models.js'
import {space} from './space.js'

// A person of 1.75 m, to tell the size of an animal.
export const person={fine:110,bones:{body:['',0,1,0]},coat:{kind:'fur',size:.01},chains:[
  ['body',.05,'#fff',[0,.94,0,.115,1.35],[0,1.12,0,.1,1.35],[0,1.34,0,.115,1.5]],['body',.03,'#fff',[0,1.4,0,.055],[.01,1.52,0,.052]],['body',.02,'#fff',[.015,1.6,0,.088],[.02,1.66,0,.092]],
  ['body',.03,'#fff',[0,1.4,.17,.052],[-.01,1.12,.23,.04],[.03,.88,.25,.03],[.05,.78,.25,.034]],['body',.04,'#fff',[0,.92,.09,.09],[.01,.52,.1,.058],[-.02,.12,.1,.042]],['body',.02,'#fff',[-.03,.045,.1,.045],[.13,.03,.11,.03]]]}

// What an animal does by itself until someone chooses: [pace, seconds, with its special act]. 0 stands, 1 walks, 2 runs.
const day=[[0,2.2],[1,7],[0,5,true],[1,3],[2,6],[1,3],[0,6]],drifting=[[.6,6],[1,6,true],[2,5],[.6,7]],sitting=[[0,5],[0,6,true]]

/** Pebbles on the ground, or specks in water and air, that go past while the animal moves on the spot. */
function pebbles(box,floats){
  const size=box.getSize(new Vector3()),at=box.getCenter(new Vector3()),far=Math.max(size.x,size.y*.7)*1.15,many=floats?70:90,one=new Matrix4,list=Array.from({length:many},(_,i)=>{const r=k=>{const v=Math.sin(i*k+k)*43758.5;return v-Math.floor(v)};return {x:(r(12.9)*2-1)*far,y:floats?(r(33.1)*2-1)*size.y*.9:0,z:(r(78.2)*2-1)*far*(floats?.7:.8),s:(.4+r(5.3)**3*1.6)*far*(floats?.0035:.007)}})
  const own=new InstancedMesh(new IcosahedronGeometry(1,1).scale(1,floats?1:.45,.8),new MeshStandardMaterial({color:floats?'#dfe9ea':'#77766c',roughness:.95,transparent:floats,opacity:floats?.55:1}),many)
  own.receiveShadow=!floats;own.frustumCulled=false
  own.pass=way=>{list.forEach((p,i)=>{p.x-=way;if(p.x<-far)p.x+=2*far;const k=p.s*Math.min(1,Math.max(0,1-Math.hypot(p.x/far,p.z/far))*4);own.setMatrixAt(i,one.makeScale(k,k,k).setPosition(at.x+p.x,floats?at.y+p.y:k*.2,at.z+p.z))});own.instanceMatrix.needsUpdate=true}
  own.pass(0);return own
}

/**
 * An animal that stands, walks, swims or flies on the spot. way(pace) lets it go: 0 stands, 1 walks, 2 runs. act() does what is typical of it, beside(on) puts a person next to it.
 * Until one of them is called it does all this by itself, and told(pace) hears of each change. info tells {actName,sea,air,paces}. rests() is asked each picture: while it is true nothing moves. ground: with a shadow below.
 */
export function animalStage(host,{id,label,rests,told,still=false,ground=true}={}){
  const plan=planOf(id),s=space(host,{label,still,rests,floor:ground&&!plan.sea&&!plan.air}),small=Math.min(innerWidth,innerHeight)<600
  const animal=creature(plan,{fine:Math.round((plan.fine||120)*(small&&!still?1:still?1.7:1.45)),hairs:small&&!still?32000:still?170000:95000}),box=animal.box.clone()
  s.scene.add(animal.group);s.fit(box);s.look(box,viewOf(id),false)
  const floats=!!(plan.sea||plan.air),paces=!!(plan.pace||floats),script=floats?drifting:paces?day:sitting,pace=plan.pace||box.getSize(new Vector3()).x*(plan.air?.5:.22),stones=still||!paces?null:pebbles(box,floats)
  if(stones)s.scene.add(stones)
  let time=0,way=0,goal=0,deed=0,figure,alone=!still&&!s.calm,part=-1,left=0,shut=0,next=2
  const lead=()=>{const [to,long,does]=script[part=(part+1)%script.length];left=long;if(to!==goal){goal=to;told?.(to)}if(does&&plan.actName)deed=.001}
  const envelope=t=>Math.min(1,t/.5)*Math.min(1,Math.max(0,3.2-t)/.6)
  const turn=past=>{
    if(alone&&(left-=past)<0)lead()
    way+=(goal-way)*(1-Math.exp(-past*2.4))
    const run=Math.max(0,way-1),walks=Math.min(1,way),on=floats?walks+run*.25:walks+run*((plan.runs||1)-1),haste=1+run*(floats?.8:plan.runs===2?.75:.45)
    time+=past*haste
    // A blink every few seconds, now and then two.
    if(!still&&(next-=past)<0){shut=.22;next=Math.sin(time*7)>.7?.35:2+Math.abs(Math.sin(time*3.7))*4}
    shut=Math.max(0,shut-past)
    if(stones&&way>.01&&!figure?.visible)stones.pass(past*pace*on*haste)
    if(deed){deed+=past;if(deed>3.2)deed=0}
    animal.turn(time,on,deed?envelope(deed):0,still?0:past,Math.sin(shut/.22*Math.PI))
    return !s.calm||goal>0||way>.01||deed>0
  }
  const draw=()=>{s.controls.update();s.renderer.render(s.scene,s.camera)}
  s.each(turn)
  return {canvas:s.canvas,free:s.free,info:{actName:plan.actName,sea:plan.sea,air:plan.air,paces},
    way(to){alone=false;goal=to;s.request()},
    act(){alone=false;if(!deed)deed=.001;s.request()},
    beside(on){
      if(on&&!figure){
        figure=creature(person).group
        const f=new Mesh(figure.children[0].geometry,new MeshStandardMaterial({color:new Color('#cfd6d4'),roughness:.8}));f.castShadow=true
        // Upright beside the head, a diver or skydiver where there is no ground.
        f.position.set(Math.max(box.max.x*.55,box.min.x),plan.sea||plan.air?box.getCenter(new Vector3).y-.9:0,box.max.z+.55);f.rotation.y=-1.1
        figure=f;s.scene.add(f)
      }
      if(figure)figure.visible=on
      if(stones)stones.visible=!on
      const all=on?box.clone().union(new Box3().setFromObject(figure)):box
      s.fit(all);s.look(all,viewOf(id))
    },
    // For scripts: a close look at a place of the picture, u and v from 0 to 1.
    near(u,v,zoom){s.camera.setViewOffset(1e3,1e3,(u-.5/zoom)*1e3,(v-.5/zoom)*1e3,1e3/zoom,1e3/zoom)},
    view:(angle,height=8,fly=true)=>s.look(box,[angle,height,1],fly),
    paint(t=0,on=0,go=0){animal.turn(t,on,go);draw()},
    step:turn,draw,dispose:s.dispose}
}
