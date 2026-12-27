import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,CLOTH,frame,grow,PAVING,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. 0 lies a metre under the court of the royal lodge; the court of the
// keep lies ten metres higher. K: the keep, u to the east. L: the lodge, u to the south, v to the court. C: the church, u to its choir.
const K=turned(-66,150.5,98.3),L=turned(92.3,-160,174),C=turned(56.9,-82,110.6)
const STONE='#e9e1ce',TRIM='#e6dcc6',OLD='#dcd2bc',GREY='#c9c0ab',SLATES='#5d646f',SCALE='#a49c8b',LEAD='#7d8791',WOODS='#6f5640'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-122,118],[-80,118],[-75,100],[-52,100],[-48,126],[-30,150],[-30,166],[0,165],[10,185],[-40,210],[-100,200],[-118,180]],[[66,-196],[80,-209],[112,-207],[116,-140],[100,-138],[80,-144]],[[38,-83],[45,-96],[62,-90],[82,-84],[98,-80],[97,-62],[88,-52],[66,-58],[56,-70]],[[-47,-78],[-35,-96],[-20,-84],[-34,-73]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces of a turned plan by the side they look to; c gives the place along the face for u or v. */
const sides=({F})=>({n:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),s:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),e:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),w:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})

function more(k,ground,p){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#cbbfa4'}),r=ruins(k,ground),t=tools(k,m,o)
  keep(k,m,o,r,t);martelet(k,m,o,r,t);outer(k,m,o,r,t);lodge(k,m,o,t);church(k,m,o,t);gate(k,m,o,t);rim(k)
  // The chestnuts before the lodge.
  for(const [x,z,h] of [[52,-176,17],[44,-166,16],[58,-166,18],[34,-158,15],[50,-155,17],[64,-154,14],[26,-148,15],[40,-146,18],[56,-143,16],[16,-140,14],[30,-134,16],[46,-132,15],[8,-128,14],[62,-178,14]])p.tree(x,z,{kind:'round',h,ink:['#4d6635','#5c7340','#435b2f'][Math.round(h)%3]})
})}

function tools(k,m,o){
  const {loose}=m
  /** A roof given by its cut: [v, y] from one eave over the ridge to the other, between u0 and u1 of a plan D. */
  const cut=(D,u0,u1,list,{ink=SLATES,ends=STONE}={})=>{const {P}=D;k.using({ink,kind:SLATE},()=>{for(let i=0;i<list.length-1;i++){const [a,y]=list[i],[b,z]=list[i+1];o.up(at(P(u0,a),y),at(P(u1,a),y),at(P(u1,b),z),at(P(u0,b),z))}});if(ends)k.using({ink:ends,kind:ASHLAR},()=>{for(const u of [u0+.1,u1-.1]){const q=list.map(([v,y])=>at(P(u,v),y));k.polygon(q);k.polygon([...q].reverse())}})}
  /** A roof with n flat sides that rises to a point. */
  const spike=(x,z,r,y0,y1,{n=8,turn=0,ink=SCALE,flare=.12}={})=>k.using({ink,kind:SLATE},()=>{const q=[[r,y0],[r*(1-flare*1.25),y0+(y1-y0)*flare],[.05,y1]];for(let i=0;i<2;i++){const a=round(x,z,q[i][0],n,turn),b=round(x,z,q[i+1][0],n,turn);a.forEach((c,j)=>{const e=(j+1)%n;o.up(at(c,q[i][1]),at(a[e],q[i][1]),at(b[e],q[i+1][1]),at(b[j],q[i+1][1]))})}k.lid(round(x,z,r,n,turn),y0,[],true)})
  const flower=(x,y,z,h=1.1)=>loose(TRIM,PLAIN,()=>{k.cone(x,z,.1,.08,y-.2,y+h,6);k.cone(x,z,.2,.2,y+h*.15,y+h*.3,7);k.box(frame(x,z,20),.5,.16,y+h*.55,y+h*.78);k.box(frame(x,z,110),.5,.16,y+h*.55,y+h*.78);k.cone(x,z,.16,.05,y+h*.8,y+h*1.1,6)})
  /** The small holes that the scaffolds of the builders left in a face. */
  const holes=(f,y0,y1,{every=2.6,step=2.35,out=.03}={})=>loose('#5f584b',PLAIN,()=>{let n=0;for(let y=y0;y<y1;y+=step)for(let u=1;u<f.long-.6;u+=every){n++;const a=u+((n*37)%10)/14-.3,b=y+((n*53)%10)/30;k.quad(...[[a,b],[a+.2,b],[a+.2,b+.22],[a,b+.22]].map(([c,d])=>o.spot(f,c,out,d)))}})
  /** Stones that carry a crown along a face. */
  const teeth=(f,y,{h=1.1,out=.55,every=.8,ink=TRIM}={})=>loose(ink,PLAIN,()=>{const n=Math.max(1,Math.round(f.long/every));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;m.block(f,u-.17,u+.17,y-h*.45,y+.02,out,-.1,out*.65);m.block(f,u-.15,u+.15,y-h,y-h*.45,out*.62,-.1,.06)}})
  /** A round turret at a corner with battlements and a cap of stone. */
  const ear=(x,z,r,[y0,y1,y2,y3],{stem=true,openings=[],ink=STONE,cap=SCALE,n=20,crown=true}={})=>{
    k.using({ink},()=>{if(stem){k.cone(x,z,r*.3,r*.75,y0-1.4,y0-.7,16);k.cone(x,z,r*.75,r*1.05,y0-.7,y0,16)}k.solid(drum(x,z,r,openings.map(([b,,w])=>[b,w+.3]),n),y0,y1,{openings:openings.map(([b,y,w,h])=>[side(x,z,r,b,w+.3).at((w+.3)/2),y,'rect',w,h,.4,'dark'])})
      loose(TRIM,PLAIN,()=>{if(stem)k.cone(x,z,r+.16,r+.12,y0-.1,y0+.14,n);k.cone(x,z,r+.05,r+.2,y1-.3,y1,n)})
      if(crown){const c=round(x,z,r+.16,16);k.solid(c,y1-.02,y1+.12);loose(ink,PLAIN,()=>{for(let i=0;i<16;i+=2){const f=face(c[i],c[(i+1)%16]);m.block(f,-.04,f.long+.04,y1,y2,.02,-.24)}})}})
    spike(x,z,r*(crown?.88:1.15),y1+.05,y3,{n:12,ink:cap,flare:.06});flower(x,y3-.1,z)
  }
  /** Half a tower that stands out from a wall: its outline from the wall to a blunt beak. */
  const beak=(x,z,w,long,bearing,n=9,sharp=.64)=>{const g=frame(x,z,bearing),q=[[x-g.ux*1.6+g.uz*w,z-g.uz*1.6-g.ux*w]];for(let i=0;i<=n*2;i++){const s=Math.cos(Math.PI*i/(n*2))*w,l=long*Math.max(0,1-(s/w)**2)**sharp;q.push([x+g.ux*l+g.uz*s,z+g.uz*l-g.ux*s])}q.push([x-g.ux*1.6-g.uz*w,z-g.uz*1.6+g.ux*w]);return q}
  return {cut,spike,flower,holes,teeth,ear,beak}
}

