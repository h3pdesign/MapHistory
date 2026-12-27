import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,at,BRICK,CLOTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,rect,RUBBLE,SLATE} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. 0 is the level of the court less a metre; the town lies 20 m lower.
// L the wing of Charles VIII: u along the Loire from its square pavilion to the north-east, v from the river into the court.
// R the wing of Louis XII and Francis I: u from the corner to the south-east, v from the garden into the court. C the chapel: u to the east. G the garden.
const Q={L:turned(-34,7,55),R:turned(6,-8,145),C:turned(-27,77.5,93),G:turned(48,-25,64)}
const STONE='#eae2d0',TRIM='#f0e9da',OLD='#d8cfbc',DARK='#8f897d',SLATES='#626871',LEAD='#8a949e',REDS='#a06a57'
const HOLE=[[-21.9,13.1],[-11.6,8.9],[-8.9,11],[-19,16.3]],SUNK=[[0.5,62.5],[41.5,66],[41.5,71.5],[0.5,70.5]],SHAFT=[[44,75],[52.5,73.5],[53,83],[45,85]],TERRACE=[[23,-15],[41,-25.5],[66,-41],[90,-54],[104,-61],[116,-30],[60,2],[36,17],[24,2]]
// The ground at the foot of the walls: their own slopes are drawn below.
const FOOT=[[[[-31,6.5],[-52.5,21.5],[-73,36],[-79,28],[-58,12],[-38,-3]],-19.5],[[[-79,40],[-72,53],[-65,61],[-40.4,65.6],[-30,67.8],[-30,78],[-40,76],[-70,72],[-84,56],[-86,40]],-13],[[[-30,77.5],[-21,77],[7,81.3],[21,83.4],[46,87],[46,104],[-20,95],[-34,92]],-19.5],[[[68.5,90],[86,93.8],[118,98.6],[118,107],[66,109]],-14],[[[24,-17],[41,-26],[66,-41],[90,-54],[116,-66.5],[118,-78],[88,-66],[62,-52],[36,-38],[20,-30]],-18.5]]
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-85,34],[-34,0],[-8,-16],[-6,-35],[18,-35],[26,-24],[66,-49],[118,-75],[160,20],[170,104],[66,111],[44,109],[38,92],[-20,89],[-38,89],[-40,72],[-68,66]]]
const story=(name,text)=>({item:{name,text}})

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#5c6570'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#d8cfbc'}),t=tools(k,m,o)
  loire(k,m,o,t);renaissance(k,m,o,t);minimes(k,m,o,t);heurtault(k,m,o,t);chapel(k,m,o,t);ramparts(k,m,o,t);garden(k,m,o,t)
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,cross}=o
  /** A sloping sheet of slate, seen from both sides. */
  const sheet=(...p)=>k.using({ink:SLATES,kind:SLATE},()=>{o.up(...p.slice(0,3));if(p[3])o.up(p[0],p[2],p[3]);k.using({ink:'#77695c',kind:PLAIN},()=>{const l=p.map(([x,y,z])=>[x,y-.12,z]);for(const q of p[3]?[[l[0],l[1],l[2]],[l[0],l[2],l[3]]]:[l]){k.polygon(q);k.polygon([...q].reverse())}})})
  /** A parapet of stone cut into lozenges. */
  const pierced=(f,a,b,y,{h=1,out=.35,e=1}={})=>loose(TRIM,PLAIN,()=>{block(f,a,b,y,y+.16,out,out-.24);block(f,a,b,y+h-.16,y+h,out+.05,out-.29);const n=Math.max(1,Math.round((b-a)/e)),w=(b-a)/n,q=out-.12,p=(u,v)=>spot(f,u,q,v);for(let i=0;i<n;i++){const u=a+(i+.5)*w,c=y+h/2,r=h/2-.12;for(const s of [-1,1]){k.beam(p(u+s*w/2,c),p(u,c+r),.09,.1);k.beam(p(u+s*w/2,c),p(u,c-r),.09,.1)}block(f,u-.09,u+.09,c-.09,c+.09,q+.05,q-.05);block(f,a+i*w-.05,a+i*w+.05,y+.1,y+h-.1,q+.05,q-.05)}block(f,b-.08,b+.08,y+.1,y+h-.1,q+.05,q-.05)})
  /** A late Gothic dormer: an arch under a curved gable with a cross, between two points. */
  function goth(f,u,y,{w=2.2,h=2.6,sill=.5,wide=1.35,high=1.7,crest=3,deep=3.6,tips=true}={}){
    const g=f.part(u-w/2,u+w/2),c=w/2,q=g.at,top=y+h
    k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.3,top,{openings:cross(g,c,y+sill,wide,high,{rim:.1,post:.13,cross:[.55],panes:2,sill:false})})
    const p=(a,b,d=-.12)=>spot(g,c+a,d,top+b),e=[[c-.12,0],[c*.8,crest*.18],[c*.42,crest*.34],[c*.2,crest*.52],[0,crest*.78]]
    loose(STONE,PLAIN,()=>{const r=[...e.map(([a,b])=>[a,b]),...e.slice(0,-1).reverse().map(([a,b])=>[-a,b])];k.polygon(r.map(([a,b])=>p(a,b,-.05)));k.polygon(r.map(([a,b])=>p(a,b,-.3)).reverse())})
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1])e.slice(1).forEach(([a,b],i)=>{k.beam(p(s*e[i][0],e[i][1]),p(s*a,b),.32,.17);if(i<3){const [x,yy,z]=p(s*(a+.14),b+.05);k.cone(x,z,.05,.16,yy,yy+.24,4)}});m.arch(g,c,top-.35,top-.2,w*.36,.12,.08,8);block(g,-.08,w+.08,top-.12,top+.02,.12)
      const [x,yy,z]=p(0,crest*.72);k.cone(x,z,.13,.11,yy,yy+crest*.5,6);k.beam(p(-.36,crest*.98),p(.36,crest*.98),.2,.2);k.cone(x,z,.11,.2,yy+crest*.44,yy+crest*.52,6)})
    if(tips)for(const s of [.02,w-.02]){loose(TRIM,PLAIN,()=>block(g,s-.17,s+.17,y,top+.4,.18));o.pinnacle(...spot(g,s,.03,top+.3),crest*.72,.17)}
    const a=u_=>spot(g,u_,-.1,top-.1),r=spot(g,c,-.1,top+crest*.34),s=spot(g,c,-deep-.9,top+crest*.34);sheet(a(0),r,s,spot(g,0,-deep,top-.1));sheet(a(w),r,s,spot(g,w,-deep,top-.1))
  }
  /** A dormer of Francis I: columns, a cornice and a curved gable under three candlesticks of stone. */
  function ren(f,u,y,{w=2.8,wide=1.55,n=2}={}){
    const g=f.part(u-w/2,u+w/2,-.1),c=w/2,q=g.at,top=y+3.7,H=2.1,deep=3,p=(a,b)=>[a*w/2.8,b*H],half=[p(1.15,0),p(1.08,.16),p(.86,.34),p(.7,.5),p(.66,.7),p(.66,1)],r=[...half,...[...half].reverse().map(([a,b])=>[-a,b])]
    k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.2,top,{openings:cross(g,c,y+.6,wide,2.2,{n,cross:[.6],panes:3,rim:.16,post:.14,sill:false})});loose(STONE,PLAIN,()=>{k.polygon(r.map(([a,b])=>spot(g,c+a,-.05,top+.3+b)));k.polygon(r.map(([a,b])=>spot(g,c+a,-.4,top+.3+b)).reverse())})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<r.length-1;i++)k.beam(spot(g,c+r[i][0],-.22,top+.3+r[i][1]),spot(g,c+r[i+1][0],-.22,top+.3+r[i+1][1]),.4,.12);block(g,-.12,w+.12,y,y+.35,.3,-.2);block(g,-.05,w+.05,top-.62,top-.45,.14);block(g,-.2,w+.2,top,top+.3,.34,-.3);block(g,c-.8*w/2.8,c+.8*w/2.8,top+.3+H,top+.52+H,.14,-.5)
      for(const s of [.24,w-.24]){const [x,z]=g.at(s,.1);k.column(x,z,.2,y+.35,top,{n:10})}block(g,c-.34,c+.34,top+.75,top+1.6,.04);k.cone(...g.at(c,.02),.3,.16,top+1.6,top+1.85,6)})
    for(const [s,h,b] of [[0,2,H+.5],[-.55,1.2,H+.5],[.55,1.2,H+.5],[-1.3,1.3,.3],[1.3,1.3,.3]])o.pinnacle(...spot(g,c+s*w/2.8,-.2,top+b),h,.17)
    const e=(a,b)=>spot(g,a,b,top+.05),R=[spot(g,c,-.4,top+1.5),spot(g,c,-deep-1.2,top+1.5)];sheet(e(-.05,-.2),e(-.05,-deep),R[1],R[0]);sheet(e(w+.05,-.2),e(w+.05,-deep),R[1],R[0])
  }
  /** A tall chimney of brick with a pierced head. */
  function flue(x,z,degrees,y0,y1,{l=1.7,w=1.2,stone=false}={}){
    const g=frame(x,z,degrees),q=e=>rect(g,l+e,w+e);k.using({ink:REDS,kind:BRICK},()=>k.solid(q(0),y0,y1-.35))
    loose(REDS,BRICK,()=>k.solid(q(.34),y1-.35,y1));loose(TRIM,PLAIN,()=>k.solid(q(.16),y1-(stone?1:2.6),y1-(stone?.8:2.4)))
    for(const f of facesOf(q(0).reverse())){if(stone)m.quoins(f,0,y0,y1-1,{w:.5,h:.4,out:.03}),m.quoins(f,f.long,y0,y1-1,{w:.5,h:.4,out:.03});else loose('#5f3a30',PLAIN,()=>{const n=Math.round(f.long/.42);for(let i=0;i<n;i++)block(f,(i+.5)*f.long/n-.1,(i+.5)*f.long/n+.1,y1-2.25,y1-.7,.012,-.05)})}
  }
  /** Brackets under a walk, along faces. */
  const corbels=(f,y,{e=1.15,h=.75,out=.7,w=.42}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round(f.long/e));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;block(f,u-w/2,u+w/2,y,y+h/2,out*.55,-.1,out*.2);block(f,u-w/2,u+w/2,y+h/2,y+h,out,-.1,out*.7)}})
  /** A stair turret of eight sides under a steep point. list: [side, sill] of its windows. */
  function eight(x,z,r,b,[y0,y1,y2],list,rings=[]){
    const ring=round(x,z,r,8,b+22.5),fs=facesOf(ring),near=a=>fs.reduce((p,f)=>{const d=q=>Math.abs((((Math.atan2(q.n[0],-q.n[1])*57.2958-a)%360)+540)%360-180);return d(f)<d(p)?f:p})
    k.solid(ring,y0,y1,{openings:list.flatMap(([a,y])=>{const f=near(a);return cross(f,f.long/2,y,.55,1.05,{n:1,cross:[],panes:0,rim:.12,sill:false})})})
    loose(TRIM,PLAIN,()=>{for(const y of rings)for(const f of fs)block(f,-.05,f.long+.05,y,y+.2,.14)});for(const f of fs){corbels(f,y1-.55,{e:.5,h:.4,out:.3,w:.24});o.lines(f,[[y1-.12,.26,.4]])}
    const s=round(x,z,r+.5,8,b+22.5),t=[x,y2,z];k.using({ink:SLATES,kind:SLATE},()=>s.forEach((p,i)=>{const n=s[(i+1)%8];o.up([p[0],y1+.1,p[1]],[n[0],y1+.1,n[1]],t)}));m.finial(x,y2,z,2)
  }
  return {sheet,pierced,goth,ren,flue,corbels,eight}
}

