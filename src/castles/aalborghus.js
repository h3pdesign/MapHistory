import {BRICK,EARTH,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,within,WOOD} from './kit.js'
import {face,mason} from './facade.js'
import {fieldwork,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/aalborghus.js'

// Aalborghus at the Limfjord. Outlines from OpenStreetMap in metres around 9.92448 E, 57.04946 N. Heights, timbers and windows from seven
// photographs of the court, both gables and the southern house, solved together with that plan. Level 0 is the court.
const SEA=-4.9,QUAY=-3.5,LOW=-2.1
const COURT=[[-30.2,-23.4],[-29.3,-11],[-54,30],[-41.7,31.1],[-27.1,40.8],[-32.6,49],[-25,57.5],[-19,60.5],[-14.6,55],[-13.7,45.5],[-20.6,39],[7.7,6.1],[9.4,7.5],[16,-.1]]
const PARK=[[60,-1],[54,6],[45,21],[13,59],[6,69],[-2,96],[-8,103],[-19,104],[-28,101],[-88,55],[-96,44],[-97,34],[-93,26],[-61,-24],[-51,-49],[-30,-89],[1,-67],[30,-40],[51,-15]]
// Lines along the top of the old ramparts: [height, path].
const CRESTS=[[1.9,[[-33,-33],[-37,-14],[-46,2],[-62,27]]],[3.6,[[-29,61],[-17,68],[-6,55],[6,44]]],[2.7,[[6,44],[22,28],[31,8],[34,-8]]]]
const SHORE=[[170,-24],[108,-51],[117,-71],[-47,-155],[-57,-138],[-90,-155],[-85,-168],[-290,-318]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const near=(line,x,z,closed)=>Math.min(...line.map((a,i)=>{const b=line[i+1]||(closed?line[0]:a),ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1)));return Math.hypot(a[0]+ex*t-x,a[1]+ez*t-z)})),off=(ring,x,z)=>within(ring,x,z)?0:near(ring,x,z,true)
const town=townOf(around),EAST=[[-13.7,45.5],[-1.5,31.6],[14.7,12.5],[23.2,3.4],[28,-8.8],[34,-8],[31,8],[22,28],[6,44],[-6,55],[-17,66]]
export function land(x,z,natural){
  if(!town.dry(x,z))return SEA-2.4
  const r=Math.hypot(x,z),shore=soft(x*.51-z,70,98)
  let y=mix(LOW,QUAY,shore);y=mix(y,Math.max(LOW,Math.min(natural-3.5,34)),soft(r,240,560)*(1-shore))
  for(const [h,line] of CRESTS)y=Math.max(y,mix(h,y,soft(near(line,x,z),2.5,25)))
  if(z>-40)y=mix(y,-1.45,soft(z-x*.35,44,52)*soft(x+22-(z-50)*.3,0,-12)*soft(x+72,0,10)*(1-soft(z,66,82)))
  const e=off(EAST,x,z);if(e<4)y=mix(2.05,Math.max(y,2.05),soft(near([[-6,55],[6,44],[22,28],[31,8],[34,-8]],x,z),12,3))
  y=mix(yard(x,z),y,soft(off(COURT,x,z),.4,3.4));return y
}
/** The court falls a little towards the southern house. */
const yard=(x,z)=>mix(-1.3,0,soft(Math.hypot(x+37,z-42),8,25))
const LIME='#ece9e2',RED='#7c3a38',DOOR='#8a3a37',SASH='#f2f0ea',ROOF='#c4603a',OLD='#b0523a',STONE='#8f8a80',FOOT='#2f2d2d',GRASS='#868e50'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:LIME,roof:ROOF,metal:'#6b7378'}),{rows,block,arch,loose}=m,n=nordic(k,m,{tile:ROOF,iron:'#2f3335'}),{put}=fieldwork(k,m,n),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),wall=draw=>k.using({ink:LIME,kind:PLASTER},draw),pt=([x,z],y)=>[x,y,z],B=.13
  /* Windows of small panes in white frames: wide ones have two leaves. */
  const win=(f,y,list,{h=1.2,w=.95,deep=.08,bars}={})=>{
    loose(SASH,PLAIN,()=>{for(const u of list)if(w>.8)block(f,u-.05,u+.05,y,y+h,.03,-.1)})
    return rows(f,[[y,list,{n:1,w,h,kind:'rect',over:false,sill:false,rim:0,frame:[SASH,.09],bars:bars||[w>.8?4:2,Math.max(2,Math.round(h/.38)),SASH],deep}]])
  }
  /* Windows of the width w that would lie across a post move beside it. */
  const fit=(list,posts,w)=>list.map(u=>{for(const p of posts){const g=u-p,need=w/2+.2;if(Math.abs(g)<need)return p+(g<0?-need:need)}return u})
  /* Boards in the red of the timbers. */
  const hatch=(f,u,y,w,h,o=.07)=>loose(DOOR,WOOD,()=>{block(f,u-w/2,u+w/2,y,y+h,o);for(const e of [.2,.78])block(f,u-w/2-.02,u+w/2+.02,y+h*e,y+h*e+.07,o+.03)})
  const leaf=(f,u,y,w,h,o=.05)=>{loose(RED,PLAIN,()=>{block(f,u-w/2-.12,u-w/2,y,y+h+.12,o+.06);block(f,u+w/2,u+w/2+.12,y,y+h+.12,o+.06);block(f,u-w/2,u+w/2,y+h,y+h+.12,o+.06)});loose(DOOR,WOOD,()=>{block(f,u-w/2,u+w/2,y,y+h,o);for(const s of [-1,1])for(const [a,b] of [[.08,.42],[.5,.94]])block(f,u+s*w/4-w*.17,u+s*w/4+w*.17,y+h*a,y+h*b,o+.04)});loose('#8f8b84',PLAIN,()=>block(f,u-w/2-.3,u+w/2+.3,y-.35,y-.04,.8))}
  /* Upright and level timbers: posts at the places given from y0 to y1, rails at heights. */
  const posts=(f,list,y0,y1,w=.2)=>k.using({ink:RED,kind:PLAIN},()=>{for(const u of list)block(f,u-w/2,u+w/2,y0,y1,.045,-.04)}),rails=(f,u0,u1,list,h=.17,o=.055)=>k.using({ink:RED,kind:PLAIN},()=>{for(const y of list)block(f,u0,u1,y-h/2,y+h/2,o,-.04)})
  /* Struts from every post down to the sill, like the ribs of a fan. */
  const fans=(f,list,y0,y1,part=.42)=>loose(RED,PLAIN,()=>{list.forEach((u,i)=>{for(const s of [-1,1]){const q=list[i+s];if(q===undefined)continue;k.beam(n.at(f,u+s*.08,y1,.0),n.at(f,u+(q-u)*part,y0,.0),.15,.1)}})})
  /* The upper storey stands out on carved brackets. */
  const jetty=(f,list,y,o=.35,u0=0,u1=f.long)=>k.using({ink:RED,kind:PLAIN},()=>{block(f,u0,u1,y-.04,y+.24,.07);block(f,u0,u1,y-.34,y-.12,-o+.07,-o-.04);for(const u of list){block(f,u-.1,u+.1,y-.16,y-.02,.14,-o);k.beam(n.at(f,u,y-.95,-o+.05),n.at(f,u,y-.12,-.06),.17,.17)}})
  const pipe=(f,u,y0,y1)=>loose('#7d868b',PLAIN,()=>{const [x,z]=f.at(u,.17);k.cone(x,z,.06,.06,y0,y1,6)})
  const chimney=(x,z,y0,y1,w=.8)=>{const g=NC.frame(0);g.x=x;g.z=z;wall(()=>k.box(g,w,w,y0,y1));loose('#d8d4ca',PLAIN,()=>k.box(g,w+.2,w+.2,y1-.3,y1-.14));loose('#33302c',PLAIN,()=>k.box(g,w-.25,w-.25,y1,y1+.04))}
  /* A tiled roof over a face: deep metres behind it lies the other eaves; ends 0 is a gable, else metres of hip. */
  function tiled(f,u0,u1,deep,y,rise,{hip=[0,0],over=.4,ink=ROOF,verge=true}={}){
    const d=over*rise/(deep/2),e0=u0-(hip[0]?over:0),e1=u1+(hip[1]?over:0),a=n.at(f,e0,y-d,over),b=n.at(f,e1,y-d,over),c=n.at(f,e1,y-d,-deep-over),g=n.at(f,e0,y-d,-deep-over),r0=n.at(f,u0+hip[0],y+rise,-deep/2),r1=n.at(f,u1-hip[1],y+rise,-deep/2)
    k.using({ink,kind:TILES},()=>{put([a,b,r1,r0],[f.n[0],1,f.n[1]]);put([c,g,r0,r1],[-f.n[0],1,-f.n[1]]);if(hip[0])put([g,a,r0],[-f.d[0],1,-f.d[1]]);if(hip[1])put([b,c,r1],[f.d[0],1,f.d[1]])})
    loose(RED,PLAIN,()=>{for(const [p,q] of [[a,b],[c,g],...hip[0]?[[g,a]]:[],...hip[1]?[[b,c]]:[]])k.beam([p[0],p[1]-.1,p[2]],[q[0],q[1]-.1,q[2]],.16,.2);if(verge)for(const [i,p,q,r] of [[0,a,g,r0],[1,b,c,r1]])if(!hip[i])for(const s of [p,q])k.beam([s[0],s[1]-.04,s[2]],[r[0],r[1]-.04,r[2]],.14,.24)})
    loose('#a34a31',PLAIN,()=>{k.beam([r0[0],r0[1]+.05,r0[2]],[r1[0],r1[1]+.05,r1[2]],.3,.16);if(hip[0])for(const p of [a,g])k.beam([p[0],p[1]+.06,p[2]],[r0[0],r0[1]+.05,r0[2]],.26,.14);if(hip[1])for(const p of [b,c])k.beam([p[0],p[1]+.06,p[2]],[r1[0],r1[1]+.05,r1[2]],.26,.14)})
    // Courses of tiles, so that the slopes don't look like one sheet.
    loose('#ad5434',PLAIN,()=>{for(const [s,p,q] of [[1,a,b],[-1,g,c]])for(let i=1;i<9;i++){const t=i/9,at=(p,r)=>[mix(p[0],r[0],t)+f.n[0]*s*.02,mix(p[1],r[1],t)+.03,mix(p[2],r[2],t)+f.n[1]*s*.02];k.beam(at(p,r0),at(q,r1),.05,.03)}})
  }
  /* Tiles laid on a wall or a set-off, falling outwards from y1 to y0. */
  const cope=(f,u0,u1,y0,y1,o0,o1)=>{k.using({ink:ROOF,kind:TILES},()=>put([n.at(f,u0,y0,o0),n.at(f,u1,y0,o0),n.at(f,u1,y1,o1),n.at(f,u0,y1,o1)],[f.n[0],1,f.n[1]]));loose('#a34a31',PLAIN,()=>block(f,u0,u1,y0-.12,y0,o0,o0-.12))}

  /* ---- North wing of 1633 ---- */
  const a=[-30.2,-23.4],b=[22.2,2.8],c=[28,-8.8],d=[-24.2,-35.1],NC=face(a,b),NE=face(b,c),NN=face(c,d),NW=face(d,a),NE_=7.1,NR=6.6,J=2.62,LF=face(NC.at(0,-.35),NC.at(NC.long,-.35))
  const PN=[2.75,4,5.3,6.6,7.9,9.3,10.6,12,13.2,14.4,15.6,16.9,18.3,19.8,21.3,22.8,24.4,26,27.4,28.9,30.6,31.9,33.3,34.9,36.2,37.6,39.2,41,42.6],PM=[...PN,44,46.6,48.2,49.4]
  story(['North wing of 1633','Nordflügel von 1633'],['The long wing towards the fjord carries the year 1633 on its western gable. Timbers and white panels face the court; the outer side is a wall of brick.','Der lange Flügel zum Fjord trägt am Westgiebel die Jahreszahl 1633. Zum Hof zeigt er Fachwerk mit weißen Feldern, nach außen eine Wand aus Backstein.'],()=>{
    const tall=fit([11.3,14.95,20.6,25.2,30,31.25,34.1,35.55,36.9,38.4,40.1,41.8,43.3,44.6,45.8],PM,.72),up=[...win(NC,3.72,[3.35,7.25,...tall.slice(0,4)],{h:1.2,w:.85}),...win(NC,3.72,tall.slice(4),{h:1.25,w:.72,bars:[3,3,SASH]}),...win(NC,5.42,[3.35,7.25,11.3,14.95,20.6],{h:.82,w:.85}),...win(NC,5.65,[44.5,45.6,48.8],{h:.75,w:.7,bars:[3,2,SASH]}),...win(NC,3.72,[47.4],{h:1.25,w:.6,bars:[2,3,SASH]})]
    const low=win(LF,1.15,fit([12.6,15,16.25,20.55,28.15,29.75,34.1,35.55,36.9,38.4,40.1,41.8],PN,.82),{h:.95,w:.82}),north=NN.long,places=[7,13.2,19.4,25.6,31.8,38,44.2],
      out=[...win(NN,-.25,places,{h:1.15,w:.8,bars:[2,3,SASH],deep:.25}),...win(NN,2.35,places,{h:1.15,w:.8,bars:[2,3,SASH],deep:.25})]
    wall(()=>{k.solid([NC.at(0),b,c,d],J,NE_,{under:true,openings:[...up,...out.filter(o=>o[1]>1.5&&o[1]+o[4]<20)].filter(o=>o[1]>J)});k.solid([LF.at(0),LF.at(LF.long),c,d],-2.6,J,{under:false,over:false,openings:[...low,...out.filter(o=>o[1]<J-.5)].filter(o=>o[1]+1.1<J)})})
    // Court side: timbers.
    posts(NC,PM,J,NE_);rails(NC,2.65,51.7,[3.6,5.2,6.12,NE_-.08]);fans(NC,PN,J+.2,3.55);jetty(NC,PN,J,.35,2.65,42.7);wall(()=>k.solid([NC.at(0),NC.at(2.7),NC.at(2.7,-.5),NC.at(0,-.5)],-1.5,J,{under:false}))
    posts(LF,PN.filter(u=>u>8),0,J-.2);rails(LF,8.5,42.6,[.12,1.02,2.2]);fans(LF,PN.filter(u=>u>8&&(u<22||u>25.5)),.2,.98)
    loose(FOOT,PLAIN,()=>block(LF,3,43,-1.4,.03,.05));for(const [u,w] of [[25.2,1.45],[30.4,1.2],[34.1,1.35],[37.1,1.3],[40.3,1.3]])hatch(NC,u,5.3,w-.2,.74);hatch(LF,25.1,1.15,1.1,.95);leaf(LF,23.55,.05,1.15,2.05);leaf(LF,9.9,.05,1.7,2)
    for(const u of [17.6,28.2,38.6,47.2])pipe(NC,u,.1,NE_)
    // The hoist: a hatch in the roof under a gable of its own.
    {const u=22.05,s=NR/6.55,y=NE_+.05;loose(DOOR,WOOD,()=>{k.solid([NC.at(u-.75,-.05),NC.at(u+.75,-.05),NC.at(u+.75,-2.4),NC.at(u-.75,-2.4)],y-.2,y+1.75,{under:false});n.sheet(NC,[[u-.75,y+1.75],[u+.75,y+1.75],[u,y+2.6]],-.05)});loose(LIME,PLAIN,()=>n.sheet(NC,[[u-.4,y+1.85],[u+.4,y+1.85],[u,y+2.3]],-.02));loose(ROOF,TILES,()=>{for(const e of [-1,1])put([n.at(NC,u+e*1.15,y+1.5,.45),n.at(NC,u,y+2.75,.45),n.at(NC,u,y+2.75,-2.75/s),n.at(NC,u+e*1.15,y+1.5,-1.55/s)],[e*NC.d[0],1,e*NC.d[1]])});loose(RED,PLAIN,()=>{for(const e of [-1,1])k.beam(n.at(NC,u+e*1.15,y+1.45,.4),n.at(NC,u,y+2.7,.4),.14,.2);k.beam(n.at(NC,u,y+2.4,.9),n.at(NC,u,y+2.4,-.5),.16);block(NC,u-.72,u+.72,y+.7,y+.82,.02)})}
    // White lower wall with a deep arch, roofed with tiles, and the bay with a roof of lead in the corner.
    {const O=face(NC.at(42.5,.55),NC.at(49.2,.55));wall(()=>k.solid([O.at(0),O.at(O.long),O.at(O.long,-1),O.at(0,-1)],-1.4,2.3,{under:false,openings:rows(O,[[.05,[2.1],{n:1,w:1.9,h:2.05,kind:'round',over:false,sill:false,rim:0,deep:.8,back:'stone'}]])}));cope(O,-.1,4,2.3,2.75,.15,-.6);cope(O,4,O.long+.05,2.15,2.6,.15,-.6);loose(FOOT,PLAIN,()=>block(O,3.2,O.long,-1.4,.08,.04))
      const P=face(NC.at(49.2,1.15),NC.at(51.75,1.15));wall(()=>k.solid([P.at(0),P.at(P.long),P.at(P.long,-1.2),P.at(0,-1.2)],-1.4,5.1,{under:false,openings:[...win(P,.9,[1.35],{h:1.4,w:1}),...win(P,3.4,[.75,1.85],{h:1.35,w:.85})]}));posts(P,[.1,1.3,2.45],2.7,5.1);rails(P,0,2.55,[2.75,3.25,4.98]);loose('#8d989d',PLAIN,()=>put([n.at(P,-.3,5.1,.3),n.at(P,2.8,5.1,.3),n.at(P,2.8,5.65,-1.2),n.at(P,-.3,5.65,-1.2)],[0,1,0]))}
    // Outer side: brick under lime, red shutters, anchors, a foot of field stones.
    loose(DOOR,WOOD,()=>{for(const u of places)for(const y of [-.25,2.35])for(const s of [-1,1])block(NN,u+s*.85-.32,u+s*.85+.32,y,y+1.15,.05);for(const u of places.filter((_,i)=>i%2))block(NN,u-.42,u+.42,5.15,6.1,.05)})
    loose('#3a3c3d',IRON,()=>{for(let u=3.8;u<north-3;u+=3.1)for(const y of [1.75,4.55])block(NN,u-.03,u+.03,y-.28,y+.28,.05)})
    k.using({ink:'#8d857a',kind:RUBBLE},()=>k.solid([NN.at(0,.16),NN.at(north,.16),NN.at(north,-.1),NN.at(0,-.1)],-3.4,-.85));loose('#c9c4b9',PLAIN,()=>{for(const y of [.95+.7,4.4])block(NN,0,north,y,y+.07,.03)});for(const u of [16.3,34.9,49.5])pipe(NN,u,-1.6,NE_)
    // Beams of a former privy under the eaves of the first storey.
    loose('#5b5148',PLAIN,()=>{for(const u of [48,49.6,51.2,52.8])block(NN,u-.17,u+.17,.6,.95,1.1,-.1)})
    tiled(NC,.5,NC.long-.5,13,NE_,NR,{verge:false,over:.25})
    // Stepped gables.
    const H=[6.55,5.6,4.6,3.6,2.6,1.65,.8],T=[8.65,9.75,10.9,12,13.1,14.2,15.4],steps=(f,foot)=>{
      const g=f.frame(f.long/2,-.3),r=[];H.forEach((h,i)=>r.push([h,i?T[i-1]:foot],[h,T[i]]));const ring=[...r,...r.map(([u,y])=>[-u,y]).reverse()];k.using({ink:LIME,kind:PLASTER},()=>k.plate(g,ring,[],.66));loose('#d9d4c8',PLAIN,()=>{H.forEach((h,i)=>{for(const s of i<6?[-1,1]:[0]){const u=f.long/2+s*(h+(H[i+1]||0))/2,w=s?(h-H[i+1])/2:h;block(f,u-w-.06,u+w+.06,T[i]-.02,T[i]+.13,.1,-.72)}})})
      loose('#d2cdc1',PLAIN,()=>{for(const [y,h] of [[6.75,6.5],[6.95,6.5],[9.35,5.4],[11.95,3.4]])block(f,f.long/2-h,f.long/2+h,y,y+.1,.09)});const [x,z]=f.at(f.long/2,-.3);n.vane(x,z,15.5,3)
    }
    steps(NW,-1);steps(NE,-1)
    const red=(f,u,y,w,h)=>{loose('#d2cdc1',PLAIN,()=>arch(f,u,y+h-.1,y+h-.1,w/2+.04,.12,.09,6));hatch(f,u,y,w,h,.05);loose(DOOR,WOOD,()=>n.sheet(f,Array.from({length:7},(_,i)=>[u+Math.cos(i*Math.PI/6)*w/2,y+h+Math.sin(i*Math.PI/6)*w*.3]),.05))}
    red(NW,8.45,7.2,.8,1);red(NW,4.8,9.65,.75,1.05);red(NW,8.85,9.65,.75,1.05);loose('#2f2d2b',PLAIN,()=>block(NW,2.7,3.2,7.45,7.75,.02));red(NE,5.6,7.2,.75,.95);red(NE,7.1,7.2,.75,.95);red(NE,5.2,9.65,.75,1);red(NE,7.8,9.65,.75,1)
    // Letters of iron.
    const sign=(text,f,u,y,h,gap)=>{const S={A:[[0,0,.5,1],[.5,1,1,0],[.22,.42,.78,.42]],N:[[0,0,0,1],[0,1,1,0],[1,0,1,1]],O:[[.25,0,0,.3],[0,.3,0,.7],[0,.7,.25,1],[.25,1,.75,1],[.75,1,1,.7],[1,.7,1,.3],[1,.3,.75,0],[.75,0,.25,0]],1:[[.5,0,.5,1],[.5,1,.2,.75]],6:[[.85,1,.3,.75],[.3,.75,.05,.35],[.05,.35,.2,0],[.2,0,.75,0],[.75,0,.95,.3],[.95,.3,.7,.55],[.7,.55,.1,.45]],3:[[.05,1,.9,1],[.9,1,.4,.6],[.4,.6,.9,.4],[.9,.4,.8,.05],[.8,.05,.05,0]]};loose('#2f3335',IRON,()=>[...text].forEach((c,i)=>{for(const [p,q,r,s] of S[c])k.beam(n.at(f,u+i*gap+p*h*.7,y+q*h,.09),n.at(f,u+i*gap+r*h*.7,y+s*h,.09),.07)}))}
    sign('ANNO',NW,4.75,12.45,.55,1.05);sign('1633',NW,3.9,11.05,.5,1.55)
    // Thick set-offs with tiles at the feet of the gables, a red door in the western one.
    const heel=(f,u0,u1,y,o,own=[])=>{const g=face(f.at(u0,o),f.at(u1,o));wall(()=>k.solid([g.at(0),g.at(g.long),f.at(u1,-.1),f.at(u0,-.1)],-1.5,y,{under:false,openings:own}));cope(g,-.12,g.long+.12,y-.02,y+.42,.15,-o-.05);return g}
    const W1=heel(NW,-.1,9.1,5.45,.95);leaf(W1,2.75,1.95,1,2.5);heel(NW,9.1,13.35,5.85,.75);loose('#cfcabf',PLAIN,()=>{for(let i=0;i<4;i++)block(NW,9.9,12.6,5.2-i*.18,5.28-i*.18,.82+.1-i*.02)})
    heel(NE,9.6,13.2,4.4,.8);loose(DOOR,WOOD,()=>block(NE,8.6,9.4,2.1,4,.05))
  })

  /* ---- East wing of the 1540s ---- */
  const e=[7.7,6.1],s=[-20.6,39],t=[-13.7,45.5],EC=face(e,s),ES=face(s,t),EE=face(t,[14.7,12.5]),EL=EC.long,EY=6.2,ER=5.9,EJ=3.3,EF=face(EC.at(0,-.35),EC.at(EL,-.35)),PE=[.15,2.1,4.1,6,7.7,9.2,11.3,13.7,16.2,18.1,20.4,22.6,25,27,29,31,33,35,36.8,38.7,40.6,41.8],DEEP=ES.long
  story(['East wing','Ostflügel'],['The oldest part of the castle, built for Christian III by Martin Bussert in the 1540s. Only this wing of his building survives.','Der älteste Teil des Schlosses, in den 1540er Jahren von Martin Bussert für Christian III. erbaut. Von seinem Bau steht nur noch dieser Flügel.'],()=>{
    const up=[...win(EC,4.65,fit([3.1,5,12.5,14.95],PE,1.4),{h:1.42,w:1.4}),...win(EC,4.8,fit([8.4,21.5,23.8,30,35.9,37.75],PE,1.35),{h:.82,w:1.35})],low=[...win(EF,1.02,fit([1.15,3.1,5.05,8.4,10.3,12.5,15,17.1,21.5,23.8,30,32,34,37.75,39.65],PE,1.2),{h:1.2,w:1.2}),...win(EF,1.15,[26,28.1],{h:.65,w:.85})],end=win(ES,4.55,[3.05,6.6],{h:.85,w:1.3})
    const outer=win(EE,3.7,[3,6,9,12,15,27.5,30.5,33.5,36.5,40],{h:1.35,w:1.05,deep:.22})
    wall(()=>{k.solid([e,s,t,EE.at(EE.long)],EJ,EY,{openings:[...up,...end,...outer]});k.solid([EF.at(0),EF.at(EL),t,EE.at(EE.long)],-1.6,EJ,{under:false,over:false,openings:low})})
    posts(EC,PE,EJ,EY);rails(EC,0,EL,[4.55,EY-.08]);fans(EC,PE,EJ+.2,4.5,.46);jetty(EC,PE,EJ)
    posts(EF,PE,0,EJ-.3);rails(EF,0,EL,[.1,.92,2.55]);fans(EF,PE.filter(u=>u<17||u>28),.2,.88,.46);posts(EF,[25.4,27.6],.2,2.5,.14);leaf(EF,19.4,.1,1.3,2.4);loose('#3a4146',GLASS,()=>block(EF,18.8,20,2.62,2.9,.09))
    loose(FOOT,PLAIN,()=>{block(EF,0,EL,-1.6,.02,.06);block(ES,0,DEEP,-1.6,.12,.05)});for(const u of [14,22.4,36.8])pipe(EC,u,.1,EY)
    // The south end: brick below, timbers above.
    const q=[.1,2.05,4.05,5.7,7.6,DEEP-.1];posts(ES,q,EJ,EY);posts(ES,[1.1,2.8,3.4,4.6,5.15,6.3,6.95,8.5],EJ,4.45,.15);rails(ES,0,DEEP,[EJ+.1,4.48,EY-.3],.2);leaf(ES,7,.15,.95,2);loose('#c9c4b8',PLAIN,()=>{for(let i=0;i<9;i++)block(ES,.15,.95,.55+i*.24,.62+i*.24,.05)})
    tiled(EC,0,EL,DEEP,EY,ER,{hip:[0,4.6],over:.18});
    {const f=face(EE.at(EE.long),e);k.using({ink:LIME,kind:PLASTER},()=>k.polygon([pt(f.at(0),EY),pt(f.at(f.long),EY),pt(f.at(f.long/2),EY+ER)]))}
    for(const [u,h] of [[1.2,1.3],[13,1.1],[19.5,1.2],[37.6,1.6]]){const [x,z]=EC.at(u,-DEEP/2-.3);chimney(x,z,EY+ER-1.2,EY+ER+h)}
    // Annex on the garden side with its chimney on the gable.
    const A=face([-1.5,31.6],[2.6,35.1]),C=face([2.6,35.1],[7.1,29.9]),D=face([7.1,29.9],[3.2,26.4]);wall(()=>{k.solid([A.at(-2.5),A.at(A.long),C.at(C.long),D.at(D.long+2.5)],-.5,7.05,{under:false,openings:[...win(A,4.9,[2,4],{h:1.2,w:1,deep:.22}),...win(A,2.6,[3.8],{h:.9,w:.9,deep:.22}),...win(D,4.9,[1.4,3.6],{h:1.2,w:1,deep:.22}),...win(C,4.9,[2,4.9],{h:1.2,w:1,deep:.22})]});k.polygon([pt(C.at(0),7.05),pt(C.at(C.long),7.05),pt(C.at(C.long/2),10.3)])})
    tiled(A,-6.2,A.long,C.long,7.05,3.25,{over:.3});loose('#d6d1c6',PLAIN,()=>{for(let u=.2;u<A.long;u+=.34)block(A,u,u+.17,6.65,6.85,.08)});{const [x,z]=C.at(C.long/2,-.45);chimney(x,z,9.4,11.5)}
    wall(()=>k.solid([[12.2,16.1],[14.3,17.8],[17.1,14.8],[14.7,12.5]],0,4.6,{under:false}));{const f=face([12.2,16.1],[14.3,17.8]);tiled(f,-.2,f.long,4,4.6,1.4,{over:.2})}
  })
  /* ---- The lower house between both wings ---- */
  story(['Link in the corner','Bau in der Ecke'],['A lower house joins the wing of 1633 to the older east wing.','Ein niedrigerer Bau verbindet den Flügel von 1633 mit dem älteren Ostflügel.'],()=>{
    const F=face([16,-.1],[9.4,7.5]),O=face([14.7,12.5],[23.2,3.4]),L=face(F.at(0,-.3),F.at(F.long,-.3)),p=[.12,1.9,3.1,4.5,5.85,7.2,8.6,F.long-.1];
    wall(()=>{k.solid([F.at(-2.5),F.at(F.long+1),O.at(-.5),O.at(O.long)],3,6.3,{openings:[...win(F,4.05,[1.1,3.8,5.15,6.5,7.9],{h:1.65,w:1.05}),...rows(O,[[3.3,[2.6,5.4,9.2],{n:1,w:1.05,h:1.95,kind:'round',over:false,sill:false,rim:0,deep:.32,back:'pane',bars:[4,5,SASH]}]])]});k.solid([L.at(-2.5),L.at(L.long+1),O.at(-.5),O.at(O.long)],-1.5,3,{under:false,over:false,openings:win(L,1.05,[2.5,3.8,5.15,6.5,7.9,9.2],{h:1.15,w:1.05})})})
    posts(F,p,3,6.3);rails(F,0,F.long,[4,6.2]);jetty(F,p,3,.3);posts(F,p.slice(1).map((u,i)=>(u+p[i])/2),3.2,3.95,.13);posts(L,p,0,2.7);rails(L,0,F.long,[.12,.96,2.35]);fans(L,p.slice(1),.2,.9,.46);leaf(L,.95,.1,1,2.1);loose(FOOT,PLAIN,()=>block(L,0,L.long,-1.5,.04,.05));pipe(F,3.1,.1,6.3)
    loose('#d9d4c9',PLAIN,()=>{for(const u of [2.6,5.4,9.2]){arch(O,u,3.3,4.75,.72,.16,.09,8);block(O,u-.75,u+.75,3.1,3.3,.16);for(const s of [-1,1])block(O,u+s*.98-.12,u+s*.98+.12,4.6,4.8,.14)}});loose('#3a3b3c',PLAIN,()=>{for(const u of [2.6,7.3])block(O,u-1.4,u+1.4,1.9,2.2,1)})
    tiled(F,-4.5,F.long+.6,8.1,6.3,3.9,{over:.2})
  })
  /* ---- Southern house of the 1750s ---- */
  const G=-1.4,SY=4.15,SR=6.15,w=[-41.7,31.1],x=[-47.2,39.3],y=[-32.6,49],v=[-27.1,40.8],SS=face(x,y),SE=face(y,v),SN=face(v,w),SW=face(w,x)
  story(['South wing','Südflügel'],['A store house of the 1750s, mostly of timber framing. Its loading doors stand above each other in the eastern gable.','Ein Speicher aus den 1750er Jahren, überwiegend aus Fachwerk. Seine Ladeluken liegen im Ostgiebel übereinander.'],()=>{
    const five=[1.8,4.7,7.6,10.5,14.9],op=[...win(SS,.0,five,{h:1.02,w:1.15}),...win(SS,2.92,five,{h:.98,w:1.15}),...win(SN,.3,five,{h:1,w:1.1}),...win(SN,2.95,[1.8,4.7,10.5,14.9],{h:1.02,w:1.15}),...win(SE,-.5,[2.55],{h:1.1,w:1.15}),...win(SE,2.55,[2.55],{h:1.1,w:1.15}),...win(SW,-.35,[2.6,7.25],{h:1.1,w:1.15}),...win(SW,2.65,[2.6,7.25],{h:1.1,w:1.15})]
    wall(()=>{k.solid([w,x,y,v],G-1.4,SY,{under:false,openings:op});for(const f of [SE,SW])k.polygon([pt(f.at(0),SY),pt(f.at(f.long),SY),pt(f.at(f.long/2),SY+SR)])})
    for(const f of [SS,SN]){const l=f.long,q=[.1,3.25,6.2,9.1,12.1,13.7,16.2,l-.1];posts(f,q,1.45,SY);posts(f,Array.from({length:22},(_,i)=>.55+i*.76).filter(u=>q.every(p=>Math.abs(p-u)>.3)&&u<l-.3),1.55,2.75,.14);rails(f,0,l,[1.55,2.82,SY-.08],.18);hatch(f,13,3,.7,.95);if(f===SS){hatch(f,9.05,.05,.7,.95);hatch(f,13,.05,.7,.95)}else leaf(f,7.6+1.9,-.9,1.1,2)}
    // Gables with posts, rails and struts under the slopes.
    const half=SE.long/2,top=u=>SY+SR*(1-Math.abs(u-half)/half),levels=[5.35,6.55,7.7,8.85]
    for(const f of [SE,SW]){
      const q=[.12,1.85,3.35,4.95,6.5,8,f.long-.12];posts(f,q,G,SY);posts(f,[1,2.6,4.1,5.7,7.25,8.9],1.35,2.6,.14);rails(f,0,f.long,[G+.12,.95,1.4,2.62,SY-.05],.18);posts(f,[1.85,8],SY,SY+1.2);
      loose(RED,PLAIN,()=>{for(const h of levels){const d=half*(1-(h-SY)/SR);block(f,half-d,half+d,h-.08,h+.08,.055,-.04)}for(const u of [3.35,4.2,5.7,6.5])block(f,u-.08,u+.08,SY,Math.min(top(u)-.1,8.85),.045,-.04);for(const e of [-1,1]){k.beam(n.at(f,half+e*4.6,SY+.1,.02),n.at(f,half+e*2.9,5.3,.02),.14,.1);k.beam(n.at(f,half+e*2.6,6.6,.02),n.at(f,half+e*1.75,7.65,.02),.13,.1);k.beam(n.at(f,half+e*.15,8.95,.02),n.at(f,half+e*.62,9.4,.02),.13,.1)}block(f,half-.08,half+.08,8.85,top(half)-.2,.045,-.04)})
    }
    for(const [h,r] of [[2.05,1.95],[5.3,2.1],[7.75,1.5]])hatch(SE,5.55-(h>5?.5:0),h,1.5,r,.1);hatch(SE,2.95,5.6,.6,.75);hatch(SE,7,5.6,.6,.75);loose(DOOR,WOOD,()=>block(SE,4.9,7.1,G,.75,.1));leaf(SW,3.95,G+.1,1.35,2.15);hatch(SW,4.55,5.5,.55,.8);hatch(SW,4.55,7.8,.5,.75)
    tiled(SS,-.3,SS.long+.3,SE.long,SY,SR,{over:.2});loose('#3d4a52',GLASS,()=>{const z=SR/half;for(const u of [2.2,5,7.7,9.3,10.5,13.3,14.7]){const at=(e,h)=>n.at(SS,u+e,h,-(h-SY)/z+.03);put([at(-.4,6.1),at(.4,6.1),at(.4,7.1),at(-.4,7.1)],[SS.n[0],1,SS.n[1]]);}});loose('#6d7579',PLAIN,()=>{const z=SR/half;for(const u of [2.2,5,7.7,9.3,10.5,13.3,14.7])for(const [a,b,c,d] of [[-.44,6.05,.44,6.05],[-.44,7.15,.44,7.15],[-.44,6.05,-.44,7.15],[.44,6.05,.44,7.15]])k.beam(n.at(SS,u+a,b,-(b-SY)/z+.06),n.at(SS,u+c,d,-(d-SY)/z+.06),.09,.1)})
    n.hedge([SS.at(1,2),SS.at(17.4,2)],G-.1,{h:1.1,w:1.1,ink:'#5b7a3a'});loose('#a49b8c',PLAIN,()=>k.solid([SW.at(1,2.4),SW.at(6,2.4),SW.at(6,0),SW.at(1,0)],G-1,G+.04))
  })

  /* ---- Walls, court and ramparts ---- */
  story(['Court and its wall','Hof und Hofmauer'],['The west wing was pulled down in the nineteenth century. A wall with tiles on top closes the court there today.','Der Westflügel wurde im 19. Jahrhundert abgerissen. Heute schließt dort eine Mauer mit Ziegeln den Hof.'],()=>{
    // path: outer side to the left seen along it; y0 foot, top height.
    const fence=(path,tops,thick=.7)=>path.slice(1).forEach((p,i)=>{const f=face(path[i],p),[h,g]=[tops[i],tops[i+1]],c=Math.max(1,Math.round(f.long/4));for(let j=0;j<c;j++){const u=f.long*j/c,q=f.long*(j+1)/c,H=mix(h,g,(j+.5)/c);wall(()=>k.solid([f.at(u),f.at(q),f.at(q,-thick),f.at(u,-thick)],-2.6,H,{under:false}));k.using({ink:OLD,kind:TILES},()=>{for(const e of [1,-1])put([n.at(f,u,H-.08,e>0?.16:-thick-.16),n.at(f,q,H-.08,e>0?.16:-thick-.16),n.at(f,q,H+.3,-thick/2),n.at(f,u,H+.3,-thick/2)],[e*f.n[0],1,e*f.n[1]])});loose('#a34a31',PLAIN,()=>k.beam(n.at(f,u,H+.32,-thick/2),n.at(f,q,H+.32,-thick/2),.24,.14))}})
    fence([[-27.9,-21.8],[-29.3,-11],[-54,30]],[2.65,2.65,2.3]);{const I=face([-53.4,30.36],[-28.7,-10.64]);loose('#d4cfc4',PLAIN,()=>{for(const u of [8.6,11.4,14.2,17])arch(I,u,.1,1.2,1.05,.16,.1,9)});loose('#c9c3b6',PLAIN,()=>{for(const u of [11.4,14.2,17])n.sheet(I,[[u-1,.1],[u+1,.1],...Array.from({length:9},(_,i)=>[u+Math.cos(i*Math.PI/8),1.2+Math.sin(i*Math.PI/8)])],.04)});loose(DOOR,WOOD,()=>n.sheet(I,[[8,.1],[9.2,.1],...Array.from({length:9},(_,i)=>[8.6+Math.cos(i*Math.PI/8)*.6,1.4+Math.sin(i*Math.PI/8)*.55])],.08))}
    fence([[-32.6,49],[-25,57.6],[-19,60.6],[-14.6,55.4],[-13.3,45.6]],[1.5,2.6,3.4,3.9,4.4],.6)
    n.hedge([[-31,53.4],[-25.6,59.2],[-18.4,62.6],[-12.8,55.8],[-11.5,48]],3.4,{h:1.3,w:1.3,ink:'#4c6632'})
    // Earth that reaches up to the wall from outside.
    loose(GRASS,PLAIN,()=>{const rim=[[-28.6,-21.8],[-30,-11],[-54.7,29.6]],out=[[-32.6,-22.5],[-34.4,-12],[-59,27.4]];for(let i=0;i<2;i++)for(let j=0;j<8;j++){const p=(l,t,o)=>{const x=mix(l[i][0],l[i+1][0],t),z=mix(l[i][1],l[i+1][1],t);return [x,o?ground(x,z)-.2:1.85-.3*(i+t)/2,z]};put([p(rim,j/8),p(rim,(j+1)/8),p(out,(j+1)/8,1),p(out,j/8,1)],[0,1,0])}
      const r2=[[-32.6,49.3],[-25.2,58],[-19,61.2],[-14,55.6],[-12.9,45.8]],o2=[[-34,53],[-27,61],[-17.5,65.5],[-10.5,56.5],[-9.5,46]],hs=[-.6,2.1,2.9,3.2,2.6];for(let i=0;i<4;i++)put([[r2[i][0],hs[i],r2[i][1]],[r2[i+1][0],hs[i+1],r2[i+1][1]],[o2[i+1][0],ground(...o2[i+1])-.25,o2[i+1][1]],[o2[i][0],ground(...o2[i])-.25,o2[i][1]]],[0,1,0])})
  })
  const LAWN=(()=>{let r=[[-20,-10.5],[1.5,2],[-24,33.5],[-42.5,23]];for(let q=0;q<4;q++)r=r.flatMap((a,i)=>{const b=r[(i+1)%r.length],t=q?.25:.16;return [[mix(a[0],b[0],t),mix(a[1],b[1],t)],[mix(a[0],b[0],1-t),mix(a[1],b[1],1-t)]]});return r})()
  // Field stones, slabs and lawn.
  loose('#a09688',PAVING,()=>{const q=2.2;for(let i=-26;i<8;i++)for(let j=-12;j<29;j++){const x=i*q,z=j*q,c=[[x,z+q],[x+q,z+q],[x+q,z],[x,z]];if(!c.some(p=>within(COURT,...p)))continue;k.quad(...c.map(([a,b])=>[a,yard(a,b)+.05,b]),c)}})
  loose('#82994d',PLAIN,()=>{const c=[-21,12];LAWN.forEach((a,i)=>{const b=LAWN[(i+1)%LAWN.length],p=(q,t)=>{const x=mix(c[0],q[0],t),z=mix(c[1],q[1],t);return [x,yard(x,z)+.13+(1-t)*.12,z]};put([p(a,.2),p(b,.2),p(c,1)],[0,1,0]);for(let j=1;j<5;j++)put([p(a,j*.2),p(a,j*.2+.2),p(b,j*.2+.2),p(b,j*.2)],[0,1,0])})})
  const strip=(path,wide,ink,lift=.13,kind=PAVING)=>loose(ink,kind,()=>path.slice(1).forEach((p,i)=>{const f=face(path[i],p),c=Math.max(1,Math.round(f.long/3));for(let j=0;j<c;j++){const q=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+lift,z]};put([q(f.long*j/c,wide/2),q(f.long*(j+1)/c,wide/2),q(f.long*(j+1)/c,-wide/2),q(f.long*j/c,-wide/2)],[0,1,0])}}))
  strip([[-25.5,-15.2],[12,3.5]],.8,'#bdb6aa');strip([[-24.8,-16.6],[12.7,2.1]],.8,'#bdb6aa');strip([[6.5,2.5],[-22,35.5]],.8,'#bdb6aa');strip([[5.2,1.5],[-23.2,34.5]],.8,'#bdb6aa')
  strip([...PARK.slice(0,16)],2.6,'#b9ab92',.14);strip([[26,-34],[-24,-59.5],[-70,-83]],2.4,'#b9ab92',.14);strip([[-46,30],[-52,42],[-75,72]],2.4,'#b9ab92',.14)
  const heap=['#5c7a36','#668640','#52702f','#5f7f38','#728a44'],built=[[a,b,c,d],[e,s,t,[14.7,12.5]],[w,x,y,v],[[16,-.1],[9.4,7.5],[14.7,12.5],[23.2,3.4]],[[-1.5,31.6],[2.6,35.1],[7.1,29.9],[3.2,26.4]]],oak=(x,z,h,kind='round',ink)=>{if(town.dry(x,z)&&!built.some(r=>off(r,x,z)<3.2)&&!town.houses.some(q=>within(q.rings[0],x,z)))tree(x,z,{h,kind,ink:ink||heap[Math.floor(k.roll()*5)]})}
  const great=(x,z,h)=>{const y=ground(x,z)-.2,ink=['#557233','#5f7d3a','#4c682f'];loose('#5b4a39',WOOD,()=>{k.cone(x,z,h*.035,h*.024,y,y+h*.42,7);for(let i=0;i<4;i++){const a=i*1.57+k.roll();k.beam([x,y+h*.24,z],[x+Math.cos(a)*h*.16,y+h*.46,z+Math.sin(a)*h*.16],h*.022)}})
    for(let i=0;i<26;i++){const t=i/25,a=i*2.4+k.roll()*.6,d=h*(i<10?.27:i<20?.21:.07)*(.8+k.roll()*.35),v=y+h*(i<10?.33+k.roll()*.12:i<20?.5+k.roll()*.14:.7+k.roll()*.12),r=h*(.12+k.roll()*.04),c=[x+Math.cos(a)*d,z+Math.sin(a)*d],w=[k.roll()*.12+.9,k.roll()*.25+.6];loose(ink[i%3],LEAVES,()=>{k.cone(...c,r*.5,r,v-r*.75,v-r*.05,7,{under:false});k.cone(...c,r,r*w[1],v-r*.05,v+r*.55,7,{under:false});k.cone(...c,r*w[1],0,v+r*.55,v+r*w[0],7,{under:false})})}}
  great(-23,13,14.5);for(const [x,z] of town.trees)if(within(PARK,x,z)&&!within(COURT,x,z)&&Math.hypot(x+36,z+27)>3&&!(z>40&&z<66&&x<-40)){if(Math.hypot(x+10,z-12)<72&&!built.some(r=>off(r,x,z)<4))great(x,z,13+k.roll()*4);else oak(x,z,x>0&&z<40?12+k.roll()*3:14+k.roll()*5,['round','crown'][Math.floor(k.roll()*2)])}
  for(const [x,z] of [[17,34],[8,48],[-70,30],[40,-22],[-45,-52]])oak(x,z,13+k.roll()*4)
  // The quay at the fjord.
  {const line=SHORE;loose('#9c968b',RUBBLE,()=>{for(let i=1;i<line.length;i++){const f=face(line[i],line[i-1]);k.solid([f.at(f.long,0),f.at(0,0),f.at(0,26),f.at(f.long,26)],SEA-3,QUAY+.22+i*.01)}})}
  for(const [x,z,t] of [[-8,-7,40],[-9,-6.4,200],[4,8,120],[-26,-9,70],[-33,20,10],[-34,20.8,190],[-45,53,90],[-60,60,50],[-15,41,300],[-40,55.5,20],[-42,56,120]])person(x,z,t,{coat:['#4b5a70','#8a6b52','#5d6b52','#7a4a48'][Math.abs(t)%4]})
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:SEA,clear:(x,z)=>within(PARK,x,z)||!town.dry(x,z),tree,trees:150,street:'#8b8984',ground:'#a19a8d',roofs:[['#b85a3a',TILES],['#a5583c',TILES],['#55565c',TILES],['#9d5b44',TILES]],walls:['#e6e3da','#dcd6c8','#c98f66','#d8bd84','#a9604a']})
}