function keep(k,m,o,r,{holes}){
  const {loose,block}=m,{P,F,box}=K,{n,s,e,w}=sides(K)
  k.using(story(['Keep','Donjon'],['Fulk Nerra, Count of Anjou, had this keep built between 1013 and 1035. It is about 37 metres high, without roof or floors; half-round buttresses climb the walls to the top.','Fulko Nerra, Graf von Anjou, ließ diesen Wohnturm zwischen 1013 und 1035 bauen. Er ist etwa 37 Meter hoch, ohne Dach und Böden; halbrunde Strebepfeiler laufen an den Mauern bis oben hinauf.']),()=>k.using({ink:OLD},()=>{
    const U0=-13,U1=11.8,V0=-5.9,V1=7.4,S=s(V1,U0,U1),E=e(U1,V0,V1),W=w(U0,V0,V1),N=n(V0,U0,U1),I=box(U0+2.7,V0+2.6,U1-2.7,V1-2.7)
    const win=[],hole=(f,u,y,wide,high,kind='rect',back)=>{const [x,z]=f.at(u);win.push([x,z,y,wide,high,kind,back,1.4])}
    // To the south: bays between five buttresses, slits in three rows and one large arch near the top.
    hole(S,S.c(-4.4),35.6,1.25,2.3,'round');for(const u of [-4.5,.9,3.6])hole(S,S.c(u),29.3,.55,1.5);for(const u of [-8.6,-3.4,1,3.5,7.4])hole(S,S.c(u),u===-8.6?22:21.8,u===1?.9:.6,1.3,'rect','dark');for(const u of [-3.6,3.8])hole(S,S.c(u),14,.35,1.4,'rect','dark')
    // To the court, the park and the forebuilding.
    hole(W,W.c(2),38.6,1.05,1.9,'round');for(const v of [-2.7,1.5])hole(W,W.c(v),32.6,.85,1.05);hole(W,W.c(3.7),31.4,.4,1.2,'rect','dark');for(const [v,y] of [[-2,20.6],[2.6,18.4],[-3.2,16]])hole(W,W.c(v),y,.32,1.1,'rect','dark')
    hole(E,E.c(-.9),33.2,.95,1.8,'round');for(const [v,y] of [[-1.2,37.6],[4.2,38],[4.4,27],[-1,24.6],[4,20.4]])hole(E,E.c(v),y,.4,1.2,'rect',y<30?'dark':undefined)
    for(const [u,y] of [[-9.6,39],[-4.6,39.6],[-7.4,33],[-3.6,33.4]])hole(N,N.c(u),y,.42,1.5)
    const top=[[...P(U0,V0),41],[...P(U0,V1),41.2],[...P(-10,V1),42.6],[...P(-2,V1),43],[...P(U1,V1),43.8],[...P(U1,1),42.9],[...P(U1,V0),43.4],[...P(0,V0),43.6],[...P(-6,V0),41.8],[...P(U0,1),40.8]]
    r.wall(box(U0,V0,U1,V1).reverse(),top,{inner:[I],foot:3,rag:.5,step:1.1,windows:win});k.using({ink:GREY,kind:RUBBLE},()=>k.solid(I,3,12))
    // Ledges on which the floors lay, inside.
    loose(GREY,PLAIN,()=>{for(const f of facesOf([...I]))for(const y of [18.6,26.4,33.6])block(f,.1,f.long-.1,y,y+.35,-.02,-.4)})
    // The thinner upper walls begin above a moulding.
    loose(GREY,PLAIN,()=>{for(const f of [S,W,E])block(f,0,f.long,38,38.22,.14);block(N,0,N.c(-1),36.2,36.4,.14);block(W,0,W.long,30.6,30.8,.1)})
    const post=(u,v,y,q=.95)=>{const [x,z]=P(u,v);k.cone(x,z,q*1.35,q*1.3,3,10.6,16);k.cone(x,z,q*1.3,q,10.6,11.4,16);k.cone(x,z,q,q*.96,11.4,y-1.4,16);k.cone(x,z,q*.96,q*.7,y-1.4,y,12)}
    for(const [u,y] of [[-12.7,41],[-6.5,42.4],[-.7,42.7],[5.4,42.9],[11.5,43.4]])post(u,7.3,y);for(const [u,v,y] of [[-12.8,-5.6,41],[-12.9,7,41],[11.7,.6,42.6],[11.6,-5.7,43],[-6.6,-5.8,41.6]])post(u,v,y,.85)
    for(const [f,y] of [[S,41],[E,41],[W,39.6]])holes(f,12.6,y);holes(N.part(N.c(-1),N.long),26,41)
    // The smaller keep against the north side, that held the stair and a chapel.
    const A=[-1,-11.7,12.4,-5.4],a=box(...A),sn=n(A[1],A[0],A[2]),se=e(A[2],A[1],A[3]),sw=w(A[0],A[1],A[3]),small=[];for(const [f,u,y,q,h,kind,back] of [[se,2.6,33.6,.8,1.6,'round'],[se,4.4,25,.4,1.2,'rect','dark'],[se,2,19.4,.4,1.2,'rect','dark'],[sn,3.4,24.6,.75,2,'round','dark'],[sn,3.7,18.6,.35,1.2,'rect','dark'],[sn,9.4,32.4,.4,1.2,'rect'],[sw,3,30.4,.4,1.2,'rect','dark']]){const [x,z]=f.at(u);small.push([x,z,y,q,h,kind,back,1.2])}
    r.wall([...a].reverse(),[[...P(-1,-11.7),35.8],[...P(12.4,-11.7),36.6],[...P(12.4,-6),36.8],[...P(-1,-6),36]],{inner:[box(1.2,-9.6,10,-5.9)],foot:2,rag:.35,step:1,windows:small});k.using({ink:GREY,kind:RUBBLE},()=>k.solid(box(1,-9.8,10.2,-5.9),3,27.6))
    for(const [u,v] of [[-.8,-11.5],[5.6,-11.6],[12.2,-11.5]]){const [x,z]=P(u,v);k.cone(x,z,1.1,1.05,2,9,14);k.cone(x,z,.8,.78,9,34.6,14);k.cone(x,z,.78,.5,34.6,35.8,12)}holes(se,10,34);holes(sn,24,34)
    // A ruined stump at the foot of the west side, with the wooden stair.
    k.using({ink:GREY},()=>r.wall([P(-15.4,4),P(-12.9,4),P(-12.9,8.6),P(-15.4,8.6)].reverse(),[[...P(-15,4),16],[...P(-13,8),17.4]],{foot:4,rag:.8}))
    loose(WOODS,WOOD,()=>{k.beam(at(P(-14.4,0),10.4),at(P(-13.6,3.8),14),.2,.3);k.beam(at(P(-15.4,0),10.4),at(P(-14.6,3.8),14),.2,.3);for(let i=0;i<9;i++)k.beam(at(P(-14.3+i*.09,i*.42+.2),10.8+i*.4),at(P(-15.3+i*.09,i*.42+.2),10.8+i*.4),.3,.07)})
  }))
  k.using(story(['Forebuilding','Vorbau'],['The way into the keep leads through this gatehouse. The long slots above the gate held the beams of a drawbridge.','Der Weg in den Wohnturm führt durch dieses Torhaus. In den langen Schlitzen über dem Tor lagen die Balken einer Zugbrücke.']),()=>{
    const q=[[-74,129],[-58.4,129.9],[-58.9,139.4],[-74.5,138.6]],f=face(q[1],q[0]),l=face(q[2],q[1]),g=face(q[0],q[3]),O=[...o.cross(f,7.1,20.6,1.6,1.8,{n:2,cross:[.5],rim:.26,panes:3}),[f.at(7.3),9.2,'round',1.8,2.8,1.6,'dark'],[f.at(5.1),16.2,'rect',.6,.9,.4,'dark'],...[6.4,8.2].map(u=>[f.at(u),13,'rect',.3,5.2,.5,'dark'])]
    k.solid([...q].reverse(),1,23,{openings:[...O,[l.at(4),18.4,'rect',.5,1,.4,'dark'],[g.at(5),19.6,'rect',.9,1.3,.4,'pane'],[l.at(5.6),11,'rect',.4,1,.4,'dark']],out:.35});loose(TRIM,PLAIN,()=>{m.arch(f,7.3,9.2,11.1,.95,.3,.08,10);for(const h of [f,l,g])block(h,-.1,h.long+.1,22.7,23.05,.22)});loose('#2a221b',PLAIN,()=>{for(const u of [4.2,10.6]){block(f,u-.05,u+.05,11,12.3,.02);block(f,u-.3,u+.3,11.7,11.8,.02)}})
    // A roof that flattens at the eaves.
    const ring=grow(q,.5),mid=grow(q,-1.4),R=[-70.2,134.4],S=[-62.6,134.9],near=c=>c[0]<-66?R:S,v=(c,y)=>at(c,y);k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4,a=near(mid[i]),b=near(mid[j]);o.up(v(ring[i],22.9),v(ring[j],22.9),v(mid[j],24.6),v(mid[i],24.6));a===b?o.up(v(mid[i],24.6),v(mid[j],24.6),v(a,28.2)):o.up(v(mid[i],24.6),v(mid[j],24.6),v(b,28.2),v(a,28.2))}k.lid(ring,22.88,[],true)});loose(LEAD,PLAIN,()=>k.beam(v(R,28.25),v(S,28.25),.26,.2))
    o.stack(-69,133,94,24,29.4,{l:1.5,w:1,style:'plain',hat:false})
    // Bridge from the outwork.
    loose(WOODS,WOOD,()=>{const a=[-64.6,121],b=[-65.6,129.2],d=1;for(const s of [-d,d]){k.beam([a[0]+s,6.9,a[1]],[b[0]+s,9,b[1]],.24,.34);k.beam([a[0]+s,8,a[1]],[b[0]+s,10.1,b[1]],.12);for(let i=0;i<=5;i++){const t=i/5,x=a[0]+(b[0]-a[0])*t+s,z=a[1]+(b[1]-a[1])*t,y=7+2.1*t;k.beam([x,y,z],[x,y+1.1,z],.1);if(i<5)k.beam([x,y,z],[x-.2,y+1.45,z+1.64],.07)}}for(let i=0;i<20;i++){const t=(i+.5)/20,z=a[1]+(b[1]-a[1])*t,x=a[0]+(b[0]-a[0])*t;k.beam([x-d,7.05+2.1*t,z],[x+d,7.05+2.1*t,z],.38,.08)}for(const [t,h] of [[.35,7.4],[.7,8.2]]){const z=a[1]+(b[1]-a[1])*t;for(const s of [-d,d])k.beam([-65+s*1.2,2.5,z],[-65+s,h,z],.24)}})
  })
  k.using({ink:'#a79d89',kind:RUBBLE},()=>k.using(story(['Barbican','Barbakane'],['Low outwork of the 15th century before the gate of the keep.','Niedriges Vorwerk des 15. Jahrhunderts vor dem Tor des Wohnturms.']),()=>{
    const q=[[-61.4,102.6],[-66,107.4],[-70,110.4],[-69.2,113.8],[-67.6,119.8],[-58.6,119.8],[-58,116.6],[-55.8,114.4],[-58.6,111.6],[-59.6,106]].reverse()
    k.solid(q,1,6.7,{top:['#b9b19e',PAVING]});r.wall([...q].reverse(),[[-61,103,7.4],[-70,110,7.7],[-69,118,7.2],[-66,120,6.9],[-63,120,6.9],[-59,118,8],[-56,114,8.1]],{inner:[grow(q,-.8)],foot:1,rag:.7,step:.9})
    loose(GREY,PLAIN,()=>{for(const f of facesOf(grow(q,.02)))block(f,0,f.long,4.9,5.2,.16)})
  }))
  loose('#d8caab',CLOTH,()=>k.lid([[-109,143.6],[-84,146.6],[-80.6,157.4],[-93,158],[-105,159]],10.12))
  // The wall around the garden south of the keep.
  k.using({ink:OLD},()=>{
    const line=(a,b,thick,top,own)=>r.line(a,b,thick,top,{rag:.35,step:1,foot:5,...own}),door=(x,z,y,wide,h,back)=>[x,z,y,wide,h,'rect',back]
    r.wall([[-95.6,158.6],[-91.6,158],[-90.4,161.4],[-94.4,162]].reverse(),[[-95,159,17],[-91,161,16.4]],{foot:6,rag:.6});line([-91.8,161],[-89.2,169.4],2,[[-91,161,16.6],[-89,169,14.8]]);line([-89.8,169.6],[-70,171.6],2,[[-89,169,14.8],[-80,170,14.6],[-70,171,16.4]],{windows:[door(-82.6,171.2,9.6,1,2.1,'dark')]});line([-70.4,171.6],[-50.6,173.8],2,[[-70,171,16.4],[-60,172,15.8],[-51,173,16.6]],{windows:[door(-63.4,173.3,9.3,1.2,2.5,'dark')]})
    loose('#4a4338',PLAIN,()=>{for(const f of [face([-89.6,170.6],[-70,172.6]),face([-70.2,172.6],[-51,174.8])])for(let u=1.2;u<f.long-1;u+=1.9)block(f,u-.14,u+.14,13.3,13.6,.03)})
    // East wall and its round tower, open and broken at the top.
    line([-54.4,158],[-43.6,158],3,[[-54,158,19.6],[-44,158,20]],{foot:3});const T=round(-40.4,158.3,4.4,24);r.wall([...T].reverse(),[[-44,158,20.4],[-40,154,20.6],[-36,158,20],[-40,163,20.8]],{inner:[round(-40.4,158.3,2.9,16)],foot:2,rag:.5,step:.9,windows:[[-36,159.4,14.6,.8,1.2,'rect','dark'],[-37.4,155,16,.7,1.1,'rect','dark'],[-38.2,162.2,10,.3,1.6,'rect','dark'],[-36,157.4,9.4,.3,1.6,'rect','dark'],[-41,154,13,.3,1.5,'rect','dark']]});k.solid(round(-40.4,158.3,3,16),2,17.4)
    loose(GREY,PLAIN,()=>{k.cone(-40.4,158.3,4.95,4.45,3,8.6,28);k.cone(-40.4,158.3,4.42,4.55,8.4,8.75,28)})
    line([-51.4,159],[-50.4,175],2.2,[[-51,159,19.8],[-51,163,17],[-50.4,175,16.8]],{foot:3});line([-50.5,174.4],[-46.8,188],2,[[-50.4,175,16.8],[-47,188,16.2]],{foot:3});line([-47,187.6],[-43.6,197.6],2,[[-47,188,16.4],[-44,197,16]],{foot:3})
    const c=[[-51.4,161],[-50.4,175],[-46.8,188]];k.using({ink:GREY},()=>{for(let i=0;i<2;i++){const f=face(c[i+1],c[i]);for(let u=.6;u<f.long-1;u+=2.3)k.solid([f.at(u,1),f.at(u+1.4,1),f.at(u+1.4,.5),f.at(u,.5)].reverse(),16.4,17.7)}})
  })
}