/** The wing of Charles VIII above the Loire. */
function loire(k,m,o,t){
  const {P,F,box,ring,bear,turn}=Q.L,{cross,lines,spot,pinnacle,strips}=o,{loose,block}=m,A=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},E=39.4,US=[11.2,15.6,20.1,24.5,28.9,33.2],f=F(36,3.2,8.6,3.2),at=u=>36-u
  k.using(story(['Wing of Charles VIII','Flügel Karls VIII.'],['Charles VIII, who was born at Amboise, had the castle rebuilt from the end of the 15th century. An open walk under arches runs above the Loire, and over it a balcony of iron before tall windows.','Karl VIII., in Amboise geboren, ließ das Schloss ab dem Ende des 15. Jahrhunderts neu bauen. Über der Loire verläuft ein offener Gang unter Bögen, darüber ein Balkon aus Eisen vor hohen Fenstern.']),()=>{
    const open=[],mids=US.slice(1).map((u,i)=>(u+US[i])/2)
    // Open walk, balcony of iron, tall windows.
    US.forEach((u,i)=>{const c=at(u);open.push([f.at(c),.7,'round',2.7,3.7,i?2.4:.35,i?'stone':'door'],...cross(f,c,6.2,1.55,3.5,{cross:[.6],panes:3,rim:.16}));loose(TRIM,PLAIN,()=>{m.arch(f,c,.7,3.05,1.35,.24,.1,12);block(f,c-1.05,c+1.05,9.95,10.15,.2)})})
    loose('#8c3b34',PLAIN,()=>block(f,at(11.2)-1.2,at(11.2)+1.2,.7,3.2,-.28,-.34));open.push(...cross(f,1.1,6.2,.8,3.3,{n:1,cross:[.6],panes:3,rim:.12}))
    loose('#b9ae98',PLAIN,()=>{block(f,0,at(9.6),5.6,5.95,1.15,-.1,1);for(const u of [...mids.map(at),at(9.7),.4])for(let j=0;j<4;j++)block(f,u-.42,u+.42,4.1+j*.38,4.5+j*.38,.28+j*.28,-.1)})
    loose('#3b3f45',IRON,()=>{for(const y of [6.35,7])k.beam(spot(f,0,1.1,y),spot(f,at(9.6),1.1,y),.05);for(let u=.1;u<at(9.6);u+=.5)k.beam(spot(f,u,1.1,5.95),spot(f,u,1.1,7),.035)})
    for(const u of [...mids.map(at),at(9.4)]){loose(TRIM,PLAIN,()=>{block(f,u-.3,u+.3,.7,4,.3);block(f,u-.26,u+.26,5.95,11.4,.3);block(f,u-.36,u+.36,9,9.25,.4)});pinnacle(...spot(f,u,.3,9.3),1.9,.2)}
    lines(f,[[5.5,.2,.18],[10.6,.2,.14],[11.5,.2,.26],[11.7,.3,.42]]);t.corbels(f,11.05,{e:.75,h:.45,out:.3,w:.34});t.pierced(f,0,f.long,12,{e:1.05})
    // Dormers with points between them.
    for(const u of US)t.goth(f,at(u),12,{w:2.3,h:2.7,crest:3.2});for(const u of [...mids,8.9])pinnacle(...spot(f,at(u),0,12.6),4,.2)
    // The court front stands in a slight bend.
    const w=F(6.4,11.1,16.7,13.8),c=F(16.7,13.8,E,13.8),W={cross:[.55],panes:3,rim:.14}
    for(const u of [3,6.3])open.push(...cross(w,u,5.4,1.55,2.4,W),...cross(w,u,1.9,1.55,2,W));open.push([w.at(8.8),4.8,'round',.7,1.9,.4,'pane'],[w.at(8.9),1,'rect',.95,2,.4,'door'])
    for(const [u,y,q,h] of [[2.2,5.4,1.3,2.2],[8.6,5.4,1.3,2.1],[13.6,5.2,1.3,2.1],[2.2,1.8,1.3,2],[13.6,1.8,1.3,2]])open.push(...cross(c,u,y,q,h,W));for(const u of [5.4,10.6])open.push([c.at(u),1,'rect',.95,2.1,.4,'door'],[c.at(u),4.6,'rect',.7,1.9,.4,'pane'])
    for(const g of [w,c]){lines(g,[[8.9,.16,.12],[9.6,.3,.35],[9.9,.25,.5]]);t.corbels(g,9.25,{e:.6,h:.35,out:.22,w:.28})}t.pierced(w,0,w.long,10.15,{e:1.05});t.pierced(c,0,17.3,10.15,{e:1.05});t.goth(w,4.6,10.1,{h:2.9,crest:3});t.goth(c,.9,10.1,{h:2.9,crest:3});t.goth(c,9.6,10.1,{h:2.9,crest:3})
    k.solid(ring([[7.6,3.2],[E,3.2],[E,13.8],[16.7,13.8],[6.4,11.1]]),-9,10.1,{openings:open});k.solid(box(7.6,3.2,E,6),10,12)
    // Roof, gable and chimneys.
    const e=[A(7.8,3,12.1),A(E,3,12.1)],r=[A(7.8,6.7,19),A(17,8.2,19.1),A(E,8.5,19.2)],g=[A(6.8,11.4,10.2),A(16.7,14.1,10.2),A(E,14.1,10.2)],mid=A(17,3,12.1)
    t.sheet(e[0],mid,r[1],r[0]);t.sheet(mid,e[1],r[2],r[1]);t.sheet(g[0],g[1],r[1],r[0]);t.sheet(g[1],g[2],r[2],r[1]);loose(LEAD,PLAIN,()=>{k.beam(r[0],r[1],.26,.2);k.beam(r[1],r[2],.26,.2)})
    for(const [n,s] of [[F(7.6,3.2,6.4,11.1),1],[F(E,13.8,E,3.2),0]]){const l=n.long,x=s?3.6:5.3,lo=s?[12.3,10.4]:[10.4,12.3],top=20;k.plate(n.frame(l/2,-.3),[[-l/2,9.9],[l/2,9.9],[l/2,lo[1]],[x-l/2,top],[-l/2,lo[0]]],[],.6)
      loose(TRIM,PLAIN,()=>{k.beam(spot(n,-.1,-.3,lo[0]),spot(n,x,-.3,top+.1),.75,.24);k.beam(spot(n,x,-.3,top+.1),spot(n,l+.1,-.3,lo[1]),.75,.24);if(s)for(let i=1;i<8;i++)for(const [a,b] of [[0,lo[0]],[l,lo[1]]]){const [px,py,pz]=spot(n,a+(x-a)*i/8,-.3,b+(top-b)*i/8+.1);k.cone(px,pz,.08,.22,py,py+.35,5)}});if(s)pinnacle(...spot(n,x,-.3,top),1.8,.2)}
    t.flue(...P(9.2,6.4),turn+90,12,23.4,{l:3,w:1.3});t.flue(...P(17.3,5.4),turn+90,12,22.9,{l:2.5,w:1.3});t.flue(...P(17.3,8.6),turn+90,15,22.6,{l:2,w:1.2});t.flue(...P(38.5,6.4),turn+90,13,22,{l:1.7});t.flue(...P(38.5,9.2),turn+90,13,22,{l:1.7})
    t.eight(...P(5.6,10.3),1.9,bear(270),[-3,12.6,17.6],[[bear(180),9.6],[bear(180),6.4],[bear(180),3.2],[bear(270),8],[bear(270),4.6],[bear(270),1.8]],[3.6,6.8,9.8])
  })
  // Below: a lower gallery with small windows on the rock.
  k.using(story(['Gallery over the rock','Galerie über dem Felsen'],['Small windows of a lower gallery look down on the town from a height of almost twenty metres.','Kleine Fenster einer unteren Galerie blicken aus fast zwanzig Metern Höhe auf die Stadt.']),()=>{
    const g=F(36.6,-.7,8.6,-.7);k.solid(box(8.6,-.7,36.6,3.4),-24,-1.3,{openings:Array.from({length:10},(_,i)=>[g.at(2.6+i*2.5),-2.95,'rect',.72,.72,.5,'dark'])});k.solid(box(8.6,1.2,36.6,3.4),-2,.6)
    lines(g,[[-1.55,.25,.25],[-4,.22,.2]]);t.corbels(g,-4.75,{e:1.15,h:.7,out:.3,w:.7});loose(DARK,RUBBLE,()=>block(g,0,g.long,-24,-5.4,.1,-.1,.8))
    t.sheet(A(8.6,-1,-1.35),A(36.6,-1,-1.35),A(36.6,1.3,.35),A(8.6,1.3,.35));t.pierced(F(36.6,1.3,8.6,1.3),0,28,.6,{out:.2,e:1.05})
  })
  k.using(story(['Square pavilion','Viereckiger Pavillon'],['It closes the wing towards the west and carries a steep roof of slate.','Er schließt den Flügel nach Westen ab und trägt ein steiles Schieferdach.']),()=>{
    const [a,b,c,d]=[2,-.9,8.8,5.6],n=F(c,b,a,b),w=F(a,b,a,d),s=F(a,d,c,d),W={cross:[.55],panes:2,rim:.14},open=[]
    for(const y of [7.2,3.8,.3])open.push(...cross(n,2.4,y,1.35,1.9,W));open.push(...cross(n,2.4,-2.4,1.2,1.2,{...W,cross:[]}),...cross(w,2,7.2,.8,1.7,{...W,n:1}),...cross(w,2,3.8,.8,1.6,{...W,n:1}),...cross(w,4.6,6,1.2,2,W),...cross(w,4.8,1.7,.8,1.4,{...W,n:1}))
    k.solid(box(a,b,c,d),-24,10,{openings:open});for(const g of [n,w,s])lines(g,[[2.9,.2,.12],[9.7,.3,.3]]);for(const [g,u] of [[n,.45],[n,n.long-.45],[w,.45]])m.buttress(g,u,.85,-20,8.6,{out:.55,low:1.7,cap:1});loose(DARK,RUBBLE,()=>block(n,0,n.long,-24,-4,.1,-.1,.7))
    o.hip(box(a,b,c,d),P(5.1,2.4),P(5.8,2.4),10.1,17.2,{over:.45})
  })
  k.using(story(['Stair turret','Treppenturm'],['A turret of eight sides links the wing with the tower for the horses.','Ein achteckiger Turm verbindet den Flügel mit dem Turm für die Pferde.']),()=>t.eight(...P(38.2,1.5),2.35,bear(0),[-24,18.6,26.2],[[bear(-45),15.6],[bear(0),12.8],[bear(-45),10],[bear(0),7.2],[bear(-45),4.4],[bear(0),1.6],[bear(0),16.4]],[-.9,3.4,7,10.4,14.2]))
}

