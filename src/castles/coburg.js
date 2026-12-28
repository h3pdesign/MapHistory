import {surveyed} from './survey.js'
import {side} from './facade.js'
import {carpenter,F,spot} from './timber.js'
import {props} from './props.js'
import {arc,ASHLAR,frame,GLASS,IRON,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Walls and roofs from the survey, windows, half-timbering, towers and dormers by hand after photographs.
const STONE='#c3ad84',GREY='#aca188',OCHRE='#dcc291',CREAM='#eadba9',BROWN='#4b342c',DARK='#33261f',TILE='#93604c',BRIGHT='#a55c40',BLUE='#444c57',FRAME='#cdbb95',COPPER='#5d7a70',BRONZE='#6f9484'
const make=k=>carpenter(k,{stone:STONE,trim:FRAME,roof:TILE,beam:BROWN,dark:DARK,bar:'#4a4238'}),plain={windows:null,dormers:false,chimneys:false,finial:0}

function openings(k,ground){
  const {block,loose,arch,beams,truss,pane,round,slit,door}=make(k),list=[],put=(...o)=>o.forEach(q=>list.push(...q)),glass=(f,pts,o=.03,ink='#363e45',kind=GLASS)=>loose(ink,kind,()=>k.polygon(pts.map(([u,y])=>spot(f,u,o,y)))),two={n:2,w:1,gap:.14,bars:[2,4]}
  const wood={ink:BROWN,frame:.13,bars:[3,4]},low=(u,y,w,h)=>[[u-w/2,y],[u+w/2,y],[u+w/2,y+h-w*.32],[u+w*.33,y+h-w*.1],[u,y+h],[u-w*.33,y+h-w*.1],[u-w/2,y+h-w*.32]]
  /** The gallery of the Prince's Building: windows under low arches, below them panels cut to six corners. */
  const gallery=(f,a,b,list,w=2.1)=>{
    loose(BROWN,PLAIN,()=>{block(f,a,b,2.35,2.75,.34);block(f,a,b,2.75,3.05,.16);block(f,a,b,4,4.25,.18);block(f,a,b,6.35,6.95,.16);block(f,a,b,6.95,7.3,.42)});loose(BROWN,PLAIN,()=>block(f,a,b,3.05,6.4,.05))
    for(const u of list){glass(f,low(u,4.3,w,1.95),.08);loose(BROWN,PLAIN,()=>{arch(f,u,4.3,5.35,w/2,.14,.2,8);for(let i=1;i<6;i++)block(f,u-w/2+i*w/6-.025,u-w/2+i*w/6+.025,4.3,6,.11,.06);for(const y of [4.75,5.2,5.65])block(f,u-w/2,u+w/2,y,y+.05,.11,.06)})}
    loose(CREAM,PLAIN,()=>{for(let u=a+.75;u<b-.5;u+=1.42)k.polygon([[-.55,3.52],[-.3,3.2],[.3,3.2],[.55,3.52],[.3,3.84],[-.3,3.84]].map(([p,y])=>spot(f,u+p,.07,y)))})
    loose(BROWN,PLAIN,()=>{for(let u=a+.15;u<b;u+=.72)block(f,u,u+.2,6.6,6.95,.4,0,.12)})
  }
  const upper=(f,a,b,posts,groups)=>{beams(f,a,b,7.3,11,posts,{rails:[.17,.78],w:.24,o:.07});for(const [u,n,h=1.9,y=8.1] of groups)put(pane(f,u,y,.72,h,{...wood,n,gap:.16,bars:[2,4]}))}
  // The Prince's Building towards the court.
  {
    const l=F([-16.2,10.2],[-1.6,8.8]),r=F([1.6,8.5],[16.1,7])
    gallery(l,0,l.long,[1.6,4.5,7.4,10.3,13.1]);gallery(r,.1,r.long,[1.4,4.2,7,9.9,13],2.2)
    upper(l,0,l.long,[.1,2.4,3.6,6,8.6,10.6,11.3,13.5,14.5],[[1.2,2,.9,9.2],[4.8,2],[12.4,2]]);upper(r,.2,r.long,[.3,1.4,2.8,5,6.2,7.6,9,11.3,12.1,13.4,14.4],[[3.9,2],[6.9,1],[10.15,3,2.1],[12.75,1]])
    // Arcade of posts, open below the gallery.
    for(const [u,w] of [[1.55,2.3],[4.45,2.3],[7.35,2.3],[10.4,2.2],[13.05,2]]){put([[l.at(u),-1.9,'rect',w,4.1,2.4,'stone']]);const y=-1.2;glass(l,[[u-.75,y-.2],[u+.75,y-.2],[u+.75,y+1.25],[u+.4,y+1.85],[u-.4,y+1.85],[u-.75,y+1.25]],-2.38,FRAME,PLAIN);glass(l,[[u-.55,y],[u+.55,y],[u+.55,y+1.2],[u+.3,y+1.65],[u-.3,y+1.65],[u-.55,y+1.2]],-2.36)}
    loose(BROWN,WOOD,()=>{for(const u of [.2,3,5.9,8.8,11.75,14.3]){block(l,u-.2,u+.2,-1.9,2.4,.28,-.12);for(const s of [-1,1])if(u+s>.1&&u+s<14.5)k.beam(spot(l,u,.1,1.1),spot(l,u+s*.85,.1,2.3),.2)}});loose(STONE,ASHLAR,()=>{for(const u of [.2,3,5.9,8.8,11.75,14.3])block(l,u-.3,u+.3,-2.1,-1.5,.36,-.2)})
    // Copper-roofed bay on the upper storey.
    loose(BROWN,PLAIN,()=>{block(l,6.35,8.35,7.7,8.3,.75);block(l,6.35,8.35,9.95,10.3,.8);for(const u of [6.35,7,7.65,8.25])block(l,u,u+.1,8.3,9.95,.75,.6)});glass(l,[[6.4,8.3],[8.3,8.3],[8.3,9.95],[6.4,9.95]],.68);loose(COPPER,PLAIN,()=>k.polygon([[6.2,.95,10.3],[8.5,.95,10.3],[7.9,0,11],[6.8,0,11]].map(([u,o,y])=>spot(l,u,o,y))))
    put(door(r,1.3,-2,1.15,2.2),door(r,4.3,-2,1.6,3.2,'round','dark'),pane(r,1.2,1,.6,.75,{n:2,bars:null}));for(const u of [7.7,10.5,13.2])put(round(r,u,-1,1.9,2.3,{bars:[4,5]}))
    // The oriel tower over the stair.
    const f=F([-1.3,11.8],[1.9,11.5]),w=F([-1.6,8.8],[-1.3,11.8]),e=F([1.9,11.5],[1.6,8.5])
    for(const q of [f,w,e]){const c=q.long/2,wide=q===f?2.5:1.9;put([[q.at(c),q===f?-1.6:-.6,'round',q===f?2.2:1.9,q===f?4:3,2.4,'dark']]);loose(BROWN,PLAIN,()=>{arch(q,c,q===f?-1.6:-.6,q===f?1.3:1.45,q===f?1.1:.95,.28,.12,8);for(const y of [2.7,4,6.7,10.6,14.2])block(q,-.1,q.long+.1,y,y+.36,.22);for(const u of [.12,q.long-.12])block(q,u-.18,u+.18,2.7,14.9,.09)})
      glass(q,low(c,4.4,wide,2),.05);loose(BROWN,PLAIN,()=>{arch(q,c,4.4,5.5,wide/2,.14,.12,8);for(let i=1;i<6;i++)block(q,c-wide/2+i*wide/6-.03,c-wide/2+i*wide/6+.03,4.4,6.2,.09);block(q,c-wide/2,c+wide/2,5.2,5.26,.09)});
      put(pane(q,c,7.7,.58,2.2,{...wood,n:q===f?4:3,gap:.12,bars:[2,4]}),pane(q,c,11.6,.58,1.8,{...wood,n:q===f?4:3,gap:.12,bars:[2,3]}))}
    loose(BROWN,PLAIN,()=>{k.beam(spot(f,-.25,.12,14.9),spot(f,1.6,.12,17.5),.26,.2);k.beam(spot(f,3.45,.12,14.9),spot(f,1.6,.12,17.5),.26,.2);for(const u of [.9,2.3])block(f,u-.09,u+.09,14.9,16.4,.07);block(f,.6,2.6,15.9,16.05,.07)});glass(f,[[1.3,15.2],[1.9,15.2],[1.9,16.2],[1.3,16.2]],.05)
    loose(FRAME,PLAIN,()=>k.stairs([...f.at(1.6,2.6),-2],[...f.at(1.6,-.2),-1.55],3,{solidTo:-3}))
  }
  // The outer side in the north: stone, above it half-timbering with two tall gables.
  {
    const a=F([13.1,-9.1],[10.4,-9.2]),b=F([10.4,-9.2],[5.3,-9.2]),c=F([5.3,-9.2],[-11.7,-5]),d=F([16.2,-8.9],[13.1,-9.1]),e=F([19,-8.8],[16.2,-8.9]),g=F([21.5,-8.6],[19,-8.8]),Y=[5.4,9.8,13.8,17.8]
    const small={...wood,bars:[2,3]};for(const [f,top,wins] of [
      [g,[[0,10.6],[2.5,10.6]],[[1.2,6.6,2]]],[e,[[0,10.3],[.6,10.2],[.62,13.6],[2.8,16.9]],[[1.2,6.6,2]]],[d,[[0,16.9],[3.1,21.8]],[[1.5,6.6,2],[1.8,10.9,2],[2.3,14.9,1]]],
      [a,[[0,21.8],[.7,22.9],[2.7,19.5]],[[1.3,6.6,2],[1.2,10.9,2],[1,14.9,2]]],[b,[[0,19.5],[2.7,15],[5.1,15]],[[1.5,6.6,2],[3.9,6.6,2],[1.3,10.9,2]]],
      [c,[[0,15],[4.9,22.9],[10,14.5],[10.05,9.7],[17.45,11.2]],[[2,6.6,2],[5.2,6.6,2],[8.4,6.6,2],[12,6.6,2],[15.4,6.6,2],[2.4,10.9,2],[5.2,10.9,2],[7.7,10.9,2],[3.6,14.9,1],[5.8,14.9,1],[4.9,18.6,2]]]
    ]){truss(f,5.4,top,Y,{free:wins.map(([u,y,n])=>[u-n*.42-.1,u+n*.42+.1,y-.1,y+1.6])});for(const [u,y,n] of wins)put(pane(f,u,y,.68,1.5,{...small,n}))}
    for(const [f,l] of [[c,[1.8,4.8,8,11.4,15]],[b,[2.5]],[d,[1.5]],[g,[1.2]]])for(const u of l)put(pane(f,u,1.6,.7,1.6,{n:2}),slit(f,u+.4,-2.4,1))
  }
  // The gable to the east, and before it a lower front with a flat roof of copper.
  {
    const a=F([24.7,5],[24.2,-3]),b=F([24.2,-3],[23.3,-7.7]),l=F([26.1,2.7],[25.4,-7.3])
    for(const [f,top,wins] of [[a,[[.1,13.2],[3.9,19.6],[8,19.7]],[[5,10.7,2],[7.2,10.7,2],[4.2,14.4,1],[6.8,14.4,2],[6.7,17.5,2]]],[b,[[0,19.7],[4.7,12.7]],[[1.6,10.7,2],[1.3,14.4,1]]]]){truss(f,9.9,top,[9.9,13.6,17],{step:1.3,free:wins.map(([u,y,n])=>[u-n*.43-.1,u+n*.43+.1,y-.1,y+1.6])});for(const [u,y,n] of wins)put(pane(f,u,y,.7,1.5,{...wood,bars:[2,3],n}))}
    put(pane(l,1.3,5.4,.8,1.8,{n:2}),pane(l,4.1,4.9,2,2.4,{bars:[7,8]}),pane(l,7.8,5.4,.85,1.9,{n:4,bars:[2,4]}));loose(COPPER,PLAIN,()=>k.quad(spot(l,-.4,.4,9.7),spot(l,10.2,.4,9.7),spot(l,10.2,-1.3,10.5),spot(l,-.4,-1.3,10.5)))
  }
  // Luther's Chapel.
  {
    const g=F([16.4,10.7],[23,10]),c=F([24,9.9],[28.7,8.4]),e=F([28.9,7],[28.2,3.2]),tracery=(f,u,y,wd,h,lights)=>{put([[f.at(u),y,'pointed',wd,h,.55,'glass']]);loose(FRAME,PLAIN,()=>{const s=y+h-wd*.86;for(const q of [-1,1]){block(f,u+q*(wd/2+.12)-.12,u+q*(wd/2+.12)+.12,y,s,.07);k.beam(spot(f,u+q*(wd/2+.1),.02,s),spot(f,u+q*wd*.32,.02,s+wd*.62),.24,.12);k.beam(spot(f,u+q*wd*.32,.02,s+wd*.6),spot(f,u,.02,y+h+.12),.24,.12)}
      for(let i=1;i<lights;i++){const v=u-wd/2+i*wd/lights;block(f,v-.06,v+.06,y,s,-.3,-.42)}for(let i=0;i<lights;i++)arch(f,u-wd/2+(i+.5)*wd/lights,s-.1,s-.1,wd/lights/2-.05,.07,-.3,6);arch(f,u-wd*.16,s+wd*.36,s+wd*.36,wd*.13,.06,-.3,6,0,360);arch(f,u+wd*.16,s+wd*.36,s+wd*.36,wd*.13,.06,-.3,6,0,360);block(f,u-wd/2-.3,u+wd/2+.3,y-.25,y,.18)})}
    tracery(g,3.3,1.4,1.3,6.2,2);tracery(c,2.3,4.3,1.9,3.5,3);put(slit(g,2.5,9.8,1.1,.18),slit(g,4.4,9.8,1.1,.18),slit(g,1.2,-1,1,.45),pane(c,1.2,.4,.4,.9,{n:3,gap:.16,bars:null}))
    loose('#5f5646',PLAIN,()=>{block(g,5,6,2.3,3.4,.22);block(g,4.9,6.1,2.1,2.3,.3);k.cone(...g.at(5.5,.12),.4,.1,3.4,3.9,6)});loose(FRAME,PLAIN,()=>block(g,1,1.35,5.4,5.9,.14))
    glass(e,Array.from({length:18},(_,i)=>[1.95+Math.cos(i*Math.PI/9)*1.15,4.7+Math.sin(i*Math.PI/9)*1.15]),.02);loose(FRAME,PLAIN,()=>{arch(e,1.95,4.7,4.7,1.15,.2,.14,20,0,360);arch(e,1.95,4.7,4.7,.32,.08,.08,10,0,360);for(let i=0;i<6;i++){const t=i*Math.PI/3;arch(e,1.95+Math.cos(t)*.7,4.7+Math.sin(t)*.7,4.7+Math.sin(t)*.7,.36,.07,.08,8,0,360)}});put(slit(e,1.2,8.8,1,.2),slit(e,2.8,8.8,1,.2))
    // Buttresses of the choir.
    loose(STONE,ASHLAR,()=>{for(const [f,u] of [[c,4.5],[c,.35]]){block(f,u-.3,u+.3,-3,5.5,.75);block(f,u-.3,u+.3,5.5,8.6,.05,-.1,.75)}})
  }
  // The Stone Bower in plaster, on both sides.
  {
    const a=F([-30.5,12.5],[-29.5,28.4]),b=F([-29.5,28.4],[-29.7,37.3]),s=F([-28.4,37.4],[-14.8,37.7]),p=F([-14.7,36.2],[-14.3,30.5]),q=F([-14.3,30.5],[-16.2,10.2]),n=F([-17.2,-4.8],[-28.7,-4.2]),tall={bars:[2,5]}
    for(const [f,l] of [[a,[1.9,7,13.6]],[b,[4.1]],[s,[2.6,6.8,11]],[p,[3.9]],[q,[5.8,12.2,18]]])for(const u of l)put(pane(f,u,9.1,1.05,1.8,two));put(pane(a,1.6,4.9,1.1,2.1,tall),pane(a,7,4.9,1.05,2.1,two),pane(b,2.2,4.8,1.05,2.3,{...two,n:3}),pane(s,3.4,4.8,1.05,2.2,two),pane(s,9.6,4.8,1.05,2.2,two),pane(p,3.9,4.8,.95,2.2,two),pane(q,9.2,4.8,1.05,2.3,{...two,n:3}),pane(q,15.6,4.8,.95,2.2,two))
    for(const [f,u] of [[a,7],[a,13],[q,5.6]]){loose(FRAME,PLAIN,()=>arch(f,u,-1.7,-.3,1.75,.35,.08,12));put([[f.at(u),-1.7,'round',3.4,3.5,.45,'pane']]);loose('#d8d2c2',PLAIN,()=>{for(let i=1;i<6;i++)block(f,u-1.7+i*.57-.05,u-1.7+i*.57+.05,-1.7,1.2,-.32,-.42);for(const y of [-.8,.1])block(f,u-1.7,u+1.7,y,y+.09,-.32,-.42)})}
    put(pane(a,2.4,-.9,.9,1.2),pane(b,3,-.9,.6,1.2,{n:2}),pane(p,4.3,-.9,.8,1.2),pane(q,19,-.7,.7,1.3,{n:2}),pane(s,3.4,-.8,.8,1.3),pane(s,9.8,-.8,.8,1.3));for(const u of [2.5,6,9.5])put(pane(n,u,8.8,.8,1.7,{n:2}),pane(n,u,4,.8,1.7,{n:2}),slit(n,u,-1,1))
    // Stair tower with its clock.
    const c=F([-35.1,11.4],[-33.6,12.7]),d=F([-35.3,9.6],[-35.1,11.4]),e=F([-33.6,12.7],[-30.5,12.5]),g=F([-35.3,9.3],[-34,7.8]);loose(FRAME,PLAIN,()=>{for(const f of [c,d,e]){block(f,-.05,f.long+.05,12.7,13.4,.34,-.1,.05);block(f,-.05,f.long+.05,13.4,13.6,.44);block(f,-.05,f.long+.05,19,19.35,.2)}});put(slit(c,1,3.5,1.1,.5),slit(c,1,8,1.1,.5),slit(d,.9,6,1.1,.5),slit(d,.9,10.4,1.1,.5),slit(c,1,14.6,1.2,.45),slit(d,.9,14.6,1.2,.45),slit(g,1,14.6,1.2,.45),door(e,1.6,.2,.95,2.1))
    glass(c,Array.from({length:14},(_,i)=>[1+Math.cos(i*.4488)*.62,17.4+Math.sin(i*.4488)*.62]),.06,'#b4552f',PLAIN);loose('#d8b55c',PLAIN,()=>{arch(c,1,17.4,17.4,.58,.08,.1,14,0,360);k.beam(spot(c,1,.12,17.4),spot(c,1.35,.12,17.6),.06,.03);k.beam(spot(c,1,.12,17.4),spot(c,.85,.12,17.9),.06,.03)})
    loose(FRAME,ASHLAR,()=>k.stairs([...e.at(5.2,.75),-1.9],[...e.at(2.2,.75),.2],1.2,{solidTo:-3}))
  }
  // Museum of 1924: a portal with carved arches, windows in threes, a bay on a corbel.
  {
    const s=F([-79.5,1.8],[-40.8,8.4]),n=F([-44.1,-8.6],[-70.3,-10.4]),e=F([-40.4,5.9],[-38.9,-4.8]),w=F([-82.5,-4.2],[-83,-1])
    for(const u of [4.5,11.4,18.3,24.9,31])put(pane(s,u,7.3,.6,1.3,{n:u===31?2:3,gap:.14,bars:[2,3]}));for(const u of [4.5,11.4,18.3,24.9,31])put(pane(s,u,3.6,.85,1.75,{n:2,gap:.18}));for(const u of [4.5,11.4,25])put(pane(s,u,-1,.8,2,{n:3,gap:.16,bars:[2,5]}));put(pane(s,30.8,-.8,.7,1.3),pane(s,35,-.8,.7,1.3))
    put(door(s,18.3,-2,2.1,3.1));loose(FRAME,PLAIN,()=>{arch(s,18.3,-2,.05,1.45,.5,.2,12);for(const u of [15.9,18.3,20.7])arch(s,u,2.1,2.1,.75,.16,.14,8);block(s,14.8,21.8,1.9,2.1,.22)})
    loose(FRAME,ASHLAR,()=>{const [x,z]=s.at(35,.2);k.cone(x,z,.2,1.15,2,3.6,8);k.cone(x,z,1.15,1.15,3.6,6.3,8);k.cone(x,z,1.3,.2,6.3,7.2,8)});for(const b of [-35,10,55]){const [x,z]=s.at(35,.2),f=side(x,z,1.09,s.turn-90+180+b-10,.6);glass(f,[[.08,4.2],[.52,4.2],[.52,5.7],[.08,5.7]],.03)}
    for(const u of [3,8,13,18,23])put(pane(n,u,5.4,.7,1.5,{n:2}),pane(n,u,1.4,.7,1.5,{n:2}));for(const [u,y] of [[3,7.6],[7,7.6],[3.4,11.6],[6.4,11.6],[5.2,15.4]])put(pane(e,u,y,.75,1.3,{bars:[2,3]}));put(pane(w,1.6,7.6,.75,1.3),pane(w,1.6,11.6,.7,1.2))
  }
  // High House: a front of plaster to the south, stone gables full of windows.
  {
    const a=F([-88.7,66.8],[-80.3,71.4]),c=F([-78.1,72.1],[-65.7,75.4]),d=F([-65.7,75.4],[-57.9,75.8]),e=F([-57.3,74.3],[-53.7,60.3]),w=F([-85.4,53.3],[-88.5,65.3]),n=F([-53.7,60.3],[-85.2,52.4]),one=(f,u,y,x={})=>put(pane(f,u,y,.95,1.75,{ink:'#d9c9a5',bars:[2,4],...x}))
    for(const y of [10.4,6.9,2.9]){for(const u of [3,7])one(a,u,y);for(const u of [2,6.4,10.8])one(c,u,y);for(const u of [2.8,6.2])one(d,u,y)}for(const u of [4.2,8.6])one(c,u,10.4);for(const u of [4.5])one(d,u,10.4)
    for(const [y,l] of [[3.4,[2.4,5.2,8,10.6]],[7.4,[2.4,5.2,8,10.6]],[11.2,[1.6,4.4,7.2,10]],[15,[4,6.8,9.4]],[18.8,[5.7,8.2]],[22,[7]]])for(const u of l)put(pane(w,u,y,.75,1.35,{bars:[2,3]}));for(const [y,l] of [[7.4,[3.4,6.4,9.4,12.4]],[11.2,[3.4,6.4,9.4,12.2]],[15,[3.6,6.4,9.2]],[18.8,[5,7.8]],[22,[6.4]]])for(const u of l)put(pane(e,u,y,.75,1.35,{bars:[2,3]}))
    for(const u of [3,8,12.5,17,21.5,26,30])put(pane(n,u,7.8,.95,1.8),pane(n,u,3.4,.8,1.7,{n:u%2?1:2}));put(door(n,8,-2,1.7,2.9));for(const u of [3,12.5,17,21.5,26,30])put(pane(n,u,-.8,.7,1.1,{n:2}))
  }
  // Building of the Duchess: a long bent house with many small windows.
  {
    const a=F([-107.2,40.7],[-99.9,18.3]),b=F([-99.9,18.3],[-89.2,1.2]),n=F([-89.2,-4.9],[-98,-10.9]);for(const [f,l] of [[a,[2.6,5.8,9,12.2,15.4,18.6,21.6]],[b,[2,5.2,8.4,11.6,14.8,18]]])l.forEach((u,i)=>{put(pane(f,u,2.4,.7,1.5,{n:2}));if(i%3===1)put(door(f,u,-2,1.5,2.7));else put(pane(f,u,-1,.7,1.4,{n:2}))})
    for(const [u,y] of [[3,2],[7,2],[2.8,5.8],[5.4,5.8],[4,10]])put(pane(n,u,y,.75,1.3))
  }
  // Guest house at the terrace.
  {
    const w=F([30.5,34.7],[22.4,43.4]),e=F([30.4,51],[39.1,41.4]),g=F([39.1,41.4],[42,38.3]),n=F([39.6,33.7],[35.1,29.6]),s=F([24.5,45.4],[28.2,48.7]);for(const u of [2,5.2,8.4])put(pane(w,u,5,.75,1.5,{n:2}),pane(w,u,1.2,.75,1.6,{n:u>5&&u<6?1:2}));put(door(w,10.6,ground(...w.at(10.6,1)),1.1,2.3))
    for(const u of [2.2,5.4,8.6,11.4])put(pane(e,u,5,.8,1.5,{n:2}),pane(e,u,1.2,.7,1.4));put(pane(g,2,5,.8,1.5,{n:2}),pane(n,2,5,.8,1.5),pane(n,4.4,5,.8,1.5),pane(s,2.4,5,.8,1.5,{n:2}))
  }
  // Tower above the gate, seen from far.
  {
    const s=F([-4,63.3],[1.6,59.6]),w=F([-7.9,58.2],[-4,63.3]),n=F([-2.3,54.5],[-7.9,58.2]),e=F([1.6,59.6],[-2.3,54.5]);for(const f of [s,w,n,e])for(const u of [1.7,4.7])put([[f.at(u),19.8,'rect',.75,.8,.5,'dark']]);put(slit(w,3.2,14.5,1.1),slit(e,3.2,14.5,1.1));loose(FRAME,PLAIN,()=>{for(const f of [s,w,n,e])block(f,-.1,f.long+.1,19.2,19.4,.12)})
    loose('#8f8166',PLAIN,()=>{block(s,2.5,4.2,14,16.6,.12);block(s,2.7,4,14.3,16,.24);k.cone(...s.at(3.35,.1),.8,.1,16.6,17.4,5)})
  }
  // Tavern on the bastion.
  {const f=F([47.4,49.8],[51.6,45.7]),g=F([44.9,63.3],[52.9,55.7]),h=F([52.9,55.7],[47.4,49.8]);for(const u of [1.6,4.2])put(pane(f,u,-6.6,.8,1.1));for(const u of [2,5,8.6])put(pane(g,u,-6.8,.95,1.3,{shut:true}));for(const u of [1.8,4.6])put(pane(h,u,-6.8,.95,1.3,{shut:true}));truss(g,-7.4,[[0,-4],[3.1,-1.2],[7.8,-1.2],[11.1,-4.1]],[-7.4,-4.4],{step:1.5,free:[[.8,9.8,-6.9,-5.4]]})}
  // Yellow and black shutters close the loopholes under the roof of the wall.
  {
    const sun=(f,u,y)=>{loose('#d9b13e',PLAIN,()=>block(f,u-.42,u+.42,y,y+.85,.16));loose('#2c2723',PLAIN,()=>k.quad(spot(f,u-.42,.17,y),spot(f,u-.02,.17,y),spot(f,u+.42,.17,y+.85),spot(f,u+.02,.17,y+.85)))}
    for(const [a,b,y] of [[[-117.9,36.8],[-111.3,46.1],5.8],[[-111.3,46.1],[-98,60.3],5.8],[[-50.8,75.5],[-32.9,72.5],6.3],[[-18.4,70.5],[-9.7,70.1],6.3],[[-9.7,70.1],[-2.5,65.5],6.3],[[6.2,59.5],[25.8,55.9],6.3]]){const f=F(a,b);for(let u=1.6;u<f.long-1;u+=3.4)sun(f,u,y)}
    // A closet on corbels.
    const f=F([-111.3,46.1],[-98,60.3]);loose(GREY,RUBBLE,()=>{block(f,9,11.6,3.4,5.6,1);for(let i=0;i<4;i++)block(f,9.1+i*.72,9.42+i*.72,2.4,3.4,.95,-.1,.15)})
  }
  return list
}

function more(k,ground){
  const m=make(k),{block,loose,arch,sheds,cope,flag,slit,pane}=m,wall=(ring,y0,y1,openings=[],ink=STONE,kind=ASHLAR)=>k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings})),tiles=(draw,ink=TILE)=>k.using({ink,kind:TILES},draw),slate=draw=>k.using({ink:BLUE,kind:SLATE},draw),vane=(x,z,y)=>loose(BRONZE,PLAIN,()=>{k.cone(x,z,.1,.3,y,y+.3,8);k.cone(x,z,.3,.05,y+.3,y+.6,8);k.cone(x,z,.05,.03,y+.5,y+2.6,5);k.plate(frame(x,z,60),[[0,y+1.5],[.9,y+1.7],[.9,y+2],[0,y+2.1]],[],.04)})
  // Blue Tower: old squared stones below, a lighter storey of about 1600, and an onion of slate.
  k.using({item:{name:['Blue Tower','Blauer Turm'],text:['Its squared stones belong to the oldest walls of the castle. The onion roof is from the 17th century.','Seine Buckelquader gehören zu den ältesten Mauern der Burg. Die Zwiebelhaube stammt aus dem 17. Jahrhundert.']}},()=>{
    const r=[[-122.5,28.7],[-116.6,27.6],[-117.7,21.2],[-123.9,22.2]],[x,z]=[-120.2,24.95],faces=r.map((q,i)=>F(q,r[(i+1)%4])),small=faces.flatMap(f=>[12.6,15.6].flatMap(y=>[2,f.long-2].flatMap(u=>pane(f,u,y,.6,1,{bars:null}))))
    wall(r,-21.5,11.6,faces.flatMap(f=>[...slit(f,f.long/2,3,1.2),...slit(f,f.long/2,8,1.2),...slit(f,f.long/2,-4,1.2)]),'#a99a7c',RUBBLE);wall(r,11.6,18.6,small,'#d0c4a6');loose(FRAME,PLAIN,()=>{for(const f of faces){block(f,-.1,f.long+.1,11.4,11.75,.2);block(f,-.1,f.long+.1,18.3,18.7,.35)}})
    slate(()=>{const steps=[[18.6,3.5],[19.2,2.7],[19.7,2.65],[20.3,3.1],[21.2,3.45],[22.2,3.35],[23.2,2.8],[24.1,1.9],[24.8,1],[25.5,.5],[26.6,.2]];for(let i=1;i<steps.length;i++)k.cone(x,z,steps[i-1][1],steps[i][1],steps[i-1][0],steps[i][0],8,{under:false})});loose(BLUE,PLAIN,()=>{for(let i=0;i<4;i++){const f=side(x,z,3.2,i*90+35,.8);k.polygon([spot(f,0,.05,21.4),spot(f,.8,.05,21.4),spot(f,.4,.05,22.4)]);k.quad(spot(f,0,.05,21.4),spot(f,.4,.05,22.4),spot(f,.4,-1,22.6),spot(f,0,-.6,21.6));k.quad(spot(f,.4,.05,22.4),spot(f,.8,.05,21.4),spot(f,.8,-.6,21.6),spot(f,.4,-1,22.6))}});vane(x,z,26.5)
  })
  // Red Tower: four turrets on the corners.
  {
    const c=[-105.5,-12.7];for(const [x,z] of [[-105.5,-17.3],[-110.2,-12.6],[-105.5,-8],[-100.8,-12.7]]){loose(FRAME,PLAIN,()=>k.cone(x,z,.3,1.05,15.6,17,8));wall(arc(x,z,1.05,0,360,8),17,19.6,[],STONE);for(const b of [0,90,180,270])loose(DARK,PLAIN,()=>{const f=side(x,z,1.0,b+22.5,.4);block(f,.05,.35,18.1,19,.03,-.05)});tiles(()=>k.cone(x,z,1.4,.05,19.5,21.9,8),BRIGHT)}
    for(const [a,b] of [[[-109.3,-14],[-107,-16.4]],[[-104.5,-16.4],[-102,-13.9]],[[-101.5,-11.4],[-103.9,-9]],[[-106.8,-9],[-109,-11.2]]]){const f=F(a,b),u=f.long/2;loose('#363e45',GLASS,()=>k.quad(spot(f,u-.35,.03,14.6),spot(f,u+.35,.03,14.6),spot(f,u+.35,.03,16.2),spot(f,u-.35,.03,16.2)));loose('#2c2a28',IRON,()=>{block(f,u-.8,u+.8,14.3,14.4,.7);for(let i=0;i<7;i++)block(f,u-.8+i*.25,u-.75+i*.25,14.4,15.3,.7,.66);block(f,u-.8,u+.8,15.3,15.36,.72,.66)});loose(DARK,PLAIN,()=>{for(const y of [-6,0,6])block(f,u-.14,u+.14,y,y+1.2,.02,-.1)})}
    vane(...c,28)
  }
  // Turrets with slate points on the High House.
  for(const [x,z] of [[-88.6,66.2],[-73,74],[-57.5,75.3],[-85.4,52.9],[-53.7,60.2]]){loose(FRAME,PLAIN,()=>k.cone(x,z,.3,1.25,10.6,12.2,8));wall(arc(x,z,1.25,0,360,8),12.2,16.2,[],GREY);for(let b=0;b<360;b+=90)loose('#2f3338',PLAIN,()=>{const f=side(x,z,1.17,b+22.5,.6);block(f,.08,.52,14,15.1,.03,-.05)});loose(FRAME,PLAIN,()=>{k.cone(x,z,1.36,1.36,13.4,13.6,8);k.cone(x,z,1.4,1.4,16,16.3,8)});slate(()=>{k.cone(x,z,1.6,.62,16.3,17.4,8);k.cone(x,z,.62,.04,17.4,21.4,8)});loose(BRONZE,PLAIN,()=>{k.cone(x,z,.04,.2,21.2,21.45,8);k.cone(x,z,.2,.04,21.45,21.7,8)})}
  // Copings and finials of the gables.
  {
    const fin=(x,y,z,h=1.6)=>loose('#8f8166',PLAIN,()=>{k.cone(x,z,.34,.1,y-.2,y+h*.7,6);k.cone(x,z,.1,.2,y+h*.7,y+h*.85,6);k.cone(x,z,.2,.05,y+h*.85,y+h,6)}),w=F([-85.4,53.3],[-88.5,65.3]),e=F([-57.3,74.3],[-53.7,60.3])
    cope(w,0,7,13.9,26.3);cope(w,7,12.4,26.3,16.7);cope(e,0,6.5,15.6,26.3);cope(e,6.5,14.4,26.3,12.3);fin(...spot(w,7,0,26.2));fin(...spot(e,6.5,0,26.2));const a=F([-81.4,-11.2],[-83.3,1.2]),b=F([-40.8,8.4],[-38.6,-6.6]),n=F([-89.2,-4.9],[-98,-10.9]);cope(a,0,5.2,12.4,20.9);cope(a,5.2,12.5,20.9,10.4);cope(b,0,8.1,10.2,20.9);cope(b,8.1,15.2,20.9,9.6);fin(...spot(a,5.2,0,20.8));fin(...spot(b,8.1,0,20.8));cope(n,0,3.8,10.6,15.9);cope(n,3.8,10.7,15.9,5.3)
    const g=F([16.4,10.7],[23,10]),c=F([29.2,8.6],[28.2,3.2]);cope(g,-.1,3.8,11.1,17.1);cope(g,3.8,6.7,17.1,12.6);fin(...spot(g,3.8,0,17),2.6);cope(c,0,2.7,12.4,15.6);cope(c,2.7,5.4,15.6,11.2);fin(...spot(c,2.7,0,15.5),2.6)
    // Roof turret of the chapel.
    const [x,z]=[25.2,6];loose('#40403c',PLAIN,()=>{k.cone(x,z,.75,.62,13.4,14.2,8);for(let i=0;i<8;i++){const t=i*Math.PI/4;k.beam([x+Math.sin(t)*.55,14.2,z-Math.cos(t)*.55],[x+Math.sin(t)*.55,15.5,z-Math.cos(t)*.55],.1)}k.cone(x,z,.85,.6,15.5,15.8,8);k.cone(x,z,.6,.03,15.8,23.6,8)});vane(x,z,23.3)
  }
  // Corner room under an onion of copper.
  {const [x,z]=[23.9,-9];loose(COPPER,PLAIN,()=>{const s=[[11.2,2.3],[11.9,1.8],[12.7,1.55],[13.4,1],[14,.35],[15,.06]];for(let i=1;i<s.length;i++)k.cone(x,z,s[i-1][1],s[i][1],s[i-1][0],s[i][0],10,{under:false})});vane(x,z,14.8);for(const b of [330,30,80])loose('#363e45',GLASS,()=>{const f=side(x,z,1.72,b,.8);k.quad(spot(f,.05,.06,6.2),spot(f,.75,.06,6.2),spot(f,.75,.06,8.2),spot(f,.05,.06,8.2))})}
  // Dormers in rows.
  {
    const l=F([-16.2,10.2],[-1.6,8.8]),r=F([1.6,8.5],[16.1,7]),house=(f,u)=>{const [a,b]=[u-.85,u+.85],g={...f,at:(q,o=0)=>f.at(q,o-.75)};loose(BROWN,PLAIN,()=>{block(g,a,b,11.7,13.6,0,-1.2);block(g,a-.1,b+.1,13.5,13.7,.15,-1.4)});loose('#363e45',GLASS,()=>k.quad(spot(g,a+.18,.02,11.95),spot(g,b-.18,.02,11.95),spot(g,b-.18,.02,13.3),spot(g,a+.18,.02,13.3)));loose('#8b7d68',PLAIN,()=>{for(const t of [.33,.5,.67])block(g,a+1.7*t-.03,a+1.7*t+.03,11.95,13.3,.05);block(g,a+.18,b-.18,12.6,12.66,.05)});tiles(()=>{const e=q=>spot(g,...q),c=[u,-.9,14.9],d=[u,-3.4,14.9];k.polygon([e([a-.25,.25,13.6]),e([b+.25,.25,13.6]),e(c)]);k.quad(e([b+.25,.25,13.6]),e([b+.25,-2,13.6]),e(d),e(c));k.quad(e([a-.25,-2,13.6]),e([a-.25,.25,13.6]),e(c),e(d))})}
    for(const u of [4.6,8.2,11.7])house(l,u);for(const u of [3.4,6.8,10.3,13.6])house(r,u);sheds(l,11.1,22.9,9,[[6,16.2],[9.8,16.2],[8,18.4]],{w:1.1,h:.6});sheds(r,11.1,22.9,7.6,[[5,16.2],[9,16.2],[12.4,16.2],[9,18.6],[12.4,18.6]],{w:1.1,h:.6})
    const three=(f,low,n,back)=>{const L=f.long;for(const [y,c,w] of [[low+1.2,0,1.9],[low+3.4,.5,1],[low+5.8,1,1]])sheds(f,low,23.5,back,Array.from({length:n},(_,i)=>[(i+.5+c*.35)*L/(n+.4),y]),{w,h:.65})};three(F([-30.5,12.5],[-29.7,37.3]),13,5,7);three(F([-14.7,36.2],[-16.2,10.2]),13,5,7);sheds(F([-28.4,37.4],[-14.8,37.7]),13,23.5,6.6,[[4,14.2],[9.4,14.2],[6.8,16.8]],{w:1.4,h:.65})
    const d1=F([-107.2,40.7],[-99.9,18.3]),d2=F([-99.9,18.3],[-89.2,1.2]);sheds(d1,6,15.7,6.4,[[8,7.6],[12,7.6],[16,7.6],[20,7.6],[10,10.6],[14,10.6],[18,10.6]],{w:1.4,h:.6});sheds(d2,6,15.7,5.4,[[2,7.6],[6,7.6],[10,7.6],[14,7.6],[4,10.6],[8,10.6],[12,10.6]],{w:1.4,h:.6});const c=F([-79.5,1.8],[-40.8,8.4]);sheds(c,10.2,20.6,7,[[10,12.8],[29,12.8]],{w:1.4,h:.7});sheds(F([30.5,34.7],[22.4,43.4]),8.4,16.2,5,[[3.5,9.8],[8.3,9.8],[6,12]],{w:1.3,h:.6});sheds(F([30.4,51],[42,38.3]),8.4,12.3,3.6,[[3.5,9.6],[7.5,9.6],[11.5,9.6]],{w:1.3,h:.6})
    m.chimney(-6,.2,95,20,24.2,{l:.9,w:.7,flues:1,hat:false,ink:'#cfc3a4'});m.chimney(-27.5,10,95,20,24.6,{l:1.4,w:1.1,flues:1,hat:false,ink:'#5b5750'});flag(3,22.8,.5,6,['#f1ede4','#4a8f56'],70)
  }
  // Outer gate of 1671 at the end of the bridge.
  k.using({item:{name:['Fortress gate','Festungstor'],text:['Baroque portal of 1671 with the arms of Saxony between cannon and trophies.','Barockes Portal von 1671 mit dem sächsischen Wappen zwischen Kanonen und Trophäen.']}},()=>{
    const f=F([5.2,72.8],[13.2,67]),L=f.long,c=L/2,y=-9.6,g=f.frame(c,-.6),half=Array.from({length:13},(_,i)=>{const t=i/12*Math.PI;return [Math.cos(t)*1.8,y+2.3+Math.sin(t)*1.8]});k.using({ink:STONE,kind:ASHLAR},()=>k.plate(g,[[-c,y-3],[c,y-3],[c,y+5],[-c,y+5]],[[[-1.8,y],[1.8,y],...half]],1.3))
    loose(FRAME,PLAIN,()=>{for(let i=0;i<13;i++){const a=i*180/13;arch(f,c,y+2.3,y+2.3,1.8,.55,i%2?.12:.2,2,a+1,a+180/13-1)}for(const s of [-1,1]){for(let j=0;j<8;j++)block(f,c+s*3.1-.6,c+s*3.1+.6,y+j*.55,y+j*.55+.5,j%2?.28:.38);block(f,c+s*1.95-.2,c+s*1.95+.2,y,y+2.3,.14)}block(f,.4,L-.4,y+4.4,y+4.7,.42);block(f,.3,L-.3,y+4.7,y+5.1,.55,-1.4);block(f,c-1.5,c+1.5,y+5.1,y+7.4,.1,-.8);block(f,c-1.7,c+1.7,y+7.4,y+7.65,.3,-.9);k.beam(spot(f,c-1.7,0,y+7.7),spot(f,c,0,y+8.7),.5,.25);k.beam(spot(f,c+1.7,0,y+7.7),spot(f,c,0,y+8.7),.5,.25)})
    loose('#847860',PLAIN,()=>{k.cone(...f.at(c,.18),.85,.75,y+5.5,y+6.9,10);for(const s of [-1,1]){for(const [u,h] of [[2.3,1.2],[3.2,.8]]){const [x,z]=f.at(c+s*u,-.3);k.cone(x,z,.5,.42,y+5.1,y+5.1+h*.7,8);k.cone(x,z,.42,.1,y+5.1+h*.7,y+5.1+h,8)}for(const t of [.4,.9])k.beam(spot(f,c+s*2.4,-.3,y+5.4),spot(f,c+s*(3.9+t*.3),.1,y+5.3+t),.28)}})
    for(const [a,b] of [[[19.1,87.2],[7.4,71.1]],[[11.4,68.2],[23.2,84.3]]]){const q=F(a,b);k.using({ink:STONE,kind:RUBBLE},()=>block(q,0,q.long,-10.2,-8.7,.35,-.1));loose(FRAME,PLAIN,()=>block(q,0,q.long,-8.7,-8.5,.42,-.16))}
    // The dark way through the inner wall.
    const [ix,iz]=[3.6,65.7],q=F([ix-2.4,iz+1.8],[ix+2.4,iz-1.8]);loose('#1f1a16',PLAIN,()=>k.polygon(Array.from({length:11},(_,i)=>{const t=i/10*Math.PI;return spot(q,3+Math.cos(t)*1.4,.9,-7+Math.sin(t)*1.4)}).concat([spot(q,1.6,.9,-10),spot(q,4.4,.9,-10)])));loose(FRAME,PLAIN,()=>arch(q,3,-10,-7,1.4,.4,1,12))
  })
  // Fountain house under its own little roof, and a bronze rider at the chapel.
  {
    const [x,z]=[-5.6,17.4],y=ground(x,z);loose(STONE,ASHLAR,()=>k.solid(arc(x,z,1.15,0,360,8),y-.4,y+.85));loose(DARK,PLAIN,()=>k.cone(x,z,.85,.85,y+.86,y+.88,8));loose(DARK,WOOD,()=>{for(let i=0;i<6;i++){const a=i*Math.PI/3;k.beam([x+Math.sin(a)*1.05,y+.8,z-Math.cos(a)*1.05],[x+Math.sin(a)*1.05,y+2.7,z-Math.cos(a)*1.05],.24)}});tiles(()=>k.cone(x,z,2.1,.1,y+2.6,y+4.3,6))
    const [a,b]=[34.5,9.5],g=ground(a,b);loose(GREY,ASHLAR,()=>k.box(frame(a,b,120),2.6,1.5,g-.6,g+1.5));props(k,ground).horse(a,b,205,{y:g+1.5,ink:BRONZE});m.figure(a,g+2.7,b,1.7,{ink:BRONZE,turn:205,arm:true})
  }
}