/** The round tower of the 15th century, the house of the governor and the walls to the west. */
function martelet(k,m,o,r,{cut,spike,teeth,holes}){
  const {loose,block}=m
  k.using(story(['Round tower','Runder Turm'],['Louis XI made the castle stronger with new towers. High prisoners were held here, among them Philippe de Commynes and Ludovico Sforza, Duke of Milan.','Ludwig XI. verstärkte die Burg mit neuen Türmen. Hier saßen hohe Gefangene ein, darunter Philippe de Commynes und Ludovico Sforza, Herzog von Mailand.']),()=>{
    const c=[-106.6,130.6],R=8.3,ring=[];for(let a=-62;a<=236;a+=14)if(a<=34||a>=238)ring.push([c[0]+Math.sin(a/57.2958)*R,c[1]-Math.cos(a/57.2958)*R]);
    // Clockwise from the south-west: the round head, the square part, the open side to the south.
    const arc_=[];for(let a=-118;a<=38;a+=12)arc_.push([c[0]+Math.sin(a/57.2958)*R,c[1]-Math.cos(a/57.2958)*R]);void ring
    const body=[...arc_,[-99.8,127.2],[-92,127.8],[-92,135.4],[-103,136],[-104,133.6],[-106.4,132],[-109,132],[-111.6,133.6],[-112.8,136.4]].reverse(),full=[...arc_,[-99.8,127.2],[-92,127.8],[-92,135.4],[-103,136],[-112.8,136.4]].reverse(),N=face([-92,127.8],[-99.8,127.2]),E=face([-92,135.4],[-92,127.8]),near=(f,u)=>f.at(u)
    const at2=(b)=>side(...c,R,b,.9).at(.45)
    k.solid(body,-3,25.4,{openings:[...o.cross(N,2.4,21.4,1.3,2.2,{n:2,cross:[.55],rim:.22}),[near(N,5.4),12.4,'rect',.8,1.1,.4,'dark'],[near(N,3),9.4,'rect',.8,1.2,.4,'dark'],[E.at(3),19,'rect',.7,1,.4,'dark'],[at2(-62),21,'rect',.6,1.2,.5,'dark'],[at2(-20),19.6,'rect',.35,2.6,.5,'dark'],[at2(20),13,'rect',.7,1,.5,'dark'],[at2(-85),13.4,'rect',.7,1,.5,'dark']]})
    const wide=grow(full,.6);k.solid(wide,25.3,27);k.solid(grow(full,-.1),26.9,28,{top:['#b5ad9b',PAVING]});for(const f of facesOf(full))if(f.n[1]<.9||f.at(0)[0]>-104)teeth(f,25.4,{h:1.5,out:.6,every:.95});loose(TRIM,PLAIN,()=>{for(const f of facesOf(wide))block(f,-.02,f.long+.02,26.85,27.1,.1)})
    for(const f of facesOf(body))if(f.long>4)holes(f,10,24,{every:3})
    // Stair turret with a cap of stone.
    const t=[-101.6,134.6];k.solid(round(...t,1.7,16),10,28.4);loose(TRIM,PLAIN,()=>k.cone(...t,1.75,1.95,28.1,28.4,16));spike(...t,1.95,28.4,33.4,{n:16,flare:.05});o.pinnacle(t[0],33.2,t[1],1,.14)
    // Low vaulted rooms that lie open where the tower broke.
    k.using({ink:OLD},()=>r.wall([[-114,136],[-103,135.6],[-103,140.8],[-115,141.4]].reverse(),[[-114,137,16.4],[-108,138,13],[-103,140,14.6]],{foot:-2,rag:1}))
  })
  // Wall between the round tower and the forebuilding, with a small door under a blind arch.
  k.using({ink:STONE},()=>{const f=face([-74.2,133.4],[-92,132.9]);k.solid([[-74.2,133.4],[-92,132.9],[-92,137],[-74.4,137.6]],3,17.6,{openings:[[f.at(5.6),8.3,'rect',.9,2.2,.6,'dark'],[f.at(14.8),14.2,'slit',.3,.9,.4,'dark']],top:[SLATES,SLATE]});o.lines(f,[[17.2,.45,.3],[15.8,.2,.14]]);loose(TRIM,PLAIN,()=>{m.arch(f,5.6,11.2,11.3,1.4,.22,.08,10);block(f,3.6,7.6,13.3,13.5,.16);block(f,3.6,3.8,8.3,13.3,.08);block(f,7.4,7.6,8.3,13.3,.08)});holes(f,9,15.4,{every:4})})
  k.using(story(['House of the governor','Haus des Gouverneurs'],['House at the court of the keep.','Haus am Hof des Wohnturms.']),()=>{
    const D=turned(-100,136.2,92.5),{P}=D,{s,e,w}=sides(D),f=s(9,0,16.4),O=[...o.cross(f,4.2,14.4,1.4,2,{n:2,cross:[.5]}),...o.cross(f,11.4,14.4,1.4,2,{n:2,cross:[.5]}),...o.cross(f,7.6,15,.8,1.1,{n:1,cross:[],panes:2}),[f.at(5.4),11.2,'rect',1.1,2.2,.4,'door'],...[8.2,11.6,14.4].flatMap(u=>o.cross(f,u,11.4,.95,1.7,{n:1,cross:[],panes:3})),[f.at(2.4),11,'rect',.5,.8,.3,'dark']]
    k.solid(D.box(0,0,16.4,9),6,17.6,{openings:[...O,[e(16.4,0,9).at(4),15,'rect',.7,1.1,.4,'dark']]});cut(D,0,16.4,[[9.35,17.4],[4.5,22.6],[-.3,17.4]]);loose(LEAD,PLAIN,()=>k.beam(at(P(0,4.5),22.65),at(P(16.4,4.5),22.65),.24,.2));o.lines(f,[[17.2,.3,.22]])
    for(const [g,mid] of [[e(16.4,0,9),4.5],[w(0,0,9),4.5]])loose(TRIM,PLAIN,()=>{for(const [a,b] of [[-.3,mid],[9.3,mid]])k.beam(o.spot(g,a,-.1,17.6),o.spot(g,b,-.1,22.9),.5,.2)});o.stack(...P(11,3.2),2.5,20,26,{l:1.5,w:.8,style:'plain',hat:false});const [x,z]=P(6.4,6.9);k.box(frame(x,z,2.5),1.3,1,19,21);k.using({ink:'#b8ae99',kind:PAVING},()=>{for(let i=0;i<5;i++)k.solid(D.box(4.6,9+i*.4,6.2,9.4+i*.4),9,11.1-i*.22)})
  })
  k.using(story(['Martelet','Martelet'],['Under this part of the castle lie dungeons cut in the rock. Ludovico Sforza was held here from 1504 to 1508.','Unter diesem Teil der Burg liegen in den Fels gehauene Verliese. Ludovico Sforza war hier von 1504 bis 1508 gefangen.']),()=>{
    // The great bastion at the west corner and the sloping wall south of it.
    k.using({ink:OLD},()=>{r.wall([...round(-114.4,139.6,4.6,24)].reverse(),[[-119,140,16.4],[-110,140,15.6]],{foot:-8,rag:.4});for(const [a,b,y,z] of [[[-112,142],[-109.6,150],16,13.6],[[-109.8,149.6],[-106.6,160],13.6,12.4]])r.line(a,b,2.4,[[...a,y],[...b,z]],{foot:-8,rag:.4,step:1})
      const f=face([-119,141],[-111,144]);loose(TRIM,PLAIN,()=>block(f,0,f.long,10.4,10.6,.1))})
    const D=turned(-107,160,188),{P}=D,{e,w,n,s}=sides(D),W=s(0,0,12),Q=n(-9.4,0,12),G=e(12,-9.4,0),O=[[Q.at(3.4),9.4,'rect',1.2,2.3,.4,'door'],...o.cross(Q,7.4,11.4,1,1.5,{n:1,cross:[]}),...o.cross(Q,3.4,12.8,.7,1,{n:1,cross:[],panes:2}),...o.cross(W,6,11,.8,1.2,{n:1,cross:[],panes:2}),...o.cross(G,3.6,12.4,.8,1.2,{n:1,cross:[],panes:2})]
    k.solid(D.box(0,-9.4,12,0),-6,15,{openings:O});cut(D,0,12,[[.35,14.8],[-5,19.8],[-9.8,14.8]]);loose(LEAD,PLAIN,()=>k.beam(at(P(0,-5),19.85),at(P(12,-5),19.85),.24,.2));for(const g of [G,w(0,-9.4,0)])loose(TRIM,PLAIN,()=>{const c=g===G?5:4.4;k.beam(o.spot(g,-.3,-.1,15),o.spot(g,c,-.1,20.1),.5,.2);k.beam(o.spot(g,9.7,-.1,15),o.spot(g,c,-.1,20.1),.5,.2)})
    const t=[-96.6,161.4];k.solid(round(...t,1.7,8,20),6,16.4,{openings:[[facesOf(round(...t,1.7,8,20))[4].at(.6),9.4,'rect',.7,1.9,.3,'door']]});spike(...t,2,16.4,19.6,{ink:SLATES,turn:20})
    k.solid(D.box(12,-3.6,18.6,0),-6,14.6);cut(D,12,18.8,[[.2,14.5],[-1.8,16.6],[-3.9,14.5]])
  })
}

