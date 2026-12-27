import {ShapeUtils,Vector2} from 'three'
import {ASHLAR,ATTIC,FLUTES,FRIEZE,LATTICE,ORDER,SEATS,TILES,TRIGLYPHS,WINDOWS,area,at2,box,chariot,colonnade,column,corners,cornice,disc,dome,drum,each,extrude,frame,gable,hip,lid,limb,loft,pediment,pierced,portico,put,ringLid,back,side,skirt,statue,turnTo} from './cityModel.js'

// Models of Greek buildings, beside those of cityModel.js. The last argument holds what the file of the city says:
//   front  where the main side looks, in degrees from north
//   cols   columns of a temple on its front and its long side, corners counted twice; 0 on the side for a porch only
const towards=deg=>[Math.sin(deg*Math.PI/180),-Math.cos(deg*Math.PI/180)]
const facing=(part,front=90)=>turnTo(frame(part.ring),towards(front))
// A long building whose open side lies towards growing b.
const open=(part,front=90)=>{const f=frame(part.ring),[x,z]=towards(front);return -f.uz*x+f.ux*z<0?back(f):f}

// Doric without a base and with a square slab on top; the others are slimmer, with a base.
function post(m,f,a,b,r,y0,y1,ionic){
  const [x,,z]=put(f,a,b,0)
  if(ionic)return column(m,x,z,r,y0,y1,'marble',12)
  const p=m.posts||m,cap=r*1.1
  drum(p,x,z,r,r*.78,y0,y1-cap,'marble',12,FLUTES,12);drum(p,x,z,r*.78,r*1.28,y1-cap,y1-cap*.45,'marble',12);box(p,{...f,x,z},-r*1.3,r*1.3,-r*1.3,r*1.3,y1-cap*.45,y1,'marble')
}
function steps(m,f,l,w,y,count,rise){
  for(let i=0;i<count;i++){const e=(count-1-i)*rise*1.3;box(m,f,-l/2+(count-1)*rise*1.3-e,l/2-(count-1)*rise*1.3+e,-w/2+(count-1)*rise*1.3-e,w/2-(count-1)*rise*1.3+e,i?y+i*rise:y-skirt,y+(i+1)*rise,'marble')}
  return (count-1)*rise*1.3
}
function temple(m,f,h,y,{cols:[front,flank]=[6,13],ionic,roof='tile',both=true,unfinished,rows=1}={}){
  const rise=Math.max(.25,Math.min(.52,h*.028)),inset=steps(m,f,f.l,f.w,y,3,rise),l=f.l-2*inset,w=f.w-2*inset,floor=y+3*rise,high=h-3*rise
  const top=floor+high*(ionic?.62:.58),beam=high*(ionic?.13:.185),r=(top-floor)*(ionic?.052:.09),e=r*1.35,p=(a,b,q)=>put(f,a,b,q)
  const gap=(w-2*e)/(front-1),across=i=>-w/2+e+gap*i,length=i=>-l/2+e+(l-2*e)*i/(flank-1)
  const deep=flank?gap*(rows+.35):gap*.9,c0=flank||both?-l/2+deep*(flank?1.25:1):-l/2+.4,c1=l/2-deep*(flank?1.25:1),cw=flank?w/2-e-gap*rows*.92:w/2-e*.7
  if(unfinished){
    // Work stopped at different heights: the east end had reached the beams.
    box(m,f,c0,c1,-cw,cw,floor,floor+high*.2,'relief','stone',ASHLAR,2.2,1.1)
    for(let i=0;i<flank;i++)for(let j=0;j<front;j++){
      if(i>=3&&i<flank-3&&j>=2&&j<front-2)continue
      const full=i>flank-8,part=full?1:[.1,.35,.2,.55][(i*3+j)%4],[x,,z]=p(length(i),across(j),0)
      if(full)post(m,f,length(i),across(j),r,floor,top,ionic)
      else drum(m.posts||m,x,z,r,r*.95,floor,floor+(top-floor)*part,'marble',12,FLUTES,12)
    }
    for(const s of [-1,1])box(m,f,length(flank-7)-r,l/2-e+r,s*(w/2-e)-r,s*(w/2-e)+r,top,top+beam*.6,'marble')
    return
  }
  box(m,f,c0,c1,-cw,cw,floor,top+beam*.5,'marble',null,ASHLAR,2.2,1.1)
  for(const s of both||flank?[1,-1]:[1]){
    const a=s>0?c1:c0,dw=Math.min(2.6,cw*.32),dh=(top-floor)*.8,q=(b,t)=>p(a+s*.08,s*b,t)
    m.quad(q(dw,floor),q(-dw,floor),q(-dw,floor+dh),q(dw,floor+dh),s>0?'bronze':'shade')
    // The inner porch before the door.
    if(flank&&cw>4)for(let j=1;j<front-1;j++){const b=-cw+r+(2*cw-2*r)*(j-1)/(front-3);post(m,f,a+s*gap*.42,b,r*.85,floor,top,ionic)}
  }
  if(flank)for(let i=0;i<flank;i++)for(let j=0;j<front;j++){
    const edge=Math.min(i,flank-1-i),wing=Math.min(j,front-1-j)
    if(wing<rows||edge<(rows>1?3:1))post(m,f,length(i),across(j),r,floor,top,ionic)
  }
  else for(const s of both?[1,-1]:[1])for(let j=0;j<front;j++)post(m,f,s*(l/2-e),across(j),r,floor,top,ionic)
  // The beams, their painted frieze, and the ceiling above the walk.
  const x=e*.3;box(m,f,-l/2+x,l/2-x,-w/2+x,w/2-x,top,top+beam,'marble',null,ionic?FRIEZE:TRIGLYPHS,beam*.75,beam);m.quad(p(-l/2+x,-w/2+x,top),p(l/2-x,-w/2+x,top),p(l/2-x,w/2-x,top),p(-l/2+x,w/2-x,top),'relief')
  const eave=top+beam,edge=Math.min(.5,h*.03);cornice(m,f,-l/2+x,l/2-x,-w/2+x,w/2-x,eave,edge*1.3,edge)
  pediment(m,f,-l/2-edge*.6,l/2+edge*.6,-w/2-edge*.8,w/2+edge*.8,eave+edge,y+h-eave-edge,roof,'marble','blue',Math.min(.9,h*.05))
  // Palmettes on the ridge and the corners of the roof.
  for(const s of [1,-1])for(const [b,q] of [[0,y+h-edge*.4],[-w/2-edge*.4,eave+edge*1.5],[w/2+edge*.4,eave+edge*1.5]]){const t=h*(b?.045:.065),a=s*(l/2+edge*.4),leaf=(d,k)=>p(a,b+d*t,q+k*t);for(const d of [-.75,-.4,0,.4,.75])limb(m,leaf(d*.25,0),leaf(d,1.15-Math.abs(d)*.55),t*.12,t*.17,'marble',3)}
  // Figures in the gables, tallest in the middle.
  if(h>10)for(const s of [1,-1])for(let i=-5;i<=5;i++){const t=(y+h-eave-edge)*.8*(1-Math.abs(i)/6.2),[px,,pz]=p(s*(l/2+edge*.2),i*w*.075,0);if(t>.5)statue(m,px,pz,eave+edge+.1,t,'marble',{fine:false})}
}
// The ring of a wall around a yard, one metre thick.
function enclosure(m,part,h,y,ink='stone',floor='sand'){
  const turned=area(part.ring)<0?-1:1,ring=part.ring,inner=ring.map((p,i)=>{
    const a=ring[(i+ring.length-1)%ring.length],b=ring[(i+1)%ring.length],u=[p[0]-a[0],p[1]-a[1]],v=[b[0]-p[0],b[1]-p[1]],lu=Math.hypot(...u)||1,lv=Math.hypot(...v)||1
    const n=[-(u[1]/lu+v[1]/lv)*turned,(u[0]/lu+v[0]/lv)*turned],k=Math.hypot(...n)||1
    return [p[0]+n[0]/k*.9,p[1]+n[1]/k*.9]
  })
  extrude(m,{ring,holes:[inner]},y-skirt,y+h,ink,'marble',ASHLAR,1.6,.6,y)
  lid(m,{ring:inner},y+.3,floor)
}
const altar=(m,f,y,l=4)=>{box(m,f,-l/2,l/2,-l*.3,l*.3,y-2,y+1.4,'marble');cornice(m,f,-l/2,l/2,-l*.3,l*.3,y+1.4,.2,.25)}
// Points on a circle by their direction from north.
const around=([x,z],deg,r)=>{const [u,v]=towards(deg);return [x+u*r,z+v*r]}

