import {pave,SIDE,PAVED,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {parts} from './palace.js'
import {glassDome,oldDome} from './reichstagDomes.js'
import {berlinWall,brandenburgGate,land,sovietMemorial,town,victoryColumn} from './berlinTown.js'
import {frontGarden,LAWNS} from './reichstagGarden.js'
import {ASHLAR,BRICK,CLOTH,frame,GLASS,IRON,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WATER,within} from './kit.js'

// Drawn by hand: outlines and heights after the official 3D survey of today, windows and ornament after photographs and a plan of about 1900.
// The building has axes of its own: u east, v south, in metres from its middle line. Heights are metres over 34, the street lies at 1.
const STONE='#cdbf9f',TRIM='#d6caad',ROUGH='#c2b391',SLATES='#4c4a4a',BRONZE='#4d5a4c',GOLD='#d9a93a',PANE='#39444c',LIGHT='#d8d2c4'
const L=(u,v)=>[u-.0095*v,v+.0095*u],own=(x,z)=>[x+.0095*z,z-.0095*x],at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]},box=(a,b,c,d)=>[L(a,d),L(b,d),L(b,c),L(a,c)]
/** A face looking n, s, e or w, from a to b along u or v, at c on the other axis. of: its own metres for a place. */
const W=(d,a,b,c)=>{const f=d==='n'?F(L(b,c),L(a,c)):d==='s'?F(L(a,c),L(b,c)):d==='e'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
// Years in which something is seen: the building of the Empire with its ornament, the fire, the ruin, the plain years, the glass dome.
const FIRE=1933,RUIN=1945,PLAINLY=1973,NOW=1999,when=(from,to)=>({span:[from,to]}),ORNATE=when(0,PLAINLY-1)
// Heights of the great order: plinth, cornice of the ground floor, foot and top of the columns, cornice, parapet.
const PLINTH=1.7,BASE=6.2,FOOT=7.3,HEAD=23.7,CORNICE=27.4,EDGE=28.2,FLOOR=7.25
const TOWERS=[[-41.3,-57],[-41.3,57],[29,-57],[29,57]],COURTS=[[-20.5,7.8,-40,-25.5],[-20.5,7.8,26,41]]

// The square before the west front was partly a building site in the survey, so its ground is drawn by hand, see reichstagGarden.js.
const SQUARE=box(-354,-50,-88,80)
/** Takes the ways away inside a ring. */
function green(data,ring){const {paved}=data.around,xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]),e=SIDE/PAVED,half=SIDE/2;for(let z=Math.max(-half,Math.min(...zs));z<Math.min(half-e,Math.max(...zs));z+=e)for(let x=Math.max(-half,Math.min(...xs));x<Math.min(half-e,Math.max(...xs));x+=e)if(within(ring,x,z))paved[Math.floor((z+half)/e)*PAVED+Math.floor((x+half)/e)]=0}