/** The wing of Louis XII, raised by Francis I. */
function renaissance(k,m,o,t){
  const {P,F,box,bear,turn}=Q.R,{cross,strips,lines,spot,pinnacle}=o,{loose,block}=m,A=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},[a,b,c,d]=[2.8,-4.4,30.6,7],EAVE=14,TOP=22.7,RIDGE=1.5
  k.using(story(['Wing of Louis XII and Francis I','Flügel Ludwigs XII. und Franz’ I.'],['Begun under Louis XII at a right angle to the older wing. Francis I, who spent ten years of his youth at Amboise, had it raised and gave it dormers in the Italian taste.','Unter Ludwig XII. im rechten Winkel zum älteren Flügel begonnen. Franz I., der zehn Jahre seiner Jugend in Amboise verbrachte, ließ ihn erhöhen und gab ihm Gauben nach italienischem Geschmack.']),()=>{
    const f=F(a,d,c,d),g=F(c,b,a,b),s=F(c,d,c,b),W={cross:[.55],panes:3,rim:.14},us=[3.4,9.4,15.4,19.8,24.8],high=[3.4,9.4,15.4,24.6],open=[]
    for(const u of us)open.push(...cross(f,u,1.9,1.6,1.9,W),...cross(f,u,5.2,1.6,2,W));for(const u of high)open.push(...cross(f,u,9.9,1.55,2.5,W));loose(TRIM,PLAIN,()=>{for(const u of us)for(const y of [1.6,4.9])block(f,u-1.05,u+1.05,y,y+.22,.16)})
    const list=[[3.4,.9],[9,1.6],[18.1,1.6],[25.4,1.2]];for(const [u,w] of list){open.push(...cross(g,u,9.9,w,2.5,{...W,n:w>1?2:1}));if(w>1.3)open.push(...cross(g,u,5.4,w,2.3,W))}open.push([g.at(4.3),4.4,'rect',.95,2,.4,'door'])
    for(const u of [4.2])for(const y of [5.6,10])open.push(...cross(s,u,y,1.1,2,W))
    for(const q of [f,g])lines(q,[[9.2,.24,.16],[12.9,.18,.12],[13.35,.25,.25],[13.6,.3,.45]]);for(const q of [f,g])t.corbels(q,13.1,{e:.6,h:.25,out:.2,w:.28});strips(f,[.6,6.4,12.4,20,22.2,27.3],9.45,13,{w:.4,out:.09});strips(g,[2.6,6.4,11.6,14,20.6],9.45,13,{w:.4,out:.09});lines(s,[[9.2,.2,.14]])
    k.solid(box(a,b,c,d),-3,EAVE,{openings:open})
    for(const [q,r] of [[s,d-RIDGE],[F(a,b,a,d),RIDGE-b]]){const l=q.long;k.using(r===d-RIDGE?{}:{ink:REDS,kind:BRICK},()=>k.plate(q.frame(l/2,-.35),[[-l/2,EAVE-.1],[l/2,EAVE-.1],[r-l/2,TOP+.5]],[],.7));loose(TRIM,PLAIN,()=>{k.beam(spot(q,-.2,-.35,EAVE+.1),spot(q,r,-.35,TOP+.7),.9,.26);k.beam(spot(q,r,-.35,TOP+.7),spot(q,l+.2,-.35,EAVE+.1),.9,.26)});if(r===d-RIDGE){pinnacle(...spot(q,r,-.3,TOP+.6),2,.24);block(q,r-.4,r+.4,18.6,19.6,.06);lines(q,[[17.6,.2,.12]],{from:r-2.6,to:r+2.6})}}
    const e=(v,y)=>[A(a+.3,v,y),A(c-.4,v,y)],[r0,r1]=e(RIDGE,TOP);t.sheet(...e(b-.4,EAVE),r1,r0);t.sheet(...e(d+.4,EAVE),r1,r0);loose(LEAD,PLAIN,()=>k.beam(r0,r1,.28,.22))
    for(const u of high)t.ren(f,u,EAVE);for(const [u,w] of list)t.ren(g,u,EAVE,w>1.3?{}:{w:2,wide:1,n:1})
    for(const [u,v,l,h] of [[4.4,-.2,2.2,24.9],[4.4,2.9,2.2,24.9],[16.4,-.3,1.7,25],[16.4,2.4,2.2,25],[25.2,.6,2.4,25.2],[29.8,2.6,2.6,25.4]])t.flue(...P(u,v),turn+90,14.5,h,{l,w:1.3,stone:true})
    // The round towers at the ends of the garden front.
    for(const u of [30.7,7]){const [x,z]=P(u,b-.1),n=bear(0);k.solid(drum(x,z,2.15,[[n,.9],[n-60,.9]],28),0,16.6,{openings:[[n,14.6],[n-60,7]].flatMap(([q,y])=>{const w=side(x,z,2.15,q,.9);return cross(w,.45,y,.6,1.1,{n:1,cross:[],panes:0,rim:.12,sill:false})})});loose(TRIM,PLAIN,()=>{for(const [y,h,q] of [[4,1.2,.12],[13.3,.5,.18],[16.1,.5,.3]])k.cone(x,z,2.15+q*.4,2.15+q,y,y+h,28)});o.bell(x,z,[[2.65,16.6],[2.1,17.7],[0,22.6]],{ink:SLATES,n:28});m.finial(x,22.4,z,2)}
  })
  // The low wing between the garden and the tower for the horses.
  k.using(story(['Gallery to the tower','Galerie zum Turm'],['Through this hall the terrace is linked with the top of the tower for the horses.','Durch diesen Saal ist die Terrasse mit dem oberen Ende des Turms für die Pferde verbunden.']),()=>{
    const [a,b,c,d]=[-2.3,-20.6,4.1,-3.5],s=F(c,d,c,b),n=F(c,b,a,b),us=[6.4,10.5,14.4],l=n.long
    k.solid(box(a,b,c,d),-2,10.2,{openings:[...us.map(u=>[s.at(u),4.7,'point',2.5,4.3,1.6,'stone']),[n.at(3.2),4.7,'round',2.3,3,1.2,'dark']]});loose(TRIM,PLAIN,()=>{for(const u of us)m.arch(s,u,4.7,7.6,1.25,.2,.1,8);m.arch(n,3.2,4.7,6.55,1.2,.25,.12,10)})
    for(const u of [4.3,8.5,12.5,16.6]){m.buttress(s,u,.7,2,9.6,{out:.55,low:.9,cap:.8});pinnacle(...spot(s,u,.3,10),2.6,.24)}t.pierced(s,2,s.long,10.2,{h:.9});lines(s,[[9.7,.3,.3]])
    k.using({ink:OLD,kind:RUBBLE},()=>{k.plate(n.frame(l/2,-.35),[[-l/2,10.1],[l/2,10.1],[0,14.9]],[[[-.3,11.6],[.3,11.6],[.3,12.6],[-.3,12.6]]],.7)});loose(TRIM,PLAIN,()=>{k.beam(spot(n,-.2,-.35,10.2),spot(n,l/2,-.35,15.1),.85,.24);k.beam(spot(n,l/2,-.35,15.1),spot(n,l+.2,-.35,10.2),.85,.24)})
    const A2=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},r=[A2(.9,b+.3,14.7),A2(.9,-1,14.7)];t.sheet(A2(c+.2,b+.3,10.2),A2(c+.2,-1,10.2),r[1],r[0]);t.sheet(A2(a-.2,b+.3,10.2),A2(a-.2,-1,10.2),r[1],r[0])
  })
}

