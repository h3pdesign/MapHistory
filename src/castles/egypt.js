import {GLYPH,PLAIN} from './kit.js'
import {carve,egg,folds,join,limb,melt,slab,without} from './carve.js'
import {cells,PAINT} from './egyptArt.js'
export {atlas,PAINT} from './egyptArt.js'

// Parts for Egyptian places in 3D: reliefs, script, cornices and statues of kings and gods. The place needs `signs:atlas` in its castle.
// Statues are carved once in metres of their own, x to the right of the viewer, y up, z towards the viewer: seated ones are 18.6 m high up to
// the tip of the double crown, standing ones 10 m up to the top of the head. `size` makes them larger or smaller.
const C=PAINT
/** The same body smaller by s, its origin moved to o. */
const moved=(f,[ox,oy,oz],s=1)=>(x,y,z)=>s*f((x-ox)/s,(y-oy)/s,(z-oz)/s)
const pair=f=>(x,y,z)=>f(Math.abs(x),y,z)
/** The body of a turned shape: radius(y) between two heights, about the upright through x, z. */
const turned=([cx,cz],y0,y1,radius,flat=1)=>(x,y,z)=>{const t=Math.max(y0,Math.min(y1,y));return Math.max((Math.hypot(x-cx,(z-cz)/flat)-radius(t))*.8,y0-y,y-y1)}

// ------------------------------------------------------------------ Heads
// In the metres of a seated colossus; the origin lies between the shoulders.
const nemes=()=>{
  const cap=egg([0,2.25,.1],[1.42,1.5,1.35]),wing=(x,y,z)=>{const wide=1.36+Math.max(0,2.9-y)*.2;return Math.max(Math.abs(x)-wide,Math.abs(z+.12)-.42,-.15-y,y-2.95)*.9}
  const face=slab([0,1.2,1.7],[1.12,1.72,1.5],.5),lappet=pair(slab([1.12,-.62,1.12],[.42,1.05,.2],.12))
  return folds(join(without(join(cap,wing),face),lappet),(x,y,z)=>y+Math.abs(x)*.25,.36,.035)
}
const RED=[C.red,turned([0,.05],2.95,4.7,y=>1.36+Math.max(0,y-2.95)*.09)]
const crowns={
  none:[],red:[RED],
  double:[RED,[C.red,slab([0,5.1,-1.15],[.42,1.15,.2],.1)],[C.white,melt(.5,egg([0,4.6,.05],[1.12,1.75,1.1]),egg([0,6.25,-.02],[.5,.55,.5]))]],
  white:[[C.white,melt(.5,egg([0,3.7,.05],[1.34,2,1.3]),egg([0,5.75,-.02],[.5,.6,.5]))]],
  blue:[[C.blue,melt(.4,egg([0,3.3,-.05],[1.5,1.35,1.35]),egg([0,4.2,-.55],[1.1,1,1]))]],
  plumes:[[C.gold,turned([0,.05],2.95,3.6,()=>1.2)],[C.sky,pair(slab([.52,5.3,.05],[.48,1.95,.18],.16))]],
  queen:[[C.gold,turned([0,.05],2.95,3.5,()=>1.15)],[C.white,pair(limb([.75,3.6,.05],[1.05,5,.05],.2,.12))],[C.red,egg([0,4.4,.15],[.72,.72,.3])],[C.sky,pair(slab([.42,5.3,.05],[.4,1.5,.14],.13))]],
  disc:[[C.red,egg([0,4.15,.05],[1.15,1.15,.42])],[C.gold,limb([0,2.95,1.1],[0,3.6,.75],.2,.14)]],
  cap:[]
}
function head({crown='double',cloth=crown!=='cap'&&'nemes',beard=true,skin=C.man,falcon=false,rough=false}={}){
  const list=[]
  if(falcon)list.push([C.sky,melt(.4,egg([0,2.05,.15],[1.15,1.3,1.25]),limb([0,.4,.1],[0,-.2,.1],1.2,1.5))],[C.black,limb([0,2,1.35],[0,1.45,2.05],.42,.12)],[C.white,pair(egg([.72,2.25,1],[.2,.2,.18]))],[C.yellow,without(slab([0,1.1,-.35],[1.75,2.2,.55],.4),slab([0,1.1,.6],[1.1,3,.6],.3))])
  else{
    const skull=melt(.35,egg([0,1.95,.4],[1.1,1.4,1.12]),egg([0,1.15,.75],[.82,.68,.78]),limb([0,-.3,.1],[0,1,.3],.82,.75)),socket=pair(egg([.47,2.12,1.62],[.36,.17,.22]))
    list.push([skin,join(without(skull,socket),melt(.12,limb([0,2.3,1.42],[0,1.72,1.72],.1,.17),pair(egg([.14,1.66,1.6],[.14,.11,.14])),egg([0,1.2,1.48],[.42,.09,.16]),egg([0,1.03,1.46],[.34,.09,.15])),pair(egg([1.17,1.85,.35],[.14,.42,.3])))])
    if(!rough)list.push([C.white,pair(egg([.47,2.1,1.36],[.3,.13,.16]))],[C.black,pair(join(egg([.47,2.08,1.5],[.13,.12,.07]),limb([.2,2.42,1.44],[.82,2.4,1.18],.055,.045)))])
    if(cloth==='nemes')list.push([C.yellow,nemes()],[C.gold,limb([0,2.9,1.3],[0,3.6,1.42],.19,.13)])
    if(cloth==='wig')list.push([C.black,folds(without(join(egg([0,2.3,.15],[1.5,1.3,1.4]),slab([0,.3,.1],[1.5,1.9,1.05],.45),pair(slab([1.02,-.7,1.15],[.5,1.35,.26],.16))),slab([0,1,1.9],[.95,1.75,1.5],.4)),x=>x,.3,.03)],[C.gold,limb([0,2.9,1.3],[0,3.5,1.4],.17,.12)])
    if(crown==='cap')list.push([C.blue,without(egg([0,2.2,.25],[1.24,1.32,1.24]),slab([0,1.1,1.9],[1.4,1.65,1.45],.3))])
    if(beard)list.push([C.blue,limb([0,.62,1.42],[0,-1.05,1.5],.26,.36)])
  }
  return [...list,...crowns[crown]]
}
const collar=(y,z,s)=>[C.blue,moved((x,q,w)=>Math.max(egg([0,.25,.1],[1.95,1.05,1.5])(x,q,w),egg([0,1.1,.1],[1.1,.8,1.1])(x,q,w)*-1),[0,y,z],s)]

