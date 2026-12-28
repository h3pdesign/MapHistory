import {area,at,CLOTH,DARK,frame,grow,PLAIN,PLASTER,rect,WOOD} from './kit.js'
import {carve,egg,join,limb,melt,slab,statue} from './carve.js'

// What the great temples of the New Kingdom are made of: pylons with their masts, papyrus columns, architraves, obelisks, sphinxes
// with a ram's head and walls of mud brick. All in metres, for any temple; karnak.js puts them together.

// The white ground of painted reliefs, warm like the walls around them.
const PALE='#ecdcb8'
let ram
/** A lying ram-headed sphinx, 3.6 m long, its middle on 0; it looks along +z. */
const sphinx=()=>ram??=carve(join(
  melt(.26,egg([0,.6,-.25],[.44,.48,1.35]),egg([0,.5,-1.2],[.6,.5,.55]),limb([0,.65,.7],[0,1.4,.98],.44,.32),egg([0,1.66,1.1],[.28,.3,.4]),limb([0,1.62,1.35],[0,1.3,1.85],.23,.15)),
  limb([-.3,.16,.6],[-.3,.14,1.8],.17,.15),limb([.3,.16,.6],[.3,.14,1.8],.17,.15),
  // The horns curl around the ears, forwards again under the eyes.
  ...[-1,1].map(s=>join(limb([s*.2,1.92,1.12],[s*.5,1.88,.82],.13,.14),limb([s*.5,1.88,.82],[s*.56,1.45,.78],.14,.13),limb([s*.56,1.45,.78],[s*.48,1.3,1.2],.13,.1)))
),[-.86,.04,-1.95],[.86,2.24,2.1],.215)

const kings={}
/** A king of about 1 m from foot to crown: 'stand' strides, 'seat' sits on his throne, 'osiris' is wrapped like Osiris. */
const king=pose=>kings[pose]??=(()=>{
  const sit=pose==='seat',lift=sit?-.0:0,head=join(egg([0,.80,.015],[.062,.072,.066]),slab([0,.79,-.02],[.105,.07,.045],.03),limb([0,.88,-.01],[0,.985,-.02],.062,.028),limb([0,.72,.075],[0,.755,.07],.014,.02))
  const body=[limb([0,.46,0],[0,.62,0],.075,.095),limb([-.12,.67,0],[.12,.67,0],.045)]
  if(sit)return carve(join(melt(.03,...body,...[-1,1].flatMap(s=>[limb([s*.06,.42,0],[s*.065,.42,.24],.058,.05),limb([s*.065,.42,.24],[s*.065,.05,.24],.05,.04),limb([s*.065,.03,.24],[s*.065,.025,.34],.036,.028),limb([s*.15,.66,0],[s*.15,.5,.05],.036),limb([s*.15,.5,.05],[s*.08,.475,.2],.034,.028)])),head,slab([0,.19,-.03],[.15,.2,.15],.01),slab([0,.35,-.15],[.13,.3,.03],.01)),[-.25,-.06,-.24],[.25,1.06,.42],.05)
  if(pose==='osiris')return carve(join(melt(.04,...body,limb([0,.06,0],[0,.5,0],.08,.1),limb([-.06,.03,.03],[-.05,.02,.09],.035),limb([.06,.03,.03],[.05,.02,.09],.035),limb([-.14,.64,0],[.05,.56,.09],.035),limb([.14,.64,0],[-.05,.56,.09],.035)),head),[-.24,-.05,-.18],[.24,1.06,.2],.05)
  return carve(join(melt(.03,...body,limb([-.055,.46,0],[-.06,.04,-.02],.062,.042),limb([.055,.46,0],[.06,.04,.15],.062,.042),limb([-.06,.03,-.02],[-.06,.02,.08],.036),limb([.06,.03,.15],[.06,.02,.25],.036),limb([-.16,.65,0],[-.165,.42,.02],.036,.03),limb([.16,.65,0],[.165,.42,.02],.036,.03),slab([0,.42,.01],[.1,.07,.075],.04)),head,slab([0,.36,-.09],[.055,.37,.03],.01)),[-.25,-.05,-.18],[.25,1.06,.34],.05)
})()