/** The outer wall to the south with its beaked towers. */
function outer(k,m,o,r,{beak,holes}){
  const {loose,block}=m
  k.using(story(['Beaked towers','Schnabeltürme'],['Three almond-shaped towers guard the side where no slope protects the castle. A blunt edge towards the enemy turned stones aside.','Drei mandelförmige Türme sichern die Seite, die kein Steilhang schützt. Eine stumpfe Kante zum Feind hin ließ Geschosse abprallen.']),()=>k.using({ink:OLD},()=>{
    const wall=(a,b,y,z,own)=>r.line(a,b,2.2,[[...a,y],[...b,z]],{foot:-9,rag:.35,step:1,...own})
    wall([-109.4,176],[-106.4,181.4],14,13);wall([-107,180.8],[-94,188.4],13,13);wall([-88,190.6],[-70,195.4],13,13.6,{windows:[[-73,195.8,8.2,1.2,2.4,'round','dark']]});wall([-63,196.6],[-46,197.6],13.6,13.8);wall([-39.4,197.2],[-18,192.4],11.4,10.6);wall([-18.6,192.6],[4,183.6],10.6,10.4);wall([4.4,183],[4.6,170],9.4,7.6)
    for(const [a,b] of [[[-107,181.9],[-94,189.5]],[[-63,197.7],[-46,198.7]],[[-38,198],[-18,193.5]],[[-18,193.5],[3,185]]]){const f=face(a,b);holes(f,0,10,{every:3.4})}
    // [middle of the back, half width, length, top]
    for(const [x,z,w,l,b,y] of [[-90.4,191,4.2,6.4,192,17.6],[-66.4,196.4,4.4,7.6,190,17.2],[-43,198.2,4.1,8.6,184,17.4]]){
      const q=beak(x,z,w,l,b),i=beak(x,z,w-1.5,l-1.7,b),slits=[[b-55,7],[b+55,7],[b-30,1],[b+30,2],[b-55,-1]].map(([a,h])=>[x+Math.sin(a/57.2958)*l*.8,z-Math.cos(a/57.2958)*l*.8,h,.22,1.9,'rect','dark',.5])
      r.wall(q,[[x,z-1.6,y-1],[x+Math.sin(b/57.3)*l,z-Math.cos(b/57.3)*l,y],[x-w,z,y-.6],[x+w,z,y-.4]],{inner:[i],foot:-10,rag:.5,step:.8,windows:slits});k.solid(grow(i,.2),-10,y-4.4,{top:['#6f7a4e',CLOTH]});const s=beak(x,z,w+.5,l+.7,b);k.solid(s,-10,-3.6);loose(GREY,PLAIN,()=>{for(const f of facesOf(k.lengthOf(q)?[...q].reverse():q))void f})
    }
    // Slim round towers between them.
    for(const [x,z,R,y] of [[-77.4,194.4,1.9,15],[-56,198,1.8,14.6],[-18.4,193.4,1.9,11.4],[4.8,182,2.5,11.6]]){r.wall([...round(x,z,R,18)].reverse(),y,{inner:[round(x,z,R-.7,12)],foot:-9,rag:.3,step:.7});k.solid(round(x,z,R-.6,12),-9,y-1.2);loose(GREY,PLAIN,()=>k.cone(x,z,R+.5,R+.03,-9,-3,18))}
    // The postern: slots of its drawbridge and the pier that carried the bridge.
    const f=face([-75,195.2],[-70.4,196.4]);loose('#2a221b',PLAIN,()=>{for(const u of [.9,3.1])block(f,u-.1,u+.1,10.6,13,.05)});loose(TRIM,PLAIN,()=>m.arch(f,2.1,8.2,10,.65,.25,.1,8));k.solid([[-75.6,199.4],[-73.2,199.8],[-73.6,202.4],[-76,202]].reverse(),-9,3.6)
  }))
}