function more(k,ground,p,data){
  let seen=[]
  if(data.around){
seen=data.around.trees;data.around.trees=[]
    green(data,box(-249,-50,-88,80));pave(data,box(-249,-50,-88,80),(x,z)=>LAWNS.some(q=>within(q,x,z)));green(data,box(-200,50,100,249));pave(data,box(-249,50,81,97));pave(data,box(-249,-20,-125,-84),(x,z)=>{const v=own(x,z)[1];return v>-118&&v<-111||v>-98&&v<-90});pave(data,box(38,76,-75,75));pave(data,box(-62,50,70,82));green(data,box(-62,37,-84,-68));pave(data,box(-10,-2,-84,-68))
  }
  const m=carpenter(k,{stone:STONE,trim:TRIM,roof:SLATES}),{loose,block,arch,pane,figure}=m,{battle,mask}=parts(k,m,{stone:TRIM,pale:TRIM,dark:BRONZE})
  const u=(o,draw)=>k.using(o,draw),item=(name,text,draw)=>u({item:{name,text}},draw),wall=(f,y0,y1,ops=[],ink=STONE)=>u({ink,kind:ASHLAR},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops))
  const lid=(a,b,c,d,y,ink,kind=PLAIN,o={})=>u({ink,kind,...o},()=>k.lid(box(a,b,c,d),y)),body=(a,b,c,d,y0,y1,o)=>k.solid(box(a,b,c,d),y0,y1,o)
  const four=(a,b,c,d)=>['n','s','e','w'].map(q=>[q,W(q,...q==='n'?[a,b,c]:q==='s'?[a,b,d]:q==='e'?[c,d,b]:[c,d,a])])
  const up=(...q)=>{const n=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2]);k.quad(...n<0?q.reverse():q)}
  /** Three steps outwards; e: 1 where the corner at that end stands free. */
  const cornice=(f,y,h,out,[a,b]=[1,1],from=0,to=f.long,teeth=true)=>loose(TRIM,PLAIN,()=>{
    const s=(y0,y1,o)=>block(f,from-o*a,to+o*b,y+h*y0,y+h*y1,o);s(0,.3,out*.25);s(.45,.75,out*.8);s(.75,1,out)
    if(teeth){const n=Math.round((to-from)/.72);for(let i=0;i<n;i++){const c=from+(i+.5)*(to-from)/n;block(f,c-.18,c+.18,y+h*.24,y+h*.46,out*.55)}}
  })
  /** Architrave, frieze, cornice and parapet of the great order. */
  const order=(f,e=[1,1],a=0,b=f.long)=>{loose(TRIM,PLAIN,()=>{block(f,a-.2*e[0],b+.2*e[1],HEAD,HEAD+.35,.12);block(f,a-.3*e[0],b+.3*e[1],HEAD+.35,HEAD+.8,.24)});cornice(f,26.1,1.3,1.05,e,a,b);loose(STONE,PLAIN,()=>block(f,a,b,CORNICE,EDGE,.12,-.5))}
  /** The ground floor of rough blocks between its openings [middle, width], and the cornice above it. */
  const rustic=(f,gaps=[],e=[1,1])=>{
    let a=0;const strips=[];for(const [c,w] of [...gaps].sort((p,q)=>p[0]-q[0])){strips.push([a,c-w/2-.05]);a=c+w/2+.05}strips.push([a,f.long])
    loose(ROUGH,PLAIN,()=>{for(let i=0;i<6;i++){const y=PLINTH+i*.75;for(const [p,q] of i>4?[[0,f.long]]:strips)if(q-p>.2)block(f,p,q,y+.05,y+.72,.09)}block(f,-.25*e[0],f.long+.25*e[1],0,PLINTH,.25);for(const [c,w] of gaps)for(const t of [-1,0,1])k.beam(spot(f,c+t*w*.28,.12,4.95),spot(f,c+t*w*.5,.12,6),.14,.42)})
    cornice(f,BASE,.62,.45,e,0,f.long,false);loose(TRIM,PLAIN,()=>block(f,0,f.long,6.82,FOOT,.16))
  }
  /** Leaves of a Corinthian capital around a shaft. */
  const leafy=(f,c,o,r,y0,y1,ink=TRIM)=>loose(ink,PLAIN,()=>{const [x,z]=f.at(c,o),h=y1-y0,g=f.frame(c,o);k.cone(x,z,r*.95,r*1.2,y0,y0+h*.4,10,{under:false});k.cone(x,z,r*.95,r*1.35,y0+h*.36,y0+h*.7,10,{under:false});k.cone(x,z,r,r*1.5,y0+h*.6,y0+h*.86,8);for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])k.beam([x+(f.d[0]*a+f.n[0]*b)*r*.8,y0+h*.6,z+(f.d[1]*a+f.n[1]*b)*r*.8],[x+(f.d[0]*a+f.n[0]*b)*r*1.2,y0+h*.86,z+(f.d[1]*a+f.n[1]*b)*r*1.2],.3,.24);k.box(g,r*2.9,r*2.9,y0+h*.86,y1)})
  /** A great column: c along the front, o its middle before it. foot: where its pedestal starts. */
  const column=(f,c,o,r=.78,{foot=FOOT,base=8.5}={})=>{const [x,z]=f.at(c,o),g=f.frame(c,o);loose(TRIM,PLAIN,()=>{k.box(g,r*3,r*3,foot,base);k.cone(x,z,r*1.4,r*1.3,base,base+.32,16);k.cone(x,z,r*1.28,r*1.02,base+.32,base+.7,16)});loose(STONE,PLAIN,()=>k.cone(x,z,r,r*.88,base+.7,21.9,16,{under:false,over:false}));leafy(f,c,o,r,21.9,HEAD)}
  /** The cornice breaks forward over a column. */
  const step=(f,c,o,w=1.1)=>{loose(STONE,PLAIN,()=>{block(f,c-w,c+w,HEAD,26.3,o);block(f,c-w,c+w,CORNICE,EDGE+.1,o)});loose(TRIM,PLAIN,()=>block(f,c-w-.1,c+w+.1,HEAD+.35,HEAD+.8,o+.12));cornice(f,26.1,1.3,.95+o,[0,0],c-w-.7,c+w+.7,false)}
  const pilaster=(f,c,w=1.2,y0=FOOT,y1=HEAD)=>{loose(TRIM,PLAIN,()=>{block(f,c-w*.62,c+w*.62,y0,y0+1.9,.3);block(f,c-w*.62,c+w*.62,y1-.3,y1,.42);block(f,c-w*.55,c+w*.55,y1-1.8,y1-.9,.3);block(f,c-w*.6,c+w*.6,y1-.9,y1-.3,.4)});loose(STONE,PLAIN,()=>block(f,c-w/2,c+w/2,y0+1.9,y1-1.8,.2))}
  const pointed=(f,c,y,w,h,o=.3)=>loose(TRIM,PLAIN,()=>{block(f,c-w/2,c+w/2,y,y+.2,o);k.polygon([spot(f,c-w/2,.08,y+.2),spot(f,c+w/2,.08,y+.2),spot(f,c,.08,y+h)]);for(const s of [-1,1])k.beam(spot(f,c+s*w/2,o/2,y+.24),spot(f,c,o/2,y+h),o,.2)})
  /** Bars and the stone crest that stands in the lower half of the tall windows. */
  const crest=(f,c,w,y)=>loose(LIGHT,PLAIN,()=>{const e=w/2;block(f,c-e,c+e,y+2.3,y+2.75,-.12,-.4);block(f,c-e*.62,c+e*.62,y+2.75,y+3.2,-.12,-.4);block(f,c-e*.38,c+e*.38,y+3.2,y+4,-.12,-.4);for(const s of [-1,1])block(f,c+s*e*.58-.13,c+s*e*.58+.13,y,y+2.3,-.12,-.4)})
  const bars=(f,c,w,y0,y1,n=2)=>loose('#8d8a80',PLAIN,()=>{for(let i=1;i<=n;i++)block(f,c-w/2+w*i/(n+1)-.04,c-w/2+w*i/(n+1)+.04,y0,y1,-.36,-.42)})
  // After the fire: soot over the openings. In 1945: windows closed with bricks, holes of shells.
  let count=0
  const scars=(f,c,w,y,top)=>{const i=count++
    if(i%5&&w<5)u({ink:'#74695a',kind:PLAIN,loose:true,...when(FIRE,PLAINLY-1)},()=>k.polygon([spot(f,c-w*.5,.05,top-.2),spot(f,c+w*.5,.05,top-.2),spot(f,c+w*.62,.05,top+1),spot(f,c+w*.2,.05,top+2.6+i%3*.6),spot(f,c-w*.35,.05,top+1.7)]))
    if(i%4!==1)u({ink:'#8f6e5e',kind:BRICK,loose:true,...when(RUIN,PLAINLY-1)},()=>block(f,c-w/2,c+w/2,y,y+(top-y)*(i%5?.78:.5),-.1,-.3))
    u({ink:'#6f6655',kind:PLAIN,loose:true,...when(RUIN,PLAINLY-1)},()=>{for(let j=0;j<3;j++){const a=c+((i*7+j*5)%9-4)*.55,b=y+((i*5+j*11)%13)*.75,r=.2+((i+j)%3)*.13;if(Math.abs(a-c)<w/2+r&&b<top+r)continue;k.polygon(Array.from({length:6},(_,q)=>spot(f,a+Math.cos(q*1.05)*r,.05,b+Math.sin(q*1.05)*r*1.2)))}})}
  /** The three storeys of a bay: ground floor, hall with a round window, low upper storey with a pointed gable. */
  const bay=(f,c,{w=2.9,low=1.94}={})=>{crest(f,c,w,8.2);bars(f,c,w,10.5,14.8);scars(f,c,w,8.2,15.5);loose(TRIM,PLAIN,()=>{arch(f,c,8.2,14.05,w/2+.04,.34,.16,10);block(f,c-.24,c+.24,15.35,16.3,.36);block(f,c-w/2-.45,c+w/2+.45,7.85,8.2,.28);block(f,c-1.45,c+1.45,17.25,17.9,.32);for(const s of [-1,1])block(f,c+s*1.16-.18,c+s*1.16+.18,17.9,21.8,.16);block(f,c-1.4,c+1.4,21.7,22.05,.2)});pointed(f,c,22.05,3.1,1.3)
    return [...pane(f,c,2.25,low,2.75,{kind:'segment',frame:0,deep:.7,bars:[2,2]}),[f.at(c),8.2,'round',w,7.3,.5,'pane'],...pane(f,c,18,1.95,3.6,{frame:0,bars:[2,3],deep:.45})]}
  const front_=(f,cs,ops,e,low=1.94)=>{wall(f,-2,EDGE,ops);rustic(f,cs.map(c=>[c,low]),e);order(f,e)}

  item(['West front','Westfront'],['Paul Wallot set half columns between the tall windows of the halls. The ground floor is of rough blocks. After 1945 its windows were closed with bricks.','Paul Wallot setzte Halbsäulen zwischen die hohen Fenster der Säle. Das Erdgeschoss besteht aus rauen Quadern. Nach 1945 waren die Fenster mit Ziegeln vermauert.'],()=>{for(const s of [-1,1]){
    const f=W('w',s<0?-48.1:19.5,s<0?-19.5:48.1,-48.6),cs=[0,1,2,3,4].map(i=>f.of(s*(22.1+5.87*i)));front_(f,cs,cs.flatMap(c=>bay(f,c)),[0,0])
    for(let i=0;i<4;i++){const c=f.of(s*(25.03+5.87*i));column(f,c,.42,.75);step(f,c,.75);ornament(f,c,.3)}
    pilaster(f,f.of(s*47.3),1.1)
  }})
  /** A pointed ornament on the parapet, gone since the rebuilding of the 1960s. */
  function ornament(f,c,o=0){u(ORNATE,()=>loose(TRIM,PLAIN,()=>{const [x,z]=f.at(c,o);k.box(f.frame(c,o),1.3,1.3,EDGE,28.9);k.cone(x,z,.62,.3,28.9,30.4,8);k.cone(x,z,.34,.4,30.4,30.8,8);k.cone(x,z,.4,.06,30.8,31.7,8)}))}

  item(['Corner towers','Ecktürme'],['Four equal towers, for the kingdoms of Prussia, Bavaria, Saxony and Württemberg. The figures on their tops are gone since the rebuilding of the 1960s. Today three towers fly the German flag, the fourth that of Europe.','Vier gleiche Türme stehen für die Königreiche Preußen, Bayern, Sachsen und Württemberg. Die Figuren auf ihren Dächern fehlen seit dem Umbau der 1960er Jahre. Heute weht auf drei Türmen die deutsche Fahne, auf dem vierten die Europas.'],()=>TOWERS.forEach(tower))
  function tower([a,b],i){
    const out={w:a<0,e:a>0,n:b<0,s:b>0},R=8.9
    for(const [d,f] of four(a-R,a+R,b-R,b+R)){
      const c=f.long/2;if(!out[d]){wall(f,-2,EDGE);order(f);continue}
      wall(f,-2,EDGE,[...pane(f,c,2.4,3.2,2.9,{kind:'segment',frame:0,deep:.8,bars:[3,2]}),[f.at(c),8.2,'rect',3.1,6.3,.9,'pane'],[f.at(c),18.7,'round',5.4,4.1,.7,'pane']])
      rustic(f,[[c,3.2]]);order(f);crest(f,c,3.1,8.2);bars(f,c,3.1,10.5,14.5);scars(f,c,3.1,8.2,14.5);scars(f,c,5.4,18.7,22.8)
      loose(TRIM,PLAIN,()=>{arch(f,c,18.7,20.1,2.74,.62,.3,14);block(f,c-3.6,c+3.6,18.2,18.7,.4);block(f,c-.35,c+.35,22.7,23.9,.5);for(const s of [-1,1]){block(f,c+s*.95-.14,c+s*.95+.14,18.7,22.5,-.2,-.5);block(f,c+s*3.35-.4,c+s*3.35+.4,18.4,19.4,.42)}
        block(f,c-3.2,c+3.2,7.4,8.2,.55);block(f,c-3.2,c+3.2,14.6,15.7,.6);for(const s of [-1,1]){const [x,z]=f.at(c+s*2.35,.36);k.column(x,z,.36,8.2,14,{n:12});k.cone(x,z,.34,.55,13.9,14.6,8);block(f,c+s*2.35-.55,c+s*2.35+.55,8.2,8.5,.85);block(f,c+s*2.95-.25,c+s*2.95+.25,8.2,14.6,.2)}});pointed(f,c,15.7,6.6,1.9,.8)
      for(const s of [-1,1]){
        const q=c+s*5;loose(ROUGH,PLAIN,()=>{block(f,q-1.7,q+1.7,0,PLINTH,3.3);for(let y=PLINTH;y<6;y+=.75)block(f,q-1.65,q+1.65,y+.04,y+.71,3.1)});cornice(f,BASE,.62,3.45,[0,0],q-1.7,q+1.7,false)
        column(f,q,1.6,.85);pilaster(f,q,1.6);step(f,q,2.5,1.25)
        // Figures on the pedestals above the columns.
        loose(STONE,PLAIN,()=>{block(f,q-1.2,q+1.2,EDGE,29.2,2.4)});u(i===1&&s>0||i===2?when(0,RUIN-1):{},()=>{const [x,z]=f.at(q,1.5);loose(TRIM,PLAIN,()=>{k.box(f.frame(q,1.3),1.3,1.6,29.2,30);k.beam(spot(f,q-.55,2,29.9),spot(f,q+.55,2,29.7),.7,.6)});figure(x,29.7,z,3.2,{ink:TRIM,turn:f.turn+90,arm:s>0,n:7})})
      }
    }
    // Pedestal, storey with three windows, cornice, attic.
    for(const [,f] of four(a-8.5,a+8.5,b-8.5,b+8.5)){wall(f,CORNICE,33.3);cornice(f,32.4,.9,.5,[1,1],0,f.long,false);loose(TRIM,PLAIN,()=>{const c=f.long/2;block(f,c-3.2,c+3.2,29.2,29.4,.14);block(f,c-3.2,c+3.2,31.9,32.1,.14)})}
    const r=7.7;for(const [,f] of four(a-r,a+r,b-r,b+r)){
      const c=f.long/2;wall(f,33.2,42.6,[-3.2,0,3.2].map(q=>[f.at(c+q),34.9,'round',1.55,2.9,.6,'pane']))
      loose(STONE,PLAIN,()=>{block(f,-.5,f.long+.5,33.3,34.4,.45,-.1,.75);for(const q of [-4.8,-1.6,1.6,4.8])block(f,c+q-.6,c+q+.6,34.4,34.9,.6);block(f,0,f.long,40.6,42.5,.15)})
      loose(TRIM,PLAIN,()=>{for(const q of [-3.2,0,3.2]){arch(f,c+q,34.9,37.02,.8,.22,.12,8);block(f,c+q-.14,c+q+.14,37.8,38.4,.25)}block(f,-.3,f.long+.3,42.35,42.6,.3);for(const q of [-6.4,-2.2,2.2,6.4])block(f,c+q-.7,c+q+.7,40.7,42.4,.28)
        for(const q of [-4.8,-1.6,1.6,4.8]){const [x,z]=f.at(c+q,.2);k.column(x,z,.42,34.9,38.1,{n:12});k.cone(x,z,.42,.66,38,38.7,8)}
        // Scrolls lean against the corners.
        for(const s of [-1,1])for(const [y0,o0,y1,o1] of [[34.4,1.5,35.4,1.2],[35.4,1.2,36.9,.7],[36.9,.7,38.2,1]])k.beam(spot(f,c+s*6.7,o0/2,y0),spot(f,c+s*6.7,o1/2,y1),1.1,.9)});cornice(f,38.7,1.9,1.25)
      for(const s of [-1,1])u((i+(s>0)+Math.round(f.turn/90))%3?when(0,RUIN-1):ORNATE,()=>{const [x,z]=f.at(c+s*4.6,-.6);loose(STONE,PLAIN,()=>k.box(f.frame(c+s*4.6,-.6),1.5,1.5,42.5,43.9));figure(x,43.9,z,3.7,{ink:TRIM,turn:f.turn+90,arm:false,n:7})})
    }
    lid(a-r,a+r,b-r,b+r,42.3,'#77736a');const [x,z]=L(a,b)
    u(ORNATE,()=>u({ink:SLATES,kind:SLATE,loose:'roof'},()=>{const e=5.6,p=(s,t)=>at(a+s*e,b+t*e,42.4),t=[x,45.3,z];for(const w of [[p(-1,-1),p(1,-1)],[p(1,1),p(-1,1)],[p(1,-1),p(1,1)],[p(-1,1),p(-1,-1)]])k.polygon([w[1],w[0],t])}))
    u(when(0,RUIN-1),()=>loose('#6a6253',PLAIN,()=>k.cone(x,z,.16,.06,45,59,6)))
    u(when(NOW,1e4),()=>{loose(LIGHT,PLAIN,()=>{for(const [r0,y] of [[4.6,43],[3.9,43.15]])k.solid(Array.from({length:28},(_,j)=>L(a+Math.cos(j/28*6.2832)*r0,b+Math.sin(j/28*6.2832)*r0)),42.3,y,{holes:[Array.from({length:28},(_,j)=>L(a+Math.cos(j/28*6.2832)*(r0-.7),b+Math.sin(j/28*6.2832)*(r0-.7)))]});k.cone(x,z,.16,.08,42.3,54,8)});loose('#8b8f90',IRON,()=>{for(let j=0;j<14;j++){const t=j/14*6.2832;k.beam([x,42.7,z],[...L(a+Math.cos(t)*3.3,b+Math.sin(t)*3.3)].flatMap((v,n)=>n?[42.7,v]:[v]),.1,.12)}});flag(x,z,50.2,53.8,i===3?['#23479e']:['#1d1d1d','#c0282d','#e8b730'])})
  }
  function flag(x,z,y0,y1,inks,l=5.4){const n=inks.length,g=frame(x,z,82);inks.forEach((ink,i)=>loose(ink,CLOTH,()=>k.plate(g,[[.1,y1-(y1-y0)*(i+1)/n],[l,y1-(y1-y0)*(i+1)/n-.5],[l,y1-(y1-y0)*i/n-.5],[.1,y1-(y1-y0)*i/n]],[],.05)));if(n<2)loose('#efc62f',PLAIN,()=>{for(let j=0;j<12;j++){const t=j*.5236,q=l/2+Math.cos(t)*1.2,h=(y0+y1)/2-.25+Math.sin(t)*1.2;k.plate(g,[[q-.16,h-.16],[q+.16,h-.16],[q+.16,h+.16],[q-.16,h+.16]],[],.12)}})}

  item(['Portico','Portikus'],['Six columns carry the gable over the main entrance. The words “Dem deutschen Volke”, To the German People, were planned from the start but only put up in 1916, in letters by Peter Behrens.','Sechs Säulen tragen den Giebel über dem Hauptportal. Die Worte „Dem deutschen Volke“ waren von Anfang an geplant, wurden aber erst 1916 angebracht, in einer Schrift von Peter Behrens.'],portico)
  function portico(){
    const f=W('w',-19.5,19.5,-52),c=f.of(0),doors=[[-5.95,2.6],[0,3.2],[5.95,2.6]]
    front_(f,[],doors.flatMap(([v,w])=>[[f.at(f.of(v)),FLOOR+.05,'rect',w,7.4,.8,'door'],[f.at(f.of(v)),17.7,'rect',w,3.8,.6,'pane']]),[1,1]);for(const [q,e] of [[-19.5,-1],[19.5,1]]){const g=W(e<0?'n':'s',-52,-48.6,q);wall(g,-2,EDGE);rustic(g);order(g)}
    loose(TRIM,PLAIN,()=>{for(const [v,w] of doors){const q=f.of(v);for(const s of [-1,1])block(f,q+s*(w/2+.22)-.22,q+s*(w/2+.22)+.22,FLOOR,14.9,.16);block(f,q-w/2-.7,q+w/2+.7,14.75,15.4,.34);block(f,q-w/2-.4,q+w/2+.4,17.2,17.7,.24);bars(f,q,w,17.7,21.5)}})
    for(const [v,w] of doors){loose('#5b4632',PLAIN,()=>{for(let i=0;i<5;i++)for(const s of [-1,1])block(f,f.of(v)+s*w*.25-w*.18,f.of(v)+s*w*.25+w*.18,FLOOR+.4+i*1.38,FLOOR+1.5+i*1.38,-.62,-.72)});scars(f,f.of(v),w,17.7,21.5)}
    // The tree with the arms of the German states, on both sides of the doors.
    for(const s of [-1,1]){const q=f.of(s*11.9);loose(TRIM,PLAIN,()=>{block(f,q-1.6,q+1.6,7.3,8.7,.3);k.beam(spot(f,q,.15,8.7),spot(f,q+s*.2,.12,19),.5,.3);for(let i=0;i<7;i++)for(const t of [-1,1]){const y=9.6+i*1.4,o=.5+(i%2)*.55;k.polygon([[-.42,.5],[-.42,-.15],[0,-.6],[.42,-.15],[.42,.5]].map(([a,b])=>spot(f,q+t*o+a,.24,y+b)));k.beam(spot(f,q,.1,y-.5),spot(f,q+t*(o+.5),.1,y+.3),.2,.16)}});mask(f,q,18.6,1,TRIM)}
    // Six columns, beams, ceiling and gable.
    const g=W('w',-16.2,16.2,-58.2),mid=g.of(0);for(const v of [-14.6,-8.8,-3.1,3.1,8.8,14.6]){column(g,g.of(v),-1.1,.85,{foot:3.4,base:7.9})}
    u({ink:STONE,kind:ASHLAR},()=>{body(-58.2,-56.1,-16.2,16.2,HEAD,EDGE-.4);for(const s of [-1,1])body(-56.2,-51.9,...s<0?[-16.2,-14.1]:[14.1,16.2],HEAD,EDGE-.4)});lid(-56.2,-51.9,-14.2,14.2,26.2,TRIM);u({ink:TRIM,kind:PLAIN},()=>k.solid(box(-56.2,-51.9,-14.2,14.2),25.6,26.2))
    loose(TRIM,PLAIN,()=>block(g,-.24,g.long+.24,HEAD+.35,HEAD+.8,.24));cornice(g,26.1,.9,.9);for(const [d,q] of [['n',-16.2],['s',16.2]]){const e=W(d,-58.2,-52,q);loose(TRIM,PLAIN,()=>block(e,0,e.long,HEAD+.35,HEAD+.8,.24));cornice(e,26.1,.9,.9,[0,0])}
    loose(TRIM,PLAIN,()=>block(g,mid-8.6,mid+8.6,HEAD-.05,HEAD+.85,.42))
    u(when(1916,1e4),()=>letters(g,mid))
    u({ink:STONE,kind:ASHLAR},()=>k.plate(g.frame(mid,-.6),[[-16.2,26.9],[16.2,26.9],[0,33.6]],[],1.1))
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){k.beam(spot(g,mid+s*17.1,.2,26.95),spot(g,mid,.2,34),2,.55);k.beam(spot(g,mid+s*16.9,.55,27.35),spot(g,mid,.55,34.35),2.5,.28);for(let i=1;i<20;i++){const t=i/20;k.beam(spot(g,mid+s*17*t-.2,.35,33.55-7*t),spot(g,mid+s*17*t+.2,.35,33.55-7*t),.5,.3)}}})
    relief(g,mid)
    u({ink:'#8c8c84',kind:SLATE,loose:'roof'},()=>{for(const s of [-1,1])up(at(-58.2,s*17,27.3),at(-58.2,0,34.3),at(-50.6,0,34.3),at(-50.6,s*17,27.3))})
    stairs();attic()
  }
  /** The arms of the Empire between two warriors. */
  function relief(g,c){loose(TRIM,PLAIN,()=>{k.polygon([[-1.3,1.9],[-1.3,-.4],[0,-1.9],[1.3,-.4],[1.3,1.9]].map(([a,b])=>spot(g,c+a,.3,29.3+b)));block(g,c-.8,c+.8,31.1,31.7,.45);for(const s of [-1,1]){k.beam(spot(g,c+s*.7,.3,31.6),spot(g,c,.3,32.4),.3,.3);for(const [a,b,d,e,w] of [[1.6,31,3.4,31.2,.35],[3.4,31.2,4,30,.3],[8.6,27.7,10.8,27.3,.5]])k.beam(spot(g,c+s*a,.15,b),spot(g,c+s*d,.15,e),.4,w)}});for(const s of [-1,1]){const [x,z]=g.at(c+s*2.5,.35);figure(x,27.3,z,3.5,{ink:TRIM,turn:g.turn+90+s*25,arm:s>0,n:7});[[4.1,2.6],[5.4,2],[6.6,1.6],[7.8,1.15]].forEach(([q,h],i)=>{const [x,z]=g.at(c+s*q,.25);figure(x,27.3,z,h,{ink:TRIM,turn:g.turn+90+s*(20+i*12),arm:i%2>0,n:6})})}}
  /** DEM DEUTSCHEN VOLKE in bronze: each letter as strokes on a grid of 4 by 6. */
  function letters(g,c){
    const A={D:'0006 0626 2645 4541 4120 2000',E:'0006 0040 0333 0646',M:'0006 0622 2246 4640',U:'0601 0110 1030 3041 4146',T:'2026 0646',S:'4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001',C:'4536 3616 1605 0501 0110 1030 3041',H:'0006 4046 0343',N:'0006 0640 4046',V:'0620 2046',O:'1030 3041 4145 4536 3616 1605 0501 0110',L:'0006 0040',K:'0006 0246 1340'}
    const words='DEM DEUTSCHEN VOLKE',e=15.6/words.length
    loose('#3d3a30',PLAIN,()=>[...words].forEach((w,i)=>{if(w===' ')return;const o=c-15.6/2+i*e+.12,p=([a,b])=>spot(g,o+a*.14,.46,HEAD+.08+b*.105);for(const q of A[w].split(' '))k.beam(p([+q[0],+q[1]]),p([+q[2],+q[3]]),.1,.09)}))
  }
  function stairs(){
    u({ink:'#beb39c',kind:PAVING},()=>{const n=23,a=-65,b=-54;for(let i=0;i<n;i++)body(a+(b-a)*i/n,a+(b-a)*(i+1)/n+.02,-14.2,14.2,-1,3.5+(FLOOR-3.5)*(i+1)/n);body(b,-51.9,-16.2,16.2,-1,FLOOR)})
    for(const s of [-1,1]){const v=s<0?[-17.2,-14.1]:[14.1,17.2];u({ink:ROUGH,kind:ASHLAR},()=>{body(-58.9,-51.9,...v,-2,7.3);body(-61.6,-58.8,...v,-2,6.8);body(-64.8,-61.5,...v,-2,4.8)});loose(TRIM,PLAIN,()=>{const e=s<0?[v[0]-.2,v[1]]:[v[0],v[1]+.2];body(-61.8,-58.7,...e,6.8,7.15);body(-65,-61.4,...e,4.8,5.1)})
      // The wall that holds the drive before the ground floor.
for(const [a,ya,b,yb] of [[17,4.2,35,3.3],[35,3.3,66,1.2]])for(const [d,o] of [['w',-64.3],['e',-63.4]]){const f=W(d,Math.min(s*a,s*b),Math.max(s*a,s*b),o),ends=[[f.of(s*a),ya],[f.of(s*b),yb]].sort((p,q)=>p[0]-q[0]);u({ink:ROUGH,kind:ASHLAR,loose:true},()=>front(k,f,[[0,-1.5],[f.long,-1.5],[f.long,ends[1][1]],[0,ends[0][1]]]));if(d==='w')loose(TRIM,PLAIN,()=>k.beam(spot(f,0,-.45,ends[0][1]),spot(f,f.long,-.45,ends[1][1]),1.1,.24))}}
  }
  /** Attic between two pairs of corner blocks. The trophies with their gilded urns and Germania are gone. */
  function attic(){
    for(const [d,f] of four(-51,-31,-17.6,17.6)){wall(f,CORNICE,32.4);cornice(f,32.3,1.1,.6,[1,1],0,f.long,d==='w')}
    lid(-51,-31,-17.6,17.6,33.3,'#8b877c');const f=W('w',-14.3,14.3,-51),c=f.of(0)
    u(ORNATE,()=>{loose(TRIM,PLAIN,()=>{for(let i=0;i<10;i++){const a=i*2.86;block(f,a,a+.4,33.4,34.9,0,-.5);for(let j=0;j<5;j++){const y=t=>34.6-.75*Math.sin(t/5*Math.PI);k.beam(spot(f,a+.4+j*.49,-.25,y(j)),spot(f,a+.4+(j+1)*.49,-.25,y(j+1)),.4,.42)}}})
      loose(STONE,PLAIN,()=>{block(f,c-8,c+8,33.3,35.1,-1.2,-7);block(f,c-4.8,c+4.8,35.1,37.1,-1.6,-6.4)});const [p,q]=f.at(c,-3.8);battle([p,37.1,q],3.6,f.turn+90)})
    for(const a of [-49,-33.2])for(const s of [-1,1]){const b=s*16.6
      for(const [,g] of four(a-2.1,a+2.1,b-2.1,b+2.1)){wall(g,CORNICE,35.8);cornice(g,31.9,1.2,.5,[1,1],0,g.long,false);cornice(g,35,.8,.35,[1,1],0,g.long,false)};lid(a-2.1,a+2.1,b-2.1,b+2.1,35.75,TRIM)
      u(when(NOW,1e4),()=>{if(a<-40){u({ink:STONE,kind:ASHLAR},()=>body(a-1.6,a+1.6,b-1.6,b+1.6,35.7,40.6))}})
      u(ORNATE,()=>{const [x,z]=L(a,b);loose(TRIM,PLAIN,()=>{k.box(frame(x,z,0),3.2,3.2,35.8,37);k.cone(x,z,1.6,1,37,38.4,8);k.cone(x,z,1.05,1.25,38.4,41.4,8);k.box(frame(x,z,0),3,3,41.4,42);k.cone(x,z,1.3,.8,42,44.5,8);for(let j=0;j<8;j++){const t=j*.785;k.beam([x+Math.cos(t)*1.5,37.2,z+Math.sin(t)*1.5],[x+Math.cos(t+.5)*1.35,41,z+Math.sin(t+.5)*1.35],.35,.3)}});loose(GOLD,PLAIN,()=>{k.cone(x,z,.6,1.35,44.5,45.3,10);k.cone(x,z,1.35,.6,45.3,45.9,10);k.cone(x,z,.6,.75,45.9,46.7,8);k.cone(x,z,.75,.08,46.7,48.4,8)})})
    }
    u(when(NOW,1e4),()=>glazed(-46.8,-30,-18.5,18.5,33.3,36.9))
  }
  /** The plain glazed boxes over the entrance halls, since 1999. */
  function glazed(a,b,c,d,y0,y1){u({ink:'#b9b7b0',kind:PLAIN},()=>body(a,b,c,d,y0,y1));loose('#7d98a6',PLAIN,()=>{const n=Math.round((d-c)/3.1);for(let i=0;i<n;i++)k.lid(box(a+.6,b-.6,c+.4+(d-c-.8)*i/n+.12,c+.4+(d-c-.8)*(i+1)/n-.12),y1+.06)});loose(LIGHT,PLAIN,()=>{for(const [,f] of four(a,b,c,d))block(f,-.1,f.long+.1,y1-.25,y1+.15,.12)})}

  item(['North and south fronts','Nord- und Südfront'],['Between the towers lie three windows on each side of a broad middle bay. Few photographs show these fronts well, so their ornament is simplified.','Zwischen den Türmen liegen je drei Fenster zu beiden Seiten eines breiten Mittelteils. Nur wenige Fotografien zeigen diese Fronten gut, ihr Schmuck ist daher vereinfacht.'],()=>{for(const d of ['n','s']){
    const s=d==='n'?-1:1,E=[20.1,-32.4]
    for(const [a,b,cs] of [[E[1],-15,[-29.4,-23.7,-18]],[2.8,E[0],[5.8,11.5,17.2]]]){const f=W(d,a,b,s*65.1),c=cs.map(q=>f.of(q));front_(f,c,c.flatMap(q=>bay(f,q)),[0,0]);for(const q of [cs[0]+2.85,cs[1]+2.85]){pilaster(f,f.of(q),1.3);ornament(f,f.of(q),-.2)}}
    const f=W(d,-15,2.8,s*67),c=f.long/2;for(const [e,u0] of [['w',-15],['e',2.8]]){const g=W(e,...s<0?[-67,-65.1]:[65.1,67],u0);wall(g,-2,30.4);rustic(g);order(g)}
    wall(f,-2,30.4,[...pane(f,c,1.9,2.6,3.8,{kind:'round',frame:0,deep:.9,back:'door',bars:0,sill:false}),[f.at(c),8.2,'round',5,7.5,.8,'pane'],...[-1.75,0,1.75].flatMap(q=>pane(f,c+q,18,1.25,3.6,{frame:0,bars:[2,3]}))]);rustic(f,[[c,2.9]]);order(f)
    crest(f,c,5,8.2);bars(f,c,5,10.5,15.2,4);scars(f,c,5,8.2,15.6);loose(TRIM,PLAIN,()=>{arch(f,c,8.2,13.2,2.55,.5,.25,14);block(f,c-.35,c+.35,15.6,16.9,.5);block(f,c-3.1,c+3.1,17.2,17.9,.35);block(f,c-3,c+3,21.8,22.4,.35)})
    for(const q of [-7.4,-4.3,4.3,7.4]){pilaster(f,c+q,1.7)}for(const q of [-5.85,5.85])mask(f,c+q,16,1.1,TRIM)
    // A low gable over the middle.
    loose(STONE,PLAIN,()=>k.polygon([spot(f,.4,.05,30.3),spot(f,f.long-.4,.05,30.3),spot(f,c+3.5,.05,32),spot(f,c-3.5,.05,32)]));loose(TRIM,PLAIN,()=>{for(const q of [-1,1])k.beam(spot(f,c+q*8.7,-.2,30.35),spot(f,c+q*3.5,-.2,32.1),.9,.35);k.beam(spot(f,c-3.6,-.2,32.1),spot(f,c+3.6,-.2,32.1),.9,.35)});mask(f,c,31,1,TRIM)
    u({ink:'#8b877c',kind:PLAIN},()=>body(-14.8,2.6,...s<0?[-66.6,-59]:[59,66.6],EDGE,31.6))
  }})

  item(['East front','Ostfront'],['The side towards the Spree and the town. Four half columns frame the middle part, where the Emperor and the Federal Council had their entrance.','Die Seite zur Spree und zur Stadt. Vier Halbsäulen gliedern den Mittelteil, in dem der Eingang für Kaiser und Bundesrat lag.'],()=>{
    for(const s of [-1,1]){const f=W('e',s<0?-48.1:14.5,s<0?-14.5:48.1,36.7),cs=[0,1,2,3,4].map(i=>f.of(s*(19.6+5.9*i)));front_(f,cs,cs.flatMap(c=>bay(f,c)),[0,0]);for(let i=0;i<5;i++){const c=f.of(s*(16.65+5.9*i));pilaster(f,c,1.3);if(i)ornament(f,c,-.2)}
      const g=W(s<0?'n':'s',36.7,45.4,s*14.5),c=[g.long/2];front_(g,c,bay(g,c[0]),[1,1])}
    const f=W('e',-14.5,14.5,45.4),c=f.long/2,cs=[-8.2,8.2].map(q=>c+q);wall(f,-2,EDGE,[...cs.flatMap(q=>bay(f,q,{w:3.6})),[f.at(c),1.1,'round',3,4.9,.9,'door'],[f.at(c),8.2,'round',4,7.6,.6,'pane'],...pane(f,c,18,2.6,3.6,{n:1,frame:0,bars:[3,3]})]);rustic(f,[...cs.map(q=>[q,1.94]),[c,3.1]]);order(f)
    crest(f,c,4,8.2);bars(f,c,4,10.5,15,3);loose(TRIM,PLAIN,()=>{arch(f,c,8.2,13.8,2.05,.4,.2,12);block(f,c-.3,c+.3,15.7,16.8,.4);block(f,c-2,c+2,17.2,17.9,.35)});pointed(f,c,22,4.2,1.5,.4)
    for(const q of [-12.3,-4.1,4.1,12.3]){column(f,c+q,.5,.8);step(f,c+q,.95);ornament(f,c+q,.3)}
    for(const [d,g] of four(34,43.6,-13.6,13.6))if(d!=='w'){wall(g,CORNICE,32.6);cornice(g,32.4,.9,.5,[1,1],0,g.long,d==='e')}lid(34,43.6,-13.6,13.6,33.2,'#8b877c')
    u(ORNATE,()=>{const g=W('e',-13.6,13.6,43.6);for(const q of [2,9.7,17.5,25.2]){const [x,z]=g.at(q,-.8);figure(x,33.2,z,3.2,{ink:TRIM,turn:g.turn+90,arm:q>10&&q<20,n:7})}});u(when(NOW,1e4),()=>glazed(16,34,-11,11,31,36.8))
  })

  // Roofs. The two courts give light to the inner rooms.
  const O=[-48.4,36.5,-64.9,64.9],D=5.6,I=[O[0]+D,O[1]-D,O[2]+D,O[3]-D],slopes=(y0,y1,d0,d1)=>{const p=(d,y)=>[at(O[0]+d,O[2]+d,y),at(O[1]-d,O[2]+d,y),at(O[1]-d,O[3]-d,y),at(O[0]+d,O[3]-d,y)],a=p(d0,y0),b=p(d1,y1);for(let i=0;i<4;i++){const j=(i+1)%4;up(a[i],a[j],b[j],b[i])}}
  const flat=(y,ink,kind,o)=>{for(const q of [[I[0],-20.5,I[2],I[3]],[7.8,I[1],I[2],I[3]],[-20.5,7.8,I[2],-40],[-20.5,7.8,-25.5,26],[-20.5,7.8,41,I[3]]])lid(...q,y,ink,kind,o)}
  item(['Roof','Dach'],['Slate and sheet metal covered the roof of 1894. Since 1999 visitors walk on a terrace between bands of glass.','Schiefer und Blech deckten das Dach von 1894. Seit 1999 gehen Besucher über eine Terrasse zwischen Bändern aus Glas.'],()=>{
    u({...when(0,NOW-1),ink:SLATES,kind:SLATE,loose:'roof'},()=>slopes(EDGE-.4,32.1,.4,D));flat(32.1,'#66625c',SLATE,when(0,NOW-1))
    u({...when(NOW,1e4),ink:'#a9b4b8',kind:PLAIN},()=>slopes(EDGE-.4,31.1,.4,D));flat(31.1,'#cfc8ba',PAVING,when(NOW,1e4))
    u(when(NOW,1e4),()=>{const n=34;loose('#7393a2',PLAIN,()=>{for(const [a,b,h] of [[0,1,0],[1,2,1],[2,3,0],[3,0,1]]){const c=(d,y)=>[at(O[0]+d,O[2]+d,y),at(O[1]-d,O[2]+d,y),at(O[1]-d,O[3]-d,y),at(O[0]+d,O[3]-d,y)],P=c(1.2,28.45),Q=c(D-.3,30.98),mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),m=h?n:20;for(let i=0;i<m;i++)up(mix(P[a],P[b],(i+.06)/m),mix(P[a],P[b],(i+.94)/m),mix(Q[a],Q[b],(i+.94)/m),mix(Q[a],Q[b],(i+.06)/m))}})
      loose('#9aa0a2',IRON,()=>{for(const [,f] of four(...I)){k.beam(spot(f,0,0,32.2),spot(f,f.long,0,32.2),.07,.07);for(let q=0;q<=f.long;q+=2.4)k.beam(spot(f,q,0,31.1),spot(f,q,0,32.2),.06,.06)}})})
    for(const [a,b,c,d] of COURTS)for(const f of [W('s',a,b,c),W('n',a,b,d),W('e',c,d,a),W('w',c,d,b)]){const n=f.long>20?6:3;wall(f,-2,32.1,[2.3,8.6,18].flatMap((y,j)=>Array.from({length:n},(_,i)=>[f.at((i+.5)*f.long/n),y,j===1?'round':'rect',1.7,[2.4,5.6,3][j],.4,'pane'])),'#d9d2c0');cornice(f,31.2,.95,.4,[0,0],0,f.long,false)}
  })
  oldDome(k,m,{at,L,W,four,wall,cornice,lid,item,u,up,when,STONE,TRIM,GOLD,FIRE,RUIN,PLAINLY})
  glassDome(k,m,{L,item,u,when,NOW})

  /** The Tiergarten south of the building, street trees, and the pool of the memorial for the murdered Sinti and Roma. */
  function grove(){
    const {roll}=k,inks=['#4d6635','#5c7340','#435b2f','#677c46'],plant=(a,b,h)=>{const [x,z]=L(a,b);p.tree(x,z,{h,ink:inks[Math.floor(roll()*4)]})}
    // The rows of today along the square and the streets beside it, then the trees that the survey saw.
    u(when(NOW,1e4),()=>{
      for(const [x,z,h] of seen)if(!within(SQUARE,x,z)&&!within(box(-354,0,-125,-80),x,z)&&!city.houses.some(o=>within(o.rings[0],x,z)))p.tree(x,z,{h,kind:'crown',ink:inks[Math.floor(roll()*4)]})
    })
    city.wood([[[[-215,92],[34,92],[52,246],[-215,246]]]],NOW,1e4,13,(x,z)=>Math.hypot(x+10,z-140)<22||Math.abs(x+10)<9&&z<135||Math.abs(z-100-(x+215)*.62)<7,.8)
    // Beyond the fine survey the woods of today, and beside the Wall those of its years.
    const outer=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<246,open=(x,z)=>within(SQUARE,x,z)||x>-345&&x<-245&&z>165&&z<290
    city.wood(city.green,NOW,1e4,15,(x,z)=>outer(x,z)||open(x,z),.8)
    city.wood([[[[-420,92],[40,92],[30,640],[-420,640]]],[[[-420,-330],[-60,-330],[-20,-100],[-420,-100]]]],1955,NOW-1,14,(x,z)=>open(x,z)||z<0&&Math.hypot(x+200,z+190)<60||Math.abs(z-300+(x+100)*.06)<22,.75)
    const [x,z]=L(-10,142),y=ground(x,z);u(when(2012,1e4),()=>{loose('#8a8880',PAVING,()=>k.cone(x,z,12.5,12.5,y-.4,y+.12,32));loose('#262b2c',WATER,()=>k.cone(x,z,6,6,y-.2,y+.2,32))})
  }

  const city=town(k,p),kit={item,figure}
  grove();frontGarden(k,p,kit);victoryColumn(k,kit,-272,-7);brandenburgGate(k,kit);sovietMemorial(k,kit)
  // Rubble before the walls in 1945.
  u(when(RUIN,PLAINLY-1),()=>{for(let i=0;i<34;i++){const s=i%2?1:-1,a=-52.5-(i*7%5)*1.4,b=s*(20+i*1.35),[x,z]=L(a,b),q=.8+(i*5%7)*.22;u({ink:i%3?'#a3957a':'#8c6a58',kind:RUBBLE,loose:true},()=>k.cone(x,z,q*1.7,q*.3,ground(x,z)-.3,ground(x,z)+q*.9,7))}})

  berlinWall(k,item)

  // The great flag of unity on the lawn, since 1990.
  item(['Flag of Unity','Fahne der Einheit'],['Raised at midnight on 3 October 1990, when Germany was one country again.','Gehisst um Mitternacht am 3. Oktober 1990, als Deutschland wieder ein Land war.'],()=>u(when(1990,1e4),()=>{const [x,z]=L(-79,-26),y=ground(x,z);loose('#d5d7d6',PLAIN,()=>k.cone(x,z,.3,.12,y-.3,y+28,10));flag(x,z,y+21.5,y+27.6,['#1d1d1d','#c0282d','#e8b730'],10)}))
  // The Soviet flag of May 1945.
  u({...when(RUIN,PLAINLY-1),item:{name:['Soviet flag','Sowjetische Fahne'],text:['Soldiers of the Red Army raised it over the ruin after the fight for the building. Its place on the roof is guessed.','Soldaten der Roten Armee hissten sie nach dem Kampf um das Gebäude über der Ruine. Ihr Platz auf dem Dach ist geschätzt.']}},()=>{const [x,z]=L(42.5,0);loose('#6a5a45',PLAIN,()=>k.cone(x,z,.07,.05,33.2,38.5,5));const g=frame(x,z,60);loose('#b32a26',CLOTH,()=>k.plate(g,[[.05,36.3],[2.8,35.9],[2.8,37.9],[.05,38.4]],[],.04))})
}

