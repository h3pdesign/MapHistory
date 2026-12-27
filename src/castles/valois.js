import {arc,ASHLAR,at,frame,IRON,PLAIN,rect,SLATE,within} from './kit.js'
import {drum,face,facesOf,side} from './facade.js'

// What the castles of France share: windows with a cross of stone, tall dormers, chimneys inlaid with slate, steep roofs of slate
// and towers under a lantern. Every castle sets them by hand after photographs.

/** For `clear` of a castle: no trees within its rings of `bare`. */
export const clearOf=rings=>(x,z)=>rings.some(r=>within(r,x,z))
/** A circle against the clock, for faces that look outwards. */
export const round=(x,z,r,n=32,from=0)=>arc(x,z,r,from,from+360,n).reverse()

/** A colour between two, t from 0 to 1. */
export const shade=(a,b,t)=>'#'+[1,3,5].map(i=>{const [c,d]=[a,b].map(h=>parseInt(h.slice(i,i+2),16));return Math.round((c+(d-c)*Math.max(0,Math.min(1,t)))/3)*3}).map(v=>v.toString(16).padStart(2,'0')).join('')
/** Four corners of rock, each with an ink of its own: the colours run into each other, so that rock does not look like masonry. */
export const blend=(k,p,inks)=>{const t=i=>[p[i][0]+p[i][2],p[i][1],inks[i]];for(const [a,b,c] of [[0,1,2],[0,2,3]])k.tri(p[a],p[b],p[c],[t(a),t(b),t(c)])}

/** A castle that stands turned on the map: P(u, v) gives [x, z], F(u0, v0, u1, v1) a face from left to right as seen from outside. */
export function turned(x,z,degrees){
  const g=frame(x,z,degrees),P=(u,v)=>at(g,u,v)
  return {P,F:(a,b,c,d)=>face(P(a,b),P(c,d)),ring:list=>list.map(([u,v])=>P(u,v)),box:(u0,v0,u1,v1)=>[P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)],
    // Bearings on the compass: 0 towards -v, 90 towards +u.
    bear:a=>(degrees-90+a+720)%360,turn:degrees}
}

