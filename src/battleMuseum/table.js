import * as T from 'three'

// What the tables of land and sea have in common: the wooden frame with its brass plate, and forms that stand in many places.
export const rad=Math.PI/180
export const clamp=(v,low=0,high=1)=>Math.max(low,Math.min(high,v))
export const dice=seed=>()=>(seed=seed*16807%2147483647)/2147483647
export const smooth=k=>{k=clamp(k);return k*k*(3-2*k)}

/** How much goes on at a moment: the phase in which most is fought opens the table. */
export function height({phases,clashes,barrages,start=0,units}){
  let best=0,most=-1
  phases.forEach((_,i)=>{
    const t=i+start+.5,on=([from,to])=>t>=from&&t<to
    const n=clashes.filter(on).length*1.6+Math.min(4,barrages.filter(on).length*.25)+units.filter(u=>t<=(u[5]??1e9)).length/units.length
    if(n>most&&i<phases.length-1){most=n;best=i}
  })
  return best
}
/** Moves things apart that would stand in each other: list of {x,z,r}. */
export function apart(list,[wide,deep],rounds=60){
  for(let k=0;k<rounds;k++){
    let moved=false
    for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
      const a=list[i],b=list[j],dx=b.x-a.x||.001*(j-i),dz=b.z-a.z||.001,d=Math.hypot(dx,dz),room=a.r+b.r
      if(d>=room)continue
      const p=(room-d)/d*.5;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p;moved=true
    }
    for(const o of list){o.x=clamp(o.x,-wide/2+o.r,wide/2-o.r);o.z=clamp(o.z,-deep/2+o.r,deep/2-o.r)}
    if(!moved)return
  }
}
/** Many of one form. rows: [x, y, z, turn, size, colour]. */
export function many(group,geometry,material,rows,shadow=true){
  const mesh=new T.InstancedMesh(geometry,material,Math.max(1,rows.length)),m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),s=new T.Vector3(),c=new T.Color()
  rows.forEach(([x,y,z,turn=0,size=1,colour],i)=>{
    m.compose(p.set(x,y,z),q.setFromAxisAngle(up,turn),Array.isArray(size)?s.set(...size):s.setScalar(size));mesh.setMatrixAt(i,m)
    if(colour)mesh.setColorAt(i,c.set(colour))
  })
  mesh.count=rows.length;mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh)
  return mesh
}
function grain(){
  const c=Object.assign(document.createElement('canvas'),{width:512,height:64}),g=c.getContext('2d'),r=dice(5);g.fillStyle='#4d2f1b';g.fillRect(0,0,512,64)
  for(let i=0;i<150;i++){const y=r()*64;g.strokeStyle=r()>.5?`rgba(20,9,3,${r()*.4})`:`rgba(160,104,60,${r()*.25})`;g.lineWidth=.5+r()*1.5;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(170,y+r()*8-4,340,y+r()*8-4,512,y);g.stroke()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
function plate(title,sub){
  const c=Object.assign(document.createElement('canvas'),{width:1024,height:150}),g=c.getContext('2d'),shine=g.createLinearGradient(0,0,1024,150)
  for(const [k,v] of [[0,'#a57c33'],[.3,'#e2c480'],[.55,'#b98f44'],[.8,'#ddbd74'],[1,'#94702c']])shine.addColorStop(k,v)
  g.fillStyle=shine;g.fillRect(0,0,1024,150);g.strokeStyle='#5c4316';g.lineWidth=4;g.strokeRect(9,9,1006,132);g.fillStyle='#2c1e08';g.textAlign='center'
  let size=66;do g.font=`${size}px Georgia,serif`;while(g.measureText(title).width>940&&(size-=4)>20)
  g.fillText(title,512,sub?79:95);if(sub){g.font='34px Georgia,serif';g.fillText(sub,512,122)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
/** The frame around a table of wide by deep whose ground reaches down to -low. text: [title, line] for the brass plate. */
export function frame(group,wide,deep,low,text){
  const lip=wide*.022,high=wide*.045,map=grain(),wood=new T.MeshStandardMaterial({map,roughness:.42,metalness:.02}),made=[map,wood]
  const beam=(l,h,w,x,y,z,turn)=>{const g=new T.BoxGeometry(l,h,w),uv=g.attributes.uv,m=new T.Mesh(g,wood);for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*l/wide*2,uv.getY(i));m.position.set(x,y,z);m.rotation.y=turn;m.castShadow=m.receiveShadow=true;group.add(m);made.push(g)}
  for(const s of [1,-1]){
    beam(wide+lip*2,high,lip,0,-low-high/2+lip*.9,s*(deep/2+lip/2),0);beam(deep,high,lip,s*(wide/2+lip/2),-low-high/2+lip*.9,0,Math.PI/2)
    beam(wide+lip*4,high*.42,lip*1.2,0,-low-high*.86,s*(deep/2+lip*1.2),0);beam(deep+lip*2,high*.42,lip*1.2,s*(wide/2+lip*1.2),-low-high*.86,0,Math.PI/2)
  }
  beam(wide+lip,high*.3,deep+lip,0,-low-high*.9,0,0)
  const w=wide*.27,brass=text?new T.MeshStandardMaterial({map:plate(...text),roughness:.32,metalness:.55}):new T.MeshStandardMaterial({color:'#c49a4a',roughness:.3,metalness:.8}),g=new T.PlaneGeometry(w,high*.62),m=new T.Mesh(g,brass)
  g.scale(1,1,1);m.position.set(0,-low-high*.3+lip*.45,deep/2+lip*1.03);m.scale.y=text?w*150/1024/(high*.62)>1?1:w*150/1024/(high*.62):.7;group.add(m);made.push(g,brass);if(brass.map)made.push(brass.map)
  return {foot:-low-high*1.07,lip,dispose(){for(const x of made)x.dispose()}}
}
