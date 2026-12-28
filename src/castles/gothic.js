import {F,front,spot} from './timber.js'
import {mason} from './facade.js'
import {ASHLAR,PAVING,PLAIN} from './kit.js'

// The parts of a great Gothic church: walls with openings, windows with tracery, portals in steps, gables, pinnacles, parapets, half arches and
// roofs of lead. notredameChurch.js and koelnerdomChurch.js draw with them. D(u, v): the place on the map of a point along the church (u to the
// choir) and across it (v to the south), turn: how far its axis turns from the east, in degrees. fine: false leaves out tracery and crockets,
// thin: above 1 for a church with very many of them: crockets stand so much farther apart, and small pinnacles are plainer.
export function gothic(k,{D,turn,fine=true,stone,pale,lead:LEAD,seam:SEAM,ridge:RIDGE,thin=1}){
  let STONE=stone,PALE=pale
  /** Other colours of stone and trimmings from here on. */
  const tint=(stone,pale)=>{STONE=stone;PALE=pale}
  const m=mason(k,{stone:STONE,trim:PALE}),{block}=m,P=(f,u,y,o=0)=>spot(f,u,o,y),paint=(ink,kind,draw)=>k.using({ink,kind},draw),loose=(ink,draw,kind=PLAIN)=>k.using({ink,kind,loose:true},draw),small=(ink,draw)=>fine&&loose(ink,draw)
  const item=(name,text,draw)=>k.using({item:{name,text}},draw),bare={under:false,over:false}
  /** A wall [u, y] on a face at the distance o before it. */
  const wall=(f,y0,y1,ops=[],{ink=STONE,ring,o=0}={})=>paint(ink,ASHLAR,()=>front(k,f,ring||[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops,o))
  /** A face along the church, seen from outside: s 1 south, -1 north. on(u): its place on that face. */
  const along=(u0,u1,v,s)=>{const f=s>0?F(D(u0,v),D(u1,v)):F(D(u1,-v),D(u0,-v));f.on=u=>s>0?u-u0:u1-u;return f}
  const flat=(ring,y,ink,kind=PAVING)=>loose(ink,()=>k.lid(ring,y),kind)
  const strip=(f,list,w,o)=>{for(let i=0;i<list.length-1;i++){const [a,b]=[list[i],list[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];k.quad(P(f,a[0]-n[0],a[1]-n[1],o),P(f,b[0]-n[0],b[1]-n[1],o),P(f,b[0]+n[0],b[1]+n[1],o),P(f,a[0]+n[0],a[1]+n[1],o))}}
  const bow=(c,y,r,from=0,to=360,n=8)=>Array.from({length:n+1},(_,i)=>{const t=(from+(to-from)*i/n)/57.29578;return [c+r*Math.cos(t),y+r*Math.sin(t)]})
  /** The outline of a pointed arch, w wide, straight up to `spring`, h high; that of a circle that stands on 0. */
  const ogive=(w,spring,h,n=fine?6:4)=>{const right=Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI/3;return [-w/2+w*Math.cos(t),spring+(h-spring)*Math.sin(t)/.8660254]});return [[-w/2,0],[w/2,0],...right,...right.slice(0,-1).reverse().map(([x,y])=>[-x,y])]}
  const wheel=(r,lift=0,n=fine?36:20)=>Array.from({length:n},(_,i)=>{const t=i/n*6.28319-1.5708;return [r*Math.cos(t),r+lift+r*Math.sin(t)]})
  const hole=(f,u,y,ring,deep=.02,back='open')=>[f.at(u),y,ring,2*Math.max(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[1])),deep,back]
  /** An opening that narrows inwards in steps: rings of outlines, each `step` deeper. Gives the hole for the wall. */
  function orders(f,u,y,rings,step,{ink=PALE,o=0}={}){
    if(!fine&&thin>1&&rings.length>2){step*=rings.length-1;rings=[rings[0],rings.at(-1)]}
    const p=([a,b],d)=>P(f,u+a,y+b,o-d)
    loose(ink,()=>rings.forEach((r,i)=>{const next=rings[i+1];r.forEach((a,j)=>{const e=(j+1)%r.length,b=r[e];if(!next)return;k.quad(p(a,i*step),p(b,i*step),p(b,(i+1)*step),p(a,(i+1)*step));k.quad(p(a,(i+1)*step),p(b,(i+1)*step),p(next[e],(i+1)*step),p(next[j],(i+1)*step))})}))
    return hole(f,u,y,rings[0])
  }
  const fill=(f,u,y,ring,o,ink,kind=PLAIN)=>loose(ink,()=>k.polygon(ring.map(([a,b])=>P(f,u+a,y+b,o))),kind)
  /** A window with n lights and a rose above them. */
  function light(f,u,y,w,h,n=2,{deep=.7,rose=true,rim=true,ink=PALE,o=0}={}){
    const spring=h-w*.86,e=w/n,q=o+.16-deep,at=y+spring
    loose(ink,()=>{
      for(let i=1;i<n;i++)strip(f,[[u-w/2+i*e,y],[u-w/2+i*e,at-.1]],.16,q)
      if(!fine)return strip(f,bow(u,at+w*.36,w*.24,0,360,6),.16,q)
      for(let i=0;i<n;i++){const c=u-w/2+(i+.5)*e;strip(f,[[c-e/2,at-.15],[c-e*.3,at+e*.42],[c,at+e*.66],[c+e*.3,at+e*.42],[c+e/2,at-.15]],.13,q)}
      if(rose){const r=w*.23;strip(f,bow(u,at+w*(n>2?.44:.5),r,0,360,10),.15,q);if(n>3)for(const s of [-1,1])strip(f,bow(u+s*w*.25,at+w*.17,r*.55,0,360,7),.12,q)}
      if(rim){const edge=ogive(w+.4,spring,h+.3).slice(2).map(([a,b])=>[a+u,b+y]);strip(f,[[u+w/2+.2,y],...edge,[u-w/2-.2,y]],.3,o+.08);block(f,u-w/2-.3,u+w/2+.3,y-.25,y,o+.2,o)}
    })
    return hole(f,u,y,ogive(w,spring,h),deep,'pane')
  }
  /** A body with n flat sides through [[half its width, height]…], one side towards the choir. */
  function prism(x,z,list,n=4,{cap=false,hollow=false}={}){
    const at=(i,[r,y])=>{const a=(90+turn+(i+.5)*360/n)/57.29578,q=r/Math.cos(Math.PI/n);return [x+Math.sin(a)*q,y,z-Math.cos(a)*q]}
    for(let l=1;l<list.length;l++)for(let i=0;i<n;i++){const p=list[l-1],q=list[l];if(Math.abs(p[1]-q[1])+Math.abs(p[0]-q[0])<.001)continue;q[0]<.03?k.polygon([at(i+1,p),at(i,p),at(i,[0,q[1]])]):p[0]<.03?k.polygon([at(i,p),at(i,q),at(i+1,q)]):k.quad(at(i+1,p),at(i,p),at(i,q),at(i+1,q))}
    if(cap&&!hollow)k.polygon(Array.from({length:n},(_,i)=>at(n-1-i,list.at(-1))))
    return (i,r,y)=>at(i,[r,y])
  }
  const bud=(x,y,z,s=.16)=>k.cone(x,z,s,.02,y,y+s*2,3,bare)
  /** Buds of stone along an edge in space. */
  const buds=(a,b,n,s=.18)=>{if(fine)for(let i=0;i<n;i++){const t=(i+.5)/n;bud(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,s)}}
  /** A pinnacle: half its width, foot, top of the shaft, tip. */
  function pinnacle(x,z,s,y0,y1,tip,{ink=PALE,n=4}={}){loose(ink,()=>{
    const plain=thin>1&&(s<.3||!fine),p=prism(x,z,plain?[[s,y0],[s,y1],[s*1.35,y1+.2],[.04,tip]]:[[s,y0],[s,y1],[s*1.3,y1+.1],[s*1.3,y1+.32],[s*.92,y1+.34],[.04,tip]],n),h=tip-y1
    if(h>2)for(let i=0;i<n;i+=n>4?2:1)buds(p(i,s*.95,y1+.5),p(i,.1,tip-.4),Math.round(h/.75/thin),.09+s*.12)
    if(plain){if(fine)k.cone(x,z,.09,.02,tip-.3,tip+.15,4,bare)}else if(fine){k.cone(x,z,.03,s*.42,tip-.4,tip-.18,5,bare);k.cone(x,z,s*.42,.03,tip-.18,tip+.12,5,bare)}
  })}
  const spike=(u,v,...more)=>pinnacle(...D(u,v),...more)
  /** A figure that looks to a bearing. */
  const figure=(x,y,z,h,{ink=PALE,turn:to=270+turn,arm=false}={})=>fine?m.figure(x,y,z,h,{ink,turn:to,arm,n:6}):loose(ink,()=>{k.cone(x,z,h*.15,h*.13,y,y+h*.8,4,bare);k.cone(x,z,h*.08,h*.05,y+h*.8,y+h,4,bare)})
  /** A pierced parapet. */
  function rail(f,y,h=1.2,{a=0,b=f.long,o=.3,every=.95*thin,ink=PALE}={}){loose(ink,()=>{
    if(!fine){block(f,a,b,y,y+h,o,o-.25);return}
    const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;block(f,a,b,y-.05,y+.16,o+.06,o-.3);block(f,a,b,y+h-.18,y+h,o+.06,o-.3)
    for(let i=0;i<=n;i++){const c=Math.min(b-.07,Math.max(a+.07,a+i*e));block(f,c-.07,c+.07,y+.1,y+h-.1,o-.02,o-.2)}
    for(let i=0;i<n;i++){const c=a+(i+.5)*e,r=h-.35;strip(f,[[c-e/2,y+r*.62],[c-e*.25,y+r*.95],[c,y+r*1.05],[c+e*.25,y+r*.95],[c+e/2,y+r*.62]],.13,o-.06)}
  })}
  const ledge=(f,y,{h=.35,out=.3,a=0,b=f.long,ink=PALE}={})=>loose(ink,()=>block(f,a,b,y,y+h,out,-.08,out*.4))
  /** Small arches on brackets below an edge. */
  const brackets=(f,y,{every=.8,h=.8,out=.5,a=0,b=f.long}={})=>small(PALE,()=>{const n=Math.round((b-a)/every);for(let i=0;i<n;i++){const c=a+(i+.5)*(b-a)/n;block(f,c-.16,c+.16,y-h,y,out,-.05,.06)}})
  /** An open gable above a window: half its width, foot, tip. */
  const gable=(f,u,r,y0,y1,{o=.35,w=.3}={})=>loose(PALE,()=>{
    for(const s of [-1,1]){k.beam(P(f,u+s*r,y0,o),P(f,u,y1,o),.25,w);buds(P(f,u+s*r,y0+.2,o),P(f,u,y1+.2,o),Math.round((y1-y0)/.8/thin),.17)}
    if(!fine)return
    strip(f,bow(u,y0+(y1-y0)*.42,Math.min(r*.32,(y1-y0)*.17),0,360,8),.12,o);k.cone(...f.at(u,o),.06,.26,y1,y1+.3,5,bare);k.cone(...f.at(u,o),.26,.04,y1+.3,y1+.65,5,bare)
  })
  const shaft=(x,z,r,y0,y1)=>{k.cone(x,z,r,r,y0,y1,fine?7:4,bare);if(fine){k.cone(x,z,r*1.6,r,y0,y0+.3,6,bare);k.cone(x,z,r,r*1.9,y1-.4,y1,6,bare)}}
  /** Columns with pointed arches between a and b. */
  const arcade=(f,a,b,n,y0,spring,y1,{o=.9,r=.16,rose=true}={})=>loose(PALE,()=>{const e=(b-a)/n
    for(let i=0;i<=n;i++)shaft(...f.at(a+i*e,o),r,y0,spring)
    for(let i=0;i<n;i++){const c=a+(i+.5)*e;for(const q of fine?[o+.1,o-.14]:[o])strip(f,[[c-e/2,spring],[c-e*.32,spring+e*.55],[c,spring+e*.85],[c+e*.32,spring+e*.55],[c+e/2,spring]],.17,q);if(rose&&fine){strip(f,bow(c+e/2,y1-e*.36,e*.3,0,360,8),.15,o+.05);strip(f,bow(c+e/2,y1-e*.36,e*.3,0,360,8),.15,o-.12)}}
  })
  /** A roof of lead between two points of the eaves a, b (seen from outside, left to right) and two of the ridge above them, c over b. */
  const lead=(a,b,c,d,every=.95)=>{
    k.using({ink:LEAD,kind:PLAIN,loose:'roof'},()=>{k.polygon(c===d?[a,b,c]:[a,b,c,d]);k.polygon(c===d?[a,c,b]:[a,d,c,b])})
    const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/every)),mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);if(fine)loose(SEAM,()=>{for(let i=0;i<=n;i++){const p=mix(a,b,i/n),q=mix(d,c,i/n);p[1]+=.05;q[1]+=.05;k.beam(p,q,.07,.12)}})
  }
  /** Lilies of lead along a ridge. */
  const comb=(a,b,y=RIDGE)=>loose(LEAD,()=>{k.beam([a[0],y+.1,a[1]],[b[0],y+.1,b[1]],.35,.3);if(fine){const n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/.62);for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;k.cone(x,z,.05,.2,y+.2,y+.62,3,bare);k.cone(x,z,.2,.02,y+.62,y+.95,3,bare)}}})
  /** A pier with its half arch: from the point a on the wall to b far out. ring: [metres from the wall, height]. */
  const flyer=(a,b,[top0,top1],[under0,under1],[p0,p1],foot,thick,holes=[])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=fine?9:4,arch=Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI/2;return [-.05+p0*Math.sin(t),under1+(under0-under1)*Math.cos(t)]})
    paint(STONE,ASHLAR,()=>k.plate({x:a[0],z:a[1],ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l},[...arch,[p0,foot],[p1,foot],[p1,top1],[-.05,top0]],holes,thick))
    small(PALE,()=>k.beam([a[0],top0+.12,a[1]],[a[0]+(b[0]-a[0])*p1/l,top1+.12,a[1]+(b[1]-a[1])*p1/l],thick+.2,.24))}
  return {tint,block,P,paint,loose,small,item,bare,wall,along,flat,strip,bow,ogive,wheel,hole,orders,fill,light,prism,bud,buds,pinnacle,spike,figure,rail,ledge,brackets,gable,shaft,arcade,lead,comb,flyer}
}