function lodge(k,m,o,{cut,spike,flower,teeth,ear}){
  const {loose,block}=m,{P,box,bear}=L,{n,s,e,w}=sides(L)
  k.using(story(['Old lodge','Altes Wohnhaus'],['Louis I of Anjou built the first lodge late in the 14th century. Its towers and battlements still look warlike. Charles VII often stayed here in the 1440s with Agnès Sorel.','Ludwig I. von Anjou baute das erste Wohnhaus Ende des 14. Jahrhunderts. Türme und Zinnen sehen noch wehrhaft aus. In den 1440er Jahren war Karl VII. mit Agnès Sorel oft hier.']),()=>{
    const U=[-13.4,11],A=-6.2,B=6.6,f=n(A,...U),c=s(B,...U),g=e(U[1],A,B),O=[],turrets=[2.9,-4.7,-13.2]
    for(const u of [7.4,-1.1,-8.2]){O.push(...o.cross(f,f.c(u),6.3,1.75,4,{n:2,cross:[.36,.7],panes:5,rim:.2}));if(u<7)O.push([f.at(f.c(u)),2.7,'round',1.7,1.9,.6,'pane'])}O.push([f.at(f.c(7.4)),2.8,'rect',.6,1,.4,'dark']);const front=O.length
    for(const [u,y,h,q,l] of [[6,4.2,4.4,1.7,2],[-1.6,4.2,4.2,1.5,2],[-6.4,2.9,2.2,1,1]])O.push(...o.cross(c,c.c(u),y,q,h,{n:l,cross:l>1?[.36,.7]:[.5],panes:4,rim:.2}));O.push([c.at(c.c(-7)),1,'rect',1.1,1.2,.4,'dark'])
    O.push([g.at(g.c(2.4)),3.1,'pointed',1.8,3.4,.6,'door'])
    k.solid(box(U[0],A+1,U[1],B),-7,9.6,{openings:O.slice(front)});k.solid(box(U[0],A,U[1],A+1.2),-7,11.2,{openings:O.slice(0,front)})
    // The walk above the valley, on small stones, with battlements.
    teeth(f,11.3,{h:.7,out:.4,every:.62});k.solid(box(U[0],A-.45,U[1],A+.6),11.2,11.7);k.parapet([P(U[1],A-.45),P(U[0],A-.45)],11.6,{closed:false,thick:.35,breast:.5,high:.75,merlon:.95,gap:.75,loops:false})
    o.lines(f,[[5.9,.25,.18]]);o.lines(c,[[9.2,.4,.32],[3.5,.26,.2]]);o.lines(g,[[8.4,.24,.18],[2.7,.3,.2]])
    for(const u of turrets){const [x,z]=P(u,A);k.cone(x,z,1.42,1.36,-7,5.9,20);loose(TRIM,PLAIN,()=>{k.cone(x,z,1.45,1.55,5.8,6.15,20);k.cone(x,z,1.4,1.62,11,11.4,20)});k.solid(drum(x,z,1.36,[[bear(0),.8]],20),5.9,11.2,{openings:[[side(x,z,1.36,bear(0),.8).at(.4),6.9,'rect',.4,.8,.4,'dark']]});ear(x,z,1.32,[11.2,15.4,16.1,19],{stem:false,openings:[[bear(20),13,.5,.95],[bear(-60),13.6,.4,.8]]})}
    ear(...P(10.6,A+.2),1.15,[10.2,15,15.7,18.2],{openings:[[bear(60),11.6,.6,1.1],[bear(-20),11.6,.6,1.1]]});ear(...P(10.4,B-.2),1.55,[8.4,14.8,15.6,18],{openings:[[bear(130),10.8,.7,1.4]]});ear(...P(-12.8,B-.1),1.4,[4,13.4,14,17],{stem:false,openings:[[bear(180),9.4,.5,1]]});{const [x,z]=P(-12.8,B-.1);k.cone(x,z,1.5,1.4,-1,4.1,18)}
    cut(L,U[0],U[1]-.6,[[B+.4,9.5],[.2,19.2],[A+.9,11.6]]);loose(LEAD,PLAIN,()=>k.beam(at(P(U[0],.2),19.25),at(P(U[1],.2),19.25),.26,.2))
    m.steps(g,9.4,20.4,{n:9,mid:g.c(.2),half:5.7,thick:.7,out:0});k.solid(box(U[1]-.7,A+1.2,U[1],B-1.4),9.4,10.4)
    for(const v of [-.35,.75])loose(STONE,PLAIN,()=>{const [x,z]=P(10.6,v);k.cone(x,z,.44,.42,20,22.2,8);k.cone(x,z,.6,.6,22.2,22.5,8);k.cone(x,z,.42,.4,22.5,22.9,8)})
    // Door to the south under a curved gable, corner buttresses and steps with dogs.
    loose(TRIM,PLAIN,()=>{const u=g.c(2.4);m.arch(g,u,4.4,5.3,1.05,.2,.16,10);k.beam(o.spot(g,u-.9,.1,5.9),o.spot(g,u,.1,7.2),.2,.16);k.beam(o.spot(g,u+.9,.1,5.9),o.spot(g,u,.1,7.2),.2,.16);block(g,u-.35,u+.35,5.5,6.2,.08)});{const [x,z]=g.at(g.c(2.4),.1);flower(x,7.2,z,.7)}
    k.using({ink:STONE},()=>{for(const [h,u] of [[g,.9],[g,g.long-.7],[c,.9],[c,c.long-1],[c,c.c(1.8)],[f,.8]])m.buttress(h,u,.95,-3,u===c.c(1.8)?6.6:6.2,{out:.75,low:1.15,cap:1.3})})
    k.using({ink:'#cfc6b2',kind:PAVING},()=>{k.solid(box(11,-.6,14,4),-1,3);for(let i=0;i<7;i++)k.solid(box(11.2,-.6-(i+1)*.42,13.9,-.6-i*.42),-1,2.8-i*.2);for(let i=0;i<4;i++)k.solid(box(11.2-(i<9?0:0),-4-(i+1)*.5,15.2+i*.3,-3.4),-1,1.3-i*.2)});loose(TRIM,PLAIN,()=>{const F1=L.F(14.1,4,14.1,-5);block(F1,0,4.6,2.6,3.5,.3,-.1);block(F1,4.6,7,1.4,2.7,.3,-.1);block(F1,7,9,.6,1.8,.3,-.1);for(const [u,y] of [[4,3.5],[6.5,2.7],[8.6,1.8]]){const [x,z]=F1.at(u,.12);k.cone(x,z,.2,.13,y,y+.5,7);k.cone(x,z,.13,.09,y+.45,y+.75,6)}})
    // Chimneys on the roof and the stair turret between the two lodges.
    for(const [u,v] of [[.8,-2],[7,2.2]])o.stack(...P(u,v),84,15,v<0?21.4:20.4,{l:1.4,w:.85,style:'plain',hat:false})
    const q=P(-14.6,.4);k.solid(round(...q,1.15,8,bear(22.5)),8,21.4,{openings:[[facesOf(round(...q,1.15,8,bear(22.5)))[2].at(.4),19.6,'rect',.4,.8,.3,'dark']]});loose(TRIM,PLAIN,()=>k.cone(...q,1.2,1.4,21.1,21.4,12));spike(...q,1.45,21.4,24.4,{ink:SLATES});m.finial(q[0],24.2,q[1],3)
  })
  k.using(story(['New lodge','Neues Wohnhaus'],['Charles VIII and Louis XII lengthened the house around 1500, with large windows and Flamboyant dormers. Here lies the oratory of Anne of Brittany.','Karl VIII. und Ludwig XII. verlängerten das Haus um 1500, mit großen Fenstern und Gauben im Flamboyantstil. Hier liegt das Oratorium der Anne de Bretagne.']),()=>{
    const U=[-38,-13.4],A=-5.7,B=4.9,f=n(A,...U),c=s(B,...U),O=[]
    for(const u of [-18.9,-27,-34.9]){O.push(...o.cross(f,f.c(u),5.9,1.85,3,{n:2,cross:[.52],panes:4}),...o.cross(f,f.c(u),2.1,1.75,2.9,{n:2,cross:[.52],panes:4}));loose(TRIM,PLAIN,()=>{m.balustrade(f,f.c(u)-.95,f.c(u)+.95,5.9,{h:.6,every:9,step:.3,out:.05})})}O.push([f.at(f.c(-14.6)),2.8,'rect',.8,1.6,.4,'dark'],[f.at(f.c(-23)),3.4,'rect',.5,.9,.4,'dark'])
    for(const u of [-30,-23])O.push(...o.cross(c,c.c(u),2,1,1.6,{n:1,cross:[],panes:3}));O.push([c.at(c.c(-17)),1,'rect',1.2,2.2,.4,'door'])
    k.solid(box(U[0],A,U[1],B),-18,9.3,{openings:O});o.lines(f,[[5.4,.26,.2],[9.6,.3,.42]]);o.lines(c,[[5.2,.24,.18],[9,.35,.32]]);m.frieze(f,.2,f.long-.2,9.5,{every:.82,drop:.55,out:.18,top:.2});m.frieze(c,.2,c.long-.2,8.9,{every:.82,drop:.5,out:.14,top:.2})
    cut(L,U[0],U[1],[[B+.4,8.9],[-.4,17.3],[A-.35,9.7]]);loose(LEAD,PLAIN,()=>k.beam(at(P(U[0],-.4),17.35),at(P(U[1],-.4),17.35),.26,.2))
    for(const u of [-18.9,-27,-34.9]){const [x,z]=P(u,A);o.lucarne(x,z,bear(0),9.6,{w:2.6,h:4.4,rows:[[1.6,2.6]],wide:1.65,crest:3.4,deep:4,cross:[.5]});flower(...o.spot(f,f.c(u),-.1,17),.9)
      const G=f.part(f.c(u)-1.05,f.c(u)+1.05,-.12);m.gable(G,14.2,17,{thick:.3,copeWide:.2})
      // Tracery and leaves of the gable.
      loose(TRIM,PLAIN,()=>{const p=(a,y)=>o.spot(f,f.c(u)+a,.06,y);m.arch(f,f.c(u),14.75,14.8,.5,.12,.1,8);for(const s of [-1,1])for(let i=0;i<5;i++){const q=p(s*(1.05-i*.2),14.6+i*.42);k.cone(q[0],q[2],.14,.06,q[1],q[1]+.3,5)}})}
    for(const [u,v,y] of [[-23.4,-1.6,21.2],[-32.8,-1.6,21.4],[-37.4,-.4,21.2],[-20,1.6,19.6]])o.stack(...P(u,v),84,13.4,y,{l:u===-23.4?1.8:1.2,w:.9,style:'plain',hat:false})
    m.gable(w(-38,A,B),9.2,17.6,{thick:.6,mid:w(-38,A,B).c(-.4)})
    // The end above the town, with a terrace on top, set askew on the rampart.
    const q=[P(-38.1,A),P(-44.6,A),P(-43.6,-1.4),P(-38.1,3.2)],h=n(A,-44.6,-38);k.solid([...q].reverse(),-19,11,{openings:[...o.cross(h,h.c(-40.4),6,1.7,3.2,{n:2,cross:[.5],panes:4}),...o.cross(h,h.c(-40.4),2.1,1.6,2.8,{n:2,cross:[.5],panes:4})],top:['#b9b19f',PAVING]});for(const g of facesOf([...q].reverse())){o.lines(g,[[10.7,.35,.3],[5.4,.24,.18]]);m.balustrade(g,0,g.long,11,{h:.95,every:2.4,step:.34,out:.1})}k.using({ink:STONE},()=>{m.buttress(h,.6,1.2,-18,7,{out:1,low:2.2,cap:1.6});m.buttress(face(q[1],q[2]),2,1.2,-18,5,{out:.9,low:2,cap:1.4})});for(const u of [-39.2,-40.6])o.stack(...P(u,1),84,10,13.6,{l:1.1,w:.8,style:'plain',hat:false})
    // Open stair on the side to the court, three storeys of arches.
    const t=P(-37,5.4),z8=round(...t,2.6,8,bear(22.5)),open=[];for(const g of facesOf(z8)){const b=((g.turn+90-bear(180))%360+540)%360-180;for(const [y,hh] of [[1.1,2.9],[5,2.3],[8.3,2]])if(Math.abs(b)<100){open.push([g.at(g.long/2),y,'round',1.35,hh,1.1,'dark']);loose(TRIM,PLAIN,()=>m.arch(g,g.long/2,y,y+hh-.68,.68,.16,.08,8));if(y>2)m.balustrade(g,.2,g.long-.2,y,{h:.75,every:9,step:.28,out:.02})}o.lines(g,[[4.3,.3,.22],[7.6,.3,.22],[10.8,.35,.3]]);m.balustrade(g,0,g.long,11.1,{h:.8,every:9,step:.3,out:.1})}k.solid(z8,-2,11.1,{openings:open,top:['#b9b19f',PAVING]})
    const v=P(-39.6,3.4);k.solid(round(...v,1.4,8,bear(22.5)),6,14.2);for(const g of facesOf(round(...v,1.4,8,bear(22.5)))){o.lines(g,[[13.9,.3,.24]]);m.balustrade(g,0,g.long,14.2,{h:.7,every:9,step:.3,out:.06})}
  })
  k.using(story(['Agnès Sorel tower','Agnès-Sorel-Turm'],['Round watch tower beside the lodge, named after the mistress of Charles VII.','Runder Wachtturm neben dem Wohnhaus, benannt nach der Geliebten Karls VII.']),()=>{
    const [x,z]=[106.2,-148.7],R=3.5,W=[[95,12.6],[45,12.6],[95,7.6],[50,8],[90,3],[60,2.8],[200,10]]
    k.cone(x,z,R+.9,R,-15,-1,32);k.solid(drum(x,z,R,W.slice(0,7).map(([b])=>[b,1]).filter(([b],i,a)=>a.findIndex(q=>Math.abs(q[0]-b)<18)===i),32),-1.2,15,{openings:W.map(([b,y])=>[[x+Math.sin(b/57.3)*R,z-Math.cos(b/57.3)*R],y,'rect',.6,1.3,.4,'dark'])});loose(TRIM,PLAIN,()=>k.cone(x,z,R+.05,R+.3,14.5,15,32));o.bell(x,z,[[R+.4,14.9],[R*.82,16.6],[.06,23.4]],{n:32});m.finial(x,23.2,z,3.2)
    // The flue that climbs the outside, and a small turret on the other side.
    const f=side(x,z,R,150,2);k.solid([f.at(0,.7),f.at(1.5,.7),f.at(1.5,-1),f.at(0,-1)].reverse(),4.4,14);k.solid([f.at(.1,.5),f.at(1.4,.5),f.at(1.4,-.9),f.at(.1,-.9)].reverse(),14,20.8);loose(TRIM,PLAIN,()=>{block(f,0,1.5,20.5,20.85,.65,-1.05);k.cone(...f.at(.75,.1),.2,.7,3,4.4,8)});const t=side(x,z,R,285,1).at(.5);k.solid(round(...t,.95,12),8.4,13.4);k.cone(...t,.2,.95,7.2,8.4,12);spike(...t,1.05,13.4,15.2,{n:12,ink:SLATES})
    const q=[[98.8,-152],[103.8,-151.4],[104.2,-146.8],[99.2,-147.4]],g=face(q[3],q[2]);k.solid([...q].reverse(),-6,5.8,{openings:[[g.at(1.2),3,'slit',.2,1.2,.3,'dark'],[g.at(3.6),2.6,'rect',.6,1.2,.3,'pane']]});o.hip([q[0],q[1],q[2],q[3]].map(p=>p),[98.8,-149.7],[104,-149.1],5.8,8.6,{gables:[1,1],ink:'#6a6459'})
  })
  // Terrace above the town on high walls, and the rampart under the north end.
  k.using({ink:OLD},()=>{
    const q=[[94.6,-181],[110,-183.4],[113,-172],[112.4,-166],[109.4,-160],[113,-155.6],[112.6,-150],[110,-146],[104,-141],[98,-146]].reverse();k.solid(q,-19,-.8,{out:.9,top:['#cdbf9f',CLOTH]});for(const f of facesOf(q))if(f.n[0]>.15||f.n[1]<-.5){loose(OLD,ASHLAR,()=>block(f,0,f.long,-.9,.15,0,-.45));loose(TRIM,PLAIN,()=>block(f,0,f.long,.15,.3,.08,-.53))}
    k.solid([[66,-190],[70,-196.6],[82,-203.4],[94,-207.6],[95,-203],[84,-194]].reverse(),-21,-6,{out:.8});k.solid([[66,-189],[71,-195],[83,-201.4],[87,-203],[86,-193],[76,-188]].reverse(),-12,1,{top:['#8b8a62',CLOTH]});const f=face([87,-203.2],[71,-195.2]);loose(OLD,ASHLAR,()=>block(f,0,f.long,.9,1.9,0,-.5));k.solid([[94,-207.6],[109,-207],[110,-202.6],[94.4,-203]].reverse(),-21,-8)
  })
}

