import {ShapeUtils,Vector2} from 'three'
import * as CITY from '../cityModel.js'
import {ASHLAR,GLASS,PAVING,PLAIN,SLATE,TILES,WOOD} from './kit.js'

// A building of a city in 3D, such as those of src/viennaModels.js, in the gallery of castles: the other way round from inCity.js.
// A city paints windows, arches and roses on plain walls. Here each of them is built: an opening in the wall with its frame, bars or
// tracery, portals with steps and doors, balusters, capitals with leaves, and figures with folds, arms and faces.
//   carve(k,m=>stephansdom(m,frame,0,136,ink,2026),{parts:[[inside(u,v,y),[name],[text]]…]})
// wall: how plain upright stone is painted. rich: 0 few small parts, 1 all. glazed: every roof has tiles.
// cut: whether windows in long walls are real holes.
const tau=Math.PI*2,hexes=new Map()
const unlight=v=>{const c=v/255;return Math.round(255*(c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055))}
// The cities see their colours through haze; near by the same colours are too strong, so a fifth of the colour and a little of the dark goes.
const calm=c=>{const g=c[0]*.3+c[1]*.55+c[2]*.15;return c.map(v=>{const x=g+(v-g)*.78;return Math.round(Math.max(0,Math.min(255,x+(255-x)*.05)))})}
const hexOf=(r,g,b)=>{const key=r<<16|g<<8|b;if(!hexes.has(key))hexes.set(key,'#'+calm([r,g,b].map(unlight)).map(v=>v.toString(16).padStart(2,'0')).join(''));return hexes.get(key)}
const inkOf=ink=>{const c=typeof ink==='string'?CITY.hex(CITY.colours[ink]):ink;return '#'+calm(c.map(v=>Math.max(0,Math.min(1,v))*255)).map(v=>v.toString(16).padStart(2,'0')).join('')}
/** A colour made lighter or darker. */
export const tone=(hex,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('')
const {WINDOWS,ARCADE,OPEN,ORDER,MERLONS,LATTICE,STATUES,FRENCH,GOTHIC,ROSE,CASEMENT,PORTAL,SHINGLES,SLABS,BLOCKS}=CITY,built=new Set([WINDOWS,ARCADE,OPEN,ORDER,MERLONS,LATTICE,STATUES,FRENCH,GOTHIC,ROSE,CASEMENT,PORTAL])
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(...a),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]}

/** Walls with painted bays are kept apart, all else becomes triangles as in the city. */
class Body extends CITY.Mesh{
  walls=[]
  quad(a,b,c,d,ink,kind=0,wide=1,high=1,from=0,left=0){
    if(!built.has(Math.floor(kind)))return super.quad(a,b,c,d,ink,kind,wide,high,from,left)
    const last=this.walls.at(-1),piece={a,b,c,d,left,wide},near=(p,q)=>len(sub(p,q))<.01
    if(last&&last.kind===kind&&last.ink===ink&&last.from===from&&last.high===high&&Math.abs(last.end-left)<1e-4&&near(last.pieces.at(-1).b,a)&&near(last.pieces.at(-1).c,d)){last.pieces.push(piece);last.end=left+wide}
    else this.walls.push({ink,kind,from,high,pieces:[piece],end:left+wide})
  }
}
/** Outlines around 0, 0: from the foot, against the clock. */
const ogive=(w,h,n=5)=>{const rise=Math.min(w*.9,h*.7),s=h-rise,r=Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI/3;return [-w/2+w*Math.cos(t),s+rise*Math.sin(t)/.8660254]});return [[-w/2,0],[w/2,0],...r,...r.slice(0,-1).reverse().map(([x,y])=>[-x,y])]}
const arched=(w,h,n=8)=>[[-w/2,0],[w/2,0],...Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI;return [w/2*Math.cos(t),h-w/2+w/2*Math.sin(t)]})]
const square=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]]
const wheel=(r,n=32)=>Array.from({length:n},(_,i)=>{const t=i/n*tau-Math.PI/2;return [r*Math.cos(t),r+r*Math.sin(t)]})

