import {begin,course,read,shape} from './vectorMap.js'

// Spitsbergen with its islands, Greenland and Iceland on their real coast. Most maps know them only as rough outlines, each its
// own. In close views vectorMap.js asks here for every outline: one that is the whole island gives way to the fine coast with all
// islands around it, the same as in the relief. Settlements and other parts of an island stay as their map draws them.
// scripts/shore.py builds the files in public/islands.
const NEAR=30,PART=96
const areas=[['svalbard',10,76,34,81],['iceland',-25,63,-13,67],['greenland',-74,59,-10.5,84]].map(([id,w,s,e,n])=>({id,w,s,e,n,box:course([[w,s],[e,n]]),rings:null}))
const none=[]
const narrow=lat=>Math.cos(lat*Math.PI/180)
export function extent({points}){
  let area=0
  for(let i=0,j=points.length-2;i<points.length;j=i,i+=2)area+=(points[j]-points[i])*(points[j+1]+points[i+1])
  return Math.abs(area/2)
}
// How far two outlines are from being the same one: 0 for equal, 1 and more for different ones.
export function apart(one,two,limit){
  const [x,y]=one.centre,[u,v]=two.centre,size=Math.max(one.reach,two.reach)
  one.extent??=extent(one);two.extent??=extent(two)
  return Math.max(Math.hypot((x-u)*narrow(y),y-v)/size,Math.abs(one.reach-two.reach)/size,Math.abs(one.extent-two.extent)/Math.max(one.extent,two.extent)/3)/limit
}
// The rings to draw for an outline, or nothing if it stays as it is.
export function instead(item,rings){
  const [main,...others]=rings
  if(apart(item,main,.06)<1)return rings
  // The smaller islands come with the main one.
  return others.some(ring=>apart(item,ring,.2)<1)?none:null
}
// Returns the function for view.islands, or null from afar and until the coasts in view are there.
export function islands(view,draw){
  const {seen,size}=begin(null,view)
  if(size<NEAR)return null
  for(const area of areas)if(!area.rings&&!area.asked&&seen(area.box)){
    area.asked=true
    read('islands/'+area.id).then(rings=>{
      area.rings=rings.map(r=>parted(shape(r,10000)))
      draw()
    }).catch(()=>{area.asked=false})
  }
  return item=>{
    const [x,y]=item.centre
    if(y<59||x<-74||x>34)return null
    const area=areas.find(a=>x>a.w&&x<a.e&&y>a.s&&y<a.n)
    if(!area?.rings)return null
    return item.island===undefined?item.island=instead(item,area.rings):item.island
  }
}
// Long outlines get the extent of each part, so that parts beyond the view need no look at their points.
function parted(ring){
  const {points}=ring
  if(points.length>PART*4){
    ring.parts=[]
    for(let i=0;i<points.length;i+=PART*2)ring.parts.push(course(Array.from({length:Math.min(PART,(points.length-i)/2)},(_,k)=>[points[i+k*2],points[i+k*2+1]])))
    ring.step=PART
  }
  return ring
}