export const greek={
  temple:(m,parts,h,y,o)=>temple(m,facing(parts[0],o.front),h,y,{...o,unfinished:o.until>o.year}),
  // The walls of a citadel stand on the edge of its rock.
  rampart:(m,[{ring}],h,y,{ground})=>{
    const n=ring.length,line=area(ring)<0,f=frame(ring)
    // The ground is highest inside the wall and lowest outside.
    const near=([x,z],pick)=>{let t=ground(x,z);for(let i=0;i<32;i++)t=pick(t,ground(...around([x,z],i*22.5,i<16?13:22)));return t}
    const floor=ring.map(p=>near(p,Math.max)),foot=ring.map(p=>near(p,Math.min)-2)
    const inward=ring.map(([x,z])=>{const a=Math.max(-f.l*.3,Math.min(f.l*.3,(x-f.x)*f.ux+(z-f.z)*f.uz)),u=f.x+a*f.ux-x,v=f.z+a*f.uz-z,l=Math.hypot(u,v);return [x+u/l*24,z+v/l*24]})
    for(let i=0;i<n;i++){
      const [a,b]=line?[i,(i+1)%n]:[(i+1)%n,i],[ax,az]=ring[a],[bx,bz]=ring[b],l=Math.hypot(bx-ax,bz-az)
      if(l<.05)continue
      m.quad([ax,foot[a],az],[bx,foot[b],bz],[bx,floor[b]+1.2,bz],[ax,floor[a]+1.2,az],'stone',ASHLAR,Math.max(1,Math.round(l/1.8)),(floor[a]-foot[a])/.7)
      // Earth behind the wall, up to the level ground.
      m.quad([ax,floor[a],az],[bx,floor[b],bz],[inward[b][0],floor[b],inward[b][1]],[inward[a][0],floor[a],inward[a][1]],'rock')
    }
    for(const face of ShapeUtils.triangulateShape(ring.map(([x,z])=>new Vector2(x,z)),[]))m.tri(...face.map(i=>[ring[i][0],floor[i]+1.2,ring[i][1]]),'marble')
  },
  stoa:(m,parts,h,y,o)=>{
    const g=open(parts[0],o.front),{l}=g,wing=o.wings||0,w=g.w,b1=w/2-wing,floor=y+.9,eave=y+h*.8,p=(a,b,q)=>put(g,a,b,q)
    box(m,g,-l/2,l/2,-w/2,b1,y-skirt,floor,'marble','paving');box(m,g,-l/2,l/2,b1,b1+.8,y-2,y+.45,'marble')
    const rooms=o.both?0:w-wing>13?(w-wing)*.36:.9
    if(rooms)box(m,g,-l/2+.02,l/2-.02,-w/2,-w/2+rooms,floor,eave,'plaster',null,rooms>1?WINDOWS:ASHLAR,rooms>1?4.6:1.8,rooms>1?(eave-floor)/(o.two?2:1):.8)
    for(const s of o.both?[]:[-1,1])box(m,g,s>0?l/2-.9:-l/2,s>0?l/2:-l/2+.9,-w/2+rooms,b1-.4,floor,eave,'marble',null,ASHLAR,1.8,.8)
    const rows=(b,y0,y1,gap,r)=>{const e=s=>{const [x,,z]=p(s*(l/2-1),b,0);return [x,z]};colonnade(m,e(-1),e(1),y0,y1,gap,'marble',r);const [x,z]=e(1);column(m,x,z,r,y0,y1-1,'marble',6,false)}
    for(const b of o.both?[b1-.7,-w/2+.7]:[b1-.7]){
      if(o.two){const mid=floor+(eave-floor)*.55;rows(b,floor,mid,2.6,.42);rows(b,mid+.5,eave,2.6,.32);box(m,g,-l/2,l/2,b1-w*.55,b1-.1,mid,mid+.5,'marble')}
      else rows(b,floor,eave,Math.max(2.3,h*.32),h*.045)
    }
    // A second row carries the ridge.
    if(!o.two&&w-wing>11)rows(o.both?0:-w/2+rooms+(b1+w/2-rooms)*.45,floor,eave,Math.max(4,h*.6),h*.04)
    pediment(m,g,-l/2-.4,l/2+.4,-w/2-.5,b1+.5,eave,y+h-eave,'tile','marble','plaster',.3)
    if(wing)for(const s of [-1,1]){
      const wide=Math.min(l*.27,13),c={...g,...at2(g,s*(l/2-wide/2),b1+wing/2)},t=side(c)
      box(m,c,-wide/2,wide/2,-wing/2,wing/2,y-skirt,floor,'marble','paving')
      for(let i=0;i<6;i++)post(m,c,-wide/2+.6+(wide-1.2)*i/5,wing/2-.6,h*.045,floor,eave-1)
      box(m,c,-wide/2,wide/2,-wing/2,wing/2,eave-1,eave,'marble',null,FRIEZE,1.2,1);pediment(m,t,-wing/2-4,wing/2+.4,-wide/2-.4,wide/2+.4,eave,y+h-eave,'tile','marble','blue',.3)
    }
  },
  enclosure:each((m,part,h,y,o)=>{
    enclosure(m,part,o.wall||h,y)
    const f=facing(part,o.front)
    if(o.inner){const [a,b,l,w,cols=4]=o.inner;temple(m,{...f,...at2(f,a,b),l,w},h,y,{cols:[cols,0],ionic:o.ionic,both:false})}
    if(o.altar!==undefined)altar(m,{...side(f),...at2(f,o.altar,0)},y)
  }),
  // The heroes of the ten tribes on one long base.
  heroes:each((m,part,h,y)=>{
    const f=frame(part.ring);box(m,f,-f.l/2+1.6,f.l/2-1.6,-1,1,y-3,y+h*.5,'marble');cornice(m,f,-f.l/2+1.6,f.l/2-1.6,-1,1,y+h*.5,.2,.25)
    for(let i=0;i<10;i++){const [x,,z]=put(f,-f.l/2+2.6+(f.l-5.2)*i/9,0,0);statue(m,x,z,y+h*.5+.25,h*.5-.25)}
  }),
  // A yard with a colonnade on all sides, on the smallest rectangle around the outline.
  yard:each((m,part,h,y,o)=>{
    const f=frame(part.ring),d=Math.min(9,f.w*.2)
    portico(m,{ring:corners(f,-f.l/2,f.l/2,-f.w/2,f.w/2),holes:[corners(f,-f.l/2+d,f.l/2-d,-f.w/2+d,f.w/2-d)]},y,h,{paved:o.paved})
  }),
  // Rooms of an uneven outline under a flat roof.
  rooms:each((m,part,h,y)=>{extrude(m,part,y-skirt,y+h,'plaster','terrace',WINDOWS,4,h/Math.max(1,Math.round(h/4)),y)}),
  tholos:each((m,part,h,y)=>{
    const f=frame(part.ring),r=f.w/2
    drum(m,f.x,f.z,r,r,y-skirt,y+h*.55,'plaster',32,ASHLAR,34,10);drum(m,f.x,f.z,r+.5,r+.5,y+h*.53,y+h*.57,'marble',32);drum(m,f.x,f.z,r+.6,.4,y+h*.57,y+h*.96,'tile',32,TILES,r*6.5,r);drum(m,f.x,f.z,.5,.2,y+h*.94,y+h,'bronze',8)
    // The porch looked east.
    const g={x:f.x+r+1.4,z:f.z,ux:1,uz:0};for(const b of [-3,-1,1,3])post(m,g,1.2,b,.32,y,y+h*.42,true)
    box(m,g,-2,1.7,-3.6,3.6,y+h*.42,y+h*.48,'marble');gable(m,g,-2,1.9,-3.9,3.9,y+h*.48,1.4)
  }),
  // The eight sides of the Tower of the Winds, each with its wind in relief.
  winds:each((m,part,h,y)=>{
    const f=frame(part.ring),r=f.w/2,ring=k=>Array.from({length:8},(_,i)=>{const t=(i+.5)/8*Math.PI*2;return [f.x+r*k*Math.cos(t)*1.05,f.z+r*k*Math.sin(t)*1.05]}),part_=k=>({ring:ring(k),holes:[]})
    extrude(m,part_(1.12),y-skirt,y+.7,'marble');extrude(m,part_(1),y+.7,y+h*.62,'marble',null,ASHLAR,1.4,.7);extrude(m,part_(1.03),y+h*.62,y+h*.78,'relief','marble');extrude(m,part_(1.1),y+h*.78,y+h*.82,'marble')
    const top=ring(1.1);for(let i=0;i<8;i++){const a=top[i],b=top[(i+1)%8];m.tri([a[0],y+h*.82,a[1]],[f.x,y+h*.95,f.z],[b[0],y+h*.82,b[1]],'marble');const [x,z]=[(a[0]+b[0])/2,(a[1]+b[1])/2],g={x:f.x+(x-f.x)*.95,z:f.z+(z-f.z)*.95,ux:-(z-f.z)/r,uz:(x-f.x)/r};box(m,g,-1,1,-.2,.2,y+h*.65,y+h*.75,'marble')}
    statue(m,f.x,f.z,y+h*.94,h*.06)
    // Two porches in the north-east and north-west, a round cistern in the south.
    for(const deg of [45,-45]){const [u,v]=towards(deg),g={x:f.x+u*(r+.9),z:f.z+v*(r+.9),ux:u,uz:v};for(const b of [-1.2,1.2])post(m,g,.8,b,.25,y+.5,y+h*.36,true);box(m,g,-1,1.2,-1.6,1.6,y+h*.36,y+h*.4,'marble');gable(m,g,-1,1.3,-1.7,1.7,y+h*.4,.7,'marble')}
    drum(m,f.x,f.z+r+.9,1.6,1.6,y-3,y+h*.5,'marble',16);drum(m,f.x,f.z+r+.9,1.75,0,y+h*.5,y+h*.58,'marble',16)
  }),
  // A small round temple on a tall square base.
  lysikrates:each((m,part,h,y)=>{
    const f=frame(part.ring),r=f.w*.42;box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-4,y+h*.38,'stone',null,ASHLAR,1.2,.6);cornice(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y+h*.38,.2,.3)
    drum(m,f.x,f.z,r*.85,r*.85,y+h*.4,y+h*.76,'marble',18);for(let i=0;i<6;i++){const t=i/6*Math.PI*2;column(m,f.x+r*.9*Math.cos(t),f.z+r*.9*Math.sin(t),.18,y+h*.41,y+h*.76,'marble',8)}
    drum(m,f.x,f.z,r,r,y+h*.76,y+h*.83,'relief',18);dome(m,f.x,f.z,r*1.05,y+h*.83,h*.06,'marble',16);drum(m,f.x,f.z,.2,.4,y+h*.88,y+h*.95,'marble',8);drum(m,f.x,f.z,h*.03,h*.015,y+h*.95,y+h,'bronze',8)
  }),
  monument:each((m,part,h,y)=>{
    // A high base with a chariot on top.
    const f=frame(part.ring),t=h*.76;box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-6,y+t*.12,'marble');box(m,f,-f.l*.42,f.l*.42,-f.w*.42,f.w*.42,y+t*.12,y+t*.93,'stone',null,ASHLAR,1.6,.8);cornice(m,f,-f.l*.42,f.l*.42,-f.w*.42,f.w*.42,y+t*.93,.4,t*.07);chariot(m,side(f),y+t,h*.23)
  }),
  // A statue with a raised spear.
  promachos:each((m,part,h,y)=>{
    const f=frame(part.ring),g={...f,ux:1,uz:0};box(m,g,-2.6,2.6,-2.6,2.6,y-3,y+1.6,'marble');cornice(m,g,-2.6,2.6,-2.6,2.6,y+1.6,.2,.3);statue(m,f.x,f.z,y+1.9,h*.8);drum(m,f.x+1.3,f.z+.4,.12,.05,y+1.9,y+h,'gold',6);drum(m,f.x-1.2,f.z-.3,1.1,1.1,y+1.9,y+3.9,'bronze',16)
  }),
  propylaia:(m,parts,h,y,{spot:[sx,sz]})=>{
    const f={x:sx+1.6,z:sz+.4,ux:.983,uz:-.185},top=y+h*.66,p=(a,b,q)=>put(f,a,b,q)
    box(m,f,-12.5,12,-10.6,10.6,y-skirt,y,'marble');for(let i=1;i<5;i++)box(m,f,-12.5-i*.5,-12.5,-10.6,10.6,y-skirt,y-i*.35,'marble')
    for(const [a,q] of [[-11.4,0],[11,.6]])for(let i=0;i<6;i++)post(m,f,a,-9.6+[0,3.6,7.2,12,15.6,19.2][i],.78,y+q,top+q)
    for(const s of [-1,1])box(m,f,-10,10.4,s*10-.6,s*10+.6,y,top,'marble',null,ASHLAR,1.8,.8)
    // The wall with five gates.
    const g={...side(f),...at2(f,4.5,0)};pierced(m,g,-9.6,9.6,-.6,.6,y,top,[[0,2.1,y+7.4],[-5,1.45,y+5.4],[5,1.45,y+5.4],[-8,.75,y+3.5],[8,.75,y+3.5]],'marble')
    // The western hall stands lower than the eastern porch.
    for(const [a0,a1,q] of [[-12.4,4.5,0],[4.5,12,1.2]]){box(m,f,a0,a1,-10.6,10.6,top+q*.5,top+h*.13+q,'marble',null,TRIGLYPHS,h*.1,h*.13);m.quad(p(a0,-10.6,top),p(a1,-10.6,top),p(a1,10.6,top),p(a0,10.6,top),'relief');pediment(m,f,a0-.5,a1+.5,-11.2,11.2,top+h*.13+q,h*.21-1.2,'marble','marble','blue',.6)}
    for(let i=0;i<6;i++)post(m,f,-8.5+(i%3)*4.6,i<3?-2.4:2.4,.5,y,top,true)
    // The wings: a hall for pictures in the north, a smaller porch in the south.
    const n=[-22.5,-10.5,-23.5,-12],s=[-17.5,-8,12.5,19]
    box(m,f,n[0],n[1],n[2]-.2,n[3]-4,y-skirt,y+h*.5,'marble',null,ASHLAR,1.8,.8);box(m,f,...n,y-skirt,y,'marble');for(const a of [-19.6,-16.5,-13.4])post(m,f,a,-12.7,.5,y,y+h*.42);box(m,f,n[0],n[1],n[3]-4,n[3],y+h*.42,y+h*.5,'marble',null,FRIEZE,1,1);hip(m,f,n[0]-.4,n[1]+.4,n[2]-.6,n[3]+.4,y+h*.5,h*.16,'marble')
    box(m,f,...s,y-skirt,y,'marble');box(m,f,s[0],s[1],s[3]-.8,s[3],y,y+h*.42,'marble');for(const a of [-16.6,-13.6,-10.4])post(m,f,a,s[2]+.7,.5,y,y+h*.42);box(m,f,...s,y+h*.42,y+h*.5,'marble',null,FRIEZE,1,1);hip(m,f,s[0]-.4,s[1]+.4,s[2]-.4,s[3]+.4,y+h*.5,h*.12,'marble')
  },
  erechtheion:(m,parts,h,y,{spot:[sx,sz]})=>{
    const f={x:sx+1.6,z:sz-.6,ux:.997,uz:-.08},floor=y+.8,top=y+h*.68,p=(a,b,q)=>put(f,a,b,q),beam=h*.12
    box(m,f,-11.6,12.6,-6,7,y-skirt,floor,'marble');box(m,f,-11,9.6,-5.4,6.4,floor,top+beam,'marble',null,ASHLAR,1.8,.8)
    for(let i=0;i<6;i++)post(m,f,11.7,-5+i*2.2+.2,.36,floor,top,true)
    for(let i=0;i<4;i++){const [x,,z]=p(-11.1,-3.6+i*2.7,0);column(m,x,z,.32,y+h*.3,top,'marble',8)}
    box(m,f,9.4,12.4,-5.6,6.6,top,top+beam,'marble');box(m,f,-11.2,12.5,-5.6,6.6,top+beam*.45,top+beam,'blue');cornice(m,f,-11.2,12.5,-5.6,6.6,top+beam,.4,.3);pediment(m,f,-11.7,13,-6.2,7.2,top+beam+.3,h*.2-.3,'marble','marble','relief',.5)
    // The north porch, deeper and higher than its size suggests.
    box(m,f,-15,-3,-12.6,-5.4,y-skirt,y-.6,'marble');for(const [a,b] of [[-14,-11.8],[-10.7,-11.8],[-7.3,-11.8],[-4,-11.8],[-14,-8.6],[-4,-8.6]])post(m,f,a,b,.42,y-.6,y+h*.58,true)
    const n=side(f);box(m,f,-14.8,-3.2,-12.5,-5.4,y+h*.58,y+h*.68,'marble',null,FRIEZE,1,1);pediment(m,{...n,...at2(f,-9,-8.9)},-3.9,3.9,-6.2,6.2,y+h*.68,h*.12,'marble','marble','relief',.4)
    // Six maidens carry the roof of the south porch.
    box(m,f,-10.4,-4.6,6.4,9.8,y-skirt,y+1.9,'marble');for(const [a,b] of [[-9.8,9.2],[-8.3,9.2],[-6.7,9.2],[-5.2,9.2],[-9.8,7.6],[-5.2,7.6]]){const [x,,z]=p(a,b,0);statue(m,x,z,y+1.9,2.5,'marble')}
    box(m,f,-10.5,-4.5,6.4,9.9,y+4.35,y+5.1,'marble')
  },
  theatre:(m,parts,h,y,o)=>{
    const c=o.centre,{turn,r,r0}=o,spread=102,n=40,way=q=>Array.from({length:n+1},(_,i)=>around(c,turn-spread+2*spread*i/n,q)),wood=o.wood>o.year,seat=wood?'wood':'seat',edge=wood?'wood':'marble'
    loft(m,d=>way(r-d),[[0,y+h*.4-skirt],[0,y+h+.8,'stone'],[1.2,y+h+.8,edge],[1.3,y+h,edge],[(r-r0)*.36,y+h*.66,seat,SEATS],[(r-r0)*.4,y+h*.64,edge],[r-r0,y+1.3,seat,SEATS],[r-r0+.1,y,edge]],false)
    // The walls that hold the two ends, and the stairs between the wedges of seats.
    for(const i of [0,n]){const v=(q,t)=>{const [x,z]=way(q)[i];return [x,t,z]},one=[v(r,y-skirt),v(r0,y-skirt),v(r0,y+1.3),v(r*.64+r0*.36,y+h*.68),v(r,y+h+.8)];for(let k=1;k<4;k++)m.tri(one[0],one[k],one[k+1],'stone')}
    for(let i=0;i<=12;i++){const deg=turn-spread+2+(2*spread-4)*i/12,[u,w]=towards(deg+90),q=(a,s,t)=>{const [x,z]=around(c,deg,a);return [x+u*s*.45,t,z+w*s*.45]};for(const [a0,a1,t0,t1] of [[r0,r0+(r-r0)*.6,1.45,h*.64+.15],[r0+(r-r0)*.64,r-1.3,h*.66+.15,h+.15]])m.quad(q(a0,1,y+t0),q(a0,-1,y+t0),q(a1,-1,y+t1),q(a1,1,y+t1),'paving')}
    disc(m,...c,r0,y+.35,'sand',32);ringLid(m,...c,r0,r0-.5,y+.4,'marble',32)
    const s=towards(turn),f={x:c[0]-s[0]*(r0+8),z:c[1]-s[1]*(r0+8),ux:-s[1],uz:s[0]},l=r0*2.1,sh=wood?4:8,inner=f.uz*s[0]*-1+f.ux*s[1]>0?1:-1
    box(m,f,-l,l,-4,4,y-skirt,y+sh,wood?'wood':'marble',null,ASHLAR,2,1);pediment(m,f,-l-.4,l+.4,-4.4,4.4,y+sh,1.8)
    if(!wood){const e=k=>{const [x,,z]=put(f,k*l*.7,inner*5,0);return [x,z]};colonnade(m,e(-1),e(1),y,y+sh*.6,2.6,'marble',.35);for(const k of [-1,1])box(m,f,k>0?l*.72:-l,k>0?l:-l*.72,-4,4,y,y+sh,'marble')}
  },
  // The roofed theatre of Herodes: a tall front of arches before a half round.
  odeion:(m,parts,h,y,o)=>{
    const c=o.centre,{turn,r}=o,s=towards(turn),f={x:c[0]-s[0]*14,z:c[1]-s[1]*14,ux:-s[1],uz:s[0]},n=28,ring=q=>[...Array.from({length:n+1},(_,i)=>around(c,turn-90+180*i/n,q)),...[1,-1].map(k=>{const [x,,z]=put(f,0,0,0),[u,v]=towards(turn+90*k);return [x+u*q,z+v*q]})]
    extrude(m,{ring:ring(r),holes:[]},y-skirt,y+h*.78,'stone','stone',LATTICE,7,h*.39,y);const eave=ring(r+.6),top=[c[0]+s[0]*4,y+h*.97,c[1]+s[1]*4]
    for(let i=0;i<eave.length;i++){const a=eave[i],b=eave[(i+1)%eave.length];m.tri([a[0],y+h*.79,a[1]],top,[b[0],y+h*.79,b[1]],'tile',TILES,[0,0],[4,r],[8,0])}
    const l=r;box(m,f,-l,l,-4.5,4.5,y-skirt,y+h-.8,'stone',null,ORDER,5.4,(h-.8)/3,y);cornice(m,f,-l,l,-4.5,4.5,y+h-.8,.5,.8);for(const q of [.33,.66])cornice(m,f,-l,l,-4.5,4.5,y+h*q-.4,.4,.5)
    for(const k of [-1,1])box(m,f,k>0?l-7:-l-3,k>0?l+3:-l+7,-6.5,6.5,y-skirt,y+h*.72,'stone','tile',ORDER,5,h*.24,y)
  },
  // A hall whose roof rises to a point like a tent.
  tent:each((m,part,h,y)=>{
    const f=frame(part.ring),{l,w}=f,p=(a,b,q)=>put(f,a,b,q),eave=y+h*.52,top=[f.x,y+h,f.z]
    box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,y+.8,'marble','paving')
    for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]]){const q=([u,v])=>{const [x,,z]=p(u*(l/2-1),v*(w/2-1),0);return [x,z]};colonnade(m,q(a),q(b),y+.8,eave,5,'marble',.5);const e=([u,v])=>p(u*(l/2+.6),v*(w/2+.6),eave);m.tri(e(a),top,e(b),'red',TILES,[0,0],[l/2,w/2],[l,0])}
    box(m,f,-l/2+7,l/2-7,-w/2+7,w/2-7,y+.8,eave,'plaster',null,ASHLAR,2,1)
  }),
  // Seats along a race track between hills, closed at one end.
  stadium:(m,parts,h,y,o)=>{
    let f=turnTo(frame(parts[0].ring),towards(o.front+180))
    const {l,w}=f,deep=w*.34,n=20,c=l/2-w/2,earth=o.marble>o.year,seat=earth?'green':'seat',edge=earth?'green':'marble'
    const way=d=>{const r=w/2-d,list=[[-l/2,-r]];for(let i=0;i<=n;i++){const t=-Math.PI/2+i/n*Math.PI;list.push([c+r*Math.cos(t),r*Math.sin(t)])}list.push([-l/2,r]);return list.map(([a,b])=>{const [x,,z]=put(f,a,b,0);return [x,z]}).reverse()}
    loft(m,way,[[-6,y-skirt],[0,y+h,'green'],[2,y+h,edge],[deep*.46,y+h*.55,seat,earth?0:SEATS],[deep*.5,y+h*.55,edge],[deep,y+1.4,seat,earth?0:SEATS],[deep+.1,y,edge]],false)
    lid(m,{ring:way(deep-.5)},y+.4,'sand')
    for(const s of [-1,1]){const q=(d,t)=>put(f,-l/2,s*(w/2-d),t);m.tri(q(-6,y-skirt),q(deep,y-skirt),q(deep,y+1.4),earth?'green':'marble');m.tri(q(-6,y-skirt),q(deep,y+1.4),q(0,y+h),earth?'green':'marble')}
    if(!earth){const e=k=>{const [x,,z]=put(f,-l/2-2,k*(w/2-deep-1),0);return [x,z]};colonnade(m,e(-1),e(1),y,y+8,3.4,'marble',.45)}
  },
  // Two storeys: an arch below, three openings with a small gable above.
  hadrian:each((m,part,h,y,o)=>{
    const f=side(facing(part,o.front)),{l,w}=f,mid=y+h*.56,d=Math.min(1.2,w/2),bar=(a0,a1,q0,q1)=>box(m,f,a0,a1,-d*.8,d*.8,q0,q1,'marble')
    pierced(m,f,-l/2,l/2,-d,d,y-3,mid,[[0,l*.24,y+h*.45]],'marble');cornice(m,f,-l/2,l/2,-d,d,mid,.5,.6)
    for(const [a,b] of [[-l/2+.3,-l/2+1.5],[-l*.19,-l*.13],[l*.13,l*.19],[l/2-1.5,l/2-.3]])bar(a,b,mid+.6,y+h*.84)
    bar(-l/2+.2,l/2-.2,y+h*.84,y+h*.9);pediment(m,{...side(f)},-d,d,-l*.2,l*.2,y+h*.9,h*.1,'marble','marble','marble',.2)
    for(const s of [-1,1])for(const a of [-l*.38,l*.38])post(m,f,a,s*(d+.8),.42,y+1.4,mid,true)
  }),
  // A tomb with a curved front and seated figures.
  philopappos:each((m,part,h,y,o)=>{
    const f=facing(part,o.front),{l,w}=f,b=w/2-1
    box(m,f,-l/2,l/2-1.5,-b,b,y-6,y+h*.32,'marble','marble',ASHLAR,1.6,.7)
    for(let i=0;i<8;i++){const t=(i-3.5)/4,g={...f,...at2(f,l*.18+t*t*l*.18,t*b)};box(m,g,-.8,.8,-b/8-.15,b/8+.15,y+h*.32,y+h,i%2?'marble':'relief','marble')}
    cornice(m,f,-l/2,l/2-1.5,-b,b,y+h*.32,.3,.4)
    for(const t of [-.66,0,.66]){const [x,,z]=put(f,l*.36+t*t*l*.12,t*b,0);statue(m,x,z,y+h*.55,h*.34,'marble')}
  }),
  // A gate of four columns under a gable, open to both sides.
  porch:each((m,part,h,y,o)=>{
    const f=facing(part,o.front),{l,w}=f,top=y+h*.68;box(m,f,-l/2,l/2,-w/2,w/2,y-4,y+.3,'marble')
    for(const s of [-1,1])for(const t of [-.45,-.16,.16,.45])post(m,f,s*(l/2-.8),t*w,h*.055,y+.3,top)
    box(m,f,-l/2,l/2,-w/2,w/2,top,top+h*.13,'marble',null,FRIEZE,.9,h*.13);pediment(m,f,-l/2-.4,l/2+.4,-w/2-.4,w/2+.4,top+h*.13,h*.19,'tile','marble','relief',.5);statue(m,f.x+f.ux*l*.45,f.z+f.uz*l*.45,y+h*.97,h*.03)
  }),
  towers:each((m,part,h,y,o)=>{
    // Two low towers with a gate between them.
    const f=side(facing(part,o.front)),{l,w}=f;for(const s of [-1,1])box(m,f,s>0?l/2-6:-l/2,s>0?l/2:-l/2+6,-w/2,w/2,y-skirt,y+h,'stone','paving',ASHLAR,1.6,.7)
    pierced(m,f,-l/2+6,l/2-6,-1,1,y-4,y+h*.86,[[0,1.2,y+3.9]],'marble')
  }),
  // The Dipylon: a yard between four towers, with a gate at each end.
  dipylon:each((m,part,h,y,o)=>{
    const f=facing(part,o.front),{l,w}=f
    for(const a of [-1,1])for(const b of [-1,1]){const t={...f,...at2(f,a*(l/2-4),b*(w/2-1))};box(m,t,-4,4,-4,4,y-skirt,y+2.4,'stone',null,ASHLAR,1.6,.6);box(m,t,-3.9,3.9,-3.9,3.9,y+2.4,y+h,'plaster','stone',ATTIC,3.9,(h-2.4)/2);cornice(m,t,-3.9,3.9,-3.9,3.9,y+h-.6,.3,.6,'stone')}
    for(const s of [-1,1])box(m,f,-l/2+7,l/2-7,s*(w/2-1)-1.3,s*(w/2-1)+1.3,y-skirt,y+h*.66,'plaster','stone',ASHLAR,1.8,.8)
    for(const s of [-1,1]){const g={...side(f),...at2(f,s*(l/2-4),0)};pierced(m,g,-w/2+4,w/2-4,-1.4,1.4,y-3,y+h*.66,[[-3.2,1.8,y+5],[3.2,1.8,y+5]],'stone')}
  })
}
