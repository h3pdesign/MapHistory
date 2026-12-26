// A ship of the register on her stand, for the Apple TV app. What src/shipStage.js builds with three.js for the page comes
// from here as plain numbers. TV/ShipStand.swift draws them with the shaders of that file, so keep the two in step.
import {modelKit,tint,WOOD,METAL} from '../modelKit.js'
import {voyageModel} from '../voyageModels.js'
import {linerModel} from '../linerModels.js'
import {flush} from './canvas.js'

const native=globalThis.native
/** Position, normal, place in the picture, colour and kind of every corner, one after the other. */
function woven({position:p,normal:n,uv:t,aColour:c,aKind:k}){
  const out=new Float32Array(p.count*12)
  for(let i=0,o=0;i<p.count;i++,o+=12){
    for(let j=0;j<3;j++){out[o+j]=p.array[i*3+j];out[o+3+j]=n.array[i*3+j];out[o+8+j]=c.array[i*3+j]}
    out[o+6]=t.array[i*2];out[o+7]=t.array[i*2+1];out[o+11]=k.array[i]
  }
  return out
}
const give=(name,{attributes,index})=>native.mesh(name,woven(attributes),Uint32Array.from(index.array))
function plate(text,sub){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192
  const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,1024,192);g.addColorStop(0,'#c9a24a');g.addColorStop(.45,'#efd58c');g.addColorStop(1,'#b98f38')
  c.fillStyle=g;c.fillRect(0,0,1024,192);c.strokeStyle='#6d4f16';c.lineWidth=5;c.strokeRect(14,14,996,164)
  c.fillStyle='#3a2908';c.textAlign='center';c.textBaseline='middle'
  let size=84;do c.font=`600 ${size}px Georgia,"Times New Roman",serif`;while(c.measureText(text).width>930&&(size-=4)>30)
  c.fillText(text,512,sub?80:98)
  if(sub){let s=36;do c.font=`500 ${s}px "Inter Variable",Inter,Arial,sans-serif`;while(c.measureText(sub).width>930&&(s-=2)>18);c.fillText(sub,512,145)}
  return canvas
}
/** The water of the stand: a fine sheet and the four sides below it. Lift says how far a corner takes part in the swell. */
function water(mid,long,wide,sea,L){
  const points=[],index=[],put=(x,y,z,n,lift)=>points.push(mid+x,y,z,...n,lift)/7-1
  for(let j=0;j<=40;j++)for(let i=0;i<=90;i++){
    const x=(i/90-.5)*long,z=(j/40-.5)*wide
    put(x,0,z,[0,1,0],Math.min(1,(long/2-Math.abs(x))/(L*.03),(wide/2-Math.abs(z))/(L*.03)))
    if(i<90&&j<40){const k=j*91+i;index.push(k,k+91,k+1,k+91,k+92,k+1)}
  }
  const a=long/2,b=wide/2,top=-.002,low=-sea-.002
  for(const [p,q,n] of [[[-a,b],[a,b],[0,0,1]],[[a,-b],[-a,-b],[0,0,-1]],[[a,b],[a,-b],[1,0,0]],[[-a,-b],[-a,b],[-1,0,0]]]){
    const k=points.length/7
    put(p[0],low,p[1],n,0);put(q[0],low,q[1],n,0);put(q[0],top,q[1],n,0);put(p[0],top,p[1],n,0)
    index.push(k,k+1,k+2,k,k+2,k+3)
  }
  native.mesh('water',Float32Array.from(points),Uint32Array.from(index))
}
/** text holds {name} of a vessel of the expeditions, {size,form} of an ocean liner, or the measures of a ship of the battles, with title and sub of the plate. */
export function stand(text){
  const {title,sub,...given}=JSON.parse(text),make=document.createElement,made=[]
  document.createElement=tag=>{const e=make(tag);if(tag==='canvas')made.push(e);return e}
  try{
    let ship=given
    if(given.name||given.form){
      const v=given.form?linerModel(given.size,given.form):voyageModel(given.name),p=v.mesh.attributes.position.array,box=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
      for(let i=0;i<p.length;i++){box[i%3]=Math.min(box[i%3],p[i]);box[3+i%3]=Math.max(box[3+i%3],p[i])}
      ship={length:v.length,beam:v.beam,wide:v.wide||0,dry:!!v.dry,box}
      give('ship',v.mesh)
      if(v.lines){
        const {position:q,aColour:c}=v.lines.attributes,out=new Float32Array(q.count*6)
        for(let i=0;i<q.count;i++)for(let j=0;j<3;j++){out[i*6+j]=q.array[i*3+j];out[i*6+3+j]=c.array[i*3+j]}
        native.mesh('rope',out,null)
      }
      flush()
      native.paint('side',v.side.canvas.id);native.paint('cloth',v.cloth.canvas.id)
    }
    const {length:L,beam:B,box}=ship
    const from=Math.min(box[0],-L/2)-L*.07,to=Math.max(box[3],L/2)+L*.05,mid=(from+to)/2,long=to-from,wide=Math.max(B*1.75,L*.2,(ship.wide||0)*1.04),sea=L*.016,high=L*.062,lip=L*.012
    const kit=modelKit(),step=(l,w,y0,y1)=>kit.box(mid,y0,0,l,y1-y0,w,{cut:lip*.5})
    kit.using({kind:WOOD,colour:tint('#4a2817')},()=>{step(long+lip*3,wide+lip*3,-sea-high*.14,-sea);step(long+lip*1.6,wide+lip*1.6,-sea-high*.8,-sea-high*.14);step(long+lip*3.4,wide+lip*3.4,-sea-high,-sea-high*.8)})
    kit.using({kind:METAL,colour:tint('#b98f38')},()=>{for(const s of [1,-1]){kit.spar([mid-long/2-lip,-sea+lip*.05,s*(wide/2+lip*.8)],[mid+long/2+lip,-sea+lip*.05,s*(wide/2+lip*.8)],lip*.09);kit.spar([mid+s*(long/2+lip*.8),-sea+lip*.05,-wide/2-lip],[mid+s*(long/2+lip*.8),-sea+lip*.05,wide/2+lip],lip*.09)}})
    give('stand',kit.made().mesh)
    water(mid,long,wide,sea,L)
    const name=plate(title,sub)
    flush()
    native.paint('plate',name.canvas.id)
    const broad=Math.min(Math.min(long*.5,high*.54*1024/192),high*.54*1024/192),tall=broad*192/1024
    return JSON.stringify({length:L,beam:B,box,dry:!!ship.dry,from,to,mid,long,wide,sea,high,lip,plate:[mid,-sea-high*.47,wide/2+lip*.8+.002*L,broad,tall]})
  }finally{
    document.createElement=make
    for(const e of made)e.width=0
    flush()
  }
}
