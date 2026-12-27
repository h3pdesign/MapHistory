import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {buildOrdnance} from './land/ordnanceForms.js'

/**
 * The weapons of a vehicle on a board in front of its stand, for src/planeStage.js and src/shipStage.js. size is the length of the vehicle as it is drawn, unit how long a metre is there. Things that would
 * be too small to see beside it are drawn times larger, all by the same whole number. at is the back left corner of the board on the table, with left its back right corner.
 * Gives back {group,box,times,dispose}.
 */
export function beside(ids,size,at,{lit=true,left=false,unit=1}={}){
  const list=ids.map(id=>buildOrdnance(id,{bare:true})),longest=Math.max(...list.map(m=>m.long)),times=longest*unit>size*.075?1:Math.ceil(size*.13/longest/unit),scale=times*unit
  const group=new T.Group(),edge=size*.012,high=size*.01,spans=list.map(({box:{min,max}})=>[(max.x-min.x)*scale,(max.z-min.z)*scale])
  // End to end where there is room for it, else side by side
  const line=spans.reduce((sum,[w])=>sum+w,0)<size*.4,sum=i=>spans.reduce((n,p)=>n+p[i]+edge,edge),most=i=>Math.max(...spans.map(p=>p[i]))+edge*2
  const width=line?sum(0):most(0),deep=line?most(1):sum(1)
  let next=edge
  list.forEach((m,i)=>{
    const {min,max}=m.box,[w,d]=spans[i]
    m.group.scale.setScalar(scale);group.add(m.group)
    m.group.position.set((line?next+w/2:width/2)-(min.x+max.x)/2*scale,high-min.y*scale,(line?deep/2:next+d/2)-(min.z+max.z)/2*scale)
    next+=(line?w:d)+edge
    // The table of the ships has no room around it that metal could reflect.
    if(!lit)m.group.traverse(o=>{if(o.material){o.material.metalness*=.3;o.castShadow=o.receiveShadow=false}})
  })
  const wood=new T.MeshStandardMaterial({color:'#4a2a18',roughness:.45}),board=new T.Mesh(new RoundedBoxGeometry(width,high,deep,3,high*.3),wood)
  board.position.set(width/2,high/2,deep/2);board.castShadow=board.receiveShadow=lit;group.add(board)
  group.position.set(at[0]-(left?width:0),at[1],at[2])
  return {group,box:new T.Box3().setFromObject(group),times,dispose(){for(const m of list)m.dispose();board.geometry.dispose();wood.dispose()}}
}