export function valois(k,m,{stone='#e6dcc3',trim='#ece4d0',slate='#5f666f',lead='#7c8a99',inlay='#6a7079'}={}){
  const {loose,block,lights}=m,spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** A window w wide and h high: n lights, bars of stone across at the heights `cross` (parts of h). Gives its openings. */
  function cross(f,u,y,w,h,{n=2,cross:at_=[.62],kind='rect',rim=.2,post=.17,deep=.34,panes=3,sill=true,back='pane',ink=trim,hood}={}){
    const one=(w-(n-1)*post)/n,open=lights(f,u,y,{n,w:one,h,gap:post,over:false,kind,deep,back,sill,ink,frame:rim?[ink,rim]:undefined,hood,bars:panes?[2,panes,'#8d8a80']:undefined})
    loose(ink,PLAIN,()=>{for(const t of at_)block(f,u-w/2,u+w/2,y+h*t-post/2,y+h*t+post/2,-.06,-deep+.04)})
    return open
  }
  /** Flat pilasters from y0 to y1 with a small capital. */
  const strips=(f,us,y0,y1,{w=.5,out=.12,ink=trim}={})=>loose(ink,PLAIN,()=>{for(const u of us){block(f,u-w/2,u+w/2,y0,y1-.45,out);block(f,u-w*.62,u+w*.62,y0,y0+.35,out+.07);block(f,u-w*.6,u+w*.6,y1-.45,y1-.22,out+.09,-.1,out);block(f,u-w*.75,u+w*.75,y1-.22,y1,out+.16)}})
  /** Mouldings along a face, each [height, thickness, how far it stands out]. */
  const lines=(f,list,{from=0,to=f.long,ink=trim}={})=>loose(ink,PLAIN,()=>{for(const [y,h=.22,o=.16] of list)block(f,from,to,y,y+h,o,-.1,o*.55)})
  const pinnacle=(x,y,z,h,r=.2,ink=trim)=>loose(ink,PLAIN,()=>{k.cone(x,z,r,r*.8,y,y+h*.3,6);k.cone(x,z,r*1.35,r*.5,y+h*.3,y+h*.42,6);k.cone(x,z,r*.45,r*.85,y+h*.42,y+h*.58,6);k.cone(x,z,r*.85,.02,y+h*.58,y+h,6)})
  /** Triangles of a roof, turned so that they look up. */
  const up=(...q)=>{const [a,b,c]=q;const y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);y>=0?k.polygon(q):k.polygon(q.reverse())}
  /** A steep roof over four corners [x, z] in order: the ridge runs from r, between corners 3 and 0, to s, between corners 1 and 2. gables: ends stay open. */
  function hip(c,r,s,y,top,{over=.35,ink=slate,kind=SLATE,gables=[0,0],ridge=lead}={}){
    const mid=[(r[0]+s[0])/2,(r[1]+s[1])/2],out=c.map(([x,z])=>{const l=Math.hypot(x-mid[0],z-mid[1]);return [x+(x-mid[0])/l*over*1.4,y-over*1.1,z+(z-mid[1])/l*over*1.4]}),R=[r[0],top,r[1]],S=[s[0],top,s[1]],same=Math.hypot(r[0]-s[0],r[1]-s[1])<.05
    k.using({ink,kind},()=>{
      same?(up(out[0],out[1],S),up(out[2],out[3],S)):(up(out[0],out[1],S,R),up(out[2],out[3],R,S))
      if(!gables[0])up(out[3],out[0],R);if(!gables[1])up(out[1],out[2],S)
      k.polygon(out);k.polygon([...out].reverse())
    })
    loose(ridge,PLAIN,()=>{if(!same)k.beam([R[0],top+.05,R[2]],[S[0],top+.05,S[2]],.28,.22);[[0,R],[1,S],[2,S],[3,R]].forEach(([i,e])=>{if(!gables[i===0||i===3?0:1])k.beam([out[i][0],out[i][1]+.06,out[i][2]],[e[0],top+.04,e[2]],.16,.12)});for(const e of same?[R]:[R,S])if(!gables[e===R?0:1]){k.cone(e[0],e[2],.13,.05,top,top+1.1,7);k.cone(e[0],e[2],.2,.02,top+.5,top+.95,7)}})
  }
  /** A round roof after its outline [[radius, height]], from the eaves up. */
  const bell=(x,z,list,{ink=slate,kind=SLATE,n=40}={})=>k.using({ink,kind},()=>{for(let i=0;i<list.length-1;i++)k.cone(x,z,list[i][0],list[i+1][0],list[i][1],list[i+1][1],n,{under:!i})})
  /** An open lantern of lead on a roof: posts, arches and a ribbed dome. */
  function lantern(x,z,r,y0,y1,{n=8,ink=lead,tip=2.4}={}){
    const h=y1-y0,a=y0+h*.2,b=y0+h*.68,p=(i,q)=>[x+Math.sin(i/n*6.2832)*q,z-Math.cos(i/n*6.2832)*q]
    k.using({ink,kind:PLAIN},()=>{k.cone(x,z,r*1.02,r*.98,y0-.4,a,20);k.cone(x,z,r*1.12,r*1.12,b,b+h*.05,20);for(let i=0;i<=5;i++){const t=i/6*Math.PI/2,s=(i+1)/6*Math.PI/2;k.cone(x,z,r*1.04*Math.cos(t),i===5?0:r*1.04*Math.cos(s),b+h*.05+h*.27*Math.sin(t),b+h*.05+h*.27*Math.sin(s),20,{under:false})}})
    loose(ink,PLAIN,()=>{
      k.cone(x,z,r*1.12,r*1.12,a-.12,a+.08,20);k.cone(x,z,.2,.2,a,b,8)
      for(let i=0;i<n;i++){
        const [c,d]=p(i,r*.92);k.box(frame(c,d,i/n*360),.24,.28,a,b)
        const [e,g]=p(i,r*.92),[e1,g1]=p(i+1,r*.92),f=face([e1,g1],[e,g]);m.arch(f,f.long/2,b-f.long*.5,b-f.long*.5,f.long*.42,.12,.06,6);k.beam([e,a+h*.13,g],[e1,a+h*.13,g1],.09,.09)
        let last=[...p(i+.5,r*1.06),b+h*.05];for(let j=1;j<=5;j++){const t=j/5*Math.PI/2,[u,v]=p(i+.5,r*1.06*Math.cos(t)),y=b+h*.05+h*.27*Math.sin(t)+.05;k.beam([last[0],last[2],last[1]],[u,y,v],.09,.1);last=[u,v,y]}
      }
    })
    loose('#5c6570',IRON,()=>{k.cone(x,z,.26,.1,y1-.05,y1+.5,8);k.cone(x,z,.05,.04,y1+.4,y1+tip,6);k.cone(x,z,.05,.24,y1+tip*.55,y1+tip*.66,8);k.cone(x,z,.24,.04,y1+tip*.66,y1+tip*.8,8)})
  }
  /**
   * A dormer of stone at the middle [x, z] of its front, looking to a bearing. y: its foot; rows: windows [[foot above y, height]];
   * h: its cornice above y; crest: height of the gable. fancy: pilasters, points and a shell; else a plain gable.
   */
  function lucarne(x,z,bearing,y,{w=2.7,h=4,rows=[[.7,2.6]],wide=1.5,deep=3,crest=2.4,fancy=true,n=2,cross:bars=[.6],back=0,ink=stone,round=false}={}){
    const f=side(x,z,0,bearing,w),c=w/2,ring=[f.at(0),f.at(w),f.at(w,-deep),f.at(0,-deep)],open=rows.flatMap(([a,b])=>cross(f,c,y+a,wide,b,{n,cross:b>1.7?bars:[],rim:.14,post:.13,deep:.3,panes:b>1.7?3:2,sill:false,ink:trim}))
    k.using({ink,kind:ASHLAR},()=>{k.solid(ring,y-back,y+h,{openings:open});const top=y+h+.3;m.gable(f,top-.05,top+crest*(fancy?.55:.9),{thick:.35,cope:trim,copeWide:.2,mid:c})})
    const q=f.at;hip([q(0,-.2),q(0,-deep-1.2),q(w,-deep-1.2),q(w,-.2)],q(c,-.2),q(c,-deep-1.2),y+h+.45,y+h+.3+crest*(fancy?.5:.85),{over:.05,gables:[1,1],ridge:slate})
    lines(f,[[y+h,.32,.24],...rows.length>1?[[y+rows[0][0]+rows[0][1]+.25,.2,.14]]:[]])
    for(const s of [0,1])lines(s?face(f.at(w),f.at(w,-deep)):face(f.at(0,-deep),f.at(0)),[[y+h,.32,.24]])
    if(!fancy)return
    strips(f,[.28,w-.28],y+.1,y+h,{w:.36,out:.16})
    const top=y+h+.32
    loose(trim,PLAIN,()=>{
      block(f,c-w*.33,c+w*.33,top,top+crest*.5,.02,-.4);block(f,c-w*.4,c+w*.4,top+crest*.5,top+crest*.58,.14,-.45)
      const p=(a,b)=>spot(f,c+a*w,-.12,top+b*crest);k.beam(p(-.36,.58),p(0,.95),.34,.2);k.beam(p(.36,.58),p(0,.95),.34,.2);for(const s of [-1,1]){k.beam(p(s*.5,0),p(s*.37,.32),.3,.22);k.beam(p(s*.37,.32),p(s*.33,.5),.3,.2)}
    })
    loose(inlay,PLAIN,()=>{const o=.045,d=(a,b,r)=>k.polygon([[0,-1],[1,0],[0,1],[-1,0]].map(([i,j])=>spot(f,c+a+i*r,o,top+b+j*r)));d(0,crest*.26,crest*.13);for(const s of [-1,1])d(s*w*.22,crest*.26,crest*.07)})
    for(const s of [.22,w-.22])pinnacle(...spot(f,s,-.1,top),crest*.62,.17);pinnacle(...spot(f,c,-.12,top+crest*.9),crest*.5,.15)
  }
  /** A chimney of stone inlaid with slate: 'ring', 'lozenge' or 'plain'. foot: a richer base with pilasters up to this part of its height. */
  function stack(x,z,degrees,y0,y1,{l=1.9,w=1.1,style='lozenge',foot=0,hat=true,ink=stone}={}){
    const g=frame(x,z,degrees),b=foot?y0+(y1-y0)*foot:y0,q=(e,d=0)=>rect(g,l+d+e,w+d+e)
    k.using({ink,kind:ASHLAR},()=>{if(foot)k.solid(q(.55),y0,b);k.solid(q(0),b,y1-.9)})
    loose(trim,PLAIN,()=>{k.solid(q(.3),y1-1.5,y1-1.35);k.solid(q(.35),y1-.9,y1-.6);if(foot){k.solid(q(.95),b-.25,b);k.solid(q(.8),y0+.3,y0+.5)}for(const [a,c] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const [e,d]=at(g,a*(l/2-.05),c*(w/2-.05));k.box(frame(e,d,degrees),.24,.24,y1-.6,y1-.1)}k.solid(q(.3),y1-.12,y1+.06)})
    loose('#35332f',PLAIN,()=>k.solid(q(-.35),y1-.62,y1-.15))
    if(hat)hip(q(.35),at(g,-l/2-.1,0),at(g,l/2+.1,0),y1+.12,y1+.75,{over:.03,gables:[1,1],ridge:slate})
    for(const f of facesOf(rect(g,l,w).reverse())){
      const c=f.long/2,r=f.long*.34,mid=b+.7,high=y1-1.7
      if(style==='lozenge')loose(inlay,PLAIN,()=>{const n=Math.max(1,Math.round((high-mid)/(r*5.6))),e=(high-mid)/n;for(let i=0;i<n;i++){const y=mid+(i+.5)*e,s=Math.min(e*.3,r*1.5);k.polygon([[0,-s],[r,0],[0,s],[-r,0]].map(([a,v])=>spot(f,c+a,.03,y+v)));if(i){const t=mid+i*e;for(const j of [-1,1])k.polygon([[j*r*1.15,-s*.6],[j*r*1.15,s*.6],[j*r*.35,0]].map(([a,v])=>spot(f,c+a,.03,t+v)))}}})
      if(style==='ring'&&f.long>.9){const n=Math.max(1,Math.round((high-mid)/2.3)),e=(high-mid)/n;loose(inlay,PLAIN,()=>{for(let i=0;i<n;i++)k.polygon(Array.from({length:14},(_,j)=>spot(f,c+Math.cos(j/14*6.2832)*r*.8,.03,mid+(i+.5)*e+Math.sin(j/14*6.2832)*r*.8)))});loose(trim,PLAIN,()=>{for(let i=0;i<n;i++)m.arch(f,c,mid+(i+.5)*e,mid+(i+.5)*e,r*.84,.13,.1,10,0,360)})}
      if(foot){const h=face(f.at(-.28,.28),f.at(f.long+.28,.28));strips(h,h.long>1.6?[.2,h.long/2,h.long-.2]:[.2,h.long-.2],y0+.5,b-.25,{w:.26});pinnacle(...spot(h,.15,-.1,b),1.5,.15)}
    }
  }
  /** A slim round tower for a stair, with pilasters, small windows and a dome with a point. */
  function stair(x,z,r,y0,y1,y2,{windows=[],n=16,bearing=0,ink=stone,storeys=2}={}){
    const ring=drum(x,z,r,windows.map(([b])=>[b,Math.min(1.1,r*.8)]),n),open=windows.flatMap(([b,...ys])=>{const f=side(x,z,r,b,Math.min(1.1,r*.8));return ys.flatMap(y=>cross(f,f.long/2,y,.62,1.25,{n:1,cross:[],rim:.1,panes:0,sill:false}))})
    k.using({ink,kind:ASHLAR},()=>k.solid(ring,y0,y1,{openings:open}))
    loose(trim,PLAIN,()=>{for(let i=0;i<=storeys;i++){const y=y0+(y1-y0)*i/storeys;k.cone(x,z,r+.1,r+.22,y-.25,y,24)}k.cone(x,z,r+.22,r+.32,y1,y1+.3,24);for(let i=0;i<8;i++){const [a,b]=arc(x,z,r-.02,bearing+i*45,bearing+i*45+1,1)[0];k.box(frame(a,b,bearing+i*45),.22,.3,y0,y1)}})
    const h=y2-y1;k.using({ink:trim,kind:PLAIN},()=>{for(let i=0;i<4;i++){const t=i/5*Math.PI/2,s=(i+1)/5*Math.PI/2;k.cone(x,z,r*Math.cos(t),r*Math.cos(s),y1+.3+h*.42*Math.sin(t),y1+.3+h*.42*Math.sin(s),18)}})
    loose(trim,PLAIN,()=>{for(let i=0;i<8;i++){const [a,b]=arc(x,z,r+.1,bearing+i*45,bearing+i*45+1,1)[0];pinnacle(a,y1+.3,b,h*.34,.12)}const c=r*.3;k.cone(x,z,c,c,y1+.3+h*.4,y1+.3+h*.62,8);k.cone(x,z,c*1.3,c*1.3,y1+.3+h*.62,y1+.3+h*.66,8);k.cone(x,z,c,.05,y1+.3+h*.66,y2,8)})
  }
  /** A balustrade around a ring, on the faces that `keep` lets through. */
  const rail=(ring,y,{h=1,keep=()=>true,out=0,step=.36,every=2.6,ink=trim}={})=>facesOf(ring).forEach((f,i)=>{if(f.long>.7&&keep(f,i))m.balustrade(f,0,f.long,y,{h,out,step,every:f.long<4?99:every,ink,pier:.3})})
  return {cross,strips,lines,pinnacle,hip,bell,lantern,lucarne,stack,stair,rail,spot,up}
}
