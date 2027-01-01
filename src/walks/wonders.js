// What the walks through the wonders of the world share: the castle models of src/castles as floors and walls to walk on, their halls with light of their own,
// and their people drawn finer. Nothing here draws, so that tests can do it too.
import {frame} from '../castles/kit.js'
import {gridLines} from '../castles/raise.js'
import {roman} from './romans.js'

/** How far the halls lie below their places in the model. */
export const DEEP=-400
/** Takes out of a castle, raised with `folk`, what a walk needs: the land and the walls in the way, the halls and the people. plot: see wonderPlots.js. */
export function take(castle,{ground,sheets},folk,{box:[x0,x1,z0,z1],halls={}}){
  const year=castle.usual,now=s=>s[0]<=year&&year<=s[1],solid=[],rooms=Object.entries(halls).map(([id,h])=>({id,...h,f:frame(...h.at),list:[],turned:[],ink:[]}))
  for(const s of sheets){
    if(s.part!=='solid'||!now(s.span))continue
    const list=[],p=s.at
    for(let i=0;i<s.n*3;i+=9){
      if(Math.max(p[i],p[i+3],p[i+6])<x0||Math.min(p[i],p[i+3],p[i+6])>x1||Math.max(p[i+2],p[i+5],p[i+8])<z0||Math.min(p[i+2],p[i+5],p[i+8])>z1)continue
      for(let j=0;j<9;j++)list.push(p[i+j])
      for(const r of rooms){
        const x=(p[i]+p[i+3]+p[i+6])/3-r.f.x,y=(p[i+1]+p[i+4]+p[i+7])/3,z=(p[i+2]+p[i+5]+p[i+8])/3-r.f.z,u=x*r.f.ux+z*r.f.uz,v=-x*r.f.uz+z*r.f.ux
        if(u<r.u[0]||u>r.u[1]||v<r.v[0]||v>r.v[1]||y<r.y[0]||y>r.y[1])continue
        const q=i/3*4;for(let j=0;j<9;j++){r.list.push(p[i+j]);r.turned.push(s.normal[q+(j/3|0)*4+j%3]/127)}
        r.ink.push(s.colour[q],s.colour[q+1],s.colour[q+2],s.colour[q+3])
      }
    }
    if(list.length)solid.push({position:Float32Array.from(list),index:Uint32Array.from({length:list.length/3},(_,i)=>i)})
  }
  // The land as src/castles/view.js draws it, with the same corners.
  const all=gridLines(castle.reach||150,castle.wide,castle.grid),part=(a,b)=>all.filter((v,i)=>(all[i+1]??v)>=a&&(all[i-1]??v)<=b),xs=part(x0,x1),zs=part(z0,z1),n=xs.length,position=new Float32Array(n*zs.length*3),index=[]
  zs.forEach((z,j)=>xs.forEach((x,i)=>{position.set([x,ground(x,z,year),z],(j*n+i)*3);if(i<n-1&&j<zs.length-1){const o=j*n+i;index.push(o,o+n,o+1,o+1,o+n,o+n+1)}}))
  solid.push({position,index:Uint32Array.from(index)})
  return {solid,folk:folk.filter(f=>now(f.span)&&f.x>x0&&f.x<x1&&f.z>z0&&f.z<z1),halls:Object.fromEntries(rooms.map(r=>[r.id,{f:r.f,at:Float32Array.from(r.list),normal:Float32Array.from(r.turned),ink:Uint8Array.from(r.ink)}]))}
}
// Kinds of src/castles/kit.js by number, as surfaces of a room.
const made={1:'limestone',2:'limestone',3:'terra',5:'pine',7:'brick',8:'limestone',9:'cloth',10:'iron',29:'gold',30:'gold'}
/** A hall out of the model, in the open zone. choose(kind, ink, [u,y,v]) may name another surface and colour, or give null to leave a part out. */
export function hall(k,{f,at,normal,ink},choose=()=>undefined,cut){
  k.at({y:DEEP},()=>k.shape(at,normal,i=>{const kind=ink[i*4+3],c=[0,1,2].map(j=>(ink[i*4+j]/255)**2),q=i*9,x=(at[q]+at[q+3]+at[q+6])/3-f.x,z=(at[q+2]+at[q+5]+at[q+8])/3-f.z,other=choose(kind,c,[x*f.ux+z*f.uz,(at[q+1]+at[q+4]+at[q+7])/3,z*f.ux-x*f.uz]);return other===undefined?[made[kind]||'plaster',kind>=29?[1,1,1]:kind===5?c.map(v=>Math.min(1,v*1.7)):c]:other},cut))
}
/** Draws in the directions of a frame of the castles: x along it, z across it, 0 at its level 0. */
export const along=(k,[x,z,turn],draw,y=0)=>k.at({x,y,z,turn:90-turn},draw)
/** Shapes in the way that nobody sees: boxes [x0,x1,y0,y1,z0,z1], in the directions of a frame. */
export function barred([x,z,turn],...boxes){
  const f=frame(x,z,turn),position=[],index=[]
  for(const [a0,a1,y0,y1,b0,b1] of boxes)for(const [a,b,c,d] of [[a0,b0,a1,b0],[a1,b0,a1,b1],[a1,b1,a0,b1],[a0,b1,a0,b0]]){const o=position.length/3;for(const [u,v,y] of [[a,b,y0],[c,d,y0],[c,d,y1],[a,b,y1]])position.push(f.x+u*f.ux-v*f.uz,y,f.z+u*f.uz+v*f.ux);index.push(o,o+1,o+2,o,o+2,o+3)}
  return {position:Float32Array.from(position),index:Uint32Array.from(index)}
}