export function carve(k,draw,{parts=[],wall=ASHLAR,rich=1,cut=true,glass='#39424a',frame:to=([x,,z])=>[x,z],door='#5f4128',glazed=false}={}){
  const m=new Body,figures=[],capitals=[],old=CITY.close.take
  m.posts=m
  CITY.close.take=(kind,o)=>{if(kind==='statue'){figures.push(o);return true}if(kind==='capital'&&o.r>.24){capitals.push(o);return true}}
  try{draw(m)}finally{CITY.close.take=old}
  const jobs=parts.map(()=>[]);jobs.push([])
  const room=p=>{const [u,v]=to(p),i=parts.findIndex(([inside])=>inside(u,v,p[1]));return jobs[i<0?parts.length:i]}
  // Plain triangles, gathered by part, colour and kind.
  const heaps=new Map()
  for(let i=0;i<m.count;i+=3){
    const p=[0,1,2].map(j=>[m.at[(i+j)*3],m.at[(i+j)*3+1],m.at[(i+j)*3+2]]),mid=mix(mix(p[0],p[1],.5),p[2],1/3),own=Math.floor(m.pattern[i*3+2]+.001),flat=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])))
    const [r,g,b]=[0,1,2].map(j=>m.colour[i*4+j]),ink=hexOf(r,g,b),size=len(cross(sub(p[1],p[0]),sub(p[2],p[0])))/2,up=Math.abs(flat[1])
    if(size<1e-5)continue
    const kind=own===SHINGLES||own===CITY.TILES?(glazed||r>b*1.5?TILES:b>=r*.8&&g<r*1.25?SLATE:PLAIN):own===SLABS?PAVING:own===CITY.ASHLAR||own===BLOCKS?wall:!own&&up<.25&&size>3&&Math.max(r,g,b)>45&&!(g>r*1.12)?wall:PLAIN
    const job=room(mid),key=ink+kind;let heap=heaps.get(job);if(!heap)heaps.set(job,heap=new Map());if(!heap.has(key))heap.set(key,{ink,kind,list:[]})
    heap.get(key).list.push([p,flat,i])
  }
  for(const [job,heap] of heaps)for(const {ink,kind,list} of heap.values())job.push(()=>k.using({ink,kind},()=>{for(const [p,n,i] of list){
    const l=Math.hypot(n[0],n[2])||1,uv=Math.abs(n[1])>.8?p.map(q=>[q[0],q[2]]):p.map(q=>[(q[0]*n[2]-q[2]*n[0])/l,q[1]/l])
    k.tri(...p,uv,[0,1,2].map(j=>[0,1,2].map(e=>m.normal[(i+j)*4+e]/127)))
  }}))
  for(const o of figures)room([o.x,o.y+o.h/2,o.z]).push(()=>person(k,o,rich))
  for(const o of capitals)room([o.x,o.y,o.z]).push(()=>capital(k,o,rich))
  for(const w of m.walls){const p=w.pieces[w.pieces.length>>1];room(mix(p.a,p.c,.5)).push(()=>bays(k,w,{wall,rich,cut,glass,door}))}
  jobs.forEach((job,i)=>{if(job.length)parts[i]?k.using({item:{name:parts[i][1],text:parts[i][2]}},()=>job.forEach(f=>f())):job.forEach(f=>f())})
}