function church(k,m,o,{spike,cut,flower,holes}){
  const {loose,block}=m,{P,box,bear}=C,{n,s,e,w}=sides(C),turn=bear(0),PALE='#e4dcc9'
  const lamp=(f,u,y,wide,h,own)=>{loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-wide/2,wide/2+.12,.26,.08,8));return [f.at(u),y,'round',wide,h,.5,own||'pane']}
  const square=(x,z,r)=>round(x,z,r,4,turn+45)
  k.using(story(['Saint-Ours','Saint-Ours'],['The old castle church, now a parish church, holds the tomb of Agnès Sorel. Between its two towers stand two hollow pyramids of stone, a roof hardly seen anywhere else.','Die alte Burgkirche, heute Pfarrkirche, birgt das Grab der Agnès Sorel. Zwischen den beiden Türmen stehen zwei hohle Pyramiden aus Stein, ein Dach, wie es kaum irgendwo sonst zu sehen ist.']),()=>{
    // Porch with the great round door.
    const W=w(-15.8,-6,5.6),porch=box(-15.8,-6,-4.6,5.6);k.solid(porch,-1,13.6,{openings:[[W.at(5.8),3,'round',3,5.2,2.4,'dark'],[W.at(5.8),9.6,'round',.9,.95,.4,'pane']],top:[SLATES,SLATE]});loose(TRIM,PLAIN,()=>{for(const [r,t] of [[1.5,.35],[1.95,.3],[2.35,.3]])m.arch(W,5.8,3,6.7,r,t,.3-r*.08,14);m.arch(W,5.8,9.9,10.1,.5,.2,.1,14,0,360);for(const f of [W,n(-6,-15.8,-4.6),s(5.6,-15.8,-4.6)])block(f,-.1,f.long+.1,13.4,13.75,.2);for(const u of [3.6,8])block(W,u-.3,u+.3,3,6.7,.25)});m.buttress(W,1,1.6,-1,7.4,{out:1.3,low:1.4,cap:1.2});m.buttress(W,10.6,1.6,-1,7.4,{out:1.3,low:1.4,cap:1.2});for(const f of [n(-6,-15.8,-4.6),s(5.6,-15.8,-4.6)])for(const u of [4,8])m.buttress(f,u,1,-1,11,{out:.6,low:.7,cap:.8})
    // West tower: flat supports, eight sides above, a pointed roof of stone.
    const [tx,tz]=P(0,0),H=5.1;k.solid(square(tx,tz,H*1.4142),-1,20.6);for(const f of [n(-H,-H,H),s(H,-H,H),w(-H,-H,H),e(H,-H,H)])k.using({ink:STONE},()=>{for(let i=0;i<4;i++){const u=.7+i*(f.long-1.4)/3;block(f,u-.55,u+.55,-1,19+i%2,.75,-.1,.9)}});k.solid(square(tx,tz,4.4*1.4142),20.6,22.4)
    const eight=round(tx,tz,5.1,8,turn+22.5),O=[];for(const f of facesOf(eight)){O.push(lamp(f,f.long/2,23.6,1.15,3.3,'dark'));loose(TRIM,PLAIN,()=>{m.arch(f,f.long/2,23,25.6,1.15,.26,.14,8);block(f,0,f.long,27.7,28,.25);for(let i=0;i<4;i++)block(f,.4+i*.9,.65+i*.9,27.3,27.7,.2);for(const u of [.1,f.long-.1])block(f,u-.18,u+.18,20.6,27.4,.16)})}k.solid(eight,20.4,28,{openings:O});spike(tx,tz,5.35,28,41.4,{turn:turn+22.5});for(let i=0;i<4;i++){const a=(turn+45+i*90)/57.2958;k.cone(tx+Math.sin(a)*5.6,tz-Math.cos(a)*5.6,1.1,.1,20.6,24.4,8)}m.finial(tx,41.2,tz,2.2)
    // Nave under two pyramids.
    const N=n(-5.2,5,23.4),S=s(5.2,5,23.4),Q=[];for(const f of [N,S]){for(const u of [2.3,5.4,11.6,14.8])Q.push(lamp(f,u,11,1.1,3));loose(TRIM,PLAIN,()=>{for(const u of [2.3,5.4,11.6,14.8])m.arch(f,u,10.4,13.2,1,.18,.12,8);block(f,0,f.long,16.2,16.5,.25)});m.buttress(f,8.5,2.2,3,15,{out:.7,low:.8,cap:1})}k.solid(box(4.6,-5.2,23.6,5.2),-1,16.4,{openings:Q,top:[SCALE,SLATE]})
    for(const u of [9.2,18.2])spike(...P(u,0),4.9,16.3,27.6,{turn:turn+22.5,flare:.08})
    // Aisles.
    const a=n(-10,4,20.5),b=s(9.6,5,23),wn=[];for(const u of [3,7.4,12])wn.push(lamp(a,u,4.6,.9,2.4));for(const u of [2.6,6.2,10.2,14.4])wn.push(lamp(b,u,4.4,.95,2.8));k.solid(box(4,-10,20.5,-5.1),-1,8.4,{openings:wn.slice(0,3)});cut(C,4,20.5,[[-5.1,11.4],[-10.4,8.2]],{ends:0});k.solid(box(5,5.1,23,9.6),-1,8.2,{openings:wn.slice(3)});cut(C,5,23,[[10,8],[5.1,10.6]],{ends:0});for(const f of [a,b]){loose(TRIM,PLAIN,()=>{block(f,0,f.long,7.9,8.2,.3);for(let u=.4;u<f.long;u+=.75)block(f,u,u+.28,7.5,7.9,.24)});for(const u of [.6,4.6,8.2,12.4])if(u<f.long-1)m.buttress(f,u,.8,-1,6.6,{out:.5,low:.55,cap:.6})}
    // Transept with round windows, and stair turrets with caps of stone.
    const A=-13,B=12.4;k.solid(box(23.4,A,33.4,B),-6,14.6,{openings:[[s(B,23.4,33.4).at(4.4),10.4,'round',1.9,2,.5,'pane'],lamp(n(A,23.4,33.4),5,6.4,1.4,4.6)]});loose(TRIM,PLAIN,()=>{m.arch(s(B,23.4,33.4),4.4,11.4,11.4,1.05,.26,.12,16,0,360);for(const f of [n(A,23.4,33.4),s(B,23.4,33.4),e(33.4,A,B),w(23.4,A,B)]){block(f,0,f.long,14.2,14.6,.3);for(let u=.4;u<f.long;u+=.8)block(f,u,u+.3,13.7,14.2,.24)}})
    o.hip([P(33.4,A),P(33.4,B),P(23.4,B),P(23.4,A)],P(28.4,A),P(28.4,B),14.6,18.6,{gables:[1,1]});for(const g of [n(A,23.4,33.4),s(B,23.4,33.4)])m.gable(g,14.5,18.9,{thick:.7})
    for(const [u,v,r,y,top] of [[22.6,12,1.75,16.6,20.4],[22.6,5.6,1.5,20,23.6],[22.6,-12.4,1.6,15.6,19]]){const [x,z]=P(u,v);k.solid(drum(x,z,r,[],20),-1,y);loose(TRIM,PLAIN,()=>k.cone(x,z,r,r+.18,y-.3,y,20));spike(x,z,r+.22,y,top,{n:20,flare:.04})}
    // Tower over the crossing: two windows to each side between tall shafts, small turrets at its corners.
    const [cx,cz]=P(28.4,0),J=4.7,sq=square(cx,cz,J*1.4142),op=[];for(const f of facesOf(sq)){for(const u of [2.55,f.long-2.55]){op.push(lamp(f,u,20.6,1.45,4.9,'dark'));loose(TRIM,PLAIN,()=>{m.arch(f,u,20.2,24.8,1.2,.2,.16,8);m.arch(f,u,20.2,24.8,1.5,.18,.1,8)})}loose(TRIM,PLAIN,()=>{for(const u of [.15,.85,f.long/2,f.long-.85,f.long-.15]){const [x,z]=f.at(u,.1);k.cone(x,z,.26,.26,15,27,8);k.cone(x,z,.26,.42,27,27.6,8)}block(f,-.2,f.long+.2,27.6,28.1,.4);block(f,0,f.long,19.4,19.7,.25);for(let u=.6;u<f.long;u+=.8)block(f,u,u+.3,19,19.4,.2)})}k.solid(sq,8,28,{openings:op})
    spike(cx,cz,5.4,28,41.6,{turn:turn+22.5});flower(cx,41.5,cz,.9);m.finial(cx,42.3,cz,1.6);for(let i=0;i<4;i++){const q=(turn+45+i*90)/57.2958,x=cx+Math.sin(q)*5.7,z=cz-Math.cos(q)*5.7;k.solid(round(x,z,1.15,8,turn+22.5),27.9,31,{openings:facesOf(round(x,z,1.15,8,turn+22.5)).map(f=>[f.at(f.long/2),28.7,'round',.42,1.6,.3,'dark'])});spike(x,z,1.35,31,33.6,{turn:turn+22.5})}
    // Choir with three round ends.
    for(const [v,r,u,y,top] of [[0,4.7,37,13.4,17],[-8.4,3.1,33.6,12,14.8],[8.2,3.2,33.6,12,14.8]]){
      if(!v)k.solid(box(33.2,-4.7,37,4.7),-10,y);const [x,z]=P(u,v),bs=[40,90,140].map(b=>bear(b)),fl=bs.map(b=>[b,1.7]);k.solid(drum(x,z,r,fl,30),-10,y,{openings:bs.map(b=>[side(x,z,r,b,1.7).at(.85),v?6.6:6,'round',v?.95:1.2,v?3.2:4.2,.45,'pane'])})
      loose(TRIM,PLAIN,()=>{for(const b of bs)m.arch(side(x,z,r+.02,b,1.7),.85,v?6.6:6,v?9.3:9.6,v?.6:.75,.24,.08,8);k.cone(x,z,r+.1,r+.35,y-.3,y,30);k.cone(x,z,r+.12,r+.05,4.8,5.2,30);for(let i=0;i<14;i++){const b=(bear(0)+i*13)/57.2958;k.box(frame(x+Math.sin(b)*(r+.12),z-Math.cos(b)*(r+.12),b*57.2958),.34,.28,y-.75,y-.3)}for(const b of [15,65,115,165]){const q=bear(b)/57.2958;k.cone(x+Math.sin(q)*(r+.02),z-Math.cos(q)*(r+.02),.26,.24,-3,y-.4,8)}})
      k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,r+.5,.1,y,top,30))
    }
    o.hip([P(33.2,5.1),P(37,5.1),P(37,-5.1),P(33.2,-5.1)].reverse(),P(33.2,0),P(37,0),13.4,17,{gables:[1,1],over:.05})
    // Low range to the garden, white, with a door under a round moulding.
    const g=s(17.6,22.8,38.4),h=e(38.4,11,17.6),l=w(22.8,9.6,17.6),R=[lamp(g,2.6,4,.9,3.4),[g.at(6.6),2.4,'rect',1.1,2.5,.4,'door'],[g.at(12.4),4.6,'round',1.3,3,.5,'stone'],[h.at(3.3),3.6,'pointed',1.2,4.2,.5,'pane']];k.using({ink:PALE},()=>k.solid(box(22.8,9.6,38.4,17.6),-6,9,{openings:R,top:[SLATES,SLATE]}));loose(TRIM,PLAIN,()=>{m.arch(g,6.6,5.2,5.6,1.3,.26,.16,12);m.arch(g,6.6,5,5.6,.8,.3,.06,10);for(const f of [g,h,l]){block(f,-.1,f.long+.1,8.8,9.15,.36);for(let u=.4;u<f.long;u+=.72)block(f,u,u+.32,8.35,8.8,.28)}});k.using({ink:PALE},()=>{for(const [f,u] of [[g,.6],[g,4.6],[g,9.8],[g,15],[h,.6],[h,6]])m.buttress(f,u,1,-6,6.8,{out:.55,low:.6,cap:.6})})
    for(const f of [s(B,23.4,33.4),n(-6,-15.8,-4.6)])holes(f,10,13.4)
    // Low houses against the north side.
    const q=n(-15,14.4,22);k.solid(box(13,-14.8,22,-9.9),-1,7.4,{openings:[...o.cross(q,3,3.8,1,1.5,{n:1,cross:[]})]});cut(C,13,22,[[-9.9,11],[-15.2,7.2]],{ends:PALE})
  })
}