// ------------------------------------------------------------------ Bodies
/** The parts of a figure as [colour, body], where its head sits, how large that is, and the box around the body. */
const bodies={
  seated({skin=C.man,dress}){
    const leg=pair(melt(.35,limb([1.32,.9,6.1],[1.32,3.6,6.1],.62,.82),limb([1.32,3.6,6.1],[1.32,6,6.1],.82,.9),limb([1.32,6,6.05],[1.2,6.1,2],.9,.85),slab([1.32,.42,7.1],[.68,.42,1.5],.3)))
    const arm=pair(melt(.3,limb([2.55,11.3,1.3],[2.8,8,1.5],.72,.6),limb([2.8,8,1.5],[1.75,7.45,4.4],.58,.44),slab([1.45,7.3,5.2],[.5,.2,.85],.16)))
    const chest=melt(.6,egg([0,10.4,1.2],[2.25,2,1.25]),egg([0,8,1.2],[1.6,2,1.1]),limb([-2.1,11.45,1.2],[2.1,11.45,1.2],.72))
    return {parts:[[skin,melt(.25,chest,arm)],[skin,leg],[dress||C.white,folds(join(slab([0,6.1,3.75],[2.5,1.22,2.55],.5),slab([0,5.6,5.95],[.42,1.6,.2],.1)),x=>dress?0:x,.8,.045)],[C.gold,egg([0,7.25,1.3],[1.72,.3,1.22])],collar(11.5,1.2,1)],neck:[0,12.3,1.5],scale:1,box:[[-3.7,-.2,-.6],[3.7,12.9,8.9]],step:.25}
  },
  standing({skin=C.man,stride=.9,dress}){
    const leg=(s,z)=>melt(.2,limb([s*.62,.35,z*.95],[s*.62,2.6,z*.6],.3,.42),limb([s*.62,2.6,z*.6],[s*.5,5,0],.42,.5),slab([s*.62,.2,z*.95+.4],[.32,.2,.78],.15))
    const arm=pair(melt(.18,limb([1.6,7.65,0],[1.78,5.5,-.02],.4,.33),limb([1.78,5.5,-.02],[1.66,3.9,.2],.32,.25),egg([1.64,3.55,.26],[.24,.38,.32])))
    const chest=melt(.35,egg([0,7.1,0],[1.32,1.2,.75]),egg([0,5.7,0],[.95,1.2,.64]),limb([-1.35,7.8,0],[1.35,7.8,0],.4))
    const cloth=dress?folds(join(limb([0,5.4,0],[0,1.2,.12],1.02,.74),egg([0,6.3,.02],[1.05,1.4,.76])),()=>0,1,0):folds(join((x,y,z)=>Math.max(egg([0,4.6,.05],[1.18,2.6,.88])(x,y,z),3.05-y,y-5.6),slab([0,4,.86],[.42,1,.16],.06)),x=>x,.42,.03)
    const parts=[[skin,melt(.12,chest,arm)],[skin,join(leg(1,-.05),leg(-1,dress?.1:stride))],[dress||C.white,cloth],[C.gold,egg([0,5.55,0],[1.06,.16,.74])],collar(7.75,-.02,.6)]
    if(dress)parts.push([skin,pair(egg([.5,7,.62],[.34,.34,.3]))])
    return {parts,neck:[0,8.1,.08],scale:.576,box:[[-2.3,-.1,-1.2],[2.3,8.6,2.4]],step:.17}
  },
  /** Wrapped like Osiris, arms crossed on the breast, crook and flail in the hands. */
  osiris({skin=C.man,dress}){
    const wrap=melt(.4,egg([0,7,0],[1.3,1.3,.78]),limb([0,6.2,0],[0,.8,.1],.98,.72),slab([0,.35,.35],[.72,.35,.95],.2),limb([-1.35,7.7,0],[1.35,7.7,0],.44))
    const arms=join(limb([1.62,7.5,.1],[1.5,6.1,.5],.36,.33),limb([-1.62,7.5,.1],[-1.5,6.1,.5],.36,.33),limb([1.5,6.1,.5],[-.6,6.8,.98],.3,.24),limb([-1.5,6.1,.5],[.6,6.45,.98],.3,.24))
    return {parts:[[dress||C.white,wrap],[skin,arms],[C.gold,limb([-.7,6.4,1.12],[-.95,8.1,.75],.09)],[C.blue,limb([.7,6.1,1.12],[.95,8,.75],.09)],collar(7.75,-.02,.6)],neck:[0,8.1,.08],scale:.576,box:[[-2.2,-.1,-1.1],[2.2,8.6,1.7]],step:.17}
  },
  falcon:()=>({parts:[[C.sky,melt(.3,egg([0,4.6,0],[1.9,3.6,1.7]),egg([0,8.1,.5],[1.3,1.35,1.35]),limb([0,2.6,-1.2],[0,.5,-2],.9,.5))],[C.yellow,pair(limb([.8,2.2,.6],[.8,.3,1.2],.5,.4))],[C.black,limb([0,8.1,1.7],[0,7.3,2.4],.42,.14)],[C.blue,pair(slab([1.55,4.2,-.4],[.4,3,1.3],.35))]],box:[[-2.4,-.1,-2.8],[2.4,9.7,2.8]],step:.5}),
  baboon:()=>({parts:[[C.green,melt(.5,egg([0,3.6,-.3],[2.2,3.6,1.9]),egg([0,8,.1],[1.7,1.7,1.7]),pair(limb([1.3,1.4,.6],[1.5,3,1.6],.8,.7)))],[C.green,pair(melt(.3,limb([1.9,6,.3],[2.6,4.8,1.3],.75,.6),limb([2.6,4.8,1.3],[2.4,8,1.9],.55,.5)))],[C.red,melt(.3,egg([0,7.6,1.5],[.8,.7,1.1]))]],box:[[-3.6,-.1,-2.4],[3.6,10,3]],step:.62})
}
const made=new Map()
/**
 * A carved figure: 'seated', 'standing', 'osiris', 'falcon' or 'baboon'. crown: double, white, blue, plumes, queen, disc, cap or none; cloth: nemes or
 * wig; skin and dress: colours, dress makes a long one; coarse: how much larger the faces are than usual, 2 gives a quarter of them;
 * finer: the same for the head alone. shape(body) changes the whole body, as for a broken statue; it needs a name of its own in `key`, and `bare` leaves out the head.
 */
