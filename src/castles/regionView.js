import * as T from 'three'
import {fetch} from '../files.js'
import {insets,landOf,REACH,sizeOf} from './region.js'
import {plan,SIDE} from './survey.js'

// Draws the shared land of a region around a castle, see region.js.
/** The castles of each region by id, as in region.js. The first is the region itself, or no more than the castle from which places are measured. */
export const inRegion={potsdam:['potsdam','sanssouci','orangerieschloss','neuespalais','charlottenhof','marmorpalais','cecilienhof','babelsberg','glienicke','potsdamtown'],berlin:['berlin','charlottenburg','reichstag'],bergpark:['bergpark','herkules','wilhelmshoehe'],grossergarten:['grossergarten'],herrenhausen:['herrenhausen'],woerlitz:['woerlitz'],coburghofgarten:['coburghofgarten','coburg','ehrenburg'],werra:['hanstein','ludwigstein'],schwerindom:['schwerindom','schwerinschelf','schwerinpaul','schwerin']}
/** Fetches and builds the region of a castle, in a worker if there can be one. own: its own .dem. */
export async function loadRegion(castle,own,{small=false}={}){
  const ids=inRegion[castle.region],finer=insets[castle.region]||[],get=file=>fetch(`./castles/${file}`).then(r=>{if(!r.ok)throw Error(file);return r.arrayBuffer()}),[region,...rest]=await Promise.all([get(`${castle.region}.region.dem`),...finer.map(id=>get(id+'.region.dem')),...ids.map(id=>id===castle.id?own:get(id+'.dem'))]),buffers={region,insets:Object.fromEntries(finer.map((id,i)=>[id,rest[i]])),...Object.fromEntries(ids.map((id,i)=>[id,rest[finer.length+i]]))},given=[castle.region,castle.id,buffers,{small}]
  try{
    const worker=new Worker(new URL('./regionWorker.js',import.meta.url),{type:'module'})
    return await new Promise((done,fail)=>{worker.onmessage=e=>done(e.data);worker.onerror=e=>{e.preventDefault();fail(Error(e.message))};worker.postMessage(given)}).finally(()=>worker.terminate())
  }catch(e){console.warn(e);return (await import('./region.js')).layOut(...given)}
}

/** Ways, waters and woods of the region from above, as in plan() of survey.js. */
function picture({grid,paint,trees,patches},most){
  const wide=(grid.cols-1)*grid.step,deep=(grid.rows-1)*grid.step,s=most/wide,canvas=document.createElement('canvas'),g=canvas.getContext('2d');canvas.width=most;canvas.height=Math.round(deep*s)
  g.fillRect(0,0,canvas.width,canvas.height);g.setTransform(s,0,0,s,-grid.x0*s,-grid.z0*s);g.globalCompositeOperation='lighter';g.lineCap=g.lineJoin='round'
  const path=points=>points.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z)),fill=(ink,rings,rule='nonzero')=>{g.fillStyle=ink;g.beginPath();for(const r of rings){path(r);g.closePath()}g.fill(rule)}
  g.globalCompositeOperation='source-over';if(paint.courts){for(const r of paint.courts)fill('#f00',[r]);for(const r of paint.lawns)fill('#000',r,'evenodd');fill('#000',paint.woods)}
  fill('#0f0',paint.waters);fill('#000',paint.islands);g.globalCompositeOperation='lighter'
  fill('#000078',paint.woods);g.strokeStyle='#f00'
  for(const [width,points] of paint.ways){g.lineWidth=Math.max(width,1.5/s);g.beginPath();path(points);g.stroke()}
  g.fillStyle='#0000b4';const near=(x,z)=>patches.some(p=>Math.abs(x-p.x)<REACH&&Math.abs(z-p.z)<REACH)
  for(const t of trees)if(!near(t.x,t.z)){g.beginPath();g.arc(t.x,t.z,t.h*.3,0,7);g.fill()}
  return canvas
}
// A finer land within the shared one has no rim where it would pass into the wide country. scripts/tv-castles.mjs takes this over for Apple TV.
export const shared=(text,whole=true)=>text.replace('float d=length(vAt.xz);',whole?'vec2 rim_=abs(vAt.xz-uFrame.xy)/uFrame.zw*2.;float in_=1.-smoothstep(.95,1.,max(rim_.x,rim_.y)),d=length(vAt.xz)*(1.-in_);':'float in_=1.,d=0.;')
  .replace('vec4 lies=max(abs(vAt.x),abs(vAt.z))<uAround*.5?texture2D(uPlan,vAt.xz/uAround*vec2(1.,-1.)+.5):vec4(0.);','vec2 near_=vAt.xz-uMiddle;vec4 lies=uAround>0.&&max(abs(near_.x),abs(near_.y))<uAround*.5?texture2D(uPlan,near_/uAround*vec2(1.,-1.)+.5):in_>0.?texture2D(uWide,(vAt.xz-uFrame.xy)/uFrame.zw*vec2(1.,-1.)+.5):vec4(0.);')