function bays(k,{ink:paint,kind:mixed,from,high,pieces,end},{wall,rich,cut,glass,door}){
  const kind=Math.floor(mixed),ink=inkOf(paint),pale=tone(ink,1.07),left=pieces[0].left,first=pieces[0],wide=pieces.reduce((s,p)=>s+(len(sub(p.b,p.a))+len(sub(p.c,p.d)))/2,0)/(end-left),tall=len(sub(mix(first.d,first.c,.5),mix(first.a,first.b,.5)))/(high-from||1)
  for(const p of pieces)p.n=unit(cross(sub(p.b,p.a),sub(len(sub(p.c,p.d))<.01?p.d:p.c,p.a)))
  const single=pieces.length===1
  /** The point u bays along, v storeys up, o metres before the wall. */
  const at=(u,v,o=0)=>{
    let p=pieces.at(-1);for(const q of pieces)if(u<q.left+q.wide-1e-6){p=q;break}
    const s=(u-p.left)/p.wide,t=(v-from)/(high-from),a=mix(mix(p.a,p.b,s),mix(p.d,p.c,s),t);return [a[0]+p.n[0]*o,a[1]+p.n[1]*o,a[2]+p.n[2]*o]
  }
  const loose=(ink,draw,kind=PLAIN)=>k.using({ink,kind},draw),spots=[]
  for(let j=Math.max(0,Math.ceil(from-.01));j<high-.05;j++)for(let i=Math.ceil(left-.01);i+1<=end+.01;i++)spots.push([i+.5,j])
  const E=.03
  if(kind===MERLONS){for(const [i,j] of spots){const q=(a,b,o)=>at(i+a,j+b,o);box_(k,ink,q,-.27,.27,0,1,0,-.5)}return}
  if(kind===OPEN){for(const [i,j] of spots)loose(pale,()=>{const r=Math.min(.16,wide*.3)/wide,ring=[[.5,0],[1,.3],[.5,.62],[.7,1]];for(let e=1;e<ring.length;e++)for(let c=0;c<5;c++){const p=(t,[s,v])=>at(i+Math.cos(t/5*tau)*r*s,j+v,-.12-Math.sin(t/5*tau)*r*s*wide);k.quad(p(c,ring[e-1]),p(c+1,ring[e-1]),p(c+1,ring[e]),p(c,ring[e]))}});return}
  // Each opening: its outline in metres around the foot of its middle.
  const rows=[];for(const [i,j] of spots){
    let half,foot=0,top,ring
    if(kind===GOTHIC){half=Math.min(.35*wide,.4*tall);foot=.1*tall;top=.9*tall;ring=ogive(2*half,top-foot,rich>.6?6:4)}
    else if(kind===PORTAL){half=Math.min(.46*wide,.4*tall);top=.97*tall;ring=ogive(2*half,top,7)}
    else if(kind===ROSE){half=Math.min(wide,tall)/2;top=2*half;ring=wheel(half,rich>.6?36:24)}
    else if(kind===ARCADE||kind===ORDER||kind===STATUES){half=Math.min(.31*wide,.4*tall);top=.8*tall;ring=arched(2*half,top,rich>.6?10:6)}
    else if(kind===LATTICE){half=Math.min(.34*wide,.4*tall);top=.86*tall;ring=arched(2*half,top,rich>.6?10:6)}
    else{half=(kind===WINDOWS?.15:.18)*wide;foot=(kind===WINDOWS?.32:kind===FRENCH?.14:.24)*tall;top=(kind===WINDOWS?.72:.8)*tall;ring=square(2*half,top-foot)}
    if(j+top/tall<=high+.02)rows.push({i,j,half,foot,h:top-foot,ring})
  }
  const holes=cut&&single&&from<-.01&&kind!==ROSE&&wide>1.2,deep=holes?Math.min(.55,.1+wide*.09):-E
  const P=({i,j,foot},x,y,o=0)=>at(i+x/wide,j+(foot+y)/tall,o)
  if(kind!==ROSE){
    const ringOf=r=>r.ring.map(([x,y])=>[r.i+x/wide,r.j+(r.foot+y)/tall])
    k.using({ink,kind:wall},()=>{
      if(!holes)for(const p of pieces){const u=s=>s*wide;k.quad(p.a,p.b,p.c,p.d,[[u(p.left),p.a[1]],[u(p.left+p.wide),p.b[1]],[u(p.left+p.wide),p.c[1]],[u(p.left),p.d[1]]])}
      else{
        // One panel for each bay, so that no piece has more openings than its storeys.
        const edges=[left,...new Set(rows.map(r=>r.i+.5).filter(v=>v<end-1e-4)),end].sort((a,b)=>a-b)
        for(let e=1;e<edges.length;e++){const a=edges[e-1],b=edges[e],outer=[[a,from],[b,from],[b,high],[a,high]],own=rows.filter(r=>r.i>a&&r.i<b).map(ringOf),all=[outer,...own].flat(),v=r=>r.map(p=>new Vector2(...p))
          for(const t of ShapeUtils.triangulateShape(v(outer),own.map(v))){let [x,y,z]=t.map(i=>all[i]);if((y[0]-x[0])*(z[1]-x[1])-(z[0]-x[0])*(y[1]-x[1])<0)[y,z]=[z,y];k.tri(...[x,y,z].map(p=>at(...p)),[x,y,z].map(p=>[p[0]*wide,at(...p)[1]]))}}
        for(const r of rows)r.ring.forEach((p,i)=>{const q=r.ring[(i+1)%r.ring.length];k.quad(P(r,...p),P(r,...q),P(r,...q,-deep),P(r,...p,-deep))})
      }
    })
  }
  for(const r of rows){
    const {half,h,ring}=r,w=2*half,p=(x,y,o)=>P(r,x,y,o),n=ring.length,o=-deep
    // A flat strip along points, w wide; a moulding that stands out, along the edge of the opening.
    const strip=(list,t,z)=>{for(let i=1;i<list.length;i++){const [a,b]=[list[i-1],list[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/l*t/2,y=(b[0]-a[0])/l*t/2;k.quad(p(a[0]-x,a[1]-y,z),p(b[0]-x,b[1]-y,z),p(b[0]+x,b[1]+y,z),p(a[0]+x,a[1]+y,z))}}
    const bow=(x,y,s,e=10,a=0,b=360)=>Array.from({length:e+1},(_,i)=>{const t=(a+(b-a)*i/e)/360*tau;return [x+s*Math.cos(t),y+s*Math.sin(t)]})
    const grown=(list,d)=>list.map(([x,y])=>{const c=Math.max(.2,h*.55),s=Math.hypot(x,y-c)||1;return [x+x/s*d+Math.sign(x)*d*.3,y+(y-c)/s*d]})
    const moulding=(list,t,z,shut=false)=>{const out=grown(list,t),e=shut?list.length:list.length-1;for(let i=0;i<e;i++){const j=(i+1)%list.length,[a,b,c,d]=[list[i],list[j],out[j],out[i]];k.quad(p(...a,z),p(...d,z),p(...c,z),p(...b,z));k.quad(p(...d,z),p(...d,-.01),p(...c,-.01),p(...c,z));k.quad(p(...a,-Math.max(0,deep)),p(...a,z),p(...b,z),p(...b,-Math.max(0,deep)))}}
    const bar=(x0,x1,y0,y1,z1,z0=0)=>{const q=(x,y,z)=>p(x,y,z);k.quad(q(x0,y0,z1),q(x1,y0,z1),q(x1,y1,z1),q(x0,y1,z1));k.quad(q(x0,y1,z1),q(x1,y1,z1),q(x1,y1,z0),q(x0,y1,z0));k.quad(q(x0,y0,z0),q(x1,y0,z0),q(x1,y0,z1),q(x0,y0,z1));k.quad(q(x0,y0,z0),q(x0,y0,z1),q(x0,y1,z1),q(x0,y1,z0));k.quad(q(x1,y0,z1),q(x1,y0,z0),q(x1,y1,z0),q(x1,y1,z1))}
    const fill=(list,z,ink,kind)=>loose(ink,()=>k.polygon(list.map(([x,y])=>p(x,y,z))),kind)
    const over=[...ring.slice(1),ring[0]],rim=Math.min(.34,w*.14),bars=(across,up,t=.05)=>{for(let i=1;i<across;i++){const x=-half+w*i/across,y=ring===undefined?h:Math.max(...ring.filter(q=>Math.abs(q[0])>=Math.abs(x)-.01).map(q=>q[1]));strip([[x,0],[x,y]],t,o+.05)}for(let j=1;j<up;j++){const y=h*j/up,x=Math.min(half,...[half*(kind===LATTICE&&y>h-half?Math.sqrt(Math.max(0,1-((y-h+half)/half)**2)):1)]);strip([[-x,y],[x,y]],t,o+.05)}}
    if(kind===ROSE){
      fill(ring,E,glass,GLASS)
      loose(pale,()=>{
        const R=half,c=R,ray=(t,s)=>[s*Math.cos(t),c+s*Math.sin(t)];moulding(ring,R*.09+.12,.34,true);strip(bow(0,c,R*.97,28),R*.06,.2);strip(bow(0,c,R*.56,24),R*.05,.16);strip(bow(0,c,R*.17,10),R*.05,.16)
        if(rich<.4)return;for(let i=0;i<12;i++){const t=i/12*tau;strip([ray(t,R*.17),ray(t,R*.56)],R*.035,.13);strip([ray(t+.13,R*.56),ray(t+.13,R*.84)],R*.03,.13);strip([ray(t-.13,R*.56),ray(t-.13,R*.84)],R*.03,.13);const a=t+tau/24,[x,y]=ray(a,R*.47);strip(bow(x,y,R*.085,7),R*.025,.13);for(const s of [-.13,.13]){const [x,y]=ray(a+s,R*.84);strip(bow(x,y,R*.085,6),R*.025,.13)}}
      });continue
    }
    if(kind===PORTAL){
      // Steps that narrow inwards, each with a shaft and a rounded arch; the field above the doors holds rows of figures.
      const step=half*.1,count=rich>.5?4:2,inner=half-step*count,y1=h-step*count,at_=list=>list
      const rings=Array.from({length:count+1},(_,i)=>ogive(w-2*step*i,h-step*i*1.3,7)),z=i=>.55-i*.14
      loose(pale,()=>{moulding(rings[0],.35,.62);rings.forEach((a,i)=>{const b=rings[i+1];if(!b)return;a.forEach((_,j)=>{if(!j)return;const e=(j+1)%a.length;k.quad(p(...a[j],z(i)),p(...a[e],z(i)),p(...b[e],z(i+1)),p(...b[j],z(i+1)))});for(const s of [-1,1]){const x=s*(half-step*(i+.5)),y=Math.max(1,h*.52);bar(x-step*.3,x+step*.3,0,y,z(i)+.08,z(i+1)-.1);if(rich>.5)k.using({ink:tone(ink,.94)},()=>{const [a,b,c]=p(x,y*.38,z(i)+.1);person(k,{x:a,y:b,z:c,h:y*.5,ink:paint,turn:Math.atan2(pieces[0].n[0],pieces[0].n[2])},.3)})}})})
      fill(at_(rings[count]),.05,tone(ink,.92),wall);const d=Math.min(y1*.55,inner*1.9)
      loose(door,()=>{for(const s of [-1,1]){const a=s<0?-inner*.94:.06,b=s<0?-.06:inner*.94;bar(a,b,0,d,.12);for(let e=1;e<4;e++)bar(a,b,d*e/4-.05,d*e/4+.05,.16)}},WOOD)
      loose(pale,()=>{bar(-inner,inner,d,d+.3,.3);bar(-.07,.07,0,d,.3);if(rich>.5)for(const [y,s] of [[d+.35,.2],[d+(y1-d)*.45,.17]]){const e=(y1-d)*s*1.5,half_=Math.max(.3,inner*(y>d+1?.55:.85)),q=Math.round(half_*2/(e*.5));for(let i=0;i<q;i++){const [a,b,c]=p(-half_+(i+.5)*half_*2/q,y,.16);person(k,{x:a,y:b,z:c,h:e,ink:paint,turn:0},0)}}});continue
    }
    if(kind===ARCADE||kind===ORDER||kind===STATUES){
      fill(ring,o+.005,tone(ink,.34));loose(pale,()=>{moulding(over,rim,.1);if(rich>.4){bar(-half-rim*1.5,-half+.02,h-half-.16,h-half,.16);bar(half-.02,half+rim*1.5,h-half-.16,h-half,.16);bar(-.16,.16,h-.1,h+rim*1.4,.2)}})
      if(kind===STATUES){const [x,y,z]=p(0,h*.1,.1);person(k,{x,y,z,h:h*.66,ink:paint,turn:Math.atan2(pieces[0].n[0],pieces[0].n[2])},rich)}
    }else if(kind===GOTHIC){
      const slats=mixed-kind<.3&&h/w>3.4&&tall/wide>2.6,lights=slats?(w>1.8?2:1):w>4.4?4:w>2.6?3:w>1?2:1,e=w/lights,rise=Math.min(w*.9,h*.7),s=h-rise,t=Math.min(.2,w*.07)
      fill(ring,o+.005,slats?'#3b352d':glass,slats?PLAIN:GLASS)
      if(slats)loose('#6d6557',()=>{const q=Math.round((h-w*.6)/.9);if(rich>.4)for(let i=0;i<q;i++)strip([[-half*.96,.4+i*.9],[half*.96,.4+i*.9]],.36,o+.04)})
      loose(pale,()=>{
        for(let i=1;i<lights;i++)strip([[-half+i*e,0],[-half+i*e,s+(lights>2?.02:rise*.1)]],t,o+.1)
        if(rich>.3){
          for(let i=0;i<lights;i++){const c=-half+(i+.5)*e;strip([[c-e/2,s-e*.2],[c-e*.3,s+e*.34],[c,s+e*.56],[c+e*.3,s+e*.34],[c+e/2,s-e*.2]],t*.8,o+.1)}
          if(lights>1)strip(bow(0,s+rise*.52,w*.19,rich>.6?12:7),t*.8,o+.1);if(lights>2)for(const q of [-1,1])strip(bow(q*w*.26,s+rise*.24,w*.1,7),t*.7,o+.1)
          if(lights>1&&rich>.7)for(let i=0;i<4;i++){const a=i/4*tau+.785;strip(bow(w*.085*Math.cos(a),s+rise*.52+w*.085*Math.sin(a),w*.07,6),t*.5,o+.09)}
          if(h>6)for(let y=2.2;y<s-1;y+=2.4)strip([[-half,y],[half,y]],.07,o+.06)
        }
        moulding(over,rim,.13);bar(-half-rim,half+rim,-.28,0,.26)
      })
    }else{
      const arch=kind===LATTICE;fill(ring,o+.005,glass,GLASS);loose('#cfc8b8',()=>{if(rich>.3)bars(w>2.2?4:w>1?3:2,Math.max(2,Math.round(h/(w>2?.95:.75))),Math.min(.07,w*.04))})
      loose(pale,()=>{moulding(arch?over:[...ring.slice(1),ring[0]],rim,.14);bar(-half-rim*1.5,half+rim*1.5,-.24,0,.3);if(rich>.4){if(arch)bar(-rim*.6,rim*.6,h-.05,h+rim*1.5,.24);else if(h>1.6&&w>.8)bar(-half-rim*1.6,half+rim*1.6,h+rim+.05,h+rim+.24,.34)}})
    }
  }
  if(kind===ORDER||kind===STATUES)loose(pale,()=>{
    for(let j=Math.max(0,Math.ceil(from-.01));j<high-.05;j++){for(let i=Math.ceil(left-.01);i<=end+.01;i++){const c=Math.max(left+.085,Math.min(end-.085,i)),q=(a,b,o)=>at(c+a,j+b,o);box_(k,pale,q,-.075,.075,.02,.78,.22,0);box_(k,pale,q,-.095,.095,.78,.86,.3,0);box_(k,pale,q,-.095,.095,0,.05,.28,0)}for(const p of pieces){const q=(a,b,o)=>at(Math.min(p.left+p.wide-1e-5,p.left+p.wide*(a+.5)),j+b,o);box_(k,pale,q,-.5,.5,.86,.9,.2,0);box_(k,pale,q,-.5,.5,.94,1,.42,0)}}
  })
}
const box_=(k,ink,q,x0,x1,y0,y1,z1,z0)=>k.using({ink,kind:PLAIN},()=>{k.quad(q(x0,y0,z1),q(x1,y0,z1),q(x1,y1,z1),q(x0,y1,z1));k.quad(q(x0,y1,z1),q(x1,y1,z1),q(x1,y1,z0),q(x0,y1,z0));k.quad(q(x0,y0,z0),q(x1,y0,z0),q(x1,y0,z1),q(x0,y0,z1));k.quad(q(x0,y0,z0),q(x0,y0,z1),q(x0,y1,z1),q(x0,y1,z0));k.quad(q(x1,y0,z1),q(x1,y0,z0),q(x1,y1,z0),q(x1,y1,z1));if(z0<0)k.quad(q(x1,y0,z0),q(x0,y0,z0),q(x0,y1,z0),q(x1,y1,z0))})

// Height, half the breadth and depth of a figure in a long robe, how deep its folds are.
const robe=[[0,.15,.13,.16],[.06,.135,.12,.16],[.3,.115,.1,.13],[.48,.1,.085,.08],[.6,.095,.08,.04],[.72,.125,.085,.02],[.8,.12,.07,0],[.845,.045,.045,0],[.87,.042,.046,0],[.905,.055,.065,0],[.95,.053,.062,0],[.985,.03,.036,0],[1,.004,.004,0]]
/** A standing figure of stone or bronze with folds in its robe, arms, a face and a cloak over one shoulder. turn: angle its front looks to, 0 to the south. */
export function person(k,{x,y,z,h,ink='stone',turn=0},rich=1){
  const colour=typeof ink==='string'&&ink[0]==='#'?ink:inkOf(ink),n=rich>.7&&h>1.9?14:rich>.2?9:5,rows=rich>.7&&h>1.9?robe:rich>.2?robe.filter((_,i)=>![1,8,11].includes(i)):[robe[0],robe[3],robe[5],robe[7],robe[9],robe[12]],c=Math.cos(turn),s=Math.sin(turn),luck=Math.abs(Math.sin(x*12.7+z*4.1+y)),lean=luck>.5?1:-1
  const at=(u,q,v)=>[x+(u*c+v*s)*h,y+q*h,z+(v*c-u*s)*h],ring=([q,a,b,fold],i)=>{const t=i/n*tau,f=1+fold*Math.sin(t*(n>9?5:3)+luck*6)*(n>5?1:0),sway=Math.sin(q*Math.PI)*.014*lean;return at(a*f*Math.cos(t)+sway,q,-b*f*Math.sin(t))}
  k.using({ink:colour,kind:PLAIN},()=>{
    for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)k.quad(ring(rows[j-1],i),ring(rows[j-1],i+1),ring(rows[j],i+1),ring(rows[j],i))
    if(n<9)return
    const arm=(list,t)=>{for(let i=1;i<list.length;i++)k.beam(at(...list[i-1]),at(...list[i]),h*(t-.008*i),h*(t-.008*i))}
    if(luck>.66)arm([[.11*lean,.78,0],[.2*lean,.68,.05],[.22*lean,.86,.1],[.23*lean,.93,.1]],.066);else arm([[.11*lean,.78,0],[.17*lean,.63,.02],[.05*lean,.6,.11]],.066)
    arm([[-.11*lean,.78,0],[-.17*lean,.62,.03],[-.07*lean,.55,.12]],.066)
    if(n>9){for(const [a,b,e] of [[-.13,.8,.1],[-.09,.55,.12],[-.02,.3,.125]])k.beam(at(a*lean,b,e-.02),at((a+.07)*lean,b-.24,e+.005),h*.05,h*.035);k.beam(at(0,.915,.055),at(0,.925,.075),h*.02)}
  })
}
/** A capital with two rows of leaves and corners that curl. */
function capital(k,{x,y,z,r,h,ink},rich){
  const colour=inkOf(ink),n=rich>.6?8:4,ring=(q,a)=>k.cone(x,z,q[0],q[1],a[0],a[1],rich>.6?10:6,{under:false,over:false})
  k.using({ink:colour,kind:PLAIN},()=>{
    ring([r*.86,r*1.12],[y,y+h*.84]);k.cone(x,z,r*1.02,r*1.02,y-r*.08,y+r*.06,8)
    for(const [a,b,out,shift] of [[0,.46,.34,0],[.3,.78,.5,.5]])for(let i=0;i<n;i++){const t=(i+shift)/n*tau,p=(d,q,w=0)=>[x+Math.cos(t)*d-Math.sin(t)*w,y+h*q,z+Math.sin(t)*d+Math.cos(t)*w],w=r*.3;k.polygon([p(r*.95,a,-w),p(r*(1+out),b,-w*.7),p(r*(1+out),b,w*.7),p(r*.95,a,w)].reverse());k.polygon([p(r*.95,a,-w),p(r*(1+out),b,-w*.7),p(r*(1+out),b,w*.7),p(r*.95,a,w)])}
    k.solid([[x-r*1.45,z-r*1.45],[x-r*1.45,z+r*1.45],[x+r*1.45,z+r*1.45],[x+r*1.45,z-r*1.45]],y+h*.84,y+h)
  })
}