/** The Royal Gate to the town. */
function gate(k,m,o,{teeth}){
  const {loose,block}=m
  k.using(story(['Royal Gate','Königstor'],['Main gate of the walled castle town, with two round towers and long slots for the beams of its drawbridges.','Haupttor der ummauerten Burgstadt, mit zwei runden Türmen und langen Schlitzen für die Balken der Zugbrücken.']),()=>{
    const a=[-40.2,-79.6],b=[-31.6,-88.6],f=face([-34.6,-90.4],[-43.2,-81.4]).part(0,12.45,-1.1),L_=f.long,c=L_/2,body=[f.at(0),f.at(L_),[-41,-76.4],[-33.6,-77.4],[-28.4,-77.6],[-22.8,-84],[-28.6,-90]],Y=7.4
    k.solid([...body].reverse(),-15,Y,{openings:[[f.at(c+.2),-7,'round',2.6,4.2,3.4,'dark'],[f.at(c-2.6),-7,'rect',.8,2.2,.6,'dark'],...o.cross(f,c-1.4,3.6,1.5,1.7,{n:2,cross:[.5]}),...[c-2.2,c-1.1,c+1.3].map(u=>[f.at(u),-2.4,'rect',.26,4.6,.5,'dark'])]});loose(TRIM,PLAIN,()=>{m.arch(f,c+.2,-7,-4.1,1.4,.3,.12,12);block(f,c-1.6,c+2,-2.6,-2.4,.12)})
    for(const [[x,z],bs] of [[a,[250,300,345]],[b,[300,345,30]]]){const wide=y=>y<5?5.5-(y+9)*.107:4;k.cone(x,z,wide(-15),4,-15,5,36);k.solid(round(x,z,4,36),4.9,Y);const hole=(q,y,w,h)=>loose('#2a221b',PLAIN,()=>{const g=side(x,z,wide(y),q,w);block(g,0,w,y,y+h,.04,-.3)});bs.forEach((q,i)=>hole(q,i%2?1.6:4.6,.6,.9));for(const q of bs)hole(q-14,-5,.24,1.3)}
    // One crown runs around towers and front.
    const hull=[...round(...a,4,36).filter(([x,z])=>x<-39.4&&z>-83.4||z>-77&&x<-39),];void hull
    for(const [[x,z],from,to] of [[a,170,400],[b,280,470]]){const r=[];for(let q=from;q<=to;q+=12)r.push([x+Math.sin(q/57.2958)*4,z-Math.cos(q/57.2958)*4]);r.reverse();for(let i=0;i<r.length-1;i++)teeth(face(r[i],r[i+1]),Y+.6,{h:1.6,out:.7,every:.84});k.solid(round(x,z,4.7,36),Y+.5,Y+3,{top:['#a9a08d',PAVING]});loose(TRIM,PLAIN,()=>k.cone(x,z,4.72,4.85,Y+2.5,Y+2.8,36));k.cone(x,z,4,4,Y-.1,Y+.6,32)}
    teeth(f,Y+.6,{h:1.6,out:.7,every:.84});k.solid([...grow(body,.7)].reverse(),Y+.4,Y+2.9,{top:['#a9a08d',PAVING]});loose(TRIM,PLAIN,()=>block(f,0,L_,Y+2.4,Y+2.7,.85));k.solid([...body].reverse(),Y-.1,Y+.5)
    const back=face([-41,-76.6],[-33.6,-77.6]);loose('#2a221b',PLAIN,()=>block(back,3,5.6,-5,-1.4,.03));loose(TRIM,PLAIN,()=>m.arch(back,4.3,-5,-1.6,1.4,.3,.1))
    loose('#c9bda2',PAVING,()=>k.lid([[-47,-90],[-41,-97],[-34.8,-85.6],[-37.4,-83.4]],-6.85));
    // The stair along the wall beside the gate.
    k.using({ink:GREY},()=>k.solid([[-26,-93],[-19,-88],[-22,-84],[-28,-89]].reverse(),-15,3.4))
  })
}