/** The Minimes tower: riders came up from the river on a ramp inside. */
function minimes(k,m,o,t){
  const {loose,block}=m,[x,z]=[7.3,-22],R=11.5,N=48,D=330
  k.using(story(['Minimes tower','Minimenturm'],['One of two towers Charles VIII had built for riders. A ramp winds up inside, wide enough for horses and carriages, from the town to the terraces.','Einer von zwei Türmen, die Karl VIII. für Reiter bauen ließ. Innen windet sich eine Rampe, breit genug für Pferde und Wagen, von der Stadt zu den Terrassen hinauf.']),()=>{
    const wins=[[D-42,-.6],[D+8,-.6],[D+60,-.6],[D-68,-7],[D-18,-6],[D+34,-7.6],[D-32,-12],[D+34,-13],[D+76,-10],[D-80,-14]],flats=[...wins.map(([a])=>[a,1.6])].filter((v,i,l)=>l.findIndex(w=>Math.abs(w[0]-v[0])<9)===i),open=[]
    for(const [a,y] of wins){const q=flats.reduce((p,v)=>Math.abs(v[0]-a)<Math.abs(p[0]-a)?v:p)[0],f=side(x,z,R,q,1.6);open.push([f.at(.8),y-3,'round',.95,3.5,.7,'dark']);loose(TRIM,PLAIN,()=>m.arch(f,.8,y-3,y+.02,.48,.24,.06,8))}
    k.using({ink:OLD},()=>k.solid(drum(x,z,R,flats,N),-24,3.4,{openings:open}));loose(DARK,RUBBLE,()=>k.cone(x,z,R+.9,R+.06,-24,-15,N))
    for(const f of facesOf(round(x,z,R,26)))t.corbels(f,1.9,{e:1.4,h:1.5,out:.75,w:.5});k.using({ink:STONE},()=>k.solid(round(x,z,R+.75,N),3.4,4.9,{top:['#b8ad99',PAVING]}));loose(TRIM,PLAIN,()=>{k.cone(x,z,R+.8,R+.95,4.4,4.7,N)});wall(R+.75,4.9,1.1,.45,30)
    const up=[-75,-45,-15,15,45,75].map(a=>D+a);k.solid(drum(x,z,9.3,up.map(a=>[a,1.6]),N),4.8,10.9,{top:['#b8ad99',PAVING],openings:up.map(a=>[side(x,z,9.3,a,1.6).at(.8),6,'round',.9,2.6,.6,'dark'])});loose(TRIM,PLAIN,()=>{for(const a of up)m.arch(side(x,z,9.3,a,1.6),.8,6,8.15,.46,.2,.06,8);for(const [y,h,q] of [[9.4,.25,.12],[10.1,.25,.2],[10.6,.35,.42]])k.cone(x,z,9.3+q*.5,9.3+q,y,y+h,N)});for(const f of facesOf(round(x,z,9.3,20)))t.corbels(f,10.35,{e:.8,h:.3,out:.25,w:.36})
    k.using({ink:STONE},()=>k.solid(round(x,z,9.75,N),10.9,11.1,{top:['#b8ad99',PAVING]}));wall(9.75,11.1,1.05,.5,30);for(let i=0;i<10;i++){const f=side(x,z,9.75,D-90+i*20,1.5);loose(STONE,PLAIN,()=>block(f,0,1.5,12.1,12.55,.05,-.55))}
    // The terrace on top winds to a well of light.
    k.using({ink:'#c3b8a4',kind:PLAIN},()=>{k.solid(round(x,z,7,32),11,11.35,{top:['#b8ad99',PAVING]});k.solid(round(x,z,4.4,28),11.3,11.65,{top:['#b8ad99',PAVING]});k.solid(round(x,z,1.2,12),11.6,12.5,{top:['#3a3833',PLAIN]})})
    for(let i=0;i<9;i++)for(const [r,y] of [[R+1,3.9],[9.9,10.7]])if(i%2===(r>10?0:1)){const a=(D-80+i*22)/57.2958;loose(OLD,PLAIN,()=>k.beam([x+Math.sin(a)*r,y,z-Math.cos(a)*r],[x+Math.sin(a)*(r+1.1),y+.12,z-Math.cos(a)*(r+1.1)],.24,.3))}
    // Door at the foot, with a small walk on brackets and slots for the beams of a bridge.
    gate(k,m,o,t,x,z,R,D-4,-21.5,5.4,true);k.using({ink:OLD},()=>t.eight(19.4,-23.8,1.2,30,[2,12.4,16],[[30,9]],[]))
  })
  // The timber porch where the stairs reach the terrace.
  {const g=frame(3.6,-13.6,55),c=rect(g,3.4,2.4);k.using({ink:'#8a6f5e',kind:PLAIN},()=>k.solid(c,11,12.7));loose(TRIM,PLAIN,()=>{for(const f of facesOf([...c].reverse()))for(let i=0;i<3;i++)for(let j=0;j<2;j++)block(f,f.long*(i+.2)/3,f.long*(i+.8)/3,11.3+j*.7,11.8+j*.7,.03)});o.hip(c,at(g,-1,0),at(g,1,0),12.7,14.4,{over:.3})}
  function wall(r,y,h,thick,n){k.using({ink:STONE},()=>{for(const f of facesOf(round(x,z,r,n)))k.solid([f.at(0),f.at(f.long),f.at(f.long,-thick),f.at(0,-thick)],y,y+h)})}
}

