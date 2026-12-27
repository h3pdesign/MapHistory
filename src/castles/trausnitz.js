import {pave,surveyed} from './survey.js'
import {drum,side} from './facade.js'
import {carpenter,F,front,rail,spot} from './timber.js'
import {arc,ASHLAR,BRICK,frame,IRON,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Roofs and most walls from the survey; the arcades of the court, the northern range, the building with the clock and the keep by hand after photographs.
const WHITE='#ebe7db',OCHRE='#dcc594',RUST='#cdb27b',BRICKS='#c2ab99',PALE='#ddd6c6',TILE='#9a604c',OLD='#7d5548',DARK='#43352d',COPPER='#6d9484',TALUS='#75675c',INNER='#ddd4c6'
const make=k=>carpenter(k,{stone:OCHRE,trim:RUST,roof:TILE,dark:DARK,bar:'#4a4038'}),plain={windows:null,dormers:false,chimneys:false,finial:0}
const NORTH=F([-36.9,-13.5],[-2.7,-31.7]),WEST=F([-27.3,2.2],[-36.9,-13.5]),TOWER=[-25.7,5.4]
// The building with the clock: its corners at the court and outside.
const GATE=F([8.5,-13.9],[-.8,-.9]),OUT=F([7.9,5.3],[17.2,-7.7])
const COURT=[[-37,-13.5],[-2,-32],[13,-20],[-1,0],[-16,15],[-26,17],[-29,2]]
const nearCourt=(x,z)=>{const d=(x+36.9)*WEST.n[0]+(z+13.5)*WEST.n[1];return Math.hypot(x-TOWER[0],z-TOWER[1])<3.1||x>-37&&x<-25&&z<3&&d>-1&&d<4}

const tools=k=>{
  const m=make(k),{block,loose,arch,pane}=m,panel=(f,u0,u1,y0,y1,o,ink,kind=PLAIN)=>loose(ink,kind,()=>k.quad(spot(f,u0,o,y0),spot(f,u1,o,y0),spot(f,u1,o,y1),spot(f,u0,o,y1)))
  /** A window under a hood of boards, as on the white walls. */
  const hood=(f,u,y,w,h,o={})=>{loose(DARK,PLAIN,()=>block(f,u-w/2-.22,u+w/2+.22,y+h+.12,y+h+.24,.34));return pane(f,u,y,w,h,{ink:'#d8d2c3',frame:.1,bars:[2,3],...o})}
  /** A window in a frame of rough plaster with a crown of stones. */
  const rustic=(f,u,y,w,h,{crown=true,...o}={})=>{loose(RUST,PLAIN,()=>{if(crown){block(f,u-w/2-.42,u+w/2+.42,y+h+.24,y+h+.46,.06);block(f,u-w*.3,u+w*.3,y+h+.46,y+h+.66,.06)}block(f,u-w/2-.26,u+w/2+.26,y-.5,y-.14,.04)});return pane(f,u,y,w,h,{ink:RUST,frame:.24,bars:[2,3],...o})}
  /** An open arch of the galleries, a white room behind it, with balusters. */
  const bay=(f,u,y,w,h,{deep=2.3,rails=true,back=INNER}={})=>{
    panel(f,u-w/2,u+w/2,y,y+h,-deep+.04,back,PLASTER);loose(RUST,PLAIN,()=>{arch(f,u,y+h-w/2-.1,y+h-w/2,w/2,.2,.07,10);for(const s of [-1,1])block(f,u+s*(w/2+.16)-.18,u+s*(w/2+.16)+.18,y+h-w/2-.24,y+h-w/2-.02,.13)})
    if(rails)loose(DARK,PLAIN,()=>rail(k,f,u-w/2,y,u+w/2,y,-.22));return [[f.at(u),y,'round',w,h,deep,'stone']]
  }
  /** A white chimney with a small lantern under a point. */
  const stack=(x,z,y,h,w=.9,turn=30)=>{loose(WHITE,PLASTER,()=>{k.box(frame(x,z,turn),w,w,y,y+h);k.box(frame(x,z,turn),w+.2,w+.2,y+h*.62,y+h*.68);k.box(frame(x,z,turn),w+.2,w+.2,y+h-.12,y+h)});for(const b of [0,90,180,270])loose(DARK,PLAIN,()=>{const f=side(x,z,w/2,b+turn,w);for(const u of [w*.33,w*.67])block(f,u-.1,u+.1,y+h*.74,y+h*.88,.02,-.02)});loose(WHITE,PLAIN,()=>k.cone(x,z,w*.72,.03,y+h,y+h+w*.8,4))}
  const vane=(x,z,y,h=2)=>loose(COPPER,PLAIN,()=>{k.cone(x,z,.07,.2,y,y+.25,7);k.cone(x,z,.2,.04,y+.25,y+.5,7);k.cone(x,z,.05,.03,y+.4,y+h,5)})
  const tiles=(draw,ink=TILE)=>k.using({ink,kind:TILES},draw)
  return {...m,panel,hood,rustic,bay,stack,vane,tiles}
}

function openings(k,ground,data){
  // No trees and no lawn in the inner court.
  data.around.trees=data.around.trees.filter(([x,z])=>!within(COURT,x,z));pave(data,COURT)
  const {loose,block,arch,pane,slit,hood,rustic,door,round}=tools(k),list=[],put=(...o)=>o.forEach(q=>list.push(...q))
  // Prince's Building: the gable above the town, the wing beside it, the long side to the west.
  {
    const g=F([-51,-21.5],[-61.9,-13.2]),n=F([-62.8,-12.7],[-66.8,-10.8]),w=F([-66.8,-10.8],[-59.9,1.4]),r=F([-59.7,1.6],[-56.6,-.4]),m=F([-55.1,-1.3],[-49.4,8.1]),q=F([-47.3,11.5],[-45.3,14.7])
    put(hood(g,1,12,1.6,1.9),hood(g,4.2,12,1.4,1.9),hood(g,9.6,12,1.4,1.7),hood(g,12.1,12,.65,1.8,{bars:[1,3]}),hood(g,1.1,8,1.6,1.8),hood(g,5.2,8,1.6,1.8),hood(g,9.8,8,1.5,1.8),hood(g,11.9,8,.7,1.8,{bars:[1,3]}),hood(g,1.3,3.2,1.3,2.3),hood(g,6.4,3.2,1.3,2.2),hood(g,10.1,3.2,1.3,2.2))
    for(const u of [2.4,4.5,8.3])put(pane(g,u,16.1,1.1,1.4,{ink:WHITE}));for(const u of [4.4,7.6])put(pane(g,u,19.2,.6,.9,{ink:WHITE,bars:[2,2]}));for(const u of [1,3.8,7.4,9.6])put(pane(g,u,0,.8,1,{ink:WHITE,bars:[2,2]}))
    loose(WHITE,PLASTER,()=>{for(const y of [11.3,15.2,18.2])block(g,.1,g.long-(y>15.3?3+(y-15)*.6:.1),y,y+.2,.14);block(g,5.7,7.1,14,22.6,.5)});loose('#d9d3c4',PLAIN,()=>{block(g,5.5,7.3,22.6,23.1,.66,-.5);block(g,5.5,7.3,15.6,15.9,.6);for(const u of [1.1,5.2])block(g,u-.9,u+.9,6.7,7,.2)})
    put(hood(n,2,12,1.2,2),hood(n,2,3,1.2,2.2));for(const u of [2.7,6.2,8.7])put(hood(w,u,12,1.4,2.1),hood(w,u,7.9,1.35,2.1,{kind:'round',frame:0,bars:[2,4]}),hood(w,u,3,1.4,2.1));for(const y of [12.7,10.6,8.5,6.3,4])put(pane(w,11.9,y,1.1,.8,{ink:WHITE,bars:[2,2]}))
    for(const y of [11.2,6.6,2.4])put(hood(r,1.7,y,.9,1.4));for(const u of [1.6,4.2,6.8,9.6])put(pane(m,u,10.6,1.1,1.5,{ink:WHITE}));for(const u of [2,5.2,8.6])put(hood(m,u,6.2,1.45,2.1));for(const u of [2,5.2,8.6])put(pane(m,u,2.2,1,1.4,{ink:WHITE}));put(door(m,8.2,-4.4,1.2,2.4),hood(q,1.9,10.2,1.4,1.8),hood(q,1.9,5.6,1.3,2))
    loose(WHITE,PLASTER,()=>{for(const [u,y] of [[3.4,3.6],[7,5.6]])block(m,u-.55,u+.55,-7,y,.9,-.1,1.3)});loose(TILE,TILES,()=>{for(const [u,y] of [[3.4,3.6],[7,5.6]])k.quad(spot(m,u-.7,1.05,y),spot(m,u+.7,1.05,y),spot(m,u+.7,-.05,y+.8),spot(m,u-.7,-.05,y+.8))})
    // The bay with the large barred window.
    const b=F([-49.4,8.1],[-47.3,11.5]).part(-.2,3.8,1.3);loose(WHITE,PLASTER,()=>block(b,0,b.long,3.6,11.6,0,-1.6));loose(DARK,PLAIN,()=>block(b,.4,b.long-.4,11,11.15,.5));loose('#363e45',PLAIN,()=>block(b,.8,b.long-.8,7.6,10.7,.02));loose('#2e2b29',IRON,()=>{for(let u=.8;u<=b.long-.7;u+=.4)block(b,u-.03,u+.03,7.5,10.8,.18,.12);for(const y of [8.2,8.9,9.6,10.3])block(b,.8,b.long-.8,y,y+.06,.2,.12);block(b,1.2,b.long-1.2,4.6,6.4,.02)});loose(TILE,TILES,()=>k.quad(spot(b,-.2,.3,11.5),spot(b,b.long+.2,.3,11.5),spot(b,b.long+.2,-1.4,12.4),spot(b,-.2,-1.4,12.4)))
    // The gable to the south.
    const s=F([-43.1,18.4],[-28.6,9.5]),e=F([-28.7,9.3],[-25.9,7.8]);put(pane(s,5.6,16.8,1.2,1.7,{ink:WHITE}),pane(s,9.8,16.9,1.3,1.8,{ink:WHITE}));for(const u of [2.6,5.8,10.4,13.8])put(pane(s,u,11.8,1.3,1.8,{ink:WHITE}),pane(s,u,7.6,1.2,1.8,{ink:WHITE}),pane(s,u,3.2,1.2,1.7,{ink:WHITE}));put(door(s,10.4,ground(...s.at(10.4,1)),1.3,2.4),pane(e,1.5,12,.9,1.5,{ink:WHITE}),pane(e,1.5,7.8,.9,1.5,{ink:WHITE}))
    loose(WHITE,PLASTER,()=>{for(const y of [10.6,15.2])block(s,.2,s.long-.2,y,y+.18,.12);block(s,7.1,8.4,10.8,23.4,.6)});loose(TILE,TILES,()=>k.quad(spot(s,8.9,.6,15.6),spot(s,10.7,.6,15.6),spot(s,10.7,-.05,16.3),spot(s,8.9,-.05,16.3)))
  }
  // Ladies' Building: ochre towards the court, white outside.
  {
    const c=F([-1.2,-32.2],[13.2,-20.8]),p=F([-2.5,-31.3],[10.7,-18.8]),l=F([14.6,-19.9],[12.9,-17.7])
    for(const u of [5.4,8.2,11,13.7,16.3])put(rustic(c,u,9.1,1.5,2.05,{bars:[3,4],crown:false}),rustic(c,u,4.75,1.6,2.05,{bars:[3,4]}));for(const y of [9.5,7.2,4.7])put(rustic(c,3,y,.85,.85,{bars:[2,2],crown:false}));loose(RUST,PLAIN,()=>{for(const u of [.35])for(let i=0;i<16;i++)block(c,u-.3,u+(i%2?.3:.6),4.2+i*.5,4.62+i*.5,.05);block(c,0,c.long,11.75,12,.12)})
    for(const u of [2,5.6,9.2,12.8,16.2]){loose(RUST,PLAIN,()=>{arch(p,u,u>12?.75:1,u>12?.85:1.1,1.5,.28,.08,12);block(p,u-1.95,u-1.5,.85,1.1,.14);block(p,u+1.5,u+1.95,.85,1.1,.14)});loose(INNER,PLASTER,()=>k.quad(spot(p,u-1.5,-2.75,-1),spot(p,u+1.5,-2.75,-1),spot(p,u+1.5,-2.75,2.6),spot(p,u-1.5,-2.75,2.6)));loose(DARK,PLAIN,()=>block(p,u-.5,u+(u<3||u>16?.5:.7),u<3||u>16||u===5.6?-1:0,u===5.6?.9:1.6,-2.7,-2.8));put([[p.at(u),-1.1,'round',3,u>12?3.45:3.7,2.8,'stone']])}
    for(const y of [9.2,6,3,.2])put(rustic(l,1.4,y,1,1,{bars:[2,2],crown:false}))
    const rows=[9.6,5.8,2,-1.9];for(const [a,b,us] of [[[21.6,-31.3],[19.8,-32.7],[1.1]],[[17.3,-34.7],[14.2,-37.3],[1.2,3]],[[11.8,-39.1],[7.8,-42.4],[1.2,3.9]],[[4.8,-44.7],[2.1,-46.8],[1.6]],[[-.1,-47],[-3.3,-44.5],[2]],[[24.4,-29.2],[21.6,-31.3],[1.8]]]){const f=F(a,b);for(const y of rows)for(const u of us)put(pane(f,u,y,1,1.6,{ink:WHITE}))}
    const e=F([21.8,-21.9],[24.9,-27]),s=F([14,-10.5],[21.7,-20.8]);for(const y of [8.4,4.6,.6,-3.4])for(const u of [1.5,4.4])put(pane(e,u,y,1,1.5,{ink:WHITE}));for(const u of [2.6,3.6])put(pane(e,u,12,.55,1.3,{ink:WHITE,bars:null}));for(const y of [8.2,4.4,.6])for(const u of [7.6,10.8])put(pane(s,u,y,1,1.5,{ink:WHITE}));loose(WHITE,PLASTER,()=>{for(const y of [6.9,-1])block(e,.1,e.long-.1,y,y+.2,.14)})
  }
  // Southern range: brick with a sloping foot outside, ochre plaster in the court.
  {
    const a=F([-11.7,20.7],[5.5,3.8]),b=F([-22.6,30],[-11.7,20.7]),w=(f,u,y,wd,h,o={})=>{loose(BRICKS,PLAIN,()=>arch(f,u,y+h-.1,y+h-wd*.35,wd*.62,.2,.05,5,35,145));return pane(f,u,y,wd,h,{ink:'#8b8076',frame:.07,bars:[2,2],...o})}
    for(const u of [1.4,4.1,7,9.9,12.7])put(w(b,u,3.3,1.1,1.6),w(b,u,-.3,1.1,1.7));for(const u of [.9,2.7,5.5,8.7,11,15,17.4,21.4])put(w(a,u,-.4,1.15,1.5,{bars:[2,3]}));for(const u of [.9,3.9,11,18.4])put(w(a,u,3.6,1,1))
    loose(BRICKS,BRICK,()=>{for(const f of [a,b])block(f,0,f.long,-1.75,-1.5,.14)})
    const c=F([.1,0],[-5.3,5.6]),d=F([-5.3,5.6],[-9.1,9.6]),e=F([-11,9.4],[-16.6,14.9]),g=F([-16.6,14.9],[-18.8,12.1]),h=F([-18.8,12.1],[-25.4,17.5]),q=F([-29.2,20.6],[-25.5,25.1])
    put(rustic(c,6.9,2.9,1.2,1.5),rustic(d,3.1,2.9,1.2,1.5),rustic(e,2.2,3,1.1,1.5),rustic(e,5.6,3,1.1,1.5),door(e,1.4,-.9,1.1,2.2,'rect'),slit(e,3.6,.2,.9,.45),slit(e,5,.2,.9,.45),rustic(g,1.7,2.8,.7,1.4,{bars:[1,3],crown:false}),slit(F([-12,20.2],[-16.4,14.7]),4.5,8,1.1,.6),rustic(h,2.2,2.6,1.1,1.5),rustic(h,5.2,2.6,1.1,1.5),rustic(h,2.2,-.4,1.4,1.7,{bars:[2,4]}),door(h,5.4,-1,1.1,2.3,'rect'),pane(q,3.9,8,.8,1.2),pane(q,2.6,2.6,1,1.5))
    loose(RUST,PLAIN,()=>{for(const f of [c,d,e,h])block(f,0,f.long,2,2.2,.1)})
  }
  // Well tower with eight sides on the western bastion.
  {
    const eight=[[[-86.1,-17.3],[-86,-13.1]],[[-86,-13.1],[-82.2,-10.9]],[[-79.5,-12.8],[-77.7,-16.2]],[[-77.7,-16.2],[-79.9,-19.1]]].map(q=>F(...q));for(const f of eight){const u=f.long/2;put(pane(f,u,-.3,1.1,2.1,{ink:BRICKS,bars:[2,4]}));loose('#a38773',PLAIN,()=>{block(f,-.05,f.long+.05,-1.8,-1.4,.16);block(f,-.05,f.long+.05,2.3,2.75,.2);arch(f,u,-3.3,-3.3,.62,.14,.06,12,0,360)});put([[f.at(u),-3.75,'round',.95,.9,.3,'pane']])}
    const [s,t]=[F([-82.2,-10.9],[-80.2,-9.2]),F([-80.2,-9.2],[-78,-11])];for(const y of [2.8,-.6,-4,-7])put(slit(s,s.long*.7,y,.8,.35),slit(t,1.4,y,.8,.35));loose('#a38773',PLAIN,()=>{for(const f of [s,t]){block(f,0,f.long,-1.8,-1.4,.16);block(f,0,f.long,4,4.4,.2)}})
  }
  // Towers and houses at the outer walls.
  for(const [a,b,l] of [[[-62.6,23.2],[-60.8,22.3],[-8.5]],[[-65.7,21.2],[-62.6,23.2],[-8.5]],[[-46.1,49.5],[-49.1,46.3],[-8.8]],[[-52,47],[-51.3,50.4],[-9,-13]],[[-28.2,53.8],[-30.1,55.6],[-6]],[[-30.3,55.8],[-28.3,57.7],[-5.2,-9]],[[-27.6,51],[-29.3,52],[-6]]])for(const y of l){const f=F(a,b);put(slit(f,f.long/2,y,1,.6))}
  {const h=F([-22.6,58.3],[-17.1,53.9]);put(pane(h,2,-7.4,.9,1.2),pane(h,5.2,-8.6,.9,1.1));const e=F([-3.6,85.9],[-5,78.6]);put(pane(e,2,-10.6,.9,1.2),pane(e,5,-10.6,.9,1.2))}
  // Court stables: a white gable, brick at the long sides.
  {
    const f=F([32.8,-2.4],[46.8,5.5]),s=F([47.5,5.3],[56.9,-7.8]),t=F([56.9,-7.8],[64.3,-17.9]),n=F([48.4,-24.8],[32.4,-2.6]),e=F([64.3,-17.9],[50.6,-27.9]);for(const u of [5.6,8.2,10.8])put(slit(f,u,7.2,1,.4));put(pane(f,8.2,3.6,1.3,1.9,{ink:'#d8cdb4'}),pane(f,3.8,3.7,1.1,.9),pane(f,11.6,3.7,1.2,1.1));for(const u of [3.4,8,12.4])put(pane(f,u,.2,.55,1.5,{n:2,gap:.5,bars:null}))
    const y=u=>Math.max(ground(...f.at(u,.6)),-7.6);put(door(f,7.4,y(7.4),1.9,2.4,'rect'),door(f,12,y(12),3,2.6));for(const q of [s,t,n])for(let u=1.6;u<q.long-1;u+=2.5)put(pane(q,u,1.2,.7,1.1,{ink:'#8b8076',frame:.07,bars:[2,2]}));for(const u of [4,8.5,13])put(pane(e,u,.6,1,1.4),pane(e,u,4.6,.8,1.2))
  }
  // The great barn: brick, a gate and a stair turret before its gable.
  {
    const a=F([74.2,25.5],[77.8,28.8]),b=F([77.8,28.8],[79.9,30.6]),c=F([82.8,33.1],[85.8,35.8]),d=F([88.3,38],[91.7,41.1]),w=(f,u,y)=>pane(f,u,y,1,1,{ink:'#8b8076',frame:.07,bars:[2,2]});put(door(a,2.5,ground(...a.at(2.5,.6)),2.9,3.6),w(a,2.6,5.4),w(b,1.4,8.6),w(b,1.4,5.2),w(b,1.4,12),w(c,1.5,8.6),w(c,1.5,5),w(d,1.8,4.6),w(c,1.6,12.4))
    const n=F([89.5,15],[74.2,25.5]);for(const u of [3,7,11,15])put(w(n,u,6))
  }
  return list
}

function more(k,ground){
  const {loose,block,arch,pane,slit,door,round,panel,hood,rustic,bay,stack,vane,tiles,flag,figure,gable,cope}=tools(k),wall=(ink,kind,f,ring,list,o)=>k.using({ink,kind},()=>front(k,f,ring,list,o)),box=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]],item=(name,text,draw)=>k.using({item:{name,text}},draw)
  const prince=[['Prince’s Building','Fürstenbau'],['Rooms of the dukes, with the Fools’ Stairs: life-size figures of the Italian comedy painted on the walls. A fire in 1961 destroyed most of the other paintings.','Räume der Herzöge, mit der Narrentreppe: lebensgroße Figuren der italienischen Komödie auf den Wänden. Ein Brand zerstörte 1961 die meisten anderen Malereien.']]
  /** Ledges and piers between the arches of a front with two galleries. */
  const order=(f,a,b,piers,top=13.7)=>loose(RUST,PLAIN,()=>{for(const [y,h] of [[4.3,.35],[8.85,.35],[top-.4,.4]])block(f,a,b,y,y+h,.2);for(const u of piers)for(const [y0,y1] of [[4.65,8.85],[9.2,top-.4]]){block(f,u-.24,u+.24,y0,y1,.12);block(f,u-.34,u+.34,y1-.32,y1,.2)}})
  // Court front of the Prince's Building.
  item(...prince,()=>{
    const f=WEST,L=f.long,open=[...rustic(f,2.2,5.5,1.7,2.5,{bars:[3,5],crown:false}),...rustic(f,2.2,10,1.5,2,{bars:[3,4],crown:false}),...rustic(f,2.2,2.1,1.1,1.3,{crown:false}),...slit(f,2.2,.1,.8,.8),...rustic(f,5.7,2.1,1,1.3,{bars:[2,3],crown:false}),...rustic(f,12.9,2.2,.8,1.1,{crown:false}),...door(f,5.9,-.9,2.2,2.3)]
    for(const [u,w] of [[5.75,3.1],[9.95,2.9],[13.2,1.7]])open.push(...bay(f,u,4.7,w,3.55),...bay(f,u,9.25,w,3.35));open.push([f.at(9.4),-.9,'round',2.8,3.9,3,'stone']);panel(f,8,10.8,-.9,3,-2.95,INNER,PLASTER);panel(f,10,10.6,-.9,1.1,-2.9,DARK);loose(RUST,PLAIN,()=>arch(f,9.4,1.3,1.6,1.4,.3,.07,12))
    for(const y of [4.7,9.25])for(const u of [5.2,9.6]){panel(f,u-.45,u+.45,y,y+2,-2.2,DARK);panel(f,u+.7,u+1.2,y+.9,y+2,-2.2,'#5b5148')}
    wall(OCHRE,ASHLAR,f,box(-2.6,L+.3,-3,13.5),open);order(f,0,14.6,[3.8,7.85,11.85]);loose(RUST,ASHLAR,()=>{for(const u of [4.2,7.4])block(f,u-.42,u+.42,-1.5,1.5,.5,-.1,.75)})
    loose(RUST,PLAIN,()=>{for(const y of [4.7,9.25])arch(f,2.2,y+1.6,y+2.6,1.35,.12,.05,10)})
  })
  // Stair tower under a dome of copper.
  item(['Stair tower','Treppenturm'],['Its door leads to the Fools’ Stairs.','Seine Tür führt zur Narrentreppe.'],()=>{
    const [x,z]=TOWER,r=arc(x,z,2.75,0,360,8);loose(OCHRE,PLAIN,()=>k.solid(r,-3,16,{under:false}))
    for(const b of [112.5,157.5,67.5,22.5,202.5]){const f=side(x,z,2.75*Math.cos(Math.PI/8),b,2.1),c=1.05;loose(RUST,ASHLAR,()=>block(f,0,2.1,-1.5,4.2,.06));loose(RUST,PLAIN,()=>{for(const y of [4.2,8.9,12.3,15.4])block(f,-.03,2.13,y,y+.22,y>15?.22:.12)});const low=b===112.5?0:b===67.5?1.4:.8;for(const [y,w] of [[13.2,.75],[9.4+low*.4,.5],[5+low*.6,.5]]){loose('#363e45',PLAIN,()=>block(f,c-w/2,c+w/2,y,y+1.05,.02));loose('#efdcae',PLAIN,()=>arch(f,c,y,y+1.05-w/2,w/2,.1,.05,6))}}
    const d=side(x,z,2.75*Math.cos(Math.PI/8),112.5,2.1);loose(DARK,WOOD,()=>block(d,.5,1.6,-1,1.4,.1));loose(OCHRE,PLAIN,()=>arch(d,1.05,-1,1,.55,.22,.14,8))
    const s=[[15.8,3.15],[16.5,3.2],[17.2,3.05],[18,2.5],[18.8,1.55],[19.5,.75],[20.2,.25],[21,.06]];loose('#5c7d70',PLAIN,()=>{for(let i=1;i<s.length;i++)k.cone(x,z,s[i-1][1],s[i][1],s[i-1][0],s[i][0],8,{under:i===1});for(let i=0;i<8;i++)for(let j=1;j<5;j++){const a=i*Math.PI/4;k.beam([x+Math.sin(a)*s[j-1][1],s[j-1][0],z-Math.cos(a)*s[j-1][1]],[x+Math.sin(a)*s[j][1],s[j][0],z-Math.cos(a)*s[j][1]],.1)}});vane(x,z,20.9,1.6)
  })
  // Northern range with the chapel: two galleries to the court, white and tall above the town.
  item(['Hall building and Saint George’s Chapel','Dürnitz und Burgkapelle St. Georg'],['The vaulted hall in which the household ate, from the 13th century, and the castle chapel behind the pointed windows. The two galleries were built from 1573 to 1578.','Die gewölbte Halle, in der das Gefolge aß, aus dem 13. Jahrhundert, und hinter den spitzen Fenstern die Burgkapelle. Die zwei Laubengänge entstanden von 1573 bis 1578.'],()=>{
    const f=NORTH,L=f.long,open=[]
    for(const u of [1.95,5.85,9.75,13.65,24.95,28.85,32.75,36.65])open.push(...bay(f,u,4.7,2.95,3.6),...bay(f,u,9.25,2.95,3.6))
    for(const y of [4.7,9.25]){open.push(...bay(f,19.35,y,3,3.6),...bay(f,16.75,y,1.05,2.5),...bay(f,21.95,y,1.05,2.5));for(const u of [16.75,21.95]){open.push([f.at(u),y+2.75,Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*.55,.32+Math.sin(i*Math.PI/6)*.3]),1.1,.64,.6,y<5?'stone':'dark'])}}
    for(const u of [9.75,13.65,17,21.7,28.5,36])open.push(...rustic(f,u,.1,1.2,1.35,{bars:[3,3],crown:false}));for(const u of [25,32.4])open.push(...door(f,u,-1,1,2.2,'rect'))
    open.push([f.at(19.35),-.2,'round',2.5,3.2,.7,'stone']);for(const [u,y,w] of [[19,4.7,1],[25.4,4.7,.9],[24.2,5.5,.8],[29.4,5.4,.8],[33,4.7,1],[36.2,5.4,.8],[29.2,9.25,1],[33.2,9.25,1]])panel(f,u-w/2,u+w/2,y,y+(y%1===.5||y===5.4?1.8:2.1),-2.24,DARK)
    // A painted sundial in the upper gallery.
    panel(f,18.9,20.7,9.7,12.2,-2.24,'#c79a62')
    wall(OCHRE,ASHLAR,f,box(0,L,-3,13.7),open);order(f,7.8,L,[7.8,11.7,15.6,17.6,21.1,23.1,26.9,30.8,34.7,38.4]);loose(COPPER,PLAIN,()=>{for(const u of [8,30.9]){const [x,z]=f.at(u,.3);k.cone(x,z,.09,.09,-.9,13.2,6);k.cone(x,z,.12,.3,12.9,13.5,6)}})
    // Fountain with Saint Florian under a hood of copper.
    loose(COPPER,PLAIN,()=>arch(f,19.35,1.7,1.7,1.35,.12,1.1,12,8,172));loose('#c99d8a',PLAIN,()=>{const g=f.frame(19.35,.9);k.box(g,3.4,1.7,-1.4,-.35)});loose('#a79a86',RUBBLE,()=>{const [x,z]=f.at(19.35,.6);k.cone(x,z,1.15,.35,-.4,.9,9)});{const [x,z]=f.at(19.35,.55);figure(x,.85,z,1.5,{ink:'#a5584b',turn:f.turn-90,arm:true})}
    // The side above the town.
    const a=F([-6,-48.5],[-37.6,-33.6]),b=F([-37.6,-33.6],[-43.5,-30.1]),c=F([-43.5,-30.1],[-48.8,-23.5]),M=a.long,win=[],white={ink:'#d8d2c3',frame:.1,bars:[2,3]}
    for(let i=0;i<7;i++){const u=13.3+i*3.05;win.push(...pane(a,u,5.5,1.5,2.4,{...white,bars:[2,2]}),[a.at(u),9.7,Array.from({length:16},(_,j)=>[Math.cos(j*Math.PI/8)*.76,.76+Math.sin(j*Math.PI/8)*.76]),1.5,1.5,.35,'pane']);loose('#d6cfbf',PLAIN,()=>arch(a,u,10.46,10.46,.76,.1,.05,16,0,360));loose('#4a4038',PLAIN,()=>{block(a,u-.03,u+.03,9.75,11.2,-.28,-.34);block(a,u-.7,u+.7,10.43,10.49,-.28,-.34)})}
    for(const u of [2.2,5.4])win.push(...hood(a,u,10.4,1.5,1.9));win.push(...slit(a,10,10.4,1,.4),...pane(a,3.2,5.4,1,1.5,white),...hood(a,7.8,5.4,1,1.5),...pane(a,10,5.6,.7,1.3,white));for(const u of [2.4,7.6,12.4,18.6,24])win.push(...pane(a,u,0,1.35,1.8,white));win.push(...pane(a,30,-.4,1.2,2.6,{...white,bars:[2,4]}))
    wall(WHITE,PLASTER,a,[[0,-14],[M,-14],[M,13.4],[0,13.9]],win);loose('#d6cfbf',PLAIN,()=>{block(a,10.8,M-.6,9.1,9.3,.14);block(a,.2,10.6,9.4,9.55,.1);for(const u of [.6,10.8,M-.3])block(a,u-.12,u+.12,-6,13.3,.1);for(const u of [15.3,21.4,27,31.3]){const y=u>30?6:4.4;block(a,u-.36,u+.36,-12,y,.7,-.1,1);k.quad(spot(a,u-.45,.82,y),spot(a,u+.45,.82,y),spot(a,u+.45,-.05,y+.45),spot(a,u-.45,-.05,y+.45))}for(const u of [5,9])block(a,u-.35,u+.35,-12,9.4,.4,-.1,.7)})
    loose('#cfc7b5',PLASTER,()=>block(b,-.7,.6,-10,11.6,1.1,-.6,2));
    const niche=(f,u,small)=>{const y=2.9,o=[f.at(u),y,'pointed',1.5,4.3,.4,'stone'];loose('#363e45',PLAIN,()=>block(f,u-.42,u+.42,y+.9,y+(small?1.8:3.4),-.36,-.45));if(!small){loose('#363e45',PLAIN,()=>k.polygon([[-.42,3.4],[.42,3.4],[0,4]].map(([q,v])=>spot(f,u+q,-.36,y+v))));loose('#8d867a',PLAIN,()=>{block(f,u-.03,u+.03,y+.9,y+3.9,-.34,-.4);for(const v of [1.5,2.1,2.7,3.3])block(f,u-.42,u+.42,y+v,y+v+.05,-.34,-.4)})}return [o]}
    wall(WHITE,PLASTER,b,[[0,-12],[b.long,-12],[b.long,13.6],[0,13.4]],[...niche(b,2.3),...niche(b,5.5),...hood(b,4.4,10.7,1.5,1.8),...pane(b,1.6,-1.2,1.1,1.6,white),...round(b,5.3,-2,1.4,1.7,{bars:[2,3]})]);wall(WHITE,PLASTER,c,[[0,-12],[c.long,-12],[c.long,15.4],[0,13.6]],[...niche(c,1.8),...niche(c,5.2,true),...hood(c,3.6,10.7,1.5,1.8),...round(c,1.8,-2,1.4,1.7,{bars:[2,3]})])
    tiles(()=>{for(const f of [b,c])k.quad(spot(f,0,.35,9.9),spot(f,f.long,.35,9.9),spot(f,f.long,-.02,10.2),spot(f,0,-.02,10.2))})
    // Roof, with two gables that end in crowns of plaster.
    const R0=[-46.5,22.6,-19.1],R1=[-2.6,22.6,-43.2],at=t=>R0.map((v,i)=>v+(R1[i]-v)*t),low=(f,u,y)=>spot(f,u,.4,y),X=[-42.4,14,-10.3]
    tiles(()=>{k.quad(X,[2.6,13.9,-34.6],R1,R0);k.quad(low(a,0,13.8),low(a,M,13.3),at(.3),R1);k.quad(low(b,0,13.3),low(b,b.long,13.5),at(.14),at(.3));k.quad(low(c,0,13.5),low(c,c.long,15.4),R0,at(.14))});loose(TILE,PLAIN,()=>k.beam([R0[0],22.7,R0[2]],[R1[0],22.7,R1[2]],.34,.22))
    const side0=F([2.4,-34.9],[-6,-48.5]),side1=F([-48.8,-23.5],[-42.2,-10.7])
    for(const [g,p,rev] of [[side0,9.7,false],[side1,4.9,true]]){
      const S=g.long,v=[[0,13],[S,13],[S,rev?14:17],[S-1.1,rev?14:17],[S-1.1,rev?14:15.3],[S-(S-p)*.35,17],[S-(S-p)*.62,19.4],[p+1.5,22.2],[p+1.05,23],[p+1.05,24.8],[p-1.05,24.8],[p-1.05,23],[p-1.5,22.2],[p*.38,19.4],[p*.65-p*.42,17.4],[rev?.9:1.1,rev?16.6:15.4],[rev?.9:1.1,17.6],[0,17.6]]
      loose(WHITE,PLASTER,()=>k.plate(g.frame(0,-.3),v,[],.6));loose('#d6cfbf',PLAIN,()=>{for(const [u,y] of rev?[[p,24.8],[.5,17.6]]:[[p,24.8],[.5,17.6],[S-.55,17]]){for(const s of [-1,0,1])block(g,u+s*.42-.13,u+s*.42+.13,y,y+.75,.06,-.66);block(g,u-(u===p?1.2:.65),u+(u===p?1.2:.65),y-.15,y+.05,.14,-.74)}})
    }
    loose(WHITE,PLASTER,()=>{const g=frame(-38.4,-14.2,62);k.box(g,1.5,.7,13.8,16.6);for(const s of [-.5,0,.5])k.box(frame(g.x+s*g.ux,g.z+s*g.uz,62),.3,.7,16.6,17.3)})
    // Belfry, chimney, dormers and flag.
    {const [x,,z]=at(.29);loose('#54776b',PLAIN,()=>{k.box(frame(x,z,62),1.5,1.5,21.6,23.4);k.box(frame(x,z,62),1.75,1.75,23.4,23.6);for(const [p,q] of [[-1,-1],[-1,1],[1,-1],[1,1]]){const f=frame(x,z,62),c=[f.x+p*.62*f.ux-q*.62*f.uz,f.z+p*.62*f.uz+q*.62*f.ux];k.cone(c[0],c[1],.13,.13,23.6,25.2,5)}k.box(frame(x,z,62),1.9,1.9,25.2,25.4);const s=[[25.4,1.35],[26,1.1],[26.7,.85],[27.1,.4],[27.8,.06]];for(let i=1;i<s.length;i++)k.cone(x,z,s[i-1][1],s[i][1],s[i-1][0],s[i][0],8)});loose('#3a3733',PLAIN,()=>k.cone(x,z,.42,.18,23.9,24.7,8));loose('#3a3733',IRON,()=>{k.beam([x,27.6,z],[x,29.2,z],.06);k.beam([x-.35,28.7,z],[x+.35,28.7,z],.06)})}
    {const [x,,z]=at(.76);stack(x,z,22,2.2,.9,62)}flag(-3.6,22.6,-42.6,7,['#2f2d2c','#b3463e','#d9b24a'],70)
    const {sheds}=make(k);sheds(a,13.6,22.6,6,[[9.6,15.6],[25,15.6]],{w:1.1,h:.6})
  })
  // The open stairs in the corner, two flights above each other.
  item(['Open stairs','Freitreppe'],['The stairs of the dukes to the galleries, from the 1570s.','Die Treppe der Herzöge zu den Laubengängen, aus den 1570er Jahren.'],()=>{
    const f=F(NORTH.at(-.1,3.8),NORTH.at(7.8,3.8)),e=F(NORTH.at(7.8,3.8),NORTH.at(7.8,0)),L=f.long,top=u=>13.1-u*.6,slope=(u,w,yl,yr,crown)=>{const c=crown-w/2;return [f.at(u),0,[[-w/2,yl],[w/2,yr],...Array.from({length:9},(_,i)=>[Math.cos(i*Math.PI/8)*w/2,c+Math.sin(i*Math.PI/8)*w/2])],w,crown,3.4,'open']}
    const lo=u=>4.55-u*.53,hi=u=>9.1-u*.53,bays=[[2,2.9],[5.75,2.7]]
    wall(OCHRE,ASHLAR,f,[[0,-3],[L,-3],[L,top(L)],[0,top(0)]],[slope(2,2.9,lo(.55),lo(3.45),6.9),slope(5.75,2.7,lo(4.4),lo(7.1),4.9),slope(2,2.9,hi(.55),hi(3.45),11.2),slope(5.75,2.7,hi(4.4),hi(7.1),9),[f.at(1.2),-.95,'round',1.7,3,3.2,'dark'],[f.at(4),-.2,Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*.28,.28+Math.sin(i*Math.PI/6)*.28]),.56,.56,.4,'dark']])
    loose(DARK,PLAIN,()=>{for(const [u,w] of bays)for(const y of [lo,hi])rail(k,f,u-w/2,y(u-w/2),u+w/2,y(u+w/2),-.25)});loose(RUST,PLAIN,()=>{for(const [u,w] of bays)for(const c of [u<3?6.9:4.9,u<3?11.2:9]){arch(f,u,c-w/2,c-w/2,w/2,.2,.07,10);for(const s of [-1,1])block(f,u+s*(w/2+.12)-.16,u+s*(w/2+.12)+.16,c-w/2-.24,c-w/2-.02,.13)}for(const y of [lo,hi])k.beam(spot(f,0,.08,y(0)-.15),spot(f,L,.08,y(L)-.15),.3,.3);k.beam(spot(f,0,.12,top(0)-.1),spot(f,L,.12,top(L)-.1),.4,.4);block(f,L-.5,L+.12,-1.4,8.2,.12,-.5);block(f,L-.62,L+.24,3.6,4,.24,-.6);block(f,.2,L+.3,-1.4,-.55,.75)})
    const g=e.long/2;wall(OCHRE,ASHLAR,e,[[0,-3],[e.long,-3],[e.long,8.6],[0,8.4]],[[e.at(g),-.7,'round',2.5,4.7,4,'open'],[e.at(g),5.1,'round',2.4,2.7,4,'open']]);loose(RUST,PLAIN,()=>{arch(e,g,2.6,2.75,1.25,.2,.07,10);arch(e,g,6.5,6.6,1.2,.2,.07,10);block(e,0,e.long,4.35,4.7,.18)});loose(DARK,PLAIN,()=>rail(k,e,g-1.2,5.1,g+1.2,5.1,-.25))
    loose('#bfae90',PLAIN,()=>{k.stairs([...NORTH.at(9.2,1.9),-1],[...NORTH.at(.4,1.9),4.4],3.3,{solidTo:-2});k.quad(spot(f,L,-.3,hi(L)-.2),spot(f,0,-.3,hi(0)-.2),spot(f,0,-3.7,hi(0)-.2),spot(f,L,-3.7,hi(L)-.2));k.quad(spot(f,0,-.3,hi(0)-.5),spot(f,L,-.3,hi(L)-.5),spot(f,L,-3.7,hi(L)-.5),spot(f,0,-3.7,hi(0)-.5))})
    loose('#5f8072',PLAIN,()=>{k.quad(spot(f,-.1,.35,top(0)),spot(f,L+.3,.35,top(L)-.1),spot(f,L+.3,-3.8,top(L)+.35),spot(f,-.1,-3.8,top(0)+.4));k.beam(spot(f,0,.35,top(0)-.05),spot(f,L+.3,.35,top(L)-.15),.18,.18)})
  })
  // The building with the clock, a passage through it.
  item(['Gate building','Torbau'],['The way into the inner court passes between two round towers and under a gable with a clock on both sides.','Der Weg in den inneren Hof führt zwischen zwei runden Türmen hindurch und unter einem Giebel, der auf beiden Seiten eine Uhr trägt.'],()=>{
    const f=GATE,o=OUT,L=f.long,c=8,disc=Array.from({length:15},(_,i)=>{const a=(-38+i*256/14)*Math.PI/180;return [c+Math.cos(a)*1.6,22.3+Math.sin(a)*1.75]})
    const outline=y=>[[0,y],[L,y],[L,14.9],[L-.55,15.35],[L-1.1,14.9],[L-1.1,14.2],[L-1.35,14.2],[L-3.4,16.7],[c+2.6,19.4],...disc,[c-2.6,19.4],[3.4,16.7],[1.35,14.2],[1.1,14.2],[1.1,14.9],[.55,15.35],[0,14.9]]
    const tidy=(u,y,w,h,x)=>rustic(f,u,y,w,h,x),open=[[f.at(7.9),-.85,'round',3.7,5.2,6.5,'open'],...door(f,1.4,-.9,.95,2.1,'rect'),...door(f,12.4,-.9,1.3,2.1,'rect'),...slit(f,2.85,2.4,.9,.5),...pane(f,3.86,.3,.9,1,{ink:RUST}),...pane(f,13.1,2.8,1.1,1.5,{ink:RUST})]
    for(const u of [2.05,4.1,7.8,11.6,14])open.push(...tidy(u,9.6,1.05,1.5),...tidy(u,6.3,1.05,1.5));for(const u of [4.1,7.8,11.6])open.push(...tidy(u,13.1,1.1,1.1,{bars:[3,2]}));for(const u of [6.4,9.4])open.push(...tidy(u,16,.95,1,{bars:[2,2]}));open.push(...tidy(7.8,18.6,.85,1,{bars:[2,2]}))
    {const low=open.filter(q=>q[1]<4.6);wall('#cfb67f',ASHLAR,f,box(0,L,-3,4.7),low);wall('#dfc78f',PLASTER,f,outline(4.7),open.filter(q=>q[1]>4.6))}
    loose(RUST,PLAIN,()=>{for(const [y,h] of [[12.3,.2],[8.35,.16],[5.7,.16]])block(f,0,L,y,y+h,.12);for(let i=0;i<13;i++){const a=i*180/13;arch(f,7.9,2.5,2.5,1.85,i%2?1.2:.85,.09,2,a+.6,a+180/13-.6)}for(const u of [.3,L-.3])for(let i=0;i<22;i++)block(f,u-(u<1?.3:i%2?.3:.6),u+(u<1?i%2?.3:.6:.3),3.2+i*.5,3.62+i*.5,.06)})
    const clock=(f,ink)=>{loose(ink,PLAIN,()=>k.polygon(Array.from({length:24},(_,i)=>spot(f,c+Math.cos(i*Math.PI/12)*1.42,.05,22.3+Math.sin(i*Math.PI/12)*1.42))));loose('#8c8f97',PLAIN,()=>arch(f,c,22.3,22.3,.62,.42,.07,24,0,360));loose('#a86f58',PLAIN,()=>{arch(f,c,22.3,22.3,1.42,.12,.1,24,0,360);k.polygon(Array.from({length:16},(_,i)=>spot(f,c+Math.cos(i*Math.PI/8)*.6,.08,22.3+Math.sin(i*Math.PI/8)*.6)))});loose('#4b4a4c',PLAIN,()=>{for(let i=0;i<12;i++){const a=i*Math.PI/6;k.beam(spot(f,c+Math.cos(a)*1.12,.1,22.3+Math.sin(a)*1.12),spot(f,c+Math.cos(a)*1.36,.1,22.3+Math.sin(a)*1.36),.09,.03)}});loose('#e2bd55',PLAIN,()=>{k.beam(spot(f,c,.14,22.3),spot(f,c-.3,.14,23.4),.1,.04);k.beam(spot(f,c,.14,22.3),spot(f,c+.12,.14,21.5),.13,.04)})}
    clock(f,'#d9d6d0')
    // Outside: brick between two half-round towers.
    const T=[[2.2,2.15,12.4],[12.4,1.85,12.4]],pic=(f,u,y,w,h,n=1)=>{loose('#a58a77',PLAIN,()=>arch(f,u,y+h-.1,y+h-w*.4,w*.62+(n-1)*.3,.2,.05,5,35,145));return pane(f,u,y,w,h,{ink:'#8b8076',frame:.07,bars:[2,3],n})},outer=[[o.at(7.2),-.9,'round',2.6,4.6,3.9,'open']]
    for(const u of [6,8.5])outer.push(...pic(o,u,9.4,1.2,1.8),...pic(o,u,6,1.05,1.6));for(const u of [4,7.2,10.4])outer.push(...pic(o,u,13.1,1.1,1.1));for(const u of [5.9,8.5])outer.push(...pic(o,u,16.1,.95,1.1));outer.push(...pic(o,7.2,18.5,.8,1.1))
    wall(BRICKS,BRICK,o,outline(-12),outer);clock(o,'#c2ab96');loose('#94806f',PLAIN,()=>{block(o,0,L,12.3,12.55,.16);for(const y of [8.9,5.5])block(o,4.3,10.7,y,y+.22,.14)})
    for(const [u,r,h] of T){const [x,z]=o.at(u,.1),bear=125.6,ring=drum(x,z,r,[[bear,1.5]]),g=side(x,z,Math.sqrt(r*r-.5625),bear,1.5),w=[];for(const [y,q] of [[9.7,2],[6.6,1.5],[2.5,1.9],[-1.2,1.6]])if(!(y<6&&u>5))w.push(...pic(g,.75,y,.95,q));k.using({ink:BRICKS,kind:BRICK},()=>k.solid(ring,-12,h,{openings:w}));loose('#94806f',PLAIN,()=>{for(const y of [8,h-.2])k.cone(x,z,r+.1,r+.1,y,y+.22,20)});loose('#a79c90',PLASTER,()=>{k.cone(x,z,r,r*.55,h,h+.7,18);k.cone(x,z,r*.55,.1,h+.7,h+1,18)})}
    // Sides, roof and copings.
    const s=F([-.8,-.9],[7.9,5.3]),n=F([17.2,-7.7],[8.5,-13.9]);wall(BRICKS,BRICK,s,box(0,s.long,-12,14.3),[]);wall(BRICKS,BRICK,n,box(0,n.long,-12,14.3),[...pic(n,3,9.8,1,1.6)])
    const p=(f,u,q,y)=>spot(f,u,q,y),A=p(f,.6,-.3,14.2),B=p(f,L-.6,-.3,14.2),C=p(o,L-.6,-.3,14.2),D=p(o,.6,-.3,14.2),E=p(f,3.4,-.3,16.7),G=p(f,L-3.4,-.3,16.7),H=p(o,L-3.4,-.3,16.7),I=p(o,3.4,-.3,16.7),Y=p(f,c,-.3,22.6),Z=p(o,c,-.3,22.6);tiles(()=>{k.quad(B,D,I,G);k.quad(G,I,Z,Y);k.quad(C,A,E,H);k.quad(H,E,Y,Z)});loose(TILE,PLAIN,()=>k.beam(Y,Z,.3,.2))
    for(const [g,ink] of [[f,'#7f9d90'],[o,'#7a5344']]){loose(ink,PLAIN,()=>{const v=outline(0).slice(2);for(let i=1;i<v.length;i++)k.beam(p(g,v[i-1][0],-.2,v[i-1][1]+.06),p(g,v[i][0],-.2,v[i][1]+.06),.66,.12)});k.using({ink:g===f?'#dfc78f':BRICKS,kind:PLASTER,loose:true},()=>k.plate(g.frame(0,-.55),outline(14),[],.3))}
    {const [x,,z]=p(f,c,-4.6,0);loose('#3f4a45',PLAIN,()=>{k.box(frame(x,z,125.6),1.7,1.7,21.6,23.6);for(const [a,b] of [[-1,-1],[-1,1],[1,-1],[1,1]]){const q=frame(x,z,125.6);k.cone(q.x+a*.7*q.ux-b*.7*q.uz,q.z+a*.7*q.uz+b*.7*q.ux,.14,.14,23.6,25.3,5)}k.box(frame(x,z,125.6),1.9,1.9,25.3,25.5);k.cone(x,z,.4,.2,24,24.8,8)});loose(COPPER,PLAIN,()=>{const s=[[25.5,1.7],[26,1.05],[26.8,.65],[28.2,.35],[30.2,.06]];for(let i=1;i<s.length;i++)k.cone(x,z,s[i-1][1],s[i][1],s[i-1][0],s[i][0],4)});vane(x,z,30,1.6)}
    {const [x,,z]=p(o,5,-3.4,0);stack(x,z,17.5,5.4,.7,125.6)}
    // Gatehouse of plaster with a painted pediment, and the bridge before it.
    const w=F(o.at(4.4,3.6),o.at(10.1,3.6)),W=w.long,m=W/2,yard='#cfc6b4';wall(yard,PLASTER,w,[[0,-12],[W,-12],[W,3.5],[m,5.1],[0,3.5]],[[w.at(m),-.9,'round',2.4,3.8,3.7,'open'],[w.at(.8),-.9,'round',.8,1.7,.3,'door'],...slit(w,W-.8,.2,.9,.4)]);for(const q of [F(o.at(4.4),o.at(4.4,3.6)),F(o.at(10.1,3.6),o.at(10.1))])wall(yard,PLASTER,q,box(0,q.long,-12,3.5),slit(q,q.long/2,.2,1,.4))
    loose('#efe9da',PLAIN,()=>{block(w,-.15,W+.15,3.2,3.6,.25);k.beam(p(w,-.2,.05,3.7),p(w,m,.05,5.3),.4,.3);k.beam(p(w,W+.2,.05,3.7),p(w,m,.05,5.3),.4,.3)});loose('#d9ae55',PLAIN,()=>{k.beam(p(w,.5,.06,3.75),p(w,m,.06,4.95),.2,.16);k.beam(p(w,W-.5,.06,3.75),p(w,m,.06,4.95),.2,.16)});loose('#b4604a',PLAIN,()=>k.cone(...w.at(1.7,.06),.2,.26,1.6,2.2,5));tiles(()=>{k.quad(p(w,-.3,.3,3.6),p(w,m,.3,5.45),p(w,m,-3.7,5.45),p(w,-.3,-3.7,3.6));k.quad(p(w,m,.3,5.45),p(w,W+.3,.3,3.6),p(w,W+.3,-3.7,3.6),p(w,m,-3.7,5.45))},OLD)
    const inner=F(f.at(5.8,-6.4),f.at(10,-6.4));k.using({ink:'#d8d0c0',kind:PLASTER},()=>front(k,inner,box(0,inner.long,-1,4.6),[[inner.at(2.1),-.85,'round',2.7,3.7,.5,'open']]));k.using({ink:'#b8ab98',kind:PAVING},()=>k.quad(p(o,5,13.5,-3),p(o,9.4,13.5,-3),p(o,9.4,-11.2,-.82),p(o,5,-11.2,-.82)))
    k.using({ink:BRICKS,kind:BRICK},()=>{for(const [a,b] of [[4.6,5],[9.4,9.8]]){const q=[o.at(a,3.6),o.at(b,3.6),o.at(b,13.4),o.at(a,13.4)];k.solid(q,-10,-2.1);k.sweep([[p(o,a,3.6,-3),p(o,b,3.6,-3),p(o,b,3.6,.2),p(o,a,3.6,.2)],[p(o,a,13.4,-4),p(o,b,13.4,-4),p(o,b,13.4,-1.9),p(o,a,13.4,-1.9)]])}});loose('#a8705a',PLAIN,()=>{for(const u of [4.8,9.6])k.beam(p(o,u,3.6,.28),p(o,u,13.4,-1.82),.55,.2)})
  })
  // Covered wooden stairs in the court.
  {
    const f=F([.1,0],[-9.1,9.6]),p=(u,o,y)=>spot(f,u,o,y);loose(OCHRE,ASHLAR,()=>{block(f,0,2.9,-1.5,2.4,1.5);k.polygon([[2.9,-1.2],[7.6,-1.2],[2.9,2.4]].map(([u,y])=>p(u,1.5,y)));k.quad(p(2.9,1.5,2.4),p(7.6,1.5,-1.1),p(7.6,0,-1.1),p(2.9,0,2.4))});loose(DARK,PLAIN,()=>{rail(k,f,.1,2.5,2.9,2.5,1.4);rail(k,f,2.9,2.5,7.5,-1,1.4);for(const [u,y,h] of [[.15,2.5,4.9],[2.9,2.5,4.9],[7.5,-1,1.5]])k.beam(p(u,1.4,y),p(u,1.4,h),.18);k.beam(p(0,1.45,4.9),p(2.9,1.45,4.9),.2);k.beam(p(2.9,1.45,4.9),p(7.9,1.45,1.3),.22,.3);block(f,.9,2.4,2.5,4.4,.04);block(f,1.5,2.5,-1,1.1,1.55,1.4);for(const u of [.8,3.2])block(f,u-.25,u+.25,.3,1,1.52,1.4)});loose(COPPER,PLAIN,()=>k.quad(p(2.9,1.8,5),p(8,1.8,1.35),p(8,0,1.75),p(2.9,0,5.4)));tiles(()=>k.quad(p(-.1,1.9,4.9),p(2.9,1.9,4.9),p(2.9,-.2,6),p(-.1,-.2,6)),OLD)
  }
  // The keep: pale brick, a chequered band, half-gables cut across the corners, and its stair turret.
  item(['Wittelsbach Tower','Wittelsbacher Turm'],['The keep above the old gate. Its white and blue chequered band was painted again in the 2020s.','Der Bergfried über dem alten Tor. Sein weiß-blaues Rautenband wurde in den 2020er Jahren neu gemalt.'],()=>{
    const q=[[-48.3,38],[-37.3,45.6],[-31.8,38.7],[-39,30.7]],[sw,se,ne,nw]=q.map((a,i)=>F(a,q[(i+1)%4])),win=(f,u,y,w=.95,h=1.6)=>pane(f,u,y,w,h,{ink:'#bdb3a2',frame:.07,bars:[2,3]}),c=se.long/2
    const holes={sw:[...win(sw,3,8.6),...win(sw,8.4,8.6,1.5,1.7),...win(sw,11.6,8.6),...win(sw,3,13.4,.9,1.2),...win(sw,6.8,13.4,.9,1.2),...win(sw,10.6,13.4,.9,1.2),...win(sw,3,3.6,1,1.2),...win(sw,7.4,3.4,1.3,1.7),...win(sw,11,3.6,1,1.2)],se:[...win(se,c+.4,9.2,1,1.9),...win(se,c+.4,3.4,1,1.9),...slit(se,1.4,3.2,1.2,.7),...win(se,c-1.4,13.4,.85,1.2),...win(se,c+.6,13.4,.85,1.2),...slit(se,c-.4,-1.2,.8,.6)],ne:[...win(ne,1.6,13.4,.85,1.2),...win(ne,8.6,13.4,.85,1.2),...win(ne,8.6,8,.9,1.5)],nw:[...win(nw,2.6,8.6),...win(nw,7,8.6),...win(nw,2.4,13.4,.85,1.2),...win(nw,6.6,13.4,.85,1.2),...slit(nw,4.6,3.2,1.2,.7)]}
    for(const [f,l,y] of [[sw,holes.sw,-14],[se,holes.se,-14],[ne,holes.ne,-6],[nw,holes.nw,-14]]){wall(PALE,BRICK,f,box(0,f.long,y,15),l);loose('#efece4',PLAIN,()=>block(f,0,f.long,11.6,12.5,.05));loose('#56718f',PLAIN,()=>{const n=Math.round(f.long/.45),e=f.long/n;for(let i=0;i<n;i++)for(const j of [0,1])if((i+j)%2)block(f,i*e,(i+1)*e,11.62+j*.44,12.04+j*.44,.07)});loose('#bdb3a2',PLAIN,()=>{block(f,-.05,f.long+.05,12.5,12.7,.14);block(f,-.05,f.long+.05,11.4,11.6,.12);block(f,0,f.long,14.85,15.05,.12)})}
    // A small oriel over the old gate, with a blind arch.
    loose('#bdb3a2',PLASTER,()=>{block(se,c-1.1,c+.3,-1.6,.4,.75);k.quad(spot(se,c-1.2,.85,.4),spot(se,c+.4,.85,.4),spot(se,c+.4,0,1),spot(se,c-1.2,0,1));arch(se,c-.4,-7,.2,2,.3,.12,12)});loose(DARK,PLAIN,()=>block(se,c-.65,c-.15,-1,0,.78,.7));loose(BRICKS,BRICK,()=>block(se,.2,1.9,-13,-1.2,.9,-.1,1.2))
    const mid=(f,u,o,y)=>spot(f,u,o,y),P=mid(se,c,-3.4,25),Q=mid(nw,nw.long/2,-3.4,25),e=q.map(([x,z])=>[x,15,z]),lift=(f,a,b,y,o)=>[mid(f,a,o,y),mid(f,b,o,y)]
    // Main roof, its narrow ends begin higher above a wall with two small lights.
    const ends=[[se,P],[nw,Q]].map(([f,T])=>{const a=f.long*.24,b=f.long*.76,r=[[a,15],[b,15],[b-.35,17.6],[a+.35,17.6]];wall(PALE,BRICK,f,r,[...slit(f,f.long*.42,15.9,.7,.45),...slit(f,f.long*.58,15.9,.7,.45)]);return [lift(f,a+.2,b-.2,17.6,.3),lift(f,a,b,15,0),T]})
    tiles(()=>{const [[s,sb,A],[n,nb,B]]=ends;k.polygon([s[0],s[1],A]);k.polygon([n[0],n[1],B])
      // sides: ne runs from the end se to nw, sw from nw to se
      k.quad(s[1],n[0],B,A);k.quad(n[1],s[0],A,B);k.quad(e[2],e[3],n[0],s[1]);k.quad(e[0],e[1],s[0],n[1]);for(const [x,y,z] of [[sb[1],e[2],s[1]],[e[1],sb[0],s[0]],[nb[1],e[0],n[1]],[e[3],nb[0],n[0]]])k.polygon([x,y,z])},'#a55f46')
    // Half-gables over the corners of the long sides.
    for(const [f,l] of [[ne,[1.6,ne.long-1.7]],[sw,[1.9,sw.long-1.8]]])for(const u of l){loose(PALE,BRICK,()=>{k.polygon([mid(f,u-1.3,.02,15),mid(f,u+1.3,.02,15),mid(f,u,.02,17.8)]);block(f,u-1.3,u+1.3,14.8,15.02,.04)});tiles(()=>{k.quad(mid(f,u-1.45,.1,14.9),mid(f,u,.1,17.95),mid(f,u,-1.7,17.95),mid(f,u-1.45,-.3,14.9));k.quad(mid(f,u,.1,17.95),mid(f,u+1.45,.1,14.9),mid(f,u+1.45,-.3,14.9),mid(f,u,-1.7,17.95))},'#a55f46')}
    vane(P[0],P[2],25,2.2);vane(Q[0],Q[2],25,2.2);{const [x,,z]=mid(ne,5.4,-1.9,0);loose(PALE,PLASTER,()=>k.box(frame(x,z,ne.turn),1,.8,16.5,20.6));tiles(()=>k.cone(x,z,.8,.05,20.6,21.2,4))}
    // Turret with a dome.
    const t=[[-31.2,39.2],[-29.8,34.8],[-31.8,31.2],[-35.4,33.6],[-34.8,37]],tf=[F(t[0],t[1]),F(t[1],t[2]),F(t[2],t[3])];wall(BRICKS,BRICK,tf[0],box(0,tf[0].long,-13,12.6),[...slit(tf[0],1.4,9.2,.8,.5),...slit(tf[0],1.4,6,.8,.5)]);wall(BRICKS,BRICK,tf[1],box(0,tf[1].long,-3,12.6),[]);wall(BRICKS,BRICK,tf[2],box(0,tf[2].long,-3,12.6),slit(tf[2],2,8,.9,.5));const v=F([-35,36],[-31.2,39.2]);wall(BRICKS,BRICK,v,box(0,v.long,-13,12.6),[])
    loose('#6d9284',PLAIN,()=>{const [x,z]=[-32.4,35.2],s=[[12.4,3.7],[12.9,3.35],[14,2.7],[14.9,1.8],[15.5,.8],[15.8,.1]];for(let i=1;i<s.length;i++)k.cone(x,z,s[i-1][1],s[i][1],s[i-1][0],s[i][0],10)});vane(-32.4,35.2,15.7,1.2)
    // The low wing that joins it to the southern range.
    const a=F([-31,36.4],[-22.4,30.3]),b=F([-24.8,27.3],[-31.6,31.5]);wall(BRICKS,BRICK,a,box(0,a.long,-1.6,5.2),[...slit(a,2.2,3.4,1,.6),...slit(a,6.6,3.6,1,.7),...slit(a,6.4,-.6,1.2,.5),...slit(a,1.6,-.4,1.2,.25)]);wall(OCHRE,PLASTER,b,box(0,b.long,-3,6),[...pane(b,2.4,2.4,1,1.4),...door(b,5.4,-1,1.2,2.3)]);tiles(()=>{k.quad(spot(a,0,.3,5.1),spot(a,a.long,.3,5.1),spot(b,0,-1.8,7.6),spot(b,b.long,-1.8,7.6));k.quad(spot(b,0,.3,5.9),spot(b,b.long,.3,5.9),spot(b,b.long,-1.8,7.6),spot(b,0,-1.8,7.6))})
    k.using({ink:TALUS,kind:BRICK},()=>k.quad(spot(a,0,2.4,-11.5),spot(a,a.long,2.4,-11.5),spot(a,a.long,0,-1.55),spot(a,0,0,-1.55)))
  })
  // Chimneys, dormers and flag of the Prince's Building.
  for(const [t,h] of [[.24,2],[.68,2]]){const x=-53.5+t*14.8,z=-14.5+t*25;loose(WHITE,PLASTER,()=>{k.box(frame(x,z,30),1.5,.8,26.6,29)});loose(WHITE,PLAIN,()=>{for(const s of [-.4,.4]){const q=frame(x,z,30);k.cone(q.x+s*q.ux,q.z+s*q.uz,.5,.05,29,29+h*.6,4)}})}
  for(const u of [3,6.6,10.6,13.9]){const [x,z]=WEST.at(u,-1.5);stack(x,z,13.8,2.4,.8,31)}flag(-53,27.4,-13.6,7,['#f3f1ea','#4b9ccb'],75);vane(-38.7,10.5,27.4,2.6)
  {const {sheds}=make(k);sheds(F([-55.1,-1.3],[-43.1,18.4]),14.5,27.4,7.9,[[4,16.4],[9.4,16.4],[14.8,16.4]],{w:1.4,h:.65});sheds(F([-11.7,20.7],[5.5,3.8]),5.8,10.8,4.5,[[9.4,7.6]],{w:1.2,h:.6})}
  {const s=F([-43.1,18.4],[-28.6,9.5]);for(const [u,y,h] of [[2.6,17.5,3.8],[15.4,16.6,2.2]]){const [x,z]=s.at(u,-.5);stack(x,z,y,h,.95,s.turn)}const [x,z]=s.at(7.75,.1);stack(x,z,23,1.8,.95,s.turn)}
  // Chimneys of the other houses.
  {const c=F([-1.2,-32.2],[13.2,-20.8]);for(const [u,o,y,h] of [[1.6,-1.4,12.4,8.5],[17.4,-3.4,14,7]]){const [x,z]=c.at(u,o);stack(x,z,y,h,.95,c.turn)}const a=F([-11.7,20.7],[5.5,3.8]);for(const [u,o,y] of [[4.4,-2.4,7.6],[8,-2.4,7.6],[19.6,-3.6,9.4]]){const [x,z]=a.at(u,o);loose(BRICKS,BRICK,()=>k.box(frame(x,z,a.turn),.95,.8,y,y+2.6));tiles(()=>k.cone(x,z,.8,.05,y+2.6,y+3.3,4))}const [x,z]=[-16.8,22.6];stack(x,z,12,2.2,.95,a.turn)}
  // Well in the court.
  {const [x,z]=[-20.5,2.5],y=ground(x,z);loose('#b3a894',RUBBLE,()=>k.solid(arc(x,z,1.35,0,360,14),y-.4,y+.9));loose('#2b2a2a',IRON,()=>{const q=[0,120,240].map(b=>[x+Math.sin(b*Math.PI/180)*1.15,z-Math.cos(b*Math.PI/180)*1.15]);for(const [a,b] of q){k.beam([a,y+.8,b],[a+(x-a)*.12,y+3.5,b+(z-b)*.12],.1);k.beam([a+(x-a)*.12,y+3.5,b+(z-b)*.12],[x,y+4,z],.08)}k.beam([x,y+4,z],[x,y+5.6,z],.07);k.cone(x,z,.25,.25,y+5.1,y+5.5,8);k.beam([x-.5,y+3.1,z],[x+.5,y+3.1,z],.35,.12)})}
}

