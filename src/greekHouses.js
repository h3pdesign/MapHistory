import {TILES,SLABS,FLUTES,box,crest,drum,gable,put,random,tree} from './cityModel.js'

// Ordinary houses of Athens: blocks of two to eight that share their walls, after the excavated ones at the Areopagus and
// around the Agora, and after Olynthos for what stood above the stone. Each has a yard towards the south, its main rooms north
// of it behind a porch on posts, one door and few windows to the street. Which house stood where is invented.
const ink=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255)
const limed=['#e6dac0','#dfcda9','#d6bf97','#ebe1cc','#d2b488','#e1d2b4','#cfae84'].map(ink),tiles=['#b47a59','#a86d50','#bd8a66','#9c6449','#b27253','#c19570','#a5745a'].map(ink)
const earth=['#cdb991','#c4ad86','#d3c4a4'].map(ink),posts=ink('#7c5b3d'),planks=['#6f4a30','#5c5a44','#7d3b2b','#4f5f68'].map(ink)
// Street sides, yard sides, and walls without any opening. Drawn in cityView.js.
const STREET=42,YARD=43,BLIND=44

/** near: 0 the bodies for the distance, 1 for phones, 2 everything. edges: a list that gets only what is seen from close by. */
export function greekHouse(m,{x,z,ux,uz,l,w,h,tint,shape},ground,near,edges){
  // The frame whose second direction points most to the south.
  let f={x,z,ux,uz,l,w}
  for(let i=0,g=f;i<3;i++){g={...g,ux:-g.uz,uz:g.ux,l:g.w,w:g.l};if(g.ux>f.ux)f=g}
  const fall=f=>{const at=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const [x,,z]=put(f,a*f.l/2,b*f.w/2,0);return ground(x,z)});return Math.max(...at)-Math.min(...at)}
  // Few owned a whole block, with columns around the yard.
  const rich=shape>.8&&Math.min(f.l,f.w)>17&&Math.max(f.l,f.w)<30&&fall(f)<2.5,na=rich?1:Math.max(1,Math.round(f.l/11.2)),nb=rich||f.w<17?1:2,s=tint<.5?1:-1,seed=Math.floor(tint*1e6)
  for(let i=0;i<na;i++)for(let j=0;j<nb;j++){
    const [px,,pz]=put(f,((i+.5)/na-.5)*f.l,((j+.5)/nb-.5)*f.w,0)
    const g={...f,x:px,z:pz,l:f.l/na,w:f.w/nb}
    // Nobody built where the hill is too steep.
    if(fall(g)<4.5)unit(m,g,{ground,near,edges,rich,s,h,next:random(seed+i*37+j*911),out:[i===na-1,i===0,j===nb-1,j===0]})
  }
}
// out: whether the sides towards east, west, south and north of the frame lie on a street. s: the side of the small wing.
function unit(m,f,{ground,near,edges,rich,s,h,next,out}){
  const {l,w}=f,p=(a,b,y)=>put(f,a,b,y),at=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const [x,,z]=p(a*l/2,b*w/2,0);return ground(x,z)})
  const top=Math.max(...at),low=Math.min(...at)-1,y=top-.15,pick=list=>list[Math.floor(next()*list.length)]
  const wall=pick(limed),roof=pick(tiles),wood=pick(planks),two=next()<(h-3.1)/4.6,luck=next(),range=next()<.34&&w>10,left=Math.floor(next()*50)*7,where=next(),things=next(),floor=pick(earth)
  const [east,west,south,north]=out,small=l<8.5||w<8.5,e1=2.95,e2=two||rich?5.65:e1+.25,deep=w*(small?1:rich?.34:.42),b1=-w/2+deep,rise=small?w*.2:deep*.2,side=small?0:Math.min(rich?4.6:3.6,l*.32),wing=s*(l/2-side),free=-s*l/2
  const face=(a,b,c,d,y1,kind,y0=low)=>{const long=Math.hypot(c-a,d-b);m.quad(p(a,b,y0),p(c,d,y0),p(c,d,y+y1),p(a,b,y+y1),wall,kind,Math.max(1,Math.round(long/2.5)),y1,y0-y,left)}
  // Outer faces of a body: which kind of wall each side has, 0 for none.
  const body=(a0,a1,c0,c1,y1,[e,o,u,n])=>{if(u)face(a0,c1,a1,c1,y1,u);if(n)face(a1,c0,a0,c0,y1,n);if(e)face(a1,c1,a1,c0,y1,e);if(o)face(a0,c0,a0,c1,y1,o)}
  const over=.45,kind=(street,other=BLIND)=>street?STREET:other,ends=[-l/2-(west?.3:0),l/2+(east?.3:0)],yardEnd=w/2-(range&&!small?3.2:0)
  if(!edges){
    // The main rooms in the north.
    body(-l/2,l/2,-w/2,b1,e2,[kind(east),kind(west),small&&south?STREET:YARD,kind(north)])
    gable(m,f,...ends,-w/2-(north?over:.05),b1+(small&&!south?.05:over),y+e2-.05,rise+.12,roof,wall)
    // A wing whose roof falls to the yard.
    if(side){
      const hi=e1+.75,inner=wing-s*over,edge=s>0?east:west,pair=(...q)=>s>0?q:[q[1],q[0],q[3],q[2]]
      if(s>0)face(l/2,w/2,l/2,b1,hi,kind(edge));else face(-l/2,b1,-l/2,w/2,hi,kind(edge))
      if(s>0)face(wing,b1,wing,w/2,e1-.3,YARD);else face(wing,w/2,wing,b1,e1-.3,YARD)
      const [a0,a1]=s>0?[wing,l/2]:[-l/2,wing];if(south||near){face(a0,w/2,a1,w/2,e1-.3,kind(south));m.tri(p(a0,w/2,y+(s>0?e1-.3:hi)),p(a1,w/2,y+e1-.3),p(a1,w/2,y+(s>0?hi:e1-.3)),wall);if(s<0)m.tri(p(a0,w/2,y+e1-.3),p(a1,w/2,y+e1-.3),p(a0,w/2,y+hi),wall)}
      const c1=w/2+(south?.3:0),o=s*l/2+(edge?s*.3:0);m.quad(...pair(p(inner,b1,y+e1-.42),p(inner,c1,y+e1-.42),p(o,c1,y+hi+.1),p(o,b1,y+hi+.1)),roof,TILES,c1-b1,side+over)
    }
    // Walls around the rest of the yard, or rooms in the south.
    if(!small){
      const [a0,a1]=s>0?[-l/2,wing]:[wing,l/2],street=s>0?west:east,hi=range?e1+.65:2.55
      if(range){
        face(a0,w/2,a1,w/2,hi,kind(south));if(near)face(a1,yardEnd,a0,yardEnd,e1-.3,YARD);if(near||street){if(s>0)face(-l/2,yardEnd,-l/2,w/2,e1-.1,kind(street));else face(l/2,w/2,l/2,yardEnd,e1-.1,kind(street))}
        const o=w/2+(south?.3:0);m.quad(p(a0-(west&&s>0?.3:0),o,y+hi+.1),p(a1+(east&&s<0?.3:0),o,y+hi+.1),p(a1+(east&&s<0?.3:0),yardEnd-over,y+e1-.42),p(a0-(west&&s>0?.3:0),yardEnd-over,y+e1-.42),roof,TILES,a1-a0,3.6)
      }else if(south){
        face(a0,w/2,a1,w/2,hi,STREET);if(near){face(a1,w/2-.4,a0,w/2-.4,hi,BLIND,y);m.quad(p(a0,w/2+.12,y+hi),p(a1,w/2+.12,y+hi),p(a1,w/2-.52,y+hi+.12),p(a0,w/2-.52,y+hi+.12),roof,TILES,a1-a0,.6)}
      }
      if(street){
        const c=yardEnd,d=free+s*.4
        if(s>0){face(free,b1,free,c,2.55,STREET);if(near)face(d,c,d,b1,2.55,BLIND,y)}else{face(free,c,free,b1,2.55,STREET);if(near)face(d,b1,d,c,2.55,BLIND,y)}
        if(near){const q=[p(free-s*.12,b1,y+2.55),p(free-s*.12,c,y+2.55),p(d+s*.12,c,y+2.67),p(d+s*.12,b1,y+2.67)];m.quad(...(s>0?q:q.reverse()),roof,TILES,c-b1,.6)}
      }
    }
    if(!near)return
    if(!small){
      // The floor of the yard and the porch before the main rooms.
      const [a0,a1]=s>0?[free,wing]:[wing,free],d=rich?2.6:Math.min(2.3,(yardEnd-b1)*.48),q=y+(rich?3.1:2.45),n=rich?5:near>1?3:2,r=rich?.2:.1
      m.quad(p(a0,yardEnd,y+.04),p(a1,yardEnd,y+.04),p(a1,b1,y+.04),p(a0,b1,y+.04),floor,luck<.4||rich?SLABS:0,(a1-a0)/1.1,(yardEnd-b1)/1.1)
      m.quad(p(a0,b1+d,q),p(a1,b1+d,q),p(a1,b1,q+.62),p(a0,b1,q+.62),roof,TILES,a1-a0,d+.1)
      for(let i=0;i<n;i++){const [px,,pz]=p(a0+.35+(a1-a0-.7)*i/(n-1),b1+d-.25,0);drum(m,px,pz,r,r*.85,y,q,rich?limed[3]:posts,rich?8:4,rich?FLUTES:0)}
      if(rich)for(const side_ of [1,-1]){const a=side_>0?a0:a1,c=yardEnd,u=a+side_*2.4,v=[p(u,b1+d,q),p(u,c,q),p(a,c,q+.62),p(a,b1+d,q+.62)];m.quad(...(side_>0?v.reverse():v),roof,TILES,c-b1-d,2.5);for(let i=1;i<4;i++){const [px,,pz]=p(u-side_*.25,b1+d-.25+(c-b1-d)*i/3.2,0);drum(m,px,pz,r,r*.85,y,q,limed[3],8,FLUTES)}}
    }
    // The door, with a frame of stone.
    const t=(where-.5)*.5
    door(m,p,y,near,south?[(s>0?-1:1)*side/2+t*(l-side)*.7,w/2,0]:s>0?west?[-l/2,b1+(yardEnd-b1)*.6,2]:[t*l,-w/2,1]:east?[l/2,b1+(yardEnd-b1)*.6,3]:[t*l,-w/2,1],small||(!south&&!north)?.95:1.2,wood)
    return
  }
  m=edges
  // Edges of the roofs and what stands in the yard.
  const strip=(a,b,c,d,yy,t=.2)=>m.quad(p(a,b,yy-t),p(c,d,yy-t),p(c,d,yy),p(a,b,yy),posts)
  strip(ends[0],b1+over,ends[1],b1+over,y+e2+.04);if(north)strip(ends[1],-w/2-over,ends[0],-w/2-over,y+e2+.04)
  crest(m,p(ends[0],(b1-w/2+(north?0:over))/2,y+e2+rise+.08),p(ends[1],(b1-w/2+(north?0:over))/2,y+e2+rise+.08),f,roof,.16)
  if(small)return
  const [a0,a1]=s>0?[free+.6,wing-.6]:[wing+.6,free-.6],b0=b1+2.6,bz=yardEnd-.7,spot=(u,v)=>p(a0+(a1-a0)*u,b0+(bz-b0)*v,y)
  if(bz-b0<1||a1-a0<2)return
  if(things<.62){const [px,,pz]=spot(.18,.7);drum(m,px,pz,.5,.46,y,y+.72,limed[0],10);drum(m,px,pz,.3,.3,y+.73,y+.74,'dark',8)}
  if(things>.35){const [px,,pz]=spot(.5,.5);box(m,{...f,x:px,z:pz},-.4,.4,-.4,.4,y,y+.85,limed[3]);box(m,{...f,x:px,z:pz},-.5,.5,-.5,.5,y+.85,y+.97,limed[3])}
  for(let i=0,n=Math.floor(luck*4);i<n;i++){const [px,,pz]=spot(.86+i%2*.1,.95-i*.2);drum(m,px,pz,.2,.42,y,y+.55,tiles[2],7);drum(m,px,pz,.42,.22,y+.55,y+1.05,tiles[2],7)}
  if(things<.3||rich){const [px,,pz]=spot(.62,.62);tree(m,px,pz,y,3.4+luck*1.6,luck,2)}
}
// where: along, across, and the side it looks to (0 south, 1 north, 2 west, 3 east).
function door(m,p,y,near,[a,b,look],wide,wood){
  const u=[[1,0],[-1,0],[0,1],[0,-1]][look],o=[[0,1],[0,-1],[-1,0],[1,0]][look],q=(s,d,h)=>p(a+u[0]*s+o[0]*d,b+u[1]*s+o[1]*d,y+h),r=wide/2,t=r+.2
  m.quad(q(-t,.05,-.9),q(t,.05,-.9),q(t,.05,2.35),q(-t,.05,2.35),limed[3]);m.quad(q(-r,.08,.05),q(r,.08,.05),q(r,.08,2.12),q(-r,.08,2.12),wood,SLABS,2,1)
  if(near<2)return
  m.quad(q(-t,.6,-.1),q(t,.6,-.1),q(t,.05,-.1),q(-t,.05,-.1),limed[3]);m.quad(q(-t,.6,-1.2),q(t,.6,-1.2),q(t,.6,-.1),q(-t,.6,-.1),limed[3])
}