/** A gate before a round tower: [x, z] its middle, r its radius, b where it looks to, y the street. */
function gate(k,m,o,t,x,z,r,b,y,w,slots){
  const {loose,block}=m,a=b/57.2958,p=[x+Math.sin(a)*(r-1.6),z-Math.cos(a)*(r-1.6)],g=frame(...p,b),q=[[-w/2,3.4],[w/2,3.4],[w/2,0],[-w/2,0]].map(([u,v])=>[p[0]+Math.cos(a)*u+Math.sin(a)*v,p[1]+Math.sin(a)*u-Math.cos(a)*v]),f=face(q[1],q[0]),c=f.long/2
  k.using({ink:TRIM},()=>k.solid(q,y-2,y+8.4,{openings:[[f.at(c),y+.6,'round',2.5,6.4,.9,'stone']]}));loose('#d8cdb8',PLAIN,()=>{block(f,c-.85,c+.85,y+3.7,y+6,-.72,-.95);m.arch(f,c,y+.6,y+5.75,1.25,.3,.16,12)})
  loose('#3c3029',PLAIN,()=>{block(f,c-.9,c+.9,y+.6,y+2.7,-.7,-.95);m.arch(f,c,y+2.7,y+2.7,.45,.45,-.7,8)});if(slots)loose('#2c2a28',PLAIN,()=>{for(const s of [-1,1])block(f,c+s*1.05-.13,c+s*1.05+.13,y+3,y+6.4,-.6,-.95)})
  loose(TRIM,PLAIN,()=>{for(const u of [.5,f.long-.5]){block(f,u-.5,u+.5,y-1,y+6.6,.28);for(let i=0;i<4;i++)block(f,u-.45-i*.12,u+.45+i*.12,y+6.4+i*.4,y+6.85+i*.4,.35+i*.22)}for(let i=0;i<3;i++)block(f,.6,f.long-.6,y+7.4+i*.25,y+7.7+i*.25,.2+i*.2)
    const T=y+8.1;block(f,-.5,f.long+.5,T,T+.35,1.15,-1.2);block(f,-.4,f.long+.4,T+.35,T+1.2,1.05,.7);for(const [s,e] of [[-.4,1.1],[c-1.5,c-.5],[c+.5,c+1.5],[f.long-1.1,f.long+.4]])block(f,s,e,T+1.2,T+2,1.05,.7)})
}

/** The Heurtault tower, the second ramp, towards the south. */
function heurtault(k,m,o,t){
  const {loose,block}=m,[x,z]=[56.4,96],R=12.3,N=52,D=192
  k.using(story(['Heurtault tower','Heurtault-Turm'],['The greater of the two towers with ramps, finished by Louis XII. In 1539 a fire broke out in it when Emperor Charles V rode up to visit Francis I.','Der größere der beiden Türme mit Rampen, von Ludwig XII. vollendet. 1539 brach darin ein Feuer aus, als Kaiser Karl V. zum Besuch bei Franz I. hinaufritt.']),()=>{
    const wins=[[-34,1],[34,1],[-84,1.6],[0,-5],[-58,-4.4],[66,-4.4],[-34,-9.5],[92,-8],[42,-11.6],[-66,-13]].map(([a,y])=>[D+a,y]),flats=wins.map(([a])=>[a,1.6]).filter((v,i,l)=>l.findIndex(w=>Math.abs(w[0]-v[0])<9)===i),open=[]
    for(const [a,y] of wins){const q=flats.reduce((p,v)=>Math.abs(v[0]-a)<Math.abs(p[0]-a)?v:p)[0],f=side(x,z,R,q,1.6);open.push([f.at(.8),y-3,'round',.95,3.4,.7,'dark']);loose(TRIM,PLAIN,()=>m.arch(f,.8,y-3,y-.08,.48,.2,.05,8))}
    k.using({ink:'#dbcfb4'},()=>k.solid(drum(x,z,R,flats,N),-24,5,{openings:open}));loose('#a39a88',RUBBLE,()=>k.cone(x,z,R+1.3,R+.08,-24,-13.6,N));loose(TRIM,PLAIN,()=>{k.cone(x,z,R+.1,R+.25,2.5,2.8,N);k.cone(x,z,R+.3,R+1,4.4,5.1,N)});for(const f of facesOf(round(x,z,R,34)))t.corbels(f,3.2,{e:2.2,h:1.2,out:.85,w:.5})
    k.using({ink:STONE},()=>k.solid(round(x,z,R+.9,N),5,5.6,{top:['#b8ad99',PAVING]}));loose('#b4694f',PLAIN,()=>{for(const f of facesOf(round(x,z,R+.8,40))){const n=3,w=f.long/n;for(let i=0;i<n;i++){k.beam(o.spot(f,i*w,-.05,5.7),o.spot(f,i*w+w,-.05,6.5),.09,.12);k.beam(o.spot(f,i*w,-.05,6.5),o.spot(f,i*w+w,-.05,5.7),.09,.12)}}});loose(TRIM,PLAIN,()=>{for(const f of facesOf(round(x,z,R+.8,40))){block(f,0,f.long,6.5,6.72,.08,-.25);block(f,-.12,.12,5.6,6.6,.04,-.2)}})
    for(let i=0;i<12;i++){const a=(D+i*30+12)/57.2958,r=R+.9;loose(OLD,PLAIN,()=>k.beam([x+Math.sin(a)*r,5,z-Math.cos(a)*r],[x+Math.sin(a)*(r+1.2),5.2,z-Math.cos(a)*(r+1.2)],.24,.32))}
    k.solid(round(x,z,10,N),5.5,8);loose(TRIM,PLAIN,()=>k.cone(x,z,10.1,10.4,7.7,8.05,N));o.bell(x,z,[[10.5,8],[8.6,9.2],[0,13.4]],{ink:SLATES,n:44});m.finial(x,13.2,z,1)
    const g=Q.R,b=[[50.5,83.6],[59.2,84.8],[58.7,89],[50,88]];k.solid(b,3,9.4,{openings:[[face(b[1],b[0]).at(4.4),6.2,'round',2.6,2.7,.8,'door']]});o.hip(b,[52,86],[57.4,86.8],9.5,11.6,{over:.3})
    gate(k,m,o,t,x,z,R,D,-19.8,6.4,false)
  })
}