/** The walls around the rock: [outer edge at their foot, foot, inner edge above, top]. */
function rim(k){
  const W=[[41,-186,48,-184,2.4],[30,-175,38,-172,2.4],[21,-165,29,-161,2.6],[11,-155,19,-151,2.8],[3,-145,11,-141,3],[-4,-135,4,-131,3],[-6.4,-125,2,-122,3],[-13,-115,-5,-111,2.8],[-19,-105,-11,-101,2.6],[-26,-94,-18,-91,3],[-30.6,-89,-24,-83.6,3]],S=[[-42.6,-78.4,-38,-75,3.2],[-46,-75,-40,-72,3.4],[-51,-65,-44,-63,3.4],[-56,-55,-49,-53,3.6],[-59,-45,-52,-43,3.8],[-62,-35,-55,-33,4.2],[-65,-25,-58,-23,4.6],[-68,-15,-61,-13,5],[-74,5,-67,7,5.2],[-77,15,-70,17,5.2],[-82,25,-74,27,5.2],[-85,35,-78,37,5.2],[-89,45,-82,47,5.2],[-93,55,-86,57,5.4],[-95,65,-88,67,5.4],[-97,75,-90,77,5.4],[-98.4,85,-91,87,5.2],[-103,95,-96,98,5.2],[-111,105,-103,109,5.6],[-115,115,-107,117,5.6],[-116,127,-108,127,5.6]]
  const E=[[104,-140,97,-140,2.6],[103,-125,96,-125,2.8],[102,-115,95,-115,2.8],[101.6,-104,94,-104,3],[102.4,-95,95,-95,3.2],[105.6,-85,98,-85,3.4],[103,-75,96,-77,3],[99,-65,92,-67,2.8],[94,-55,87,-57,2.8],[92,-45,85,-47,2.6],[90,-35,83,-37,2.6],[87,-25,79,-28,2.6],[81,-15,74,-18,2.8],[77,-5,69,-8,3],[73,5,65,2,3.4],[70,15,62,12,3.6],[66,25,58,22,3.4],[60,35,52,32,3.4],[56,45,48,42,3.4],[53,55,45,52,3.4],[47,65,39,62,3.6],[44,75,36,72,3.4],[41,85,33,82,3.4],[38,95,30,92,3.4],[35,105,27,102,3.6],[32,115,24,112,3.8],[29,125,21,121,4],[25,135,17,130,4.6],[12,145,7,138,5],[6.4,155,0,152,6.6],[7.4,165,0,164,7]]
  k.using({ink:'#c6bca5',kind:RUBBLE,loose:true},()=>{for(const [l,foot,sign] of [[W,-17,1],[S,-10,1],[E,-15,-1]])for(let i=0;i<l.length-1;i++){const [a,b,c,d,y]=l[i],[p,q,r,s,t]=l[i+1],ring=sign>0?[[a,b],[p,q],[r,s],[c,d]]:[[p,q],[a,b],[c,d],[r,s]],h=(y+t)/2;k.solid(ring,foot,h-.2,{top:['#7f8655',CLOTH]});const f=face(sign>0?[a,b]:[p,q],sign>0?[p,q]:[a,b]),u=[f.at(-.05),f.at(f.long+.05),f.at(f.long+.05,-.6),f.at(-.05,-.6)].reverse();k.solid(u,h-.3,h+.8)}})
}

export const castle=surveyed({
  id:'loches',name:['Royal City of Loches','Königsstadt Loches'],place:['France','Frankreich'],spot:[0.99772,47.12611],zero:96,survey:170,office:'fr',park:130,reach:225,themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:clearOf([...BARE,[[-118,116],[-90,96],[-46,96],[-40,150],[-20,170],[-34,184],[-34,196],[6,178],[14,190],[-40,214],[-108,206],[-130,170]],[[4,-122],[0,-146],[60,-196],[118,-212],[122,-138],[72,-126],[40,-122]],[[40,-98],[104,-98],[104,-48],[52,-46]],[[-60,-80],[-38,-104],[-16,-84],[-34,-66]]]),
  level:[[[[96,-180.4],[109.5,-182.6],[112,-172],[111.6,-166],[108.6,-160],[112,-155.6],[111.6,-150],[101,-152],[98.6,-166]],-1.2],[[[-107,143],[-84,146],[-81,157],[-93,157.6],[-104.6,158.6]],10]],
  woods:[250,.08],look:{loose:true,wall:['#ddd3bf',6],trim:'#e6ddca',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The rock, the houses, the trees, the outlines and the heights of the walls and most roofs come from the laser survey of the French mapping agency. Keep, towers, lodge, church and gate are drawn by hand after photographs, to about half a metre. The top of the eastern church tower stood under scaffolding when the laser passed, so its height is estimated after photographs. Partly estimated are the side of the lodge to the court, the north side of the church, the back of the Royal Gate and the walls along the rock. Windows of the houses in the town follow a rule. The dungeons and the rooms are not shown.','Der Fels, die Häuser, die Bäume, die Umrisse und die Höhen der Mauern und der meisten Dächer stammen aus der Laservermessung des französischen Kartenamts. Wohnturm, Türme, Wohnhaus, Kirche und Tor sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Der östliche Kirchturm war eingerüstet, als der Laser flog; seine Höhe ist nach Fotografien geschätzt. Teils geschätzt sind die Hofseite des Wohnhauses, die Nordseite der Kirche, die Rückseite des Königstors und die Mauern am Fels. Die Fenster der Häuser im Ort folgen einer Regel. Verliese und Räume sind nicht gezeigt.'],
  stages:[[2026,['Today','Heute'],['The keep at one end of the rock, the royal lodge at the other, the church between them.','Der Wohnturm am einen Ende des Felsens, das königliche Wohnhaus am anderen, dazwischen die Kirche.']]],
  mini:{view:[[-74,16,158],140,24,150],foot:-9.5},home:[[-72,14,158],196,20,140],
  sights:[[['Forebuilding of the keep','Vorbau des Wohnturms'],[-70,18,134],20,10,62],[['Royal lodge from the valley','Königliches Wohnhaus vom Tal'],[96,6,-172],88,12,72,0,[80,34]],[['Gable and Agnès Sorel tower','Giebel und Agnès-Sorel-Turm'],[95,9,-152],192,8,40],[['Saint-Ours','Saint-Ours'],[74,14,-74],150,14,66],[['Royal Gate','Königstor'],[-36,1,-83],314,8,36],[['The whole rock','Der ganze Fels'],[0,0,0],110,38,430]],
  story:[['Fulk Nerra, Count of Anjou, had the great keep built between 1013 and 1035. Walls followed in the 12th century and towers in the 13th. At the other end of the rock Louis I of Anjou built a lodge late in the 14th century. Charles VII often stayed there in the 1440s with Agnès Sorel, who lies buried in the church of Saint-Ours.','Fulko Nerra, Graf von Anjou, ließ den großen Wohnturm zwischen 1013 und 1035 bauen. Im 12. Jahrhundert folgten Mauern, im 13. Türme. Am anderen Ende des Felsens baute Ludwig I. von Anjou Ende des 14. Jahrhunderts ein Wohnhaus. In den 1440er Jahren war Karl VII. oft dort, mit Agnès Sorel, die in der Kirche Saint-Ours begraben liegt.'],
    ['In the 15th century the fortress became a royal prison for men of rank, among them Philippe de Commynes and Ludovico Sforza. Charles VIII and Louis XII enlarged the lodge around 1500; Anne of Brittany had an oratory there. The keep stayed a prison until 1926.','Im 15. Jahrhundert wurde die Festung königliches Gefängnis für hohe Herren, darunter Philippe de Commynes und Ludovico Sforza. Karl VIII. und Ludwig XII. vergrößerten das Wohnhaus um 1500; Anne de Bretagne hatte dort ein Oratorium. Der Wohnturm blieb bis 1926 Gefängnis.']],
  sources:[['Cité royale de Loches: history','https://citeroyaleloches.fr/en/donjon-de-loches/history'],['Cité royale de Loches: file for schools (French)','https://citeroyaleloches.fr/wp-content/uploads/2021/09/Dossier_pedago_Loches.pdf']]
})