/** A small fire. */
export function flame(k,x,y,z,r,{ink=[5,2.3,.5]}={}){k.ghost(()=>k.use('glow',ink,()=>{for(let i=0;i<5;i++){const a=i*2.5,q=i?r*.45:0,h=r*(i?1.9:3);k.lathe(x+q*Math.cos(a),z+q*Math.sin(a),[[0,y],[r*(i?.4:.6),y+h*.25],[r*.3,y+h*.6],[0,y+h]],7)}}))}
/** A small lamp of bronze on a wall: it looks along x. */
export function torch(k,{power=2.6,reach=8,ink=[1,.62,.3],r=.09}={}){
  k.use('brass',()=>{k.pipe([[0,-.3,0],[.14,-.26,0],[.2,-.1,0]],.014,5);k.lathe(.2,0,[[.02,-.12],[.1,-.03],[.11,0],[.08,-.01],[0,-.02]],12)})
  flame(k,.2,-.01,0,r);k.lamp(.26,.16,0,ink.map(v=>v*power),{size:.14,reach})
}
/** Four corners whose front looks to the place p. */
export function towards(k,p,a,b,c,d,o){
  const u=b.map((v,i)=>v-a[i]),v=d.map((w,i)=>w-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  n[0]*(p[0]-a[0])+n[1]*(p[1]-a[1])+n[2]*(p[2]-a[2])>0?k.quad(a,b,c,d,o):k.quad(d,c,b,a,o)
}

// ------------------------------------------------------------------ People
const pick=(next,l)=>l[next()*l.length|0],hex=c=>'#'+c
const skins=['b98362','a9734f','c3906b','8f5f40'].map(hex),hairs=['2a1d16','3b2618','1d1512','57351f'].map(hex)
/** People of a wonder: each look gives what roman() of romans.js draws. */
export const looks={
  // Himation, peplos, chiton
  greek(k,next,more){
    const q=next(),base={fine:.7,skin:pick(next,skins),hair:pick(next,hairs),seed:next()*9,tall:.93+next()*.1}
    roman(k,{...base,...q<.34?{dress:'toga',ink:pick(next,['#e9e2cf','#c9b28a','#a8633f','#5d7a8c','#d8cbb0']),edge:pick(next,['#8a3f30','#3f5f86','#b08a3c']),beard:next()<.6}:q<.6?{dress:'stola',ink:pick(next,['#a8513c','#44708c','#c79a4a','#ddd2b8','#7d6a8c']),under:pick(next,['#ece2cb','#dcc3a4']),beard:false,veil:next()<.35?pick(next,['#d8cdb8','#b98f5c']):undefined}:{dress:'tunic',ink:pick(next,['#d9cba9','#a4603c','#5f7f92','#b9a063','#8c8f68']),edge:pick(next,['#5c2a22','#33506e','#8a6a3a']),beard:next()<.35},...more})
  },
  // Kilt and wig, or a narrow white dress
  egyptian(k,next,more={}){
    const skin=pick(next,['#9a6240','#8a5535','#a96f4a']),woman=more.woman??next()<.3,tall=.9+next()*.09,white=pick(next,['#efe9d8','#e5dcc4','#f2eee2'])
    k.at({size:tall},()=>{
      roman(k,{fine:.7,skin,hair:'#14100e',seed:next()*9,beard:false,eyes:'#120d0a',dress:'tunic',ink:woman?white:skin,edge:woman?white:skin,...more})
      const round=(y0,y1,r0,r1,n=18)=>k.sheet(n,3,(u,v)=>{const a=u*2*Math.PI,y=y0+(y1-y0)*v,r=r0+(r1-r0)*v;return [.86*r*Math.cos(a)+.008,y,-r*Math.sin(a)]},{both:true})
      k.use('linen',white,()=>woman?round(.16,.9,.2,.212):round(.5,1,.255,.212))
      if(!woman)k.use('linen',white,()=>k.box(.18,.222,.5,.9,-.05,.05))
      k.use('cloth',pick(next,['#2f6a72','#a8452f','#c9a04a']),()=>k.sheet(18,2,(u,v)=>{const a=u*2*Math.PI,r=.075+.1*v;return [.8*r*Math.cos(a),1.475-.055*v,-r*1.12*Math.sin(a)]},{both:true}))
    })
  },
  // Long fringed robes and full beards
  babylonian(k,next,more){
    const q=next(),base={fine:.7,skin:pick(next,skins),hair:pick(next,['#1d1512','#2a1d16']),seed:next()*9,tall:.93+next()*.1}
    roman(k,{...base,...q<.45?{dress:'stola',beard:true,ink:pick(next,['#8c2f2a','#2f4f80','#c9a460','#e2d6ba','#5d3a5c']),under:pick(next,['#d8c49a','#a8633f'])}:q<.62?{dress:'stola',beard:false,ink:pick(next,['#b56a4a','#d8c9a4','#5b7d78']),under:'#e6d8b8',veil:pick(next,['#d8cdb8','#8f4a3a'])}:{dress:'tunic',ink:pick(next,['#c9ae80','#9a5a3c','#6d7f86']),edge:pick(next,['#7a2f28','#2f4f80']),beard:next()<.75},...more})
  }
}
/** The people of the model as one meets them, not more than `most`, those nearest to [x,z] first. */
export function crowd(k,folk,look,next,{most=70,near,spare=()=>false}={}){
  const list=near?[...folk].sort((a,b)=>Math.hypot(a.x-near[0],a.z-near[1])-Math.hypot(b.x-near[0],b.z-near[1])):folk
  for(const f of list.filter(f=>!spare(f)).slice(0,most))k.at({x:f.x,y:f.y,z:f.z,turn:90-f.turn},()=>look(k,next))
}
