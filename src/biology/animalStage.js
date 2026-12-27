import {Box3,Color,Mesh,MeshStandardMaterial,Vector3} from 'three'
import {creature} from './creature.js'
import {planOf,viewOf} from './models.js'
import {space} from './space.js'

// A person of 1.75 m, to tell the size of an animal.
export const person={fine:110,bones:{body:['',0,1,0]},coat:{kind:'fur',size:.01},chains:[
  ['body',.05,'#fff',[0,.94,0,.115,1.35],[0,1.12,0,.1,1.35],[0,1.34,0,.115,1.5]],['body',.03,'#fff',[0,1.4,0,.055],[.01,1.52,0,.052]],['body',.02,'#fff',[.015,1.6,0,.088],[.02,1.66,0,.092]],
  ['body',.03,'#fff',[0,1.4,.17,.052],[-.01,1.12,.23,.04],[.03,.88,.25,.03],[.05,.78,.25,.034]],['body',.04,'#fff',[0,.92,.09,.09],[.01,.52,.1,.058],[-.02,.12,.1,.042]],['body',.02,'#fff',[-.03,.045,.1,.045],[.13,.03,.11,.03]]]}

/**
 * An animal that stands, walks, swims or flies on the spot. way(on) lets it go, act() does what is typical of it, beside(on) puts a person next to it.
 * info tells {actName,sea,air}. rests() is asked each picture: while it is true nothing moves. ground: with a shadow below.
 */
export function animalStage(host,{id,label,rests,still=false,ground=true}={}){
  const plan=planOf(id),s=space(host,{label,still,rests,floor:ground&&!plan.sea&&!plan.air}),small=Math.min(innerWidth,innerHeight)<600
  const animal=creature(plan,{fine:Math.round((plan.fine||120)*(small&&!still?1:still?1.7:1.45))}),box=animal.box.clone()
  s.scene.add(animal.group);s.fit(box);s.look(box,viewOf(id),false)
  let time=0,way=0,goal=0,deed=0,figure
  const envelope=t=>Math.min(1,t/.5)*Math.min(1,Math.max(0,3.2-t)/.6)
  s.each(past=>{
    time+=past
    way+=(goal-way)*Math.min(1,past*3)
    if(deed){deed+=past;if(deed>3.2)deed=0}
    animal.turn(time,way,deed?envelope(deed):0)
    return !s.calm||goal>0||way>.01||deed>0
  })
  return {canvas:s.canvas,free:s.free,info:{actName:plan.actName,sea:plan.sea,air:plan.air},
    way(on){goal=on?1:0;s.request()},
    act(){deed=.001;s.request()},
    beside(on){
      if(on&&!figure){
        figure=creature(person).group
        const f=new Mesh(figure.children[0].geometry,new MeshStandardMaterial({color:new Color('#cfd6d4'),roughness:.8}));f.castShadow=true
        // Upright beside the head, a diver or skydiver where there is no ground.
        f.position.set(Math.max(box.max.x*.55,box.min.x),plan.sea||plan.air?box.getCenter(new Vector3).y-.9:0,box.max.z+.55);f.rotation.y=-1.1
        figure=f;s.scene.add(f)
      }
      if(figure)figure.visible=on
      const all=on?box.clone().union(new Box3().setFromObject(figure)):box
      s.fit(all);s.look(all,viewOf(id))
    },
    view:(angle,height=8)=>s.look(box,[angle,height,1]),
    paint(t=0,on=0,go=0){animal.turn(t,on,go);s.paint()},
    dispose:s.dispose}
}