export const castle=surveyed({
  id:'coburg',region:'coburghofgarten',name:['Veste Coburg','Veste Coburg'],place:['Germany','Deutschland'],spot:[10.98154,50.26414],zero:455,survey:190,reach:160,more,
  look:{wall:['#b9ab8d',RUBBLE],trim:'#b79f79',windows:{wide:1.05,high:1.6,every:3.6,story:3.8},dormers:{every:7},openings,parts:[
    [-120,25,{skip:true}],
    [-105,-13,{...plain,wall:['#bda883',ASHLAR],roof:[BRIGHT],name:['Red Tower','Roter Turm'],text:['The second tower of the western ward.','Der zweite Turm des westlichen Hofes.']}],
    [1,0,{...plain,wall:[STONE,ASHLAR],roof:[TILE],bands:(x,y,z)=>z<-2&&x<21.6&&x>-12?[[5.4,STONE],[Infinity,CREAM,PLASTER]]:x>23&&x<25&&y>12?[[Infinity,CREAM,PLASTER]]:x<16&&z>7&&x<1.7?[[2.4,'#d9c28d',PLASTER],[Infinity,CREAM,PLASTER]]:x<16&&z>7?[[2.4,STONE],[Infinity,CREAM,PLASTER]]:null,name:['Prince’s Building','Fürstenbau'],text:['The old Palas, home of the dukes until the 20th century, with timber framing and a long gallery on the court side. At its end stands the chapel, built anew by Bodo Ebhardt in memory of Luther.','Der alte Palas, bis ins 20. Jahrhundert Wohnung der Herzöge, zum Hof hin mit Fachwerk und einer langen Galerie. An seinem Ende steht die Kapelle, von Bodo Ebhardt im Gedenken an Luther neu gebaut.']}],
    [-22,22,{...plain,wall:[STONE,ASHLAR],roof:[TILE],bands:(x,y,z)=>z>11.6&&x>-30.2?[[Infinity,OCHRE,PLASTER]]:null,name:['Stone Bower','Steinerne Kemenate'],text:['With the great hall and a room of inlaid hunting scenes. Luther worked here in 1530.','Mit der Großen Hofstube und einem Zimmer voller Jagdbilder in Einlegearbeit. Hier arbeitete Luther 1530.']}],
    [-71,64,{...plain,wall:[GREY,ASHLAR],roof:[BLUE,SLATE],bands:(x,y,z)=>x>-86&&x<-56?[[Infinity,'#d2bd8b',PLASTER]]:null,name:['High House','Hohes Haus'],text:['Armoury of the 15th century, a prison from 1782 to 1860.','Zeughaus des 15. Jahrhunderts, von 1782 bis 1860 Zuchthaus.']}],
    [-63,-3,{...plain,wall:['#c4ae82',ASHLAR],roof:[TILE],name:['Carl Eduard Building','Carl-Eduard-Bau'],text:['Museum wing of the restoration that ended in 1924.','Museumsflügel der Restaurierung, die 1924 endete.']}],
    [-103,15,{...plain,wall:['#d3c5a4',PLASTER],roof:[TILE],name:['Duchess’s Building','Herzoginbau'],text:['The long bent house behind the western wall, today part of the museum.','Das lange, geknickte Haus hinter der westlichen Mauer, heute Teil des Museums.']}],
    [-3,59,{...plain,wall:['#b5a78a',RUBBLE],roof:['#8f5648'],name:['Bulgarian Tower','Bulgarenturm'],text:['The tower above the gate. It is named after Tsar Ferdinand of Bulgaria, a prince of the house of Coburg.','Der Turm über dem Tor. Er heißt nach Zar Ferdinand von Bulgarien, einem Prinzen aus dem Haus Coburg.']}],
    [33,41,{...plain,wall:['#bfae8a',RUBBLE],roof:[TILE],name:['Guest house','Gästehaus'],text:['The house at the end of the terrace above the ditch.','Das Haus am Ende der Terrasse über dem Graben.']}],
    [15,78,{...plain,roof:['#a59b89',RUBBLE]}],
    [43,56,{...plain,wall:['#e6d9b8',PLASTER],roof:['#7d5f4c'],name:['Tavern','Burgschänke'],text:['The inn on the bastion beside the gate.','Das Wirtshaus auf der Bastion neben dem Tor.']}],
    ...[[-93,54],[-85,-3],[-37,7.5],[-35,-4],[-37,69],[-32,55],[-110.6,45.5],[-113,60],[-84,84],[-55,-26],[-6,-24],[-99,-31],[14,67],[2,64.4],[2.8,65.5],[-8,52],[50,42],[-40,64.5],[1.5,-32],[69,-9.6],[86,-13],[-114.8,4.3],[-42,74.2],[-92,-14.6]].map(([x,z])=>[x,z,{...plain,roof:[TILE]}])
  ]},
  about:['Walls, roofs and the ground come from the official 3D survey of today. Windows, doors, half-timbering, turrets and dormers are set by hand after about 80 photographs; sides that no photograph shows, mostly to the north, are estimated. The inside is not shown.','Mauern, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Fenster, Türen, Fachwerk, Türmchen und Gauben sind von Hand nach etwa 80 Fotografien gesetzt, Seiten ohne Foto, meist im Norden, sind geschätzt. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['One of the largest castles of Germany, with three rings of walls. Bodo Ebhardt restored it from 1906 to 1924.','Eine der größten Burgen Deutschlands, mit drei Mauerringen. Bodo Ebhardt stellte sie von 1906 bis 1924 wieder her.']]],
  home:[[-15,4,20],155,22,290],
  sights:[[['Western court','Westlicher Hof'],[-70,4,25],110,46,130],[['Eastern court','Östlicher Hof'],[15,4,28],85,46,120],[['Towers','Türme'],[-112,8,8],285,12,130],[['Bastions','Bastionen'],[-20,-6,70],180,16,170],[['From above','Von oben'],[-20,0,20],180,60,330]],
  story:[['The rock with a church of Saint Peter is recorded in 1056, the castle in 1225. It fell to the Wettins in 1353. In 1530 Martin Luther, an outlaw, waited here for about half a year while Melanchthon spoke for him at the diet of Augsburg.','Der Berg mit einer Kirche St. Peter ist 1056 bezeugt, die Burg 1225. 1353 kam sie an die Wettiner. 1530 wartete Martin Luther, der in der Reichsacht stand, hier etwa ein halbes Jahr, während Melanchthon in Augsburg für ihn sprach.'],
    ['Wallenstein besieged it in vain in 1632. In the 19th century the dukes of Coburg, related to half the thrones of Europe, first turned the fortress into a romantic picture of the Middle Ages, then had it restored more strictly.','Wallenstein belagerte sie 1632 vergeblich. Im 19. Jahrhundert machten die Coburger Herzöge, mit halb Europa verwandt, aus der Festung zuerst ein romantisches Mittelalterbild und ließen sie dann strenger wiederherstellen.']],
  sources:[['Art Collections of the Veste Coburg','https://veste.kunstsammlungen-coburg.de/en/veste-coburg/outside-area-of-the-veste/'],['Castle Road: Veste Coburg','https://www.burgen.strasse-online.de/6-bamberg-bayreuth/6-18-veste-coburg/']]
})
