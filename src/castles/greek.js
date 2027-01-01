import {ASHLAR,DARK,PAVING,PLAIN,PLASTER,TILES,at,frame,rect} from './kit.js'
import {face,mason} from './facade.js'
import {stand} from './leipzigfigures.js'
import {spout} from './greekFigures.js'

// What Greek temples are made of, for the wonders of the world: steps, Doric and Ionic columns, beams, cornices, gables, marble roofs and
// relief. A building lies along a frame: u runs along it, v to the right of it, in metres. Shafts and walls are closed bodies.
export function greek(k,f=frame(0,0),{stone='#ece6d6',pale='#f1ecdf',shade='#d8cfba'}={}){
  const u=k.using,m=mason(k,{stone,trim:pale}),{block}=m,D=(a,b)=>at(f,a,b),ring=(l,w,a=0,b=0)=>rect(frame(...D(a,b),f.turn),l,w)
  /** Trimmings: they need not be closed, but stay in the small picture. */
  const trim=(ink,draw,kind=PLAIN)=>u({ink,kind,loose:'roof'},draw),body=(ink,draw,kind=ASHLAR)=>u({ink,kind},draw)
  /** The four faces of a rectangle, each [face, long]. */
  const sides=(l,w,a=0,b=0)=>{const r=ring(l,w,a,b);return [0,1,2,3].map(i=>face(r[(i+1)%4],r[i])).map(q=>{const c=q.at(q.long/2,1),[x,z]=D(a,b);return Math.hypot(c[0]-x,c[1]-z)>Math.hypot(q.at(q.long/2)[0]-x,q.at(q.long/2)[1]-z)?q:face(q.at(q.long),q.at(0))})}
  /** Steps around a floor l by w at the height y, n of them downwards. */
  const steps=(l,w,y,n,rise,tread,{ink=stone,a=0,b=0,low=.6}={})=>body(ink,()=>{for(let i=0;i<n;i++)k.solid(ring(l+2*tread*i,w+2*tread*i,a,b),y-rise*(i+1)-(i===n-1?low:0),y-rise*i,{top:[ink,PAVING]})})
  /** A fluted shaft that swells a little: r0 wide below, r1 above. */
  const shaft=(x,z,r0,r1,y0,y1,{flutes=16,rows=2,deep=.09}={})=>{
    const n=flutes*2,row=t=>{const r=r0+(r1-r0)*t+r0*.018*Math.sin(t*Math.PI);return Array.from({length:n},(_,i)=>{const a=i/n*6.28319,q=r*(i%2?1-deep:1);return [x+Math.sin(a)*q,y0+(y1-y0)*t,z-Math.cos(a)*q]})}
    k.sweep(Array.from({length:rows+1},(_,i)=>row(i/rows)))
  }
  const disc=(x,z,r0,r1,y0,y1,n=16)=>k.cone(x,z,r0,r1,y0,y1,n,{under:false})
  /** A Doric column: no base, a round cushion and a square slab. */
  function doric(a,b,{r=.9,top=.7,y0,y1,ink=stone,flutes=18}){
    const [x,z]=D(a,b),h=r*1.15
    body(ink,()=>shaft(x,z,r,top,y0,y1-h,{flutes}),PLASTER)
    trim(ink,()=>{for(let i=0;i<3;i++)disc(x,z,top*1.04,top*1.06,y1-h-.1+i*.05,y1-h-.07+i*.05);disc(x,z,top*1.05,r*1.2,y1-h,y1-h*.45,20);k.box(frame(x,z,f.turn),r*2.55,r*2.55,y1-h*.45,y1)})
  }
  /** An Ionic column; look: bearing its volutes face, in degrees beyond the frame. drum: draws a carved lowest drum and gives its height. */
  function ionic(a,b,{r=.55,y0,y1,look=0,ink=stone,flutes=16,drum,spiral=false,plain=false}){
    const [x,z]=D(a,b),g=frame(x,z,f.turn+look),h=r*1.15,base=r*1.1
    trim(ink,()=>{k.box(frame(x,z,f.turn),r*2.9,r*2.9,y0,y0+base*.3);for(const [p,q,s,t] of plain?[[1.36,1.36,.3,.6],[1.36,1.1,.6,1]]:[[1.34,1.42,.3,.4],[1.24,1.24,.4,.45],[1.36,1.36,.45,.55],[1.2,1.2,.55,.6],[1.34,1.42,.6,.72],[1.42,1.28,.72,.88],[1.22,1.08,.88,1]])disc(x,z,r*p,r*q,y0+base*s,y0+base*t,plain?10:14)})
    const up=y0+base+(drum?drum(x,z,y0+base):0)
    body(ink,()=>shaft(x,z,r,r*.86,up,y1-h,{flutes,rows:plain?1:2}),PLASTER)
    trim(ink,()=>{
      if(plain){k.box(g,r*2.15,r*2.7,y1-h*.9,y1-h*.28);k.box(g,r*2.5,r*2.5,y1-h*.28,y1);return}
      disc(x,z,r*.9,r*1.16,y1-h*1.02,y1-h*.74,14);k.box(g,r*2.15,r*2.3,y1-h*.78,y1-h*.28);k.box(g,r*2.5,r*2.5,y1-h*.28,y1)
      // The rolls: a drum on each side, its spiral as rings that step back.
      for(const s of [-1,1]){
        const v=s*r*1.14,cy=y1-h*.72,p=(o,w,q)=>{const [c,d]=at(g,o,v+w);return [c,cy+q,d]},R=r*.56
        k.sweep([-1.12,-.5,0,.5,1.12].map((o,i)=>Array.from({length:12},(_,j)=>{const t=j/12*6.283,q=R*[1,.78,.7,.78,1][i];return p(o*r,Math.sin(t)*q,Math.cos(t)*q)})))
        for(const e of [-1,1])if(spiral)for(let j=0;j<15;j++){const c=i=>{const t=i/15,q=R*(.9-.72*t),w=t*2.1*6.283;return p(e*1.16*r,-s*Math.cos(w+1.57)*q,Math.sin(w+1.57)*q)};k.beam(c(j),c(j+1),.045*r/.5,.07*r/.5)}
        else for(const [q,o] of [[.62,1.17],[.3,1.23]])k.sweep([e*1.1*r,e*o*r].map(o=>Array.from({length:10},(_,j)=>{const t=j/10*6.283;return p(o,Math.sin(t)*R*q,Math.cos(t)*R*q)})))
      }
    })
  }
  /** A course all around a rectangle, between o0 and o1 metres outside it. */
  const course=(l,w,y0,y1,o0,o1,taper=0,a=0,b=0)=>k.band(ring(l,w,a,b),0,1e3,o0,o1,y0,y1,{taper})
  const row=(l,w,every,draw,a=0,b=0)=>{for(const s of sides(l,w,a,b)){const n=Math.round(s.long/every),e=s.long/n;for(let i=0;i<n;i++)draw(s,(i+.5)*e,e,i)}}
  /** Ionic beams above columns whose axes stand on l by w: three bands, eggs, teeth, cornice and gutter with lions. Gives the height above. */
  function entablature(l,w,y,{deep=.95,high=1,teeth=.5,ink=stone,gutter=.55,lions=3,frieze=0,paint}={}){
    const o=deep/2;let h=y
    body(ink,()=>course(l,w,h,h+high,-o,o),PLAIN)
    trim(ink,()=>{for(const [s,t,q] of [[.36,.7,.04],[.7,.96,.08],[.96,1.1,.15]])course(l,w,h+high*s,h+high*t,o-.1,o+q)});h+=high*1.1
    if(paint)trim(paint[0],()=>{course(l,w,h-high*.16,h-high*.08,o-.1,o+.165);course(l,w,h+frieze+.14,h+frieze+.1+teeth*.7,o-.1,o+.06)})
    if(frieze){body(ink,()=>course(l,w,h,h+frieze,-o,o),PLAIN);h+=frieze}
    trim(ink,()=>{course(l,w,h,h+.12,o-.1,o+.17);row(l+2*o,w+2*o,teeth,(s,c,e)=>block(s,c-e*.3,c+e*.3,h+.12,h+.12+teeth*.7,.26))})
    body(ink,()=>course(l,w,h+.12,h+.14+teeth*.7,-o,o),PLAIN);h+=.12+teeth*.7
    body(ink,()=>course(l,w,h,h+.34,-o,o+.62),PLAIN);trim(ink,()=>course(l,w,h+.34,h+.46,o,o+.7));h+=.46
    if(gutter){trim(pale,()=>course(l,w,h,h+gutter,o+.5,o+.82,0));if(paint)trim(paint[1],()=>course(l,w,h+gutter*.12,h+gutter*.3,o+.6,o+.84));if(lions)trim(pale,()=>row(l+2*o+1.64,w+2*o+1.64,lions,(s,c)=>{const [x,z]=s.at(c,-.02);stand(k,spout,[x,h+gutter*.1,z],s.n,{size:gutter*1.1})}))}
    return h
  }
  /** Doric beams: plain beam, triglyphs between metopes, cornice. between: metres from column to column. metope(face, middle, y, wide, high, number). Gives the height above. */
  function doricBeams(l,w,y,{deep=1.9,high=1.75,frieze=1.75,between=5.2,ink=stone,blue='#4f6f92',red='#a5513f',out=.85}={}){
    const o=deep/2;let h=y
    body(ink,()=>course(l,w,h,h+high+frieze,-o,o),PLAIN);trim(red,()=>course(l,w,h+high-.14,h+high,o-.1,o+.1))
    for(const s of sides(l+deep,w+deep)){
      const n=Math.round((s.long-deep)/between)*2,e=(s.long-1)/n
      for(let i=0;i<=n;i++){const c=.5+i*e;trim(blue,()=>{for(const d of [-.33,0,.33])block(s,c+d-.13,c+d+.13,h+high,h+high+frieze-.22,.1,-.05);block(s,c-.5,c+.5,h+high+frieze-.22,h+high+frieze,.12)});trim(blue,()=>block(s,c-.5,c+.5,h+high-.26,h+high-.14,.07));trim(blue,()=>block(s,c-.5,c+.5,h+high+frieze,h+high+frieze+.13,out-.08));if(i<n)trim(blue,()=>block(s,c+e/2-.5,c+e/2+.5,h+high+frieze,h+high+frieze+.13,out-.08))}
    }
    h+=high+frieze;body(ink,()=>course(l,w,h+.1,h+.62,-o,o+out),PLAIN);trim(red,()=>course(l,w,h,h+.1,o-.1,o+.16));return h+.62
  }
  /** A gabled roof of marble tiles over l by w, which end at the cornice. holes: windows in the gables, rings of [across, up]. */
  function gabled(l,w,y,rise,{ink=pale,tile=.85,deep=.7,every=3,kind='roof',holes=[]}={}){
    const P=(a,b,h)=>{const [x,z]=D(a,b);return [x,h,z]},W=w/2
    u({ink:shade,kind:PLAIN,loose:kind},()=>k.roof(f,l,w,y,rise,{over:0}))
    // Cover tiles run down over the joints, with a leaf at each end.
    u({ink,kind:PLAIN,loose:kind},()=>{for(const s of [-1,1]){const n=Math.round(l/tile);for(let i=0;i<=n;i++){const a=-l/2+l*i/n;k.beam(P(a,s*W,y+.27),P(a,s*.1,y+rise*.995+.27),.2,.14)}for(let j=1;j<every;j++){const b=W*j/every,h=y+rise*(1-j/every);k.beam(P(-l/2,s*b,h+.25),P(l/2,s*b,h+.25),.1,.06)}}k.beam(P(-l/2,0,y+rise+.3),P(l/2,0,y+rise+.3),.42,.28)})
    trim(ink,()=>{for(const s of [-1,1]){const n=Math.round(l/tile);for(let i=0;i<=n;i++){const a=-l/2+l*i/n;k.beam(P(a,s*(W+.02),y+.15),P(a,s*(W+.02),y+.62),.26,.1)}for(const e of [-1,1]){k.beam(P(e*(l/2-.05),s*(W+.05),y+.12),P(e*(l/2-.05),0,y+rise+.18),.9,.42);k.beam(P(e*(l/2+.2),s*(W+.1),y+.4),P(e*(l/2+.2),0,y+rise+.5),.4,.3)}}})
    body(stone,()=>{for(const e of [-1,1]){const g=frame(...D(e*(l/2-deep-.35),0),f.turn+90);k.plate(g,[[-W+.5,y-.05],[W-.5,y-.05],[0,y+rise-.1]],holes,.5)}},PLAIN)
  }
  /** Standing figures in a row before a face, in relief: list of [figure, mirror]. */
  const relief=(s,u0,u1,y,size,every,figures,{deep=.4,out=.02}={})=>{const n=Math.max(1,Math.round((u1-u0)/every));for(let i=0;i<n;i++){const c=u0+(i+.5)*(u1-u0)/n,[x,z]=s.at(c,out);stand(k,figures[(i*7+Math.floor(i/3))%figures.length],[x,y,z],s.n,{size,mirror:i%2===1,deep})}}
  return {D,ring,sides,trim,body,steps,shaft,disc,doric,ionic,course,row,entablature,doricBeams,gabled,relief,block,loose:m.loose}
}