/** The chapel of Saint Hubert, on a pier over the town. */
function chapel(k,m,o,t){
  const {P,ring,bear}=Q.C,{lines,spot,pinnacle}=o,{loose,block}=m,EAVE=11.2,TOP=16.6,h=2.6,[N,S,W,E]=[-6.5,6.5,-5.6,5.6],e=1.3
  const plan=(g=0)=>[[-h-g,N-g],[h+g,N-g],[h+g,-h-g],[E-e,-h-g],[E+g,-h+e-g*.4],[E+g,h-e+g*.4],[E-e,h+g],[h+g,h+g],[h+g,S-e],[h-e+g*.4,S+g],[-h+e-g*.4,S+g],[-h-g,S-e],[-h-g,h+g],[W-g,h+g],[W-g,-h-g],[-h-g,-h-g]]
  k.using(story(['Chapel of Saint-Hubert','Kapelle Saint-Hubert'],['Charles VIII had this private chapel built in place of an oratory of his father Louis XI. Leonardo da Vinci, who died at Amboise in 1519, was first buried in another church of the castle, since pulled down; remains found in 1863 and held to be his were moved here.','Karl VIII. ließ diese Hauskapelle bauen, anstelle eines Betraums seines Vaters Ludwig XI.. Leonardo da Vinci, 1519 in Amboise gestorben, lag zuerst in einer anderen, später abgerissenen Kirche des Schlosses; 1863 gefundene Gebeine, die man für seine hält, kamen hierher.']),()=>{
    const R=ring(plan()),fs=facesOf([...R].reverse()),open=[],front=fs.find(f=>f.long>4.5&&Math.abs(Math.atan2(f.n[0],-f.n[1])*57.2958-bear(0))%360<20||f.long>4.5&&Math.abs(Math.abs(Math.atan2(f.n[0],-f.n[1])*57.2958-bear(0))-360)<20)
    const gothic=(f,u,w,y0,y1)=>{open.push([f.at(u),y0,'point',w,y1-y0,.45,'pane']);loose(TRIM,PLAIN,()=>{block(f,u-.05,u+.05,y0,y1-w*.95,-.2,-.42);for(const s of [-1,1]){m.arch(f,u+s*w/4,y1-w*.95,y1-w*.95,w*.2,.07,-.22,6);const p=(a,b)=>spot(f,u+s*a,.08,b);k.beam(p(w/2+.12,y0),p(w/2+.12,y1-w*.85),.16,.18);k.beam(p(w/2+.12,y1-w*.85),p(w*.36,y1-w*.32),.18,.18);k.beam(p(w*.36,y1-w*.32),p(0,y1+.12),.18,.18)}m.arch(f,u,y1-w*.62,y1-w*.62,w*.15,.07,-.22,8,0,360);block(f,u-w/2-.2,u+w/2+.2,y0-.16,y0,.18)})}
    for(const f of fs){if(f===front){const c=f.long/2
        // The door: two leaves, the hunt of Saint Hubert over them, the Virgin between king and queen above.
        for(const s of [-1,1])open.push([f.at(c+s*.62),1.4,'rect',.95,2.3,.5,'door']);open.push([f.at(c),5.4,'point',3,4.6,.5,'stone']);loose(TRIM,PLAIN,()=>{block(f,c-1.6,c+1.6,3.95,4.1,.18);block(f,c-1.6,c+1.6,5.1,5.35,.22);block(f,c-.12,c+.12,1.4,3.9,.1);for(const s of [-1,1]){block(f,c+s*1.45-.13,c+s*1.45+.13,1.2,5.1,.16);const p=(a,b)=>spot(f,c+s*a,.1,b);k.beam(p(1.62,5.4),p(1.62,7.6),.2,.2);k.beam(p(1.62,7.6),p(1.1,9.1),.2,.2);k.beam(p(1.1,9.1),p(0,10.2),.2,.2)}})
        loose('#d3c8b2',PLAIN,()=>{block(f,c-1.3,c+1.3,4.12,5.05,.04);const p=(a,b,d)=>spot(f,c+a,d,b),[x,y,z]=p(0,6.6,-.25);m.figure(x,y,z,1.9,{ink:'#e3dac6',turn:bear(0)});for(const s of [-1,1]){const [a,b,d]=p(s*.95,5.45,-.25);m.figure(a,b,d,1.35,{ink:'#e3dac6',turn:bear(0)})}block(f,c-.4,c+.4,5.4,6.6,-.1,-.45);for(let i=0;i<7;i++){const u=-1.1+i*.36;block(f,c+u-.11,c+u+.11,4.2,4.55+(i*3%5)*.08,.14);if(i%2)k.beam(p(u,4.6,.1),p(u+.18,4.9,.1),.06)}})}
      else if(f.long>3)gothic(f,f.long/2,1.45,4.7,9.6);else if(f.long>1.6&&f.long<2.6)gothic(f,f.long/2,.85,4.7,9.3);
      lines(f,[[4,.22,.2],[EAVE-.75,.2,.14],[EAVE-.45,.25,.3],[EAVE-.2,.2,.42]]);t.pierced(f,0,f.long,EAVE,{h:1.2,out:.25,e:.85})}
    k.solid(R,-1,EAVE,{openings:open})
    // The pier under it, down to the town.
    k.using({ink:OLD},()=>k.solid(ring([[-h-.4,-2.6],[E+.3,-2.6],[E+.3,h],[h+.4,h],[h+.4,S+.3],[-h-.4,S+.3]]),-22,.4));for(const f of facesOf([...ring([[-h-.4,-2.6],[E+.3,-2.6],[E+.3,h],[h+.4,h],[h+.4,S+.3],[-h-.4,S+.3]])].reverse()))if(f.long>4){for(const u of [.5,f.long-.5])m.buttress(f,u,.9,-22,-.6,{out:.7,low:1.6,cap:1});lines(f,[[-7,.2,.15],[.2,.3,.3]])}
    // Points at the corners, water spouts.
    for(const [u,v] of [[-h,N],[h,N],[E,-h+e],[E,h-e],[h-e,S],[-h+e,S],[W,h],[W,-h]]){const q=Math.hypot(u,v),[x,z]=P(u,v),[a,b]=P(u*(1+.2/q),v*(1+.2/q)),d=P(u*(1+1.5/q),v*(1+1.5/q));loose(TRIM,PLAIN,()=>{for(const [y0,y1,r] of [[0,4,.42],[4,7,.3],[7.6,9.6,.27]])k.cone(a,b,r,r*.9,y0,y1,6);k.beam([x,EAVE-.35,z],[d[0],EAVE-.15,d[1]],.24,.3)});pinnacle(a,6.6,b,1.4,.3);pinnacle(a,EAVE+.4,b,3.1,.32)}
    // Roofs of lead, crossing under the spire.
    const A=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]},w=h-.55,top=A(0,0,TOP);k.using({ink:'#a3adb5',kind:PLAIN},()=>{const Y=EAVE+.3,up=o.up;for(const s of [-1,1]){up(A(s*w,N+.4,Y),A(s*w,0,Y),A(0,0,TOP));up(A(s*w,N+.4,Y),A(0,0,TOP),A(0,N+.4,TOP));up(A(s*w,0,Y),A(s*w,S-1.5,Y),A(0,S-2.4,TOP));up(A(s*w,0,Y),A(0,S-2.4,TOP),top);up(A(0,s*w,Y),A(E-1.5,s*w,Y),A(E-2.4,0,TOP));up(A(0,s*w,Y),A(E-2.4,0,TOP),top);up(A(0,s*w,Y),A(W+.4,s*w,Y),A(W+2,0,TOP));up(A(0,s*w,Y),A(W+2,0,TOP),top);up(A(s*w,S-1.5,Y),A(s*.7,S-.5,Y),A(0,S-2.4,TOP));up(A(E-1.5,s*w,Y),A(E-.5,s*.7,Y),A(E-2.4,0,TOP))}up(A(-.7,S-.5,Y),A(.7,S-.5,Y),A(0,S-2.4,TOP));up(A(E-.5,-.7,Y),A(E-.5,.7,Y),A(E-2.4,0,TOP));up(A(W+.4,-w,Y),A(W+.4,w,Y),A(W+2,0,TOP))})
    loose('#7d868f',PLAIN,()=>{for(const [a,b] of [[A(0,N+.6,TOP),top],[top,A(0,S-2.4,TOP)],[A(W+2,0,TOP),top],[top,A(E-2.4,0,TOP)]]){k.beam(a,b,.2,.16);const l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.round(l/.42);k.beam([a[0],TOP+.62,a[2]],[b[0],TOP+.62,b[2]],.05,.06);for(let i=0;i<=n;i++){const q=[0,2].map(j=>a[j]+(b[j]-a[j])*i/n);k.cone(q[0],q[1],.05,.09,TOP+.05,TOP+.8,4)}}for(let v=N+.8;v<-1;v+=.75)for(const s of [-1,1])k.beam(A(s*w,v,EAVE+.35),A(0,v,TOP+.03),.06,.05)})
    const G=front,l=G.long;k.plate(G.frame(l/2,-.45),[[-w-.15,EAVE],[w+.15,EAVE],[0,TOP+1]],[Array.from({length:12},(_,i)=>[Math.cos(i*.5236)*.42,14+Math.sin(i*.5236)*.42])],.5);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(spot(G,l/2+s*(w+.2),-.45,EAVE+.2),spot(G,l/2,-.45,TOP+1.1),.65,.2);m.arch(G,l/2,14,14,.45,.14,-.15,10,0,360)});pinnacle(...spot(G,l/2,-.45,TOP+1),1.8,.25)
    // The spire: an open lantern, a slender point full of leaves, and a ring of antlers.
    const [x,z]=P(0,0),B=bear(22.5),pt=(i,r)=>{const g=(B+i*45)/57.2958;return [x+Math.sin(g)*r,z-Math.cos(g)*r]},r8=r=>round(x,z,r,8,B),LEADS='#5d656c'
    k.using({ink:LEADS,kind:PLAIN},()=>{k.solid(r8(1.15),TOP-1.8,TOP+1);k.solid(r8(1.3),TOP+1,TOP+1.25);k.solid(r8(1.15),TOP+3.9,TOP+4.3);const s=r8(1),q=r8(.16);s.forEach((p,i)=>{const n=s[(i+1)%8],c=q[i],d=q[(i+1)%8];k.quad([n[0],TOP+4.3,n[1]],[p[0],TOP+4.3,p[1]],[c[0],TOP+12.4,c[1]],[d[0],TOP+12.4,d[1]]);k.quad([p[0],TOP+4.3,p[1]],[n[0],TOP+4.3,n[1]],[d[0],TOP+12.4,d[1]],[c[0],TOP+12.4,c[1]])})})
    loose('#707a82',PLAIN,()=>{k.cone(x,z,.3,.3,TOP+1.2,TOP+3.9,6);for(let i=0;i<8;i++){const a=pt(i,1.08),b=pt(i,1.03),c=pt(i,.2),d=pt(i,1.4);k.beam([a[0],TOP+1.2,a[1]],[a[0],TOP+4,a[1]],.2);k.beam([b[0],TOP+4.3,b[1]],[c[0],TOP+12.4,c[1]],.12);pinnacle(d[0],TOP+3.6,d[1],2.3,.13,'#707a82');for(let j=1;j<9;j++){const q=j/9,g=pt(i,1.08+(.22-1.08)*q),y=TOP+4.3+8.1*q;k.cone(g[0],g[1],.03,.12,y,y+.22,4)}}
      k.cone(x,z,.2,.34,TOP+12.2,TOP+12.6,8);k.cone(x,z,.34,.1,TOP+12.6,TOP+13,8)});loose('#8fa39a',PLAIN,()=>{for(let i=0;i<8;i+=2){const y=TOP+7.4,a=pt(i,.75),b=pt(i,1.5),c=pt(i,1.95);k.beam([a[0],y,a[1]],[b[0],y+.25,b[1]],.08);k.beam([b[0],y+.25,b[1]],[c[0],y+.95,c[1]],.07);for(const q of [1.15,1.6]){const d=pt(i,q),e_=pt(i,q+.3);k.beam([d[0],y+.2,d[1]],[e_[0],y+.75+(q-1)*.4,e_[1]],.05)}}});loose('#5c6570',IRON,()=>{k.beam([x,TOP+12.9,z],[x,TOP+14.8,z],.07);k.beam([x-.4,TOP+13.9,z],[x+.4,TOP+13.9,z],.07);k.beam([x-.35,TOP+14.8,z],[x+.35,TOP+14.8,z],.05,.2)})
  })
}