const brick={...plain,wall:[BRICKS,BRICK],roof:[TILE]}
export const castle=surveyed({
  id:'trausnitz',name:['Trausnitz Castle','Burg Trausnitz'],place:['Germany','Deutschland'],spot:[12.1524,48.5316],zero:466,survey:135,more,mini:{view:[[0,4,0],195,28,190],foot:7},
  look:{wall:['#ddd0b6',PLASTER],trim:'#b9a78d',windows:{wide:1.05,high:1.6,every:3.5,story:3.7},openings,bands:(x,y,z)=>Math.hypot(x,z)<140&&y>-28?[[Infinity,BRICKS,BRICK]]:null,parts:[
    [-48,0,{...plain,wall:[WHITE,PLASTER],trim:'#cfc8b8',roof:[TILE],eaves:0,paintRoof:(x,y,z)=>y<2?false:null,bands:(x,y,z)=>nearCourt(x,z)?[]:[[Infinity,WHITE,PLASTER]],name:['Prince’s Building','Fürstenbau'],text:['Rooms of the dukes, with the Fools’ Stairs: life-size figures of the Italian comedy painted on the walls. A fire in 1961 destroyed most of the other paintings.','Räume der Herzöge, mit der Narrentreppe: lebensgroße Figuren der italienischen Komödie auf den Wänden. Ein Brand zerstörte 1961 die meisten anderen Malereien.']}],
    [-20,-30,{skip:true}],[8,-6,{skip:true}],[-38,36,{skip:true}],
    [11,-30,{...plain,wall:[WHITE,PLASTER],trim:'#c3b592',roof:[TILE],paintRoof:(x,y,z)=>y<3&&x>2&&z<-15&&x-z>42?[TALUS,BRICK]:null,bands:(x,y,z)=>{const p=(x+1.2)*-.62+(z+32.2)*.784;return p>-1.5&&x<14.7&&x>-3?[[Infinity,'#dfc78f',PLASTER]]:[[Infinity,WHITE,PLASTER]]},name:['Ladies’ Building','Damenstock'],text:['Today the ducal chamber of art and wonders.','Heute herzogliche Kunst- und Wunderkammer.']}],
    [-10,12,{...plain,wall:[BRICKS,BRICK],trim:'#8d7565',roof:[OLD],paintRoof:(x,y,z)=>y<0?[TALUS,BRICK]:x<-13?[TILE]:null,bands:(x,y,z)=>x*.689+z*.725>5?[[Infinity,BRICKS,BRICK]]:[[2,'#cfb67f',ASHLAR],[Infinity,'#dfc78f',PLASTER]],name:['Southern range','Südtrakt'],text:['Kitchens and rooms of the household on a mighty sloping foot of brick.','Küchen und Räume des Gefolges auf einem mächtigen, schrägen Fuß aus Backstein.']}],
    [-83,-16,{...brick,wall:['#b9998a',BRICK],roof:[OLD],name:['Tower on the bastion','Turm auf der Bastion'],text:['A tower with eight sides and a stair turret, high above the town.','Ein achteckiger Turm mit Treppentürmchen, hoch über der Stadt.']}],
    [50,-12,{...plain,wall:['#e0d6bf',PLASTER],roof:[TILE],bands:(x,y,z)=>(x-32.8)*-.49+(z+2.4)*.87>-1?[[Infinity,'#e4dcc8',PLASTER]]:[[Infinity,BRICKS,BRICK]],name:['Court stables','Hofstall'],text:['Stables in the outer ward.','Stall in der Vorburg.']}],
    [88,20,{...brick,name:['Great barn','Großer Stadel'],text:['The storehouse of the outer ward, of brick up to its gable.','Das Lagerhaus der Vorburg, aus Backstein bis zum Giebel.']}],
    ...[[-62,20],[-50,48],[-23,54],[-27,55],[-10,83],[-7,88],[65,-75]].map(([x,z])=>[x,z,brick])
  ]},
  about:['Roofs, most walls and the ground come from the official 3D survey of today. The galleries of the court, the northern range, the building with the clock and the keep are drawn by hand after about 90 photographs, and so are all windows; sides that no photograph shows are estimated. The inside is not shown.','Dächer, die meisten Mauern und das Gelände stammen aus der amtlichen 3D-Vermessung von heute. Die Laubengänge des Hofes, der nördliche Trakt, der Torbau mit der Uhr und der Bergfried sind von Hand nach etwa 90 Fotografien gezeichnet, ebenso alle Fenster; Seiten, die keine Fotografie zeigt, sind geschätzt. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The castle above Landshut, a residence of the dukes of Lower Bavaria for almost 300 years.','Die Burg über Landshut, fast 300 Jahre lang Residenz der niederbayerischen Herzöge.']]],
  home:[[-8,4,6],195,24,220],
  sights:[[['Inner court','Innerer Hof'],[-18,6,2],80,52,85],[['Above the town','Über der Stadt'],[-30,8,-5],310,8,170],[['Outer walls','Äußere Mauern'],[60,-4,60],140,22,200],[['From above','Von oben'],[0,0,10],180,60,300]],
  story:[['Duke Ludwig of Kelheim founded castle and town of Landshut in 1204. In 1235 Emperor Frederick II was a guest here. From 1255 to 1503 the dukes of Lower Bavaria ruled from this hill, the last three so wealthy that they are called the Rich.','Herzog Ludwig der Kelheimer gründete Burg und Stadt Landshut 1204. 1235 war Kaiser Friedrich II. hier zu Gast. Von 1255 bis 1503 regierten die Herzöge von Niederbayern von diesem Berg aus, die letzten drei so vermögend, dass sie die Reichen heißen.'],
    ['The wedding of Georg the Rich with Hedwig of Poland in 1475 is still played by the town every four years. Crown Prince Wilhelm lived here from 1568 to 1579 with musicians and actors and had the rooms painted in the Italian manner.','Die Hochzeit Georgs des Reichen mit Hedwig von Polen 1475 spielt die Stadt bis heute alle vier Jahre nach. Erbprinz Wilhelm lebte hier von 1568 bis 1579 mit Musikern und Schauspielern und ließ die Räume nach italienischer Art ausmalen.']],
  sources:[['Bavarian Palace Administration: Trausnitz','https://www.burg-trausnitz.de/deutsch/burg/']]
})
