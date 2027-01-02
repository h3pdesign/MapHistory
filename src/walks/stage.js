// Shows a place built with kit.js: one mesh for each room and surface, of which only the rooms in sight are drawn.
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {surface,shine} from './surfaces.js'
import {signPicture} from './signs.js'

export {surface,dropSurfaces,burning} from './surfaces.js'

/** The meshes of a place as three.js objects. fast is for small devices. */
export function dress(place,{fast=false}={}){
  const group=new T.Group(),rooms=new Map(place.zones.map(z=>[z.id,{...z,group:new T.Group(),box:new T.Box3()}])),own=[]
  for(const m of place.meshes){
    const g=new T.BufferGeometry(),room=rooms.get(m.zone)
    for(const [name,list,n] of [['position',m.position,3],['normal',m.normal,3],['uv',m.uv,2],['color',m.tint,3],['lit',m.lit||new Float32Array(m.position.length).fill(.6),3]])g.setAttribute(name,new T.BufferAttribute(list,n))
    g.setIndex(new T.BufferAttribute(m.index,1));g.computeBoundingBox();g.computeBoundingSphere();room.box.union(g.boundingBox)
    const sign=m.surface.startsWith('sign:')&&place.signs[+m.surface.slice(5)],material=sign?signPicture(sign,T):surface(m.surface,{fast,bare:room.bare})
    const mesh=new T.Mesh(g,material);if(sign)own.push(material);if(material.transparent)mesh.renderOrder=m.surface==='flame'?3:2;if(m.surface==='flame')mesh.frustumCulled=false
    if(room.bare)mesh.castShadow=mesh.receiveShadow=!material.transparent
    mesh.userData=m;room.group.add(mesh)
  }
  for(const r of rooms.values())group.add(r.group)
  const lamps=place.zones.flatMap(z=>z.lamps.map(l=>({...l,zone:z.id,at:new T.Vector3(...l.at)})))
  return {group,rooms,
    /** Draws the rooms that can be seen from p, and takes the lamps nearest to it. Large lamps are windows: they light the room, but mirror themselves only faintly. */
    from(p){
      let here=null,small=1e9
      for(const r of rooms.values()){const b=r.box;if(p.x<b.min.x-.05||p.x>b.max.x+.05||p.z<b.min.z-.05||p.z>b.max.z+.05||p.y<b.min.y-.1||p.y>b.max.y+.1)continue;const s=b.getSize(new T.Vector3()),v=s.x*s.y*s.z;if(v<small){small=v;here=r}}
      if(here){const seen=new Set([here.id]);for(const a of here.sees||[...rooms.keys()]){seen.add(a);for(const b of rooms.get(a)?.sees||[])seen.add(b)}for(const r of rooms.values())r.group.visible=seen.has(r.id)}
      const near=lamps.filter(l=>rooms.get(l.zone).group.visible).map(l=>[l.at.distanceToSquared(p),l]).sort((a,b)=>a[0]-b[0]).slice(0,6)
      shine.uLampAt.value.forEach((v,i)=>{const l=near[i]?.[1];if(l){v.copy(l.at);shine.uLampInk.value[i].setRGB(...l.power.map(q=>l.size>.7?q*.03/l.size:q))}else shine.uLampInk.value[i].setRGB(0,0,0)})
      return here
    },
    dispose(){for(const r of rooms.values())for(const m of r.group.children)m.geometry.dispose();for(const m of own){m.map?.dispose();m.dispose()}}}
}
export function surroundings(renderer){const maker=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),out=maker.fromScene(room,.04);room.dispose?.();maker.dispose();return out}