/** Walls and lesser towers around the rock. */
function ramparts(k,m,o,t){
  const {loose,block}=m,{lines}=o
  /** Walls from left to right as seen from outside: points [x, z, top]. foot: how far the slope at their foot stands out, up to `rise`. */
  const wall=(p,{low=-21,foot=0,rise=-7,thick=2.4,ink=OLD,kind=ASHLAR,make}={})=>{for(let i=0;i<p.length-1;i++){const [a,b]=[p[i],p[i+1]],f=face(a,b),L=f.long,y=Math.min(a[2],b[2]),lo=Array.isArray(low)?low[i]:low;k.using({ink,kind},()=>k.solid([f.at(0),f.at(L),f.at(L,-thick),f.at(0,-thick)],lo,y,{openings:make?.(f)||[]}));loose('#c9c0ad',PLAIN,()=>block(f,-.05,L+.05,y,y+.2,.12,-thick-.1));if(foot)loose(DARK,RUBBLE,()=>block(f,0,L,lo,rise,.06,-.1,foot))}}
  const tower=(x,z,r,low,top,n=28)=>{k.solid(round(x,z,r,n),low,top-1,{top:['#b8ad99',PAVING]});loose(TRIM,PLAIN,()=>k.cone(x,z,r+.05,r+.25,top-1.6,top-1.3,n));k.using({ink:STONE},()=>{for(const f of facesOf(round(x,z,r+.12,n)))k.solid([f.at(0),f.at(f.long),f.at(f.long,-.5),f.at(0,-.5)],top-1.3,top)})}
  k.using(story(['Ramparts','Wälle'],['Long walls hold the terraces above the town. Most buildings that once stood between them were pulled down in the 17th century and again under Roger Ducos from 1806.','Lange Mauern stützen die Terrassen über der Stadt. Die meisten Bauten, die einst dazwischen standen, wurden im 17. Jahrhundert und ab 1806 unter Roger Ducos abgerissen.']),()=>{
    wall([[-32.5,5.2,2.3],[-54,20,2.3],[-75,34.6,2.3]],{foot:5,rise:-6.5,make:f=>[5,13,21].map(u=>[f.at(u),-3.4,'round',1,1.7,.5,'dark'])});{const f=face([-32.5,5.2],[-75,34.6]);for(const u of [14,27,38])m.buttress(f,u,1.5,-19,-1.8,{out:1.4,low:4.6,cap:1})}
    tower(-79,38,5.1,-21,4.3);wall([[-79,42.5,2.4],[-73.5,52,2.4],[-66.5,60,2.4]],{foot:3.5,rise:-7});tower(-65,61.8,2.7,-19,3.6,20)
    wall([[-63,63.2,2.3],[-40,68,2.3],[-31.5,70.2,2.3]],{low:-16,thick:3.4,make:f=>f.long>15?[4,9,14,19].map(u=>[f.at(u),-4.4,'rect',.9,1.5,.4,'dark']):[]});wall([[-31,70.6,2.3],[-30,75.5,2.3]],{low:-16})
    // Four low arches, a square bastion, three tall recesses.
    wall([[-21.4,78.6,2.6],[6.4,82.8,2.6]],{thick:3,make:f=>[0,1,2,3].flatMap(i=>[[f.at(4+i*6.6),-2.2,'round',4.6,2.9,1.8,'dark']])});{const f=face([-21.4,78.6],[6.4,82.8]);lines(f,[[-3,.35,.35]]);for(let i=0;i<5;i++)m.buttress(f,.7+i*6.6,1.2,-19,-3.4,{out:.7,low:1.6,cap:.8})}
    {const b=[[6.4,82],[20,83.6],[19.4,89.2],[6,87.6]],f=face(b[3],b[2]);k.using({ink:STONE},()=>k.solid(b,-21,3.2,{top:['#b8ad99',PAVING],openings:[[f.at(9),-4,'round',.9,2,.5,'dark'],[f.at(4.5),-10,'round',.9,2,.5,'dark']]}));for(const g of facesOf([...b].reverse()))lines(g,[[2.6,.3,.3],[-3,.2,.14]])}
    wall([[20,84.6,3],[44.6,88.4,3]],{thick:3,make:f=>[4.4,12,19.6].map(u=>[f.at(u),-14,'round',5,14.5,2,'dark'])})
    wall([[68.4,88.6,6.7],[86,92.4,6.7],[120,97.5,8.4],[163,99,14]],{low:[-17,-17,-15],ink:'#cdc3ae',kind:RUBBLE});{const f=face([86,92.4],[120,97.5]);for(const u of [2,14,26])m.buttress(f,u,1.6,-10,4,{out:1.2,low:2.6,cap:1})}
    wall([[163,99,17.2],[155,38,16.4],[153.4,28,16.4]],{low:4,ink:'#cdc3ae',kind:RUBBLE});wall([[151,19,17],[134,-35,13.6],[116,-68,12.4]],{low:[4,1],ink:'#cdc3ae',kind:RUBBLE})
    wall([[116,-68,6.4],[90,-55.4,6.2],[66,-42.4,6.1],[41,-27.4,6.1],[23.6,-18.6,6.1]],{foot:4,rise:-4});tower(89,-56.6,3.4,-19,6.9,20);tower(66,-44,3.6,-19,6.9,20);tower(41,-28,2,-19,6.6,16)
  })
  k.using(story(['Gate of the Lions','Löwentor'],['The old way in from the plateau, on the side away from the river.','Der alte Zugang von der Hochfläche her, auf der dem Fluss abgewandten Seite.']),()=>{const g=frame(152.4,24,100),c=rect(g,8.4,9.4);k.using({ink:'#cdc3ae',kind:RUBBLE},()=>{const fs=facesOf([...c].reverse()),open=fs.filter(f=>Math.abs(f.n[0])>.7).map(f=>[f.at(f.long/2),10.6,'round',3,4.2,2,'dark']);k.solid(c,5,17.2,{openings:open})})})
  // Banners along the wall over the river.
  for(let i=0;i<6;i++){const s=(i+.6)/6.4,x=-34-39*s,z=8.4+27*s;loose('#d8d8d4',IRON,()=>k.cone(x,z,.09,.05,1,10.4,6));const a=[x,8.2,z],d=[1.7,-.4],p=i%2?'#e9e7e0':'#3f5b9a';k.using({ink:p,kind:CLOTH,loose:true},()=>{const q=[[0,2],[1,1.9],[1,.15],[0,.2]].map(([u,v])=>[a[0]+d[0]*u,a[1]+v,a[2]+d[1]*u]);k.polygon(q);k.polygon([...q].reverse())})}
  // Walls of the sunken places.
  k.using({ink:'#cfc5b0',kind:RUBBLE},()=>{const rim=(r,y0,y1)=>r.forEach((a,i)=>{const b=r[(i+1)%r.length],f=face(a,b);k.solid([f.at(-.3),f.at(f.long+.3),f.at(f.long+.3,.5),f.at(-.3,.5)],y0,y1)});rim(HOLE,-8,1.7);rim(SUNK,-3,2.4);rim(SHAFT,-6,3.4)})
}