export function figure(kind,{coarse=1,finer=coarse,crown,cloth,beard,falcon,bare,shape,key:own_='',...look}={}){
  const key=JSON.stringify([kind,coarse,finer,crown,cloth,beard,falcon,bare,own_,look])
  if(made.has(key))return made.get(key)
  const {parts:whole,neck,scale,box,step}=bodies[kind](look),parts=shape?whole.map(([ink,f])=>[ink,shape(f)]):whole,out={at:[],normal:[],faces:[],inks:[]}
  const lay=(list,low,high,step,hidden)=>{
    const mesh=carve(join(...list.map(p=>p[1])),low,high,step),n=out.at.length
    out.at.push(...mesh.at);out.normal.push(...mesh.normal)
    for(const [x,y,z] of mesh.at){let near=1e9,ink;for(const [i,f] of list){const d=f(x,y,z);if(d<near-.004){near=d;ink=i}}out.inks.push(ink)}
    out.faces.push(...mesh.faces.filter(f=>!hidden||!f.every(i=>hidden(...mesh.at[i])<-step*.2)).map(f=>f.map(i=>i+n)))
  }
  if(!neck||bare)lay(parts,...box,step*coarse)
  else{
    const own=head({crown,cloth,beard,falcon,skin:look.skin,rough:finer>1.6}).map(([ink,f])=>[ink,moved(f,neck,scale)]),all=f=>join(...f.map(p=>p[1])),fine=step*(kind==='seated'?.56:.62)*finer
    lay(parts,...box,step*coarse,all(own))
    lay(own,neck.map((v,i)=>v+[-2.2,-1.9,-1.7][i]*scale),neck.map((v,i)=>v+[2.2,7.4,2.6][i]*scale),fine,all(parts))
  }
  made.set(key,out)
  return out
}