/** f: frame of the axis; places are given along it and to its right. ground gives the height of the land. */
export function temple(k,ground,f,art){
  let seen=0
  const {roll}=k,P=(a,c)=>at(f,a,c),F=(a,c,turn=0)=>frame(...P(a,c),f.turn+turn),R=list=>{const v=typeof list==='string'?list.trim().split(/[\s,]+/).map(Number):list.flat(),out=[];for(let i=0;i<v.length;i+=2)out.push(P(v[i],v[i+1]));return out}
  const V=([x,z],y)=>[x,y,z],loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  /** A block between two distances along the axis and two across it. */
  const block=(a0,a1,c0,c1,y0,y1,o)=>k.solid(rect(F((a0+a1)/2,(c0+c1)/2),a1-a0,c1-c0),y0,y1,o)
  /** A beam that lies level from one place to another. */
  const bar=(p,q,w,y0,y1,more=0)=>k.solid(rect(frame((p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],-(q[1]-p[1]))*180/Math.PI),Math.hypot(q[0]-p[0],q[1]-p[1])+more,w),y0,y1)
  /** A moulding all around a ring: profile holds [metres outwards, height], a closed line that goes up on the outside. */
  function mould(ring,profile){
    if(area(ring)<0)ring=[...ring].reverse()
    const rows=profile.map(([o,y])=>grow(ring,o).map(p=>V(p,y))),n=ring.length,m=profile.length
    for(let i=0;i<n;i++){const j=(i+1)%n,l=Math.hypot(ring[j][0]-ring[i][0],ring[j][1]-ring[i][1]);for(let a=0;a<m;a++){const b=(a+1)%m;k.quad(rows[a][j],rows[a][i],rows[b][i],rows[b][j],[[-l,profile[a][1]],[0,profile[a][1]],[0,profile[b][1]],[-l,profile[b][1]]])}}
  }
  /** Round moulding, hollow cornice with painted leaves and a flat band above. */
  function cornice(ring,y,{h=1.6,out=h*.55,painted=false,ink}={}){
    const t=h*.14
    mould(ring,[[-.4,y-t],[t,y-t],[t*1.5,y],[t,y+t],[-.4,y+t]])
    mould(ring,[[-.42,y+t],[.02,y+t],[out*.12,y+h*.42],[out*.45,y+h*.68],[out,y+h*.84],[-.42,y+h*.84]])
    if(painted&&art&&h>.75){
      const own=area(ring)<0?[...ring].reverse():ring,low=grow(own,.06),high=grow(own,out*.98)
      for(let i=0;i<own.length;i++){const j=(i+1)%own.length,l=Math.hypot(own[j][0]-own[i][0],own[j][1]-own[i][1]);if(l>1.5)art.figure((a,b)=>{const u=[0,1].map(e=>low[j][e]+(low[i][e]-low[j][e])*a),v=[0,1].map(e=>high[j][e]+(high[i][e]-high[j][e])*a);return [u[0]+(v[0]-u[0])*b,y+t+(h*.83-t)*b,u[1]+(v[1]-u[1])*b]},'leaves',{times:Math.max(1,Math.round(l/h))})}
    }
    k.using(ink?{ink}:{},()=>mould(ring,[[-.44,y+h*.84],[out*1.02,y+h*.84],[out*1.02,y+h],[-.44,y+h]]))
  }
  /** A body whose walls lean inwards, with a cornice. ring: its outline on the ground. */
  function mass(ring,y0,y1,{lean=.05,crown=1,painted,openings,top,holes,ink}={}){
    const high=y1-y0,upper=grow(ring,-lean*high)
    k.solid(upper,y0,y1-crown*.5,{out:lean*high,openings,top,holes})
    if(crown)cornice(upper,y1-crown,{h:crown,painted,ink})
    return upper
  }
  /** A body between two rings of the same number of corners. */
  function between(low,high,y0,y1){
    if(area(low)<0){low=[...low].reverse();high=[...high].reverse()}
    const n=low.length,h=typeof y1==='function'?y1:()=>y1
    for(let i=0;i<n;i++){const j=(i+1)%n;k.quad(V(low[j],y0),V(low[i],y0),V(high[i],h(i)),V(high[j],h(j)))}
    k.polygon([...high.keys()].reverse().map(i=>V(high[i],h(i))));k.polygon(low.map(p=>V(p,y0)))
  }
  /** What is left of a tower or wall: upright pieces side by side, each as high as the next number of `highs` says. ring: four corners. */
  function broken(ring,y0,highs,{lean=.06,deep=1}={}){
    const side=(i,j)=>Math.hypot(ring[i][0]-ring[j][0],ring[i][1]-ring[j][1]),[a,b,c,d]=side(0,1)>=side(1,2)?ring:[ring[1],ring[2],ring[3],ring[0]],mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),n=highs.length/deep
    const wide=side(0,1)<side(1,2)?side(0,1):side(1,2),long=side(0,1)<side(1,2)?side(1,2):side(0,1),spot=(u,v,h)=>{const e=Math.min(.42,lean*h/wide),g=Math.min(.3,lean*h/long),s=g+(1-2*g)*u,t=e+(1-2*e)*v;return mix(mix(a,b,s),mix(d,c,s),t)}
    highs.forEach((h,q)=>{if(h<=.1)return;const i=q%n,j=Math.floor(q/n),box=y=>[spot(i/n,j/deep,y),spot((i+1)/n,j/deep,y),spot((i+1)/n,(j+1)/deep,y),spot(i/n,(j+1)/deep,y)];between(box(0),box(h),y0,y0+h)})
  }
  /** A round body of rings [radius, height, ink, kind], smooth from one to the next; colour and kind hold for the piece above it. */
  function lathe(x,z,rows,n=10){
    const spot=(i,r,y)=>[x+r*Math.sin(i/n*6.28318),y,z-r*Math.cos(i/n*6.28318)]
    for(let j=0;j<rows.length-1;j++){
      const [r,y,ink,kind]=rows[j],[s,w]=rows[j+1],l=Math.hypot(r-s,w-y)||1,e=(w-y)/l,g=(r-s)/l,m=i=>[Math.sin(i/n*6.28318)*e,g,-Math.cos(i/n*6.28318)*e],u=6.28318/n*Math.max(r,s)
      k.using({...ink&&{ink},...kind!==undefined&&{kind}},()=>{for(let i=0;i<n;i++)k.quad(spot(i+1,r,y),spot(i,r,y),spot(i,s,w),spot(i+1,s,w),[[(i+1)*u,y],[i*u,y],[i*u,w],[(i+1)*u,w]],[m(i+1),m(i),m(i),m(i+1)])})
    }
    const end=(r,y,up)=>{for(let i=0;i<n;i++)up?k.tri([x,y,z],spot(i+1,r,y),spot(i,r,y),[[0,0],[r,0],[0,r]]):k.tri([x,y,z],spot(i,r,y),spot(i+1,r,y),[[0,0],[r,0],[0,r]])}
    end(rows[0][0],rows[0][1],false);end(rows.at(-1)[0],rows.at(-1)[1],true)
  }
  /** A papyrus column from y to top, abacus included. open: the flower stands open like a bell, else it is a closed bud. broken: only this part of it stands. */
  function papyrus(x,z,r,y,top,{open=false,n=10,painted=false,part=1,abacus=true,base=true}={}){
    const h=(top-y),b=open?h*.055:h*.08,t=y+h-b,cap=open?h*.17:h*.24,neck=t-cap,ink=undefined,p=ink
    let rows=[[r*.84,y+(base?.3:0),ink,p],[r,y+h*.09],[r*.99,y+h*.2],...open?[[r*.86,neck,ink,p],[r*.94,neck+cap*.3,ink,p],[r*1.18,neck+cap*.66,ink,p],[r*1.72,t-.12,ink,p],[r*1.74,t]]:[[r*.84,neck,ink,p],[r*1.06,neck+cap*.12,ink,p],[r*1.05,neck+cap*.4,ink,p],[r*.72,t]]]
    if(part<1){const cut=y+h*part;rows=[...rows.filter(q=>q[1]<cut),[r*.92,cut]]}
    if(base)lathe(x,z,[[r*1.4,y],[r*1.36,y+.3]],n)
    lathe(x,z,rows,n)
    if(art&&part>=1&&h>5){
      // Bands around the shaft: leaves at its foot and at the flower, names and gods between.
      const girdle=(y0,y1,r0,r1,name,times,more)=>art.figure((a,b)=>{const t=-a*6.28318,q=r0+(r1-r0)*b;return [x+q*Math.sin(t),y0+(y1-y0)*b,z-q*Math.cos(t)]},name,{painted,bend:n,ink:painted?PALE:'#a98d64',times,...more}),R=r*1.02,s=h*.17
      if(painted){girdle(y+.35,y+h*.09,r*.87,R,'leaves',4);if(open)girdle(neck+cap*.1,t-.3,r*.92,r*1.72,'leaves',5);else girdle(neck+cap*.14,neck+cap*.42,r*1.08,r*1.07,'leaves',5)}
      girdle(y+h*.33,y+h*.33+s*1.12,R,R*.98,seen++%2?'amun':'king',Math.max(2,Math.round(6.28*r/s)));if(painted||open)girdle(y+h*.55,y+h*.55+s*.7,R*.98,R*.95,seen%2?'usermaatre':'ramessu',5)
    }
    if(abacus&&part>=1)k.solid(rect(frame(x,z,f.turn),r*(open?1.5:1.62),r*(open?1.5:1.62)),t,top)
  }
  /**
   * A tower of a pylon. ring: its four corners on the ground. masts: places on its front with [a, c, bearing it stands before the
   * wall]; each gets a groove and a flagpole of cedar with long pennants.
   */
  function tower(ring,y0,high,{lean=.085,masts=[],face=[-1,0],windows=[],painted=true,crown=1.9,flag=['#b0483a','#e9dfc4','#3f6d8c']}={}){
    const upper=grow(area(ring)<0?[...ring].reverse():ring,-lean*high)
    k.solid(upper,y0,y0+high-crown*.5,{out:lean*high,openings:[...masts.map(([a,c])=>[P(a-face[0]*lean*high,c-face[1]*lean*high),y0+.2,'rect',2,high*.7,1.5,'wall']),...windows]})
    cornice(upper,y0+high-crown,{h:crown,painted})
    masts.forEach(([a,c],i)=>{
      const [x,z]=P(a+face[0]*.35,c+face[1]*.35),top=y0+high*1.22
      loose('#8a5f3c',WOOD,()=>{k.cone(x,z,.42,.2,y0,top,8);k.beam(V(P(a+face[0]*.35,c+face[1]*.35),y0+high*.82),V(P(a-face[0]*lean*high*.8,c-face[1]*lean*high*.8),y0+high*.82),1.5,.5)})
      loose('#d8b65a',PLAIN,()=>k.cone(x,z,.24,0,top,top+1.6,8))
      loose(flag[i%flag.length],CLOTH,()=>{for(let j=0;j<3;j++){const s=Math.min(1,high/28),wave=q=>[x+q*s*1.08,top-.3-s*(j*1.1+q*.42-Math.sin(q*1.9+i+j)*.2),z+s*(q*1.03+Math.sin(q*1.4+i)*.35)];for(let q=0;q<4;q++){const A=wave(q),B=wave(q+1),d=s*(1-q*.1),e=s*(.9-q*.1),quad=[[A[0],A[1]-d,A[2]],[B[0],B[1]-e,B[2]],B,A];k.quad(...quad);k.quad(...quad.reverse())}}})
    })
    return upper
  }
  /**
   * Reliefs on a wall that leans back, seen from outside: from p on the left to q on the right, between two heights. names: figures side by
   * side, those with a minus look to the left; they are repeated to fill the wall.
   */
  function scenes(p,q,y0,y1,names,{lean=0,painted=true,ink='#a98d64',foot=0}={}){
    if(!art)return
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l,place=(u,v)=>{const y=y0+(y1-y0)*v,d=.05-lean*(y-foot);return [p[0]+dx*u*l-dz*d,y,p[1]+dz*u*l+dx*d]},wide=n=>(y1-y0)/l*art.wide(n.replace('-',''))
    let sum=0;const row=[];for(let i=0;i<60;i++){const n=names[i%names.length],w=wide(n);if(sum+w>1.02)break;row.push([n,w]);sum+=w}
    const gap=(1-sum)/(row.length+1);let u=gap
    for(const [n,w] of row){const from=u;art.figure((a,b)=>place(from+a*w,b),n.replace('-',''),{mirror:n[0]==='-',painted,ink:painted?PALE:ink});u+=w+gap}
  }
  /** The gate between two towers, with its lintel. across: one walks through it across the axis. */
  function gate(a0,a1,c0,c1,y0,high,{jamb=1.6,sill=high*.74,crown=1.5,painted=true,lintel=true,across=false}={}){
    for(const i of [0,1])across?block(i?a1-jamb:a0,i?a1:a0+jamb,c0,c1,y0,y0+(lintel?sill:high)):block(a0,a1,i?c1-jamb:c0,i?c1:c0+jamb,y0,y0+(lintel?sill:high))
    if(!lintel)return
    const g=rect(F((a0+a1)/2,(c0+c1)/2),a1-a0,c1-c0);k.solid(g,y0+sill,y0+high-crown*.5);cornice(g,y0+high-crown,{h:crown,painted})
  }
  /** A needle of granite with its gilded tip. */
  function obelisk(a,c,y,h,{w=h*.083,tip='#e2bd58',foot=1.6,cut=1,ink}={}){
    const g=F(a,c),top=h*.9,ring=s=>rect(g,s,s),W=w*.68
    k.solid(ring(w*1.5),y,y+foot)
    if(cut<1){between(ring(w),ring(w-(w-W)*cut),y+foot,y+foot+top*cut);return}
    between(ring(w),ring(W),y+foot,y+foot+top)
    k.using({ink:tip??ink,kind:PLAIN},()=>between(ring(W),ring(.05),y+foot+top,y+foot+h))
  }
  /** A ram-headed sphinx on its plinth, looking along the bearing `turn` (0: along the axis). */
  function guard(a,c,turn,{y=0,plinth=1.1,scale=1}={}){
    const g=F(a,c,turn),[x,z]=[g.x,g.z],s=[g.uz,-g.ux]
    k.solid(rect(g,4.1*scale,1.5*scale),y-.3,y+plinth)
    k.using({kind:PLAIN,loose:'roof'},()=>statue(k,sphinx(),([u,v,w])=>[x+(g.ux*w+s[0]*u)*scale,y+plinth+v*scale,z+(g.uz*w+s[1]*u)*scale],([u,v,w])=>[g.ux*w+s[0]*u,v,g.uz*w+s[1]*u]))
  }
  /** The statue of a king, h metres high, on a base. turn: where it looks, from the axis. */
  function colossus(a,c,turn,h,pose='stand',{y=0,base=h*.09,scale}={}){
    const g=F(a,c,turn),s=[g.uz,-g.ux],[w,l,o]=pose==='seat'?[.36,.62,.07]:pose==='osiris'?[.34,.3,0]:[.36,.5,.05]
    if(base)k.solid(rect(frame(...at(g,o*h,0),g.turn),l*h,w*h),y-.3,y+base)
    k.using({loose:'roof'},()=>statue(k,king(pose),([u,v,d])=>[g.x+(g.ux*d+s[0]*u)*h,y+base+v*h,g.z+(g.uz*d+s[1]*u)*h],([u,v,d])=>[g.ux*d+s[0]*u,v,g.uz*d+s[1]*u]))
  }
  /** A wall of mud brick along a path, laid in sections that stand by turns a little higher and further out. highs: a height, or one for each section. */
  function mudwall(path,{thick=10,high=20,step=18,closed=false,lean=.6,skip=()=>false,y=0}={}){
    const long=k.lengthOf(path,closed),n=Math.round(long/step)
    for(let i=0;i<n;i++){
      const h=typeof high==='function'?high(i,n):high+(i%2?.7:0);if(h<=.2||skip(i,n))continue
      k.band(path,i*long/n,(i+1)*long/n,-thick/2-(i%2?.35:0),thick/2+(i%2?.35:0),y-.6,y+h,{closed,taper:0})
    }
  }
  /** Houses of mud brick with flat roofs: [a, c, turn, length, width, height]. */
  function houses(list,{doors=true}={}){
    for(const [a,c,turn,l,w,h] of list){
      const g=F(a,c,turn),r=rect(g,l,w),y=ground(g.x,g.z),q=area(r)<0?[...r].reverse():r
      for(let i=0;i<4;i++){const A=q[(i+1)%4],B=q[i];k.quad(V(A,y-1),V(B,y-1),V(B,y+h),V(A,y+h))}
      k.lid(q,y+h)
      if(doors&&(l+w)%2<1.2)k.using({ink:'#3a2e25',kind:DARK},()=>{const m=w/2+.04,u=[[-.5,.1],[.5,.1],[.5,2],[-.5,2]].map(([s,v])=>V(at(g,s+l*.2,m),y+v)),t=[...u];k.quad(...t)})
    }
  }
  /** A date palm of few faces. */
  function palm(x,z,h=8+roll()*5,y=ground(x,z)-.2){
    const lean=(roll()-.5)*h*.12,tx=x+lean,tz=z+(roll()-.5)*h*.12,top=y+h
    loose('#80694f',WOOD,()=>k.beam([x,y,z],[tx,top,tz],h*.036))
    loose(roll()<.5?'#6c7c42':'#5f713c',CLOTH,()=>{for(let i=0;i<9;i++){const a=i/9*6.283+roll()*.4,r=2.6+roll()*.7,up=i%3?.9:1.7,s=Math.sin(a),c=Math.cos(a),e=(d,v,o)=>[tx+s*d*r-c*o,top+v,tz+c*d*r+s*o],one=[e(0,0,-.12),e(.55,up,-.42),e(.55,up,.42),e(0,0,.12)],two=[e(.55,up,-.42),e(1.05,up-1.9,-.08),e(1.05,up-1.9,.08),e(.55,up,.42)];for(const q of [one,two]){k.quad(...q);k.quad(...[...q].reverse())}}})
  }
  /** Fallen blocks around a place. */
  function rubble(a,c,r,n,{size=1.1}={}){for(let i=0;i<n;i++){const t=roll()*6.283,d=Math.sqrt(roll())*r,g=F(a+Math.sin(t)*d,c+Math.cos(t)*d,roll()*180),l=size*(.6+roll()),y=ground(g.x,g.z);k.solid(rect(g,l*1.4,l),y-.3,y+l*(.4+roll()*.5))}}
  return {P,F,R,V,loose,block,bar,mould,cornice,scenes,mass,between,broken,lathe,papyrus,tower,gate,obelisk,guard,colossus,mudwall,houses,palm,rubble}
}