/** The survey's own houses are left out: berlinTown.js draws all of the city. */
function openings(k,ground,data){for(const b of data)b.skip=true;return []}

export const castle=surveyed({
  id:'reichstag',name:['Reichstag Building','Reichstagsgebäude'],place:['Germany','Deutschland'],spot:[13.3762,52.5186],zero:34,survey:350,reach:350,office:'be',woods:[0,.02],land,fade:[560,860],fields:0,farthest:620,more,
  clear:(x,z)=>{const [a,b]=own(x,z);return a>-72&&a<52&&Math.abs(b)<76},
  look:{loose:true,wall:['#d9d6cf',PLASTER],openings},
  home:[at(-10,0,14),236,20,330],mini:{view:[at(-6,0,18),295,24,265],foot:0},table:[...L(-8,0),84,295],sun:[245,40],
  about:['Outlines and heights come from the official 3D survey of Berlin of today. The city of the first three years follows the city’s plan of about 1910; the heights of lost houses, their colours, and the single trees are estimated, and in 1933 newer houses are missing. The line of the Wall is the one the city has mapped for 1989; the streets and lawns shown beside it are those of today. The building is drawn by hand: the west front after photographs of the 1890s and 1903, the other fronts after a plan and by comparison with it, as no good photographs of them were found. Ornament and figures are simplified, among them the gable relief, the trophies and Germania. The panes of the glass dome are drawn only by their edges. The garden in front follows the plan of about 1910 and aerial pictures of 1928, 1953, 1989 and 2025. Part of today’s lawn was a building site in 2025 and is drawn whole. The size of the trees in 1894, the two lawns before the building at that time, the ground in 1945 and the statues at the pools are estimated, and the place of the great flag is approximate.','Umrisse und Höhen stammen aus der amtlichen 3D-Vermessung Berlins von heute. Die Stadt der ersten drei Jahre folgt dem Stadtplan von etwa 1910; die Höhen verlorener Häuser, ihre Farben und die einzelnen Bäume sind geschätzt, und 1933 fehlen neuere Häuser. Der Verlauf der Mauer ist der von der Stadt für 1989 kartierte; Straßen und Rasen daneben sind die von heute. Das Gebäude ist von Hand gezeichnet: die Westfront nach Fotografien der 1890er Jahre und von 1903, die anderen Fronten nach einem Grundriss und im Vergleich mit ihr, denn gute Fotografien davon fanden sich nicht. Schmuck und Figuren sind vereinfacht, darunter das Giebelrelief, die Trophäen und die Germania. Die Scheiben der Glaskuppel sind nur mit ihren Kanten gezeichnet. Der Garten davor folgt dem Plan von etwa 1910 und Luftbildern von 1928, 1953, 1989 und 2025. Ein Teil des heutigen Rasens war 2025 eine Baustelle und ist ganz gezeichnet. Die Größe der Bäume 1894, die beiden Rasenflächen vor dem Gebäude in jener Zeit, der Boden 1945 und die Statuen an den Becken sind geschätzt, und der Standort der großen Fahne ist ungefähr.'],
  stages:[
    [1894,['Imperial parliament','Parlament des Kaiserreichs'],['Paul Wallot’s building when it opened, with the dome of steel and glass 75 metres high. The walls are measured. The dome, the lantern and the figures on the towers are reconstructed from photographs. Around it stands the Berlin of the Empire after the city’s plan of about 1910, with the embassies in the bend of the Spree, Königsplatz and the Victory Column.','Der Bau von Paul Wallot bei der Eröffnung, mit der 75 Meter hohen Kuppel aus Stahl und Glas. Die Mauern sind vermessen. Kuppel, Laterne und die Figuren auf den Türmen sind nach Fotografien rekonstruiert. Ringsum steht das Berlin der Kaiserzeit nach dem Stadtplan von etwa 1910, mit den Gesandtschaften im Spreebogen, Königsplatz und Siegessäule.']],
    [1933,['After the fire','Nach dem Brand'],['In the night of 27 to 28 February 1933 a fire destroyed the plenary hall. The dome stood on, but its glass was broken. Which panes were missing and where soot lay is guessed.','In der Nacht vom 27. auf den 28. Februar 1933 zerstörte ein Brand den Plenarsaal. Die Kuppel blieb stehen, doch ihr Glas war zerbrochen. Welche Scheiben fehlten und wo Ruß lag, ist geschätzt.']],
    [1945,['Ruin','Ruine'],['After the fight for the building in the last days of the war. Many windows were closed with bricks. The quarter in the bend of the Spree had been cleared for Hitler’s planned hall. Damage, rubble and which houses burned out are drawn by example, not one by one after the real ones.','Nach dem Kampf um das Gebäude in den letzten Kriegstagen. Viele Fenster waren zugemauert. Das Viertel im Spreebogen war für Hitlers geplante Halle abgerissen worden. Schäden, Schutt und welche Häuser ausbrannten, sind beispielhaft gezeichnet, nicht einzeln nach den echten.']],
    [1973,['Beside the Wall','An der Mauer'],['The dome was blown up in 1954. Paul Baumgarten rebuilt the house until 1973 without a dome and with less ornament. The Berlin Wall passed close to the east front. Of the houses only those are shown that still stand today. The shape of the roof is simplified.','Die Kuppel wurde 1954 gesprengt. Paul Baumgarten baute das Haus bis 1973 aus, ohne Kuppel und mit weniger Schmuck. Dicht an der Ostfront verlief die Berliner Mauer. Von den Häusern sind nur die gezeigt, die heute noch stehen. Die Form des Dachs ist vereinfacht.']],
    [2025,['Today','Heute'],['Seat of the German Bundestag since 1999, with the glass dome by Norman Foster. Walls, roofs, dome and the city around are measured, from the Federal Chancellery to the Brandenburg Gate.','Seit 1999 Sitz des Deutschen Bundestages, mit der Glaskuppel von Norman Foster. Mauern, Dächer, Kuppel und die Stadt ringsum sind vermessen, vom Bundeskanzleramt bis zum Brandenburger Tor.']]],
  sights:[[['West portal','Westportal'],at(-55,0,16),262,5,58],[['To the German People','Dem deutschen Volke'],at(-57,0,26.5),268,-6,30],[['Glass dome','Glaskuppel'],at(-6,0,42),245,10,62],[['Roof terrace','Dachterrasse'],at(-6,20,33),200,24,105],[['Corner tower','Eckturm'],at(-44,57,24),245,6,68],[['North front','Nordfront'],at(-6,-60,16),345,16,130,2025,[330,35]],[['East front','Ostfront'],at(40,0,16),60,18,140,2025,[110,38]],[['From the Platz der Republik','Vom Platz der Republik'],at(-40,0,22),270,4,190],[['From above','Von oben'],at(-6,0,20),250,55,230],[['The city from the west','Die Stadt von Westen'],at(-10,0,8),238,24,520],[['Brandenburg Gate','Brandenburger Tor'],[96,12,258],62,11,95],[['Pools and Bismarck Memorial','Becken und Bismarck-Denkmal'],[-122,3,-2],258,17,120,1933],[['The front garden today','Der Garten davor heute'],[-215,0,0],236,30,260,2025],[['Königsplatz and Victory Column','Königsplatz und Siegessäule'],[-205,14,-5],262,20,215,1894],[['The Wall at the Reichstag','Die Mauer am Reichstag'],[52,6,60],150,14,190,1973],[['Soviet War Memorial','Sowjetisches Ehrenmal'],[-295,6,220],186,12,105,1973]],
  story:[
    ['The first parliament of the German Empire sat in a makeshift house for more than twenty years. Paul Wallot, an architect from Frankfurt, won the competition of 1882. Emperor William I laid the foundation stone on 9 June 1884, and William II set the last stone on 5 December 1894.','Das Parlament des Deutschen Reichs tagte mehr als zwanzig Jahre in einem Provisorium. Der Frankfurter Architekt Paul Wallot gewann 1882 den Wettbewerb. Kaiser Wilhelm I. legte am 9. Juni 1884 den Grundstein, Wilhelm II. setzte am 5. Dezember 1894 den Schlussstein.'],
    ['The words “Dem deutschen Volke”, To the German People, were missing at first, as the Emperor did not like them. They were put up at the end of 1916, in the middle of the First World War. On 9 November 1918 Philipp Scheidemann proclaimed the republic from a window of the building.','Die Worte „Dem deutschen Volke“ fehlten zunächst, denn sie gefielen dem Kaiser nicht. Angebracht wurden sie Ende 1916, mitten im Ersten Weltkrieg. Am 9. November 1918 rief Philipp Scheidemann von einem Fenster des Gebäudes die Republik aus.'],
    ['Four weeks after Hitler became chancellor the plenary hall burned. The Nazis used the fire to suspend basic rights the next day. Their powerless parliament met in the opera house opposite. In 1945 the Red Army fought its way into the building, and its soldiers left their names on the walls. Some of them can still be read.','Vier Wochen nachdem Hitler Reichskanzler geworden war, brannte der Plenarsaal. Die Nationalsozialisten setzten am Tag darauf unter diesem Vorwand die Grundrechte außer Kraft. Ihr machtloses Parlament tagte in der Oper gegenüber. 1945 erkämpfte die Rote Armee das Gebäude, und ihre Soldaten hinterließen ihre Namen an den Wänden. Einige sind bis heute zu lesen.'],
    ['During the division of Germany the house stood at the edge of West Berlin. In the summer of 1995 Christo and Jeanne-Claude wrapped it in silver cloth. Then Norman Foster rebuilt it, and since April 1999 the Bundestag has met here. Visitors walk above the heads of the members in the glass dome.','Während der Teilung Deutschlands stand das Haus am Rand von West-Berlin. Im Sommer 1995 verhüllten Christo und Jeanne-Claude es mit silbrigem Stoff. Danach baute Norman Foster es um, und seit April 1999 tagt hier der Bundestag. In der Glaskuppel gehen Besucher über den Köpfen der Abgeordneten.']],
  sources:[['Geoportal Berlin: aerial pictures of 2025, dl-de/zero-2-0 (German)','https://gdi.berlin.de/services/wms/truedop_2025_sommer?request=GetCapabilities&service=WMS'],['Geoportal Berlin: aerial pictures of 1928, dl-de/zero-2-0 (German)','https://gdi.berlin.de/services/wms/luftbild_1928_04?request=GetCapabilities&service=WMS'],['Geoportal Berlin: Straube’s plan of Berlin about 1910, dl-de/zero-2-0 (German)','https://gdi.berlin.de/services/wms/straubeplan?request=GetCapabilities&service=WMS'],['Geoportal Berlin: line of the Berlin Wall in 1989, dl-de/zero-2-0 (German)','https://gdi.berlin.de/services/wms/berlinermauer?request=GetCapabilities&service=WMS'],['German Bundestag: history of the Reichstag building (German)','https://www.bundestag.de/besuche/architektur/reichstag/geschichte/verlauf-246958'],['German Bundestag: 125 years of the Reichstag building (German)','https://www.bundestag.de/dokumente/textarchiv/2019/kw49-kalenderblatt-125-jahre-reichstag-670328'],['German Bundestag: the building in years of division (German)','https://www.bundestag.de/parlament/geschichte/schauplaetze/reichstag_teilung/reichstag_teilung-200156'],['German Bundestag: the dome (German)','https://www.bundestag.de/besuche/architektur/reichstag/kuppel/kuppel-199186'],['German Bundestag: Flag of Unity (German)','https://www.bundestag.de/dokumente/textarchiv/2023/kw34-rtg-flagge-der-einheit-383254'],['Berlin.de: along the Wall from Nordbahnhof to Potsdamer Platz (German)','https://www.berlin.de/tourismus/touren/mauerweg/10514650-10541416-vom-nordbahnhof-zum-potsdamer-platz.html'],['Structurae: Reichstag building (German)','https://structurae.net/de/bauwerke/reichstagsgebaeude'],['Library of Congress: photochrom of the Reichstag, 1890s','https://www.loc.gov/item/2014708382/'],['Library of Congress: stereograph of the Reichstag, 1903','https://www.loc.gov/item/2019644668/']]
})