export const castle={
  id:'aalborghus',name:['Aalborghus Castle','Schloss Aalborghus'],place:['Denmark','Dänemark'],spot:[9.92448,57.04946],zero:4.9,dem:'aalborghus',usual:2025,seed:1633,reach:200,sea:{y:SEA,ink:'#4f7480'},
  soil:{uGrass:'#7a9348',uDry:'#9a9a5c',uSoil:'#8b7d62',uRock:'#7f7768',uTree:'#4a6030'},sun:[205,40],air:['#86b1d6','#dfe7ea'],haze:.00014,fade:[520,960],fields:.2,farthest:560,
  stages:[[2025,['Today','Heute'],['The half-timbered castle round its court at the Limfjord, as it stands today.','Das Fachwerkschloss um seinen Hof am Limfjord, wie es heute steht.']]],
  home:[[-14,3,6],238,30,104],cover:[[-13,3,7],234,28,98],table:[-9,11,51,237],mini:{view:[[-10,3,9],232,33,122],foot:-2},
  sights:[
    [['Castle court','Schlosshof'],[-2,4,0],232,7,46],[['North wing','Nordflügel'],[2,3,-4],240,8,26],[['East wing','Ostflügel'],[0,3.6,13],318,3,24],[['Gable of 1633','Giebel von 1633'],[-27.5,6.5,-28],262,3,31],
    [['South wing and rampart','Südflügel und Wall'],[-36,3.4,42],181,7,31],[['Loading doors','Ladeluken'],[-29.5,3.6,45],103,7,13.5],[['Outer side to the fjord','Außenseite zum Fjord'],[-2,4,-22],338,9,56],[['Castle and Limfjord from the air','Schloss und Limfjord aus der Luft'],[-6,0,-20],196,30,230]
  ],
  cuts:[],
  story:[
    ['A medieval castle called Aalborghus stood in the town. Skipper Clement took it in the civil war known as the Count\'s Feud, in the 1530s.','In der Stadt stand eine mittelalterliche Burg namens Aalborghus. Skipper Clement nahm sie in den 1530er Jahren in dem Bürgerkrieg ein, der als Grafenfehde bekannt ist.'],
    ['Christian III had a new castle built in the 1540s, right at the fjord. The builder was Martin Bussert. It had three wings, a wall to the north, ramparts and moats.','Christian III. ließ in den 1540er Jahren unmittelbar am Fjord ein neues Schloss errichten. Der Baumeister war Martin Bussert. Es hatte drei Flügel, eine Mauer nach Norden, Wälle und Gräben.'],
    ['The castle proved of little use as a fortress. It became the residence of the governor of the district. Of the first building only the east wing survives.','Als Festung taugte das Schloss wenig. Es wurde Sitz des königlichen Lehnsmanns. Vom ersten Bau steht nur noch der Ostflügel.'],
    ['The north wing followed in 1633 and the south wing in the 1750s, mostly in timber framing. In the nineteenth century the west wing was pulled down and the moats were filled in.','1633 kam der Nordflügel hinzu und in den 1750er Jahren der Südflügel, überwiegend aus Fachwerk. Im 19. Jahrhundert wurden der Westflügel abgerissen und die Gräben zugeschüttet.'],
    ['The castle was restored in the 1950s and 1960s. Grass and large single trees show the line of the old ramparts today.','In den 1950er und 1960er Jahren wurde das Schloss restauriert. Rasen und große einzelne Bäume zeigen heute den Verlauf der alten Wälle.']
  ],
  themes:[],
  sources:[['Lex, the Danish national encyclopedia: Aalborg Castle (Danish)','https://lex.dk/Aalborg_Slot'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The castle, the paths and the town follow the outlines in OpenStreetMap. Heights, timbers and windows of the court, the western gable and the southern house come from seven photographs solved together with that plan, so they should be right to about half a metre. The outer sides towards the fjord and the garden are read from single oblique photographs and are less certain. The shape of the ramparts is an estimate, and the houses of the town are simplified. The rooms inside are not shown.','Schloss, Wege und Stadt folgen den Umrissen in OpenStreetMap. Höhen, Balken und Fenster des Hofs, des Westgiebels und des Südflügels stammen aus sieben Fotografien, die zusammen mit diesem Grundriss ausgewertet wurden, und dürften auf etwa einen halben Meter stimmen. Die Außenseiten zum Fjord und zum Garten sind aus einzelnen schrägen Fotografien abgelesen und weniger sicher. Die Form der Wälle ist geschätzt, und die Häuser der Stadt sind vereinfacht. Die Innenräume sind nicht gezeigt.'],
  land,build
}