/**
 * Houses of a Greek town in blocks between straight streets: white walls, tiled roofs around a yard. area [west, north, east, south]; free(x, z)
 * says where none stands. Plain forms, invented.
 */
export function greekTown(k,ground,area,{turn=0,block=[36,30],street=5,free=()=>true,walls=['#e9e0cc','#e3d6bd','#efe8d8','#dccdb2'],tiles=['#b9734f','#a9664a','#c28460'],high=3.2,near=()=>0,far=()=>false}={}){
  const {roll}=k,f=frame((area[0]+area[2])/2,(area[1]+area[3])/2,turn),L=Math.hypot(area[2]-area[0],area[3]-area[1])/2,loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  const cube=(c,y0,y1)=>{c.forEach((p,i)=>{const q=c[(i+1)%4];k.quad([q[0],y0,q[1]],[p[0],y0,p[1]],[p[0],y1,p[1]],[q[0],y1,q[1]])});k.quad(...[...c].reverse().map(([x,z])=>[x,y1,z]))}
  for(let a=-L;a<L;a+=block[0]+street)for(let b=-L;b<L;b+=block[1]+street)for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const c=at(f,a+block[0]*(.25+.5*i),b+block[1]*(.25+.5*j)),r=[roll(),roll(),roll(),roll()]
    if(c[0]<area[0]||c[0]>area[2]||c[1]<area[1]||c[1]>area[3]||!free(...c))continue
    const l=block[0]/2-.8,w=block[1]/2-.8,y=ground(...c),ink=walls[Math.floor(r[0]*walls.length)],tile=tiles[Math.floor(r[1]*tiles.length)]
    // A long wing and a cross wing around a yard with its wall.
    if(!far(...c))loose(ink,PLASTER,()=>{const h=frame(...c,turn);for(const [a,b,n,m] of [[0,(j?-1:1)*w*.5,l,.4],[(i?-1:1)*l*.5,0,.4,w]])cube(rect(frame(...at(h,a,b),turn),n,m),y-2,y+2.3)})
    for(const [p,q,n,o,t,h] of [[0,(j?1:-1)*w*.27,l,w*.46,0,high+r[2]*2.6],[(i?1:-1)*l*.3,(j?-1:1)*w*.23,w*.54,l*.4,90,high+r[3]*1.2]].slice(0,far(...c)?1:2)){
      const g=frame(...at(frame(...c,turn),p,q),turn+t),ring=rect(g,n,o);loose(ink,PLASTER,()=>cube(ring,y-3,y+h))
      const P=(u,v,h)=>{const [x,z]=at(g,u,v);return [x,h,z]},top=y+h,rise=o*.2
      loose(tile,TILES,()=>{const q=.35,A=n/2+q,B=o/2+q,low=top-q*.4;k.quad(P(-A,B,low),P(A,B,low),P(A-o*.3,0,top+rise),P(-A+o*.3,0,top+rise));k.quad(P(A,-B,low),P(-A,-B,low),P(-A+o*.3,0,top+rise),P(A-o*.3,0,top+rise));k.tri(P(A,B,low),P(A,-B,low),P(A-o*.3,0,top+rise),[[0,0],[2*B,0],[B,B]]);k.tri(P(-A,-B,low),P(-A,B,low),P(-A+o*.3,0,top+rise),[[0,0],[2*B,0],[B,B]])})
      if(near(...c))loose('#5b4634',DARK,()=>{const s=face(...[rect(g,n,o)[3],rect(g,n,o)[2]]);for(let e=1.6;e<n-1;e+=3.1){const a=s.at(e-.4,.03),b=s.at(e+.4,.03),y0=e<2?top-h+.1:top-1.6;k.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],top-.7,b[1]],[a[0],top-.7,a[1]])}})
    }
  }
}
/** What is left of a great body of masonry, l by w in the frame f: upright pieces, each as high as top(u, v, number) says; nothing stands where that is not above y0. */
export function stump(k,f,l,w,y0,top,[n,m]){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=-l/2+l*(i+.5)/n,b=-w/2+w*(j+.5)/m,y=top(a,b,i*m+j);if(y>y0+.1)k.solid(rect(frame(...at(f,a,b),f.turn),l/n+.02,w/m+.02),y0,y)}
}
/** Blocks and drums that lie about: n of them, place(number) gives [x, z, height]. */
export function fallen(k,n,place,{ink='#ddd6c4',drums=.3,size=1}={}){
  const {roll}=k
  k.using({ink,kind:PLAIN,loose:true},()=>{for(let i=0;i<n;i++){
    const [x,z,y]=place(i),s=size*(.6+roll()*.8),t=roll()*6.283,lean=(roll()-.5)*.5,c=Math.cos(t),d=Math.sin(t)
    if(roll()<drums){const r=.5*s,h=1.2*s,ring=(o)=>Array.from({length:12},(_,j)=>{const a=j/12*6.283;return [x+c*o-d*Math.cos(a)*r,y+r*.9+Math.sin(a)*r,z+d*o+c*Math.cos(a)*r]});k.sweep([ring(-h/2),ring(h/2)]);continue}
    k.beam([x-c*.65*s,y+.28*s-lean*.3,z-d*.65*s],[x+c*.65*s,y+.28*s+lean*.3,z+d*.65*s],.9*s,.62*s)
  }})
}
/** A small temple seen from afar: steps, hall, columns around it and a gabled roof. About 900 triangles. */
export function farTemple(k,ground,x,z,turn,l,w,h,{cols=[6,11],ink='#e8e2d2',tile='#c9b79a',y=ground(x,z)}={}){
  const f=frame(x,z,turn),b=(a,c,y0,y1)=>k.box(f,a,c,y0,y1),loose=(i,d)=>k.using({ink:i,kind:PLAIN,loose:true},d),base=y+1,top=base+h*.74
  loose(ink,()=>{b(l+2.4,w+2.4,y-3,y+.35);b(l+1.6,w+1.6,y+.35,y+.7);b(l+.8,w+.8,y+.7,base);b(l*.72,w*.58,base,top);b(l,w,top,top+h*.16)
    const r=w/cols[0]*.2,post=(a,c)=>{const [p,q]=at(f,a,c);k.cone(p,q,r,r*.8,base,top,8,{under:false,over:false})},L=l/2-r*1.4,W=w/2-r*1.4
    for(let i=0;i<cols[1];i++)for(const s of [-1,1])post(-L+2*L*i/(cols[1]-1),s*W);for(let i=1;i<cols[0]-1;i++)for(const s of [-1,1])post(s*L,-W+2*W*i/(cols[0]-1))})
  loose(tile,()=>k.roof(f,l,w,top+h*.16,w*.14,{over:.4,gable:{ink,kind:PLAIN}}))
}