/** Tools for reliefs, script, cornices and statues in one castle. */
export function egyptian(k){
  const glyph=(ink,draw)=>k.using({kind:GLYPH,ink,loose:true},draw)
  /** Lays a piece of the drawing on a surface: place(a, b) with a from left to right and b upwards, both 0 to 1. bend: into how many strips. */
  const lay=(place,[u0,u1],[v0,v1],shift,bend=1)=>{
    const edge=.002*Math.sign(v1-v0||1),u=a=>u0+(u1-u0)*a+shift[0],v=b=>v0+edge+(v1-v0-edge*2)*(1-b)+shift[1]
    for(let i=0;i<bend;i++){const a=i/bend,b=(i+1)/bend;k.quad(place(a,0),place(b,0),place(b,1),place(a,1),[[u(a),v(0)],[u(b),v(0)],[u(b),v(1)],[u(a),v(1)]])}
  }
  return {
    /** A figure of egyptArt.js, which looks to the right, or to the left if mirrored. times: how often it stands side by side. */
    figure(place,name,{painted=true,mirror=false,times=1,bend=1,ink=painted?C.white:'#c79a6b'}={}){
      const [cell,wide]=cells.get(name),e=.002
      const mode=(painted?1:0)+(wide>1?4:0),far=wide>1?wide-e:times-e
      glyph(ink,()=>lay(place,mirror?[far,e]:[e,far],[0,1],[64*mode,16*cell],bend))
    },
    /** The strip of a figure between two of its heights, 0 to 1, for a surface that swings. */
    part(place,name,from,to,{painted=true,times=1,ink=painted?C.white:'#c79a6b'}={}){glyph(ink,()=>lay((a,b)=>place(a,from+(to-from)*b),[.002,times-.002],[1-to,1-from],[64*(painted?1:0),16*cells.get(name)[0]]))},
    /** The bare ground between figures and script, so that no edges show around them. */
    ground(place,{painted=true,ink=painted?C.white:'#c79a6b'}={}){glyph(ink,()=>lay(place,[.1,.2],[.1,.2],[64,16*63]))},
    /** How wide a figure is for its height. */
    wide:name=>cells.get(name)[1],
    /** Script in columns or, with lines, in rows of so many signs. */
    text(place,columns,rows,{painted=true,lines=false,bend=1,seed=Math.floor(k.roll()*(60-Math.min(59,columns))),ink=painted?C.white:'#c79a6b'}={}){
      const slabs=Math.ceil(rows/14)
      glyph(ink,()=>{for(let i=0;i<slabs;i++){const n=Math.min(14,rows-i*14);lay((a,b)=>place(a,1-(i*14+n*(1-b))/rows),[seed+i*7%3+.002,seed+i*7%3+columns-.002],[0,n],[64*((painted?1:0)+(lines?2:0)),0],bend)}})
    },
    /**
     * A carved figure on the point `spot`, looking to the bearing `turn`. ink: one colour for bare stone, else it is painted. hide(point) leaves out
     * faces whose corners all lie where nobody sees them; cut(point) likewise, for a broken statue.
     */
    statue(mesh,[x,y,z],turn,size=1,{ink,mirror=false,hide,kind=PLAIN,lean}={}){
      const a=turn*Math.PI/180,fx=Math.sin(a),fz=-Math.cos(a),f=mirror?-1:1
      // The right hand side of the viewer who looks at the face.
      const way=([u,v,w])=>{u*=f;return lean?lean([fz*u+fx*w,v,fz*w-fx*u]):[fz*u+fx*w,v,fz*w-fx*u]},p=mesh.at.map(q=>{const [u,v,w]=way(q);return [x+u*size,y+v*size,z+w*size]}),n=mesh.normal.map(way),gone=hide&&p.map(hide)
      k.using({kind,loose:true,...ink&&{ink}},()=>{
        for(const face of mesh.faces){
          if(gone&&face.every(i=>gone[i]))continue
          const [b,c,d,e]=mirror?[...face].reverse():face
          for(const t of [[b,c,d],[b,d,e]])k.tri(...t.map(i=>p[i]),t.map(i=>[mesh.at[i][0]+mesh.at[i][2],mesh.at[i][1],...ink?[]:[mesh.inks[i]]]),t.map(i=>n[i]))
        }
      })
    }
  }
}