/** The garden on the terrace by the river. */
function garden(k,m,o){
  const {loose}=m,{P,box}=Q.G
  k.using(story(['Terrace garden','Terrassengarten'],['A garden of low beds lies on the terrace east of the wings, level with their ground floor.','Auf der Terrasse östlich der Flügel liegt ein Garten aus niedrigen Beeten, auf der Höhe ihres Erdgeschosses.']),()=>{
    k.using({ink:'#cdb898',kind:PAVING,loose:true},()=>k.lid(TERRACE,5.05))
    for(const [u0,u1] of [[0,15],[18,33],[36,51]])for(const [v0,v1] of [[0,10],[13.4,23.6]]){k.using({ink:'#7d848d',kind:PAVING,loose:true},()=>k.lid(box(u0,v0,u1,v1),5.12));loose('#6f8a4e',LEAVES,()=>{for(const [a,b,c,d] of [[u0,v0,u1,v0+.6],[u0,v1-.6,u1,v1],[u0,v0,u0+.6,v1],[u1-.6,v0,u1,v1]])k.solid(box(a,b,c,d),5,5.55);for(let i=0;i<5;i++)for(let j=0;j<3;j++){const [x,z]=P(u0+2+i*2.8,v0+2+j*3);k.cone(x,z,.75,.35,5.1,5.75+(i*7+j*5)%4*.12,7)}});loose((u0+v0)%2?'#8d7bb0':'#c9a83f',LEAVES,()=>{for(let i=0;i<4;i++){const [x,z]=P(u0+3.4+i*2.8,v0+3.5);k.cone(x,z,.6,.25,5.1,5.6,6)}})}
    for(const [x,z] of [[35,-17],[38.5,-13],[42,-9],[45.5,-5],[49,-1],[39,-19.5],[42.5,-15.5],[46,-11.5]]){loose('#6b5744',PLAIN,()=>k.cone(x,z,.2,.14,4.9,7.6,6));k.using({ink:'#6d8f45',kind:LEAVES},()=>{k.cone(x,z,.7,1.7,7,8,8);k.cone(x,z,1.7,1.5,8,9.2,8);k.cone(x,z,1.5,.3,9.2,10,8)})}
    // The wall behind it, in stripes of brick and stone.
    const f=face([117,-30],[60,1.4]),L=f.long;k.using({ink:REDS,kind:BRICK},()=>k.solid([f.at(0),f.at(L),f.at(L,-.9),f.at(0,-.9)],4,8.6));loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++)m.block(f,0,L,4.9+i*.95,5.3+i*.95,.05);m.block(f,0,L,8.5,8.8,.2,-1)})
  })
}

export const castle=surveyed({
  id:'amboise',name:['Royal Château of Amboise','Königliches Schloss Amboise'],place:['France','Frankreich'],spot:[0.98611,47.41362],zero:82,survey:190,office:'fr',park:120,reach:170,woods:[100,.3],themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([[[-84,34],[-34,0],[-8,-16],[-6,-35],[18,-35],[26,-24],[66,-49],[118,-75],[112,-28],[62,4],[44,16],[42,110],[-14,98],[-20,56],[-44,56],[-44,98],[-68,72]],[[42,80],[72,82],[72,111],[42,111]],[[-38,69.5],[-16,69.5],[-10,102],[-44,102]]]),
  level:[...FOOT,[HOLE,-7],[SUNK,-2],[SHAFT,-5],[TERRACE,5]],
  look:{loose:true,wall:['#d9ceb6',6],trim:'#e6dfcf',eaves:0,windows:{wide:1,high:1.6,every:5.6,story:3.7,sill:false},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outlines and heights of the wings and the two great towers. Fronts, dormers, chimneys, the chapel with its spire and the walls are drawn by hand after photographs, to about half a metre. Estimated are the south-east end of the wing of Louis XII, the side of the chapel towards the town, the arches in the southern wall, the gate towards the plateau and the lower rooms over the rock. The planting of the garden and all carved ornament are simplified, and the inside with the ramps is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse und Höhen der Flügel und der beiden großen Türme. Fronten, Gauben, Kamine, die Kapelle mit ihrer Spitze und die Mauern sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind das Südostende des Flügels Ludwigs XII., die Stadtseite der Kapelle, die Bögen in der Südmauer, das Tor zur Hochfläche und die unteren Räume über dem Felsen. Bepflanzung und Bauschmuck sind vereinfacht, das Innere mit den Rampen fehlt.'],
  stages:[[2026,['Today','Heute'],['What the demolitions left, restored from 1874 on under Victor Ruprich-Robert and his son and again after the war damage of 1940 and 1944.','Was die Abrisse übrig ließen, ab 1874 unter Victor Ruprich-Robert und seinem Sohn restauriert und nach den Kriegsschäden von 1940 und 1944 erneut.']]],
  mini:{view:[[4,4,2],325,24,260],foot:-6},home:[[4,4,2],322,15,190],cover:[[0,6,0],330,16,175],
  sights:[[['Front above the Loire','Front über der Loire'],[-6,3,-10],325,3,75],[['Court','Hof'],[-2,9,4],205,12,70],[['Chapel','Kapelle'],[-26,12,76],38,8,34],[['Garden front','Gartenfront'],[20,11,-10],72,14,70],[['Heurtault tower','Heurtault-Turm'],[56,-4,98],196,8,62],[['From above','Von oben'],[20,0,20],200,48,270]],
  story:[['The castle stands on a rock above the Loire. Charles VIII, who was born here, turned the old fortress into a royal house at the end of the 15th century, with two towers so wide that riders could go up inside them. Louis XII and Francis I went on building.','Das Schloss steht auf einem Felsen über der Loire. Karl VIII., hier geboren, machte Ende des 15. Jahrhunderts aus der alten Festung ein königliches Haus, mit zwei Türmen, so weit, dass man in ihnen hinaufreiten konnte. Ludwig XII. und Franz I. bauten weiter.'],
    ['In 1560 a plot against the young King Francis II ended here in bloodshed. In the 17th century and again from 1806 most of the buildings were pulled down. Two wings, two towers, the chapel and the walls remain; since 1974 a foundation has looked after them.','1560 endete hier eine Verschwörung gegen den jungen König Franz II. blutig. Im 17. Jahrhundert und erneut ab 1806 wurden die meisten Bauten abgerissen. Geblieben sind zwei Flügel, zwei Türme, die Kapelle und die Mauern; seit 1974 kümmert sich eine Stiftung darum.']],
  sources:[['Château royal d’Amboise: history of the castle','https://www.chateau-amboise.com/lhistoire-du-chateau/']]
})