/** Puts the result of layOut into the picture. made: what castleStage of view.js gives. Returns what the stage asks later. */
export function settle(data,{scene,small,uniforms,soilOf,stone,own,near,reach,castle,trees:mine}){
  const {grid,patches,models}=data,wide=(grid.cols-1)*grid.step,deep=(grid.rows-1)*grid.step,ground=landOf(data,(x,z)=>near(x,z)),home=patches.find(p=>p.id===castle.id)
  const texture=canvas=>{const t=own(new T.CanvasTexture(canvas));t.anisotropy=small?4:8;return t}
  const trees=[...data.trees,...home?mine.filter(t=>Math.max(Math.abs(t.x),Math.abs(t.z))<REACH&&!data.lawns.some(([x,z,r])=>Math.hypot(t.x-x,t.z-z)<r)):mine]
  const seen=(o,most)=>{const w=(o.grid.cols-1)*o.grid.step,d=(o.grid.rows-1)*o.grid.step;return {uWide:{value:texture(picture({...o,patches,trees},most))},uFrame:{value:new T.Vector4(o.grid.x0+w/2,o.grid.z0+d/2,w,d)}}}
  const all=seen(data,small?2048:4096),finer=data.insets.map(o=>seen(o,small?1024:3072)),head='\nuniform sampler2D uWide;uniform vec4 uFrame;uniform vec2 uMiddle;'
  const soil=(x,z,around,at,inner)=>soilOf({...inner||all,uMiddle:{value:new T.Vector2(x,z)},uAround:{value:around},...at&&{uPlan:{value:at}}},text=>shared(text,!inner),head),land=[],meshes=[]
  const shape=({at,normal,index,wall,ink})=>{const g=own(new T.BufferGeometry());g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('normal',new T.BufferAttribute(normal,4,true));if(wall)g.setAttribute('wall',new T.BufferAttribute(wall,2));if(ink)g.setAttribute('ink',new T.BufferAttribute(ink,4,true));if(index)g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingSphere();return g}
  const lay=(p,material)=>{const m=new T.Mesh(shape(p),material);m.castShadow=m.receiveShadow=true;scene.add(m);land.push(m)}
  const plain=soil(0,0,0),fine=finer.map(o=>soil(0,0,0,null,o)),within=p=>finer.find(({uFrame:{value:f}})=>Math.abs(p.x-f.x)<f.z/2&&Math.abs(p.z-f.y)<f.w/2);for(const p of data.tiles)lay(p,fine[p.inset]||plain)
  for(const p of data.plots){const q=patches.find(o=>o.id===p.id);lay(p,q===home?soil(0,0,SIDE,null,within(q)):q.around?soil(q.x,q.z,SIDE,texture(plan(q.around,small?512:1024)),within(q)):plain)}
  const put=(o,data_)=>{const m=new T.Mesh(shape(o),stone);m.castShadow=m.receiveShadow=true;m.userData=data_;scene.add(m);return m}
  for(const o of data.town)put(o,{})
  for(const o of models)meshes.push(put(o,o))
  const eye=new T.Vector3(),light=[0,0,reach*1.25]
  return {
    ground,land,meshes,trees,farthest:4200,frame:[grid.x0+200,grid.z0+200,grid.x0+wide-200,grid.z0+deep-200],
    /** The palaces that stand in a year, where the stages of the castle tell of all of them. */
    setYear(year){for(const m of meshes)m.visible=!castle.since||(castle.since[m.userData.id]||-1e4)<=year},
    get names(){return [...data.marks.map(([name,at])=>({item:models.flatMap(m=>m.items).find(i=>i.name[0].startsWith(name[0]))||{name},at})),...meshes.filter(m=>m.visible).map(m=>m.userData).filter(o=>o.id!==data.name&&!o.garden).map(o=>({item:{name:o.name,castle:o.id},at:[o.x,o.y+32,o.z]}))]},
    item({object:{userData:o},faceIndex}){const part=o.owner[faceIndex]&&o.items[o.owner[faceIndex]-1];return o.id===data.name||o.id===data.id?part||null:{name:part?.name||o.name,text:part?.text,castle:o.id,of:o.name}},
    /** Far castles leave out what would be smaller than a third of a pixel. */
    update(camera,high,flight){
      const pixel=2*Math.tan(camera.fov*Math.PI/360)/high;eye.setFromMatrixPosition(camera.matrixWorld)
      for(const m of meshes){const {center,radius}=m.geometry.boundingSphere,far=Math.max(30,eye.distanceTo(center)-radius*.6);m.geometry.setDrawRange(0,3*m.userData.steps[sizeOf((far*pixel)**2*.3)])}
      if(flight)return
      camera.getWorldDirection(eye);const foot=this.target,d=camera.position.distanceTo(foot),size=Math.min(1100,Math.max(reach*1.25,d*.62))
      if(Math.hypot(foot.x-light[0],foot.z-light[1])>light[2]*.35||size>light[2]*1.5||size<light[2]*.6){light[0]=foot.x;light[1]=foot.z;light[2]=size;this.roam(...light)}
    }
  }
}
