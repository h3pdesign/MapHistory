import {surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,frame,GLASS,IRON,LEAVES,PLAIN,PLASTER,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. 0 is the court, 68 m above the sea. In D, u runs along the
// Renaissance wing to the north-east and v from the gallery's northern end to the south-east; the entrance front has its own axes E.
const D=turned(0,0,57),E=turned(0,0,65.5),{P,F,box}=D
const STONE='#e8dcbc',TRIM='#f0e7cf',SLATES='#59606a',LEAD='#8a949c',ROCK='#cdb98c',WALL='#c2b797',DARK='#434a52',SAND='#d3bf9d',LAWN='#64873f',HEDGE='#48612f',RED='#6b2f35',OCHRE='#d3b88a'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-44.8,-17.4],[-43.2,-8.1],[-40.3,-1.4],[-10.6,51.3],[-4.0,59.6],[3.2,61.7],[14.2,60.1],[28.0,55.8],[34.2,50.8],[40.2,41.7],[47.2,14.8],[50.7,6.2],[50.6,2.8],[43.4,-7.4],[33.9,-16.4],[30.7,-23.8],[22.9,-32.8],[13.8,-47.0],[4.7,-48.2],[-4.2,-46.3],[-12.8,-41.4],[-18.1,-39.8],[-32.8,-34.0],[-39.2,-29.5],[-43.7,-22.6]],[[-12,-136],[8,-136],[58,-48],[42,-36],[16,-67]],[[-74,-96],[-74,-107],[-59,-107],[-59,-96]]]
const EDGE=BARE[0]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces of a plan by the side they look to; c gives the place along the face for u or v. */
const sides=({F})=>({north:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})
const {north,south,east,west}=sides(D),e=sides(E)
/** Bearings on the map of bearings in the two plans: 0 towards -v, 90 towards +u. */
const bear=a=>(a-33+720)%360,beat=a=>(a-24.5+720)%360
/** The outline of the moat moved out by d metres. */
const wider=(list,d)=>list.map((p,i)=>{const n=list.length,a=list[(i+n-1)%n],b=list[(i+1)%n],s=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [-(q[1]-p[1])/l,(q[0]-p[0])/l]},q=s(a,p),r=s(p,b),k=Math.max(.5,1+q[0]*r[0]+q[1]*r[1]);return [p[0]+(q[0]+r[0])/k*d,p[1]+(q[1]+r[1])/k*d]})
const lerp=(z,list)=>{let i=0;while(i<list.length-2&&z>list[i+1][0])i++;const [a,b]=[list[i],list[i+1]],t=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*t}
/** The floor of the dry moat, where the survey has walls or slopes in its place. */
const floor=(x,z)=>x>12?lerp(z,[[-45,-14.3],[-16,-15.4],[-2,-14.4],[7,-12],[50,-11.1]]):lerp(z,[[-35,-14],[0,-12.8],[50,-11]])

function more(k,ground){k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#cbbfa4'}),t=tools(k,m,o)
  moat(k,m,o,t,ground);entrance(k,m,o,t);towers(k,m,o,t);oldBlock(k,m,o,t);corner(k,m,o,t);gallery(k,m,o,t);renaissance(k,m,o,t);eastEnd(k,m,o,t);outside(k,m,o,t);k.using({loose:true},()=>court(k,m))
})}

function tools(k,m,o){
  const {loose,block}=m
  const win=(f,c,y,w=1.4,h=2.9,{n=2,bars=[.6],panes=4,rim=.14}={})=>o.cross(f,f.c?f.c(c):c,y,w,h,{n,cross:bars,rim,panes,post:.14,deep:.32})
  /** A moulding along a front that climbs over each window: at y0 between them, at y1 above them. */
  const label=(f,us,w,y0,y1,{ends=true,h=.16}={})=>loose(TRIM,PLAIN,()=>{const c=us.map(u=>f.c(u)).sort((a,b)=>a-b),q=w/2+.32;c.forEach((u,i)=>{block(f,u-q,u+q,y1,y1+h,.2);for(const s of [-1,1])block(f,u+s*q-.08,u+s*q+.08,y0,y1+h,.17);const a=i?c[i-1]+q:ends?0:u-q-.4;block(f,a,u-q,y0,y0+h,.17);if(i===c.length-1)block(f,u+q,ends?f.long:u+q+.4,y0,y0+h,.17)})})
  /** A parapet of tracery: circles between two mouldings. */
  const tracery=(f,y0,y1,{every=1.15,from=0,to=f.long,holes=[]}={})=>{loose(TRIM,PLAIN,()=>{block(f,from-.1,to+.1,y0-.15,y0+.12,.26);block(f,from-.1,to+.1,y1-.16,y1+.08,.24);const h=y1-y0-.3,n=Math.max(1,Math.round((to-from)/every)),e=(to-from)/n,r=Math.min(e*.42,h*.42);for(let i=0;i<n;i++){const u=from+(i+.5)*e,y=(y0+y1)/2;if(holes.some(q=>Math.abs(q-u)<.5))continue;m.arch(f,u,y,y,r-.1,.12,.09,8,0,360);if(i)block(f,u-e/2-.04,u-e/2+.04,y0,y1,.07)}});loose('#2f2b28',PLAIN,()=>{for(const u of holes)for(const [a,b] of [[-.13,0],[.13,0],[0,.13],[0,-.13]])k.polygon(Array.from({length:7},(_,i)=>o.spot(f,u+a+Math.cos(i/7*6.2832)*.13,.03,(y0+y1)/2+b+Math.sin(i/7*6.2832)*.13)))})}
  /** Dark ovals and bars laid in the stone under the eaves. */
  const inlay=(f,y,{from=.3,to=f.long-.3}={})=>loose(DARK,PLAIN,()=>{const n=Math.max(1,Math.round((to-from)/.95)),d=(to-from)/n;for(let i=0;i<n;i++){const u=from+(i+.5)*d;k.polygon(i%2?[[-.3,-.16],[.3,-.16],[.3,.16],[-.3,.16]].map(([a,b])=>o.spot(f,u+a,.03,y+b)):Array.from({length:10},(_,j)=>o.spot(f,u+Math.cos(j*.62832)*.33,.03,y+Math.sin(j*.62832)*.19)))}})
  const stack=(p,l,w,y0,y1,turn=D.turn)=>{const g=frame(...p,turn);k.box(g,l,w,y0,y1-.3);loose(TRIM,PLAIN,()=>{k.box(g,l+.2,w+.2,y1-1.3,y1-1.1);k.box(g,l+.2,w+.2,y1-.55,y1-.4);k.box(g,l+.34,w+.34,y1-.4,y1)});loose('#2f2c2a',PLAIN,()=>k.box(g,l-.3,w-.3,y1-.05,y1+.03))}
  /** A rod with flowers and a flag of iron. */
  const rod=(x,y,z,h)=>loose('#4a525b',IRON,()=>{k.cone(x,z,.1,.03,y,y+h,5);for(const q of [.25,.42]){k.cone(x,z,.05,.24,y+h*q,y+h*q+.12,6);k.cone(x,z,.24,.03,y+h*q+.12,y+h*q+.24,6)}k.beam([x,y+h*.85,z],[x+.5,y+h*.88,z+.2],.04,.22)})
  /** An arch drawn to a point like the back of an ass, with a flower on top. */
  const ogee=(f,u,w,y,rise=.75)=>loose(TRIM,PLAIN,()=>{const p=(a,b)=>o.spot(f,u+a,.13,y+b);for(const s of [-1,1]){k.beam(p(s*w*.52,-.62),p(s*w*.36,-.1),.18,.16);k.beam(p(s*w*.36,-.1),p(s*w*.12,.1),.18,.16);k.beam(p(s*w*.12,.1),p(0,rise*.6),.14,.13);block(f,u+s*w*.36-.1,u+s*w*.36+.1,y,y+.22,.22)}o.pinnacle(...o.spot(f,u,.14,y+rise*.45),.75,.13)})
  return {win,label,tracery,inlay,stack,rod,ogee}
}

/** The dry moat: walls of rock with cellars, the court and the lawn as flat tops of the rock that was left standing. */
function moat(k,m,o,t,ground){
  const {loose,block}=m
  k.using({...story(['Dry moat','Trockener Graben'],['It is cut into the rock on all sides, from 11 to nearly 16 metres below the court. There was never a need for water: from the moat doors lead into stables, kitchens, wine presses and cellars in the rock.','Er ist rundum in den Fels gehauen, elf bis fast sechzehn Meter tiefer als der Hof. Vom Graben führen Tore in Ställe, Küchen, Kelterräume und Keller im Fels.']),ink:ROCK,kind:PLASTER},()=>{
    const back=wider(EDGE,4.6),n=EDGE.length,H=back.map(p=>ground(...p)+.04)
    // Doors of the cellars in the outer wall: [edge, part of its length, wide, high, what closes it].
    const doors=[[12,.5,3.2,3.6,'door'],[13,.35,3,3.4,'dark'],[13,.75,2.2,2.6,'dark'],[10,.55,3.4,4,'door'],[9,.3,2.6,3,'dark'],[9,.55,2.6,3,'dark'],[9,.8,3,3.6,'door'],[8,.5,2.6,3.2,'dark'],[6,.5,3.4,4.2,'door'],[2,.3,2,2.4,'dark'],[2,.62,2.4,2.8,'dark'],[2,.85,2,2.4,'door'],[17,.5,2,2.6,'dark']]
    for(let i=0;i<n;i++){const j=(i+1)%n,a=EDGE[i],b=EDGE[j],c=back[j],d=back[i],f=face(b,a),top=Math.min(H[i],H[j])-.05,cut=top-3.2,mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],low=floor(...mid)
      k.solid([a,b,c,d],-18,cut,{openings:doors.filter(q=>q[0]===i).map(([,s,w,h,shut])=>[f.at(f.long*(1-s)),low+.05,'segment',w,h,shut==='door'?.5:2.2,shut]),under:false})
      k.using({ink:WALL,kind:ASHLAR},()=>{k.solid([a,b,c,d],cut,top,{under:false});if(H[i]!==H[j])k.quad(at(b,top),at(a,top),at(a,H[i]),at(b,H[j]))})
      k.using({ink:i===20?'#bfae90':'#6c8544',kind:CLOTH,loose:true},()=>k.quad(at(d,H[i]+.02),at(c,H[j]+.02),at(b,H[j]+.02),at(a,H[i]+.02)))
      // A low wall along the edge, except to the fields in the south and east.
      if((i<3||i>14)&&i!==20)k.using({ink:WALL,kind:ASHLAR,loose:true},()=>{const y=Math.max(H[i],H[j])+.75;k.solid([f.at(-.1),f.at(f.long+.1),f.at(f.long+.1,-.5),f.at(-.1,-.5)],top-.3,y);loose('#8f8873',PLAIN,()=>block(f,-.12,f.long+.12,y,y+.14,.07,-.58))})
    }
    // What was left standing: the court, and the lawn two metres higher.
    const W=P(-22.75,14.5),yard=[[-27.6,-8.4],W,P(-16.5,17.8),P(20,17.8),P(20,-18),E.P(8,-26),E.P(-17,-26),E.P(-20.5,-22)],lawn=[W,[2.2,51],[18.6,47],[26.6,45],[29.4,38.3],[35.2,21.4],P(18,29),P(-16.5,29),P(-16.5,17.8)]
    const f=face([-27.6,-8.4],W),g=face(W,[2.2,51]),h=face([2.2,51],[18.6,47]),i=face([29.4,38.3],[35.2,21.4]),hole=(f,u,w,h,b='dark')=>[f.at(u),floor(...f.at(u))+.05,'segment',w,h,b==='door'?.4:2,b]
    k.solid(yard,-18,-3.4,{openings:[hole(f,6,1.6,2.4),hole(f,17,2.6,3.2,'door')]});k.solid(lawn,-18,-2.6,{openings:[hole(g,8,2,2.6),hole(g,24,2.8,3.4,'door'),hole(h,7,2.4,3),hole(i,8,2.6,3.2,'door')]})
    k.using({ink:WALL,kind:ASHLAR},()=>{k.solid(yard,-3.4,0,{top:[SAND,CLOTH],under:false});k.solid(lawn,-2.6,2.25,{top:['#6d8a47',CLOTH],under:false})
      // A wall with a door parts the lawn from the court; a low wall runs along its edge.
      const p=face(W,P(-16.5,17.8));k.solid([p.at(0),p.at(p.long),p.at(p.long,-.5),p.at(0,-.5)],0,3.1,{openings:[[p.at(p.long*.6),.05,'rect',2,2.4,.25,'door']]})
      const wall=[W,[2.2,51],[18.6,47],[26.6,45],[29.4,38.3],[35.2,21.4]];for(let j=0;j<5;j++){const q=face(wall[j],wall[j+1]);k.solid([q.at(0),q.at(q.long),q.at(q.long,-.5),q.at(0,-.5)],2,j?3:3.4);loose('#8f8873',PLAIN,()=>block(q,-.05,q.long+.05,j?3:3.4,j?3.14:3.54,.08,-.58))}
    })
    k.using({ink:WALL,kind:ASHLAR},()=>{m.balustrade(f,.2,f.long-.1,0,{h:1.05,every:3.1,step:.4,out:-.15,pier:.75,ink:'#c9c0a8'});loose('#a89f88',PLAIN,()=>block(f,0,f.long,-.55,-.02,.14))})
    // The small round turret at the drawbridge.
    const [x,z]=[27,45.6];k.using({ink:WALL,kind:ASHLAR},()=>{k.cone(x,z,.5,1.75,-4,-1.6,20);k.solid(drum(x,z,1.75,[[120,.8]],20),-1.6,4,{openings:[[120,1.8,'rect',.35,.8,.3,'dark']]});k.cone(x,z,1.95,1.95,3.9,4.15,20);k.cone(x,z,1.9,.1,4.15,5.7,20)})
  })
  // Ivy on the walls.
  loose('#46602f',LEAVES,()=>{const f=face([-27.6,-8.4],P(-22.75,14.5));for(let i=0;i<46;i++){const u=6+k.roll()*18,y=-.6-k.roll()**2*3,w=.3+k.roll()*.6;block(f,u-w,u+w,y-.8-k.roll()*1.8,y,.08+k.roll()*.12,-.05,.02)}})
}

/** The entrance front between the two round towers, with the gate pavilion and its bridge. */
function entrance(k,m,o,t){
  const {loose,block}=m,W=-14,X=12.6,N=-32,S=-24.9,G=[-1.55,-32.7,4,-24.3]
  k.using(story(['Entrance wing','Eingangsflügel'],['Its forms look back to the Gothic. In the 19th century the architect René Hodé restored the castle in this troubadour style.','Seine Formen blicken auf die Gotik zurück. Im 19. Jahrhundert erneuerte der Architekt René Hodé das Schloss in diesem Troubadourstil.']),()=>{
    const n=e.north(N,W,X),s=e.south(S,W,X),a=[9.5,5.75,-3.4,-7,-10.4],b=[-8.1,-5.5,-3,5.4,7.9,10.4]
    const holes=[...a.flatMap(u=>t.win(n,u,5)),...[11.4,7.4,-4.6,-10.2].map(u=>[n.at(n.c(u)),.35,'rect',.75,1.9,.35,'pane']),...b.flatMap(u=>t.win(s,u,5.3,1.35,2.8)),...[-8.6,5.1,8.9].map(u=>[s.at(s.c(u)),.05,'rect',1,2.1,.3,'door'])],turn=(E.turn-90)/57.2958,low=([x,z])=>x*Math.cos(turn)+z*Math.sin(turn)<1.2;k.solid(E.box(W,N,G[0]+.2,S),-16,10.2,{openings:holes.filter(q=>low(q[0]))});k.solid(E.box(G[2]-.2,N,X,S),-16,10.2,{openings:holes.filter(q=>!low(q[0]))})
    t.label(n,a.slice(0,2),1.4,8,8.55,{ends:false});t.label(n,a.slice(2),1.4,8,8.55,{ends:false});t.label(s,b.slice(0,3),1.35,8.2,8.7,{ends:false});t.label(s,b.slice(3),1.35,8.2,8.7,{ends:false});t.tracery(n,9.1,10.25);t.tracery(s,9.1,10.25);o.lines(s,[[5,.2,.16]])
    loose(TRIM,PLAIN,()=>{for(const u of a)k.polygon(Array.from({length:8},(_,i)=>o.spot(n,n.c(u)+Math.cos(i*.785)*.28,.08,3.9+Math.sin(i*.785)*.32)))});loose('#b9bdbb',CLOTH,()=>k.lid(E.box(W,N+.4,X,S-.4),10.24))
  })
  k.using(story(['Gate pavilion','Torpavillon'],['The way in leads over the bridge and through this square tower with its crown of battlements.','Der Weg hinein führt über die Brücke und durch diesen viereckigen Turm mit seinem Zinnenkranz.']),()=>{
    const [a,b,c,d]=G,n=e.north(b,a,c),s=e.south(d,a,c),w=e.west(a,b,d),x=e.east(c,b,d),M=(a+c)/2
    // Two halves beside the passage and the storeys above it.
    k.solid(E.box(a,b,M-1.35,d),-16,3.7);k.solid(E.box(M+1.35,b,c,d),-16,3.7);k.solid(E.box(M-1.35,b,M+1.35,d),-16,-.08);k.solid(E.box(a,b,c,d),3.7,15.2,{openings:[...t.win(n,M,5),...t.win(s,M,5.3,1.35,2.8),...[n,s].map(f=>[f.at(f.c(M)),9.9,'segment',2.2,2.7,.28,'stone'])]})
    for(const f of [n,s]){const u=f.c(M);loose(TRIM,PLAIN,()=>{m.arch(f,u,-.1,2.9,1.35,.18,.1,10);block(f,u-1.2,u+1.2,9,9.75,.2);for(const q of [-.8,-.27,.27,.8])m.arch(f,u+q,9.37,9.37,.18,.08,.24,6,0,360);block(f,u-.62,u+.62,9.9,11.9,-.12,-.3);m.arch(f,u,11.4,11.4,1.05,.14,.09,8);m.arch(f,u,13.1,13.1,.4,.1,.1,10,0,360)});loose(DARK,GLASS,()=>{for(const q of [-.28,.28])k.polygon([[-.19,0],[.19,0],[.19,1.2],[0,1.55],[-.19,1.2]].map(([i,j])=>o.spot(f,u+q+i,-.1,10.05+j)))});t.label(f,[M],1.4,f===n?8:8.2,f===n?8.55:8.7,{ends:false})}
    t.ogee(s,s.c(M),2.9,3.75);for(const f of [n,s,w,x])o.lines(f,[[13.9,.14,.1]]);loose('#53585c',PLAIN,()=>{for(const q of [a-.15,c+.15])block(n,n.c(q)-.06,n.c(q)+.06,0,9,.75,.62)})
    const r=E.box(a,b,c,d);k.corbels(r,14.1,{out:.42,high:.8,wide:.26,every:.72});const q=E.box(a-.42,b-.42,c+.42,d+.42);k.solid(q,14.9,15.25);loose(TRIM,PLAIN,()=>k.band(q,0,k.lengthOf(q),-.02,.12,14.9,15.05));k.parapet(q,15.2,{thick:.35,breast:.45,high:.65,merlon:.85,gap:.5,loops:false,cope:TRIM});loose(TRIM,PLAIN,()=>{for(const p of q){const [i,j]=[p[0]*1.0,p[1]];k.cone(i,j,.16,.12,14.95,15.2,6)}})
    // The bridge over the moat.
    k.using({ink:WALL,kind:ASHLAR},()=>{const l=e.west(-.35,-43.5,b),r=e.east(2.95,-43.5,b);k.solid(E.box(-.35,-43.5,2.95,b),-16,-.12,{top:[SAND,CLOTH],openings:[[l.at(l.c(-35.4)),-13.6,'round',3.6,10.6,1.6,'dark'],[r.at(r.c(-35.4)),-13.6,'round',3.6,10.6,1.6,'dark'],[l.at(l.c(-40)),-13.6,'round',3.4,10.6,1.6,'dark'],[r.at(r.c(-40)),-13.6,'round',3.4,10.6,1.6,'dark']]});for(const u of [-.35,2.55]){k.solid(E.box(u,-44.5,u+.4,b),-.2,.9);loose('#8f8873',PLAIN,()=>k.solid(E.box(u-.06,-44.5,u+.46,b),.9,1.02))}})
    loose(SAND,CLOTH,()=>k.lid(E.box(M-1.35,b,M+1.35,d+.2),-.03))
  })
}

/** The two round towers, set over the rock of the moat. */
function towers(k,m,o,t){
  const {loose}=m
  for(const [u,v,b,name,text] of [[-18.3,-29.5,-22,['North-west tower','Nordwestturm'],['A ring of small arches carries the wall walk, and a tall Gothic dormer rises from it.','Ein Kranz kleiner Bögen trägt den Wehrgang, und eine hohe gotische Gaube wächst aus ihm auf.']],[17.2,-29.4,28,['North-east tower','Nordostturm'],['It stands above the deepest part of the moat, nearly 15 metres over its floor.','Er steht über dem tiefsten Teil des Grabens, fast 15 Meter über dessen Sohle.']]])k.using(story(name,text),()=>{
    const [x,z]=E.P(u,v),r=5.55,f=side(x,z,r,beat(b),2.3),more=u<0?[-75,-110]:[75],l=[[beat(b),2.3],...more.map(q=>[beat(q),1.5])],holes=[...t.win(f,1.15,.5,1.5,2.9,{panes:5}),...t.win(f,1.15,5.2,1.5,2.9),...more.flatMap(q=>{const g=side(x,z,r,beat(q),1.5);return [...t.win(g,.75,5.2,1.1,2.4),...t.win(g,.75,.6,1.1,2.4)]})]
    k.solid(drum(x,z,r,l,40),-16,12,{openings:holes});loose(WALL,ASHLAR,()=>{k.cone(x,z,r+.02,r+.5,-6.6,-6.1,40);k.cone(x,z,r+.5,r+.5,-6.1,-5.7,40);k.cone(x,z,r+.5,r+.02,-5.7,-5.2,40)});loose(TRIM,PLAIN,()=>k.cone(x,z,r+.03,r+.14,-.3,0,40))
    m.crown(x,z,r,11.9,{out:.55,drop:1.35,n:16,breast:.35,high:.5,merlon:.9,gap:.45,thick:.32,cope:TRIM})
    o.bell(x,z,[[5.05,12.05],[4.55,13.1],[2.2,16.9],[.05,20.6]],{n:36});loose(LEAD,PLAIN,()=>k.cone(x,z,.2,.12,20.1,20.9,8));t.rod(x,20.6,z,2.8)
    const [c,d]=side(x,z,r+.5,beat(b),1).at(.5);o.lucarne(c,d,beat(b),9.3,{w:2.5,h:5.4,rows:[[.55,1.8],[3.3,1.7]],wide:1.3,deep:3.2,crest:2.9});const h=side(x,z,r+.5,beat(b),2.5);loose(TRIM,PLAIN,()=>{m.block(h,0,2.5,8.9,9.35,.1,-.6,-.4);for(const q of [.05,2.45])o.pinnacle(...o.spot(h,q,.05,13.5),3.4,.24)})
  })
  t.stack(E.P(12.3,-28.4),1.5,1.1,9,19.3,E.turn);t.stack(E.P(-12.7,-28.2),1.5,1.1,9,19,E.turn)
}

/** The oldest part beside the north-west tower, plain, with a stair of the Renaissance. */
function oldBlock(k,m,o,t){
  const {loose,block}=m,A=-23.3,B=-17,C=-9.7,S=-21.5
  k.using(story(['West lodging','Westlicher Wohnbau'],['A plain part beside the tower, with a stair whose door and paired windows have the forms of the Renaissance.','Ein schlichter Teil neben dem Turm, mit einer Treppe, deren Tür und Doppelfenster Formen der Renaissance haben.']),()=>{
    const w=e.west(A,-27.5,S),s=e.south(S,A,B),q=e.south(S-.4,B,C),x=e.east(C,-26,S-.4)
    k.solid(E.box(A,-27.5,B,S),-16,10.4,{openings:[...t.win(w,-23.8,6.8,.9,1.7,{n:1,bars:[]}),...t.win(w,-23.8,2.4,.9,2.9,{n:1,panes:5}),...t.win(w,-23.8,-1.4,.8,1.3,{n:1,bars:[]})]})
    // Its gable leans against the higher part.
    k.plate(s.frame(s.long/2,-.3),[[-s.long/2,10.3],[s.long/2,10.3],[s.long/2,13.2],[-s.long/2,10.9]],[],.6);loose(LEAD,PLAIN,()=>k.beam(o.spot(s,-.05,-.3,10.95),o.spot(s,s.long,-.3,13.3),.75,.14))
    k.using({ink:SLATES,kind:SLATE},()=>{const p=(u,v,y)=>at(E.P(u,v),y);o.up(p(A-.3,-27.5,10.6),p(B,-27.5,13.1),p(B,S-.55,13.1),p(A-.3,S-.55,10.6));k.solid(E.box(B-.5,-27.5,B,S-.6),10.3,13)})
    {const f=side(...E.P(A+.1,-24.4),0,beat(270),1.3);k.solid([f.at(0),f.at(1.3),f.at(1.3,-2.4),f.at(0,-2.4)],10,12.4,{openings:[[f.at(.65),10.6,'round',.6,1.3,.25,'pane']]});o.hip([f.at(0,.1),f.at(0,-3),f.at(1.3,-3),f.at(1.3,.1)],f.at(.65,.1),f.at(.65,-3),12.4,13.3,{gables:[1,1],over:.12,ridge:SLATES})}
    k.solid(E.box(B,-27.5,C,S-.4),-16,12.5,{openings:[[x.at(x.c(-23.6)),.05,'rect',1.1,2.6,.3,'door'],...[4.7,8.2].flatMap(y=>o.cross(x,x.c(-23.6),y,1.35,1.6,{kind:'round',cross:[],n:2,rim:0,panes:2,post:.2}))]})
    o.lines(x,[[3.5,.2,.14],[10.4,.2,.14],[12.1,.4,.34]]);o.lines(q,[[12.1,.4,.34]],{from:3.6});o.lines(q,[[10.4,.2,.14]],{from:3.6});t.inlay(x,11.5);t.inlay(q,11.5,{from:3.8});loose(TRIM,PLAIN,()=>{const u=x.c(-23.6);block(x,u-.85,u-.6,0,2.8,.12);block(x,u+.6,u+.85,0,2.8,.12);block(x,u-1,u+1,2.8,3.05,.22);m.arch(x,u,3.05,3.05,.65,.2,.14,8)})
    o.hip(E.box(B,-27.5,C,S-.4),E.P(-14.6,-24.7),E.P(-12.2,-24.7),12.5,17,{over:.35});o.lucarne(...E.P(C,-23.6),beat(90),12.5,{w:2.2,h:2.3,rows:[[.35,1.5]],wide:1.2,deep:2.6,crest:1.3});t.stack(E.P(-14.2,-22.2),1.35,1,9,18.8,E.turn);t.stack(E.P(-16.7,-23.4),1.2,.95,10,17.6,E.turn)
    loose(OCHRE,PLAIN,()=>{for(const [f,a,b,c,d] of [[s,1,3.9,2,8.6],[s,.6,3,.5,4.6],[q,.35,2,1,8.8],[q,3.7,5.2,1.7,4]])block(f,a,b,c,d,.012,-.05)});block(q,1.95,3.65,9.4,12.6,.25,-.1,.05)
    const [i,j]=E.P(-22.6,-25.9);k.cone(i,j,.2,.85,9.7,11,14);k.cone(i,j,.85,.85,11,12.1,14);k.parapet(round(i,j,.95,14),12,{thick:.2,breast:.25,high:.4,merlon:.5,gap:.35,loops:false})
  })
}

/** The rounded stair pavilion in the northern corner of the court and the square pavilion behind it. */
function corner(k,m,o,t){
  const {loose,block}=m,W=19.3,X=25.8,N=-24.5,S=-15.2
  k.using(story(['Rounded pavilion','Runder Pavillon'],['An open porch, a room with windows of tracery and a terrace fill the corner of the court. Behind it rises a gable with points and flowers of stone.','Eine offene Vorhalle, ein Raum mit Maßwerkfenstern und eine Terrasse füllen die Ecke des Hofs. Dahinter erhebt sich ein Giebel mit Spitzen und Blumen aus Stein.']),()=>{
    const [x,z]=P(19.4,-23.6),r=5.7,bs=[258,228,198],flat=bs.map(b=>[bear(b),2.5]),fs=bs.map(b=>side(x,z,r,bear(b),2.5))
    k.solid(drum(x,z,r,flat,36),-3,9.6,{openings:fs.flatMap(f=>[[f.at(1.25),.05,'segment',2.05,3.2,1.8,'stone'],...o.cross(f,1.25,5,1.6,1.95,{kind:'pointed',cross:[],n:2,rim:0,panes:3,post:.18})])})
    for(const f of fs){t.ogee(f,1.25,2.2,3.35);loose(TRIM,PLAIN,()=>{for(const q of [-.45,.45])m.arch(f,1.25+q,7.45,7.45,.26,.11,.1,8,0,360);block(f,.25,.4,5,7.8,.08);block(f,2.1,2.25,5,7.8,.08);m.arch(f,1.25,7.2,7.2,.88,.12,.12,8);for(const q of [-.02,2.52]){block(f,q-.14,q+.14,0,8.6,.22);o.pinnacle(...o.spot(f,q,.15,8.4),1,.13)}});loose('#4a4037',PLAIN,()=>block(f,.7,1.8,.05,2.3,-1.72,-1.79))}
    loose(TRIM,PLAIN,()=>{for(const [y,q] of [[4.45,.2],[8.9,.16],[9.35,.38]])k.cone(x,z,r+.03,r+q,y,y+.28,36);k.cone(x,z,r+.02,r+.12,-.2,.12,36)});loose(LEAD,PLAIN,()=>k.cone(x,z,r+.4,r+.2,9.6,9.75,36))
    // The niche and its gable.
    const g=face(E.P(11.2,-25.6),P(19.5,-20.2)),l=g.long,c=l*.52;k.plate(g.frame(l/2,-.5),[[-l/2,9],[l/2,9],[l/2,14.4],[c-l/2+1.7,15.2],[c-l/2+1.7,16.4],[c-l/2,17.3],[c-l/2-1.7,16.4],[c-l/2-1.7,15.2],[-l/2,12.6]],[[[c-l/2-1.6,9.7],[c-l/2+1.6,9.7],...Array.from({length:9},(_,i)=>[c-l/2+1.6*Math.cos(i*Math.PI/8),12.2+1.6*Math.sin(i*Math.PI/8)])]],1);k.solid([g.at(0,-.8),g.at(l,-.8),g.at(l,-1.6),g.at(0,-1.6)],8,14.2,{openings:[[g.at(c,-.8),9.9,'round',1.2,2.1,.2,'pane']]})
    loose(TRIM,PLAIN,()=>{m.arch(g,c,12.2,12.2,1.65,.3,.24,12);for(const s of [-1,1])k.cone(...g.at(c+s*1.8,.12),.1,.3,11.6,12.2,8);const p=(u,y)=>o.spot(g,u,0,y);k.beam(p(0,12.7),p(c-1.7,15.2),.7,.24);k.beam(p(c+1.7,15.2),p(l,14.5),.7,.24);k.beam(p(c-1.8,16.45),p(c,17.4),.6,.2);k.beam(p(c+1.8,16.45),p(c,17.4),.6,.2);block(g,c-1.8,c+1.8,15,15.25,.16);m.arch(g,c,15.95,15.95,.42,.12,.1,10,0,360);for(const [u,y,h] of [[c,17.2,1.7],[c-1.75,15.2,2.9],[c+1.75,15.2,2.9],[c-.95,16.7,1.4],[c+.95,16.7,1.4],[.2,12.4,2.6],[l-.1,14.2,2.2]])o.pinnacle(...p(u,y),h,.2)})
    t.tracery(g,14.05,14.95,{from:c-1.6,to:c+1.6,every:.8})
  })
  k.using(story(['North pavilion','Nordpavillon'],['A steep roof with a small bell stands between the round tower and the gallery.','Ein steiles Dach mit einer kleinen Glocke steht zwischen dem Rundturm und der Galerie.']),()=>{
    const w=west(W,N,S),s=south(S,W,X),x=east(X,N,S);k.solid(box(W,N,X,S),-16,14,{openings:[1.1,5.2,9.5].flatMap(y=>t.win(w,-16.7,y,.85,y>9?1.2:1.8,{n:1,bars:[],panes:3}))})
    slits(k,m,o,[w,s,x],12.9);for(const f of [w,s,x])o.lines(f,[[12,.22,.2],[13.7,.32,.32]]);loose(DARK,GLASS,()=>{for(const v of [-19,-17])for(const y of [1.5,5.5])k.polygon([[-.5,0],[.5,0],[.5,2],[-.5,2]].map(([a,b])=>o.spot(x,x.c(v)+a,.03,y+b)))})
    o.hip(box(W,N,X,S),P(22.5,-21.4),P(22.5,-18.2),14,18.6,{over:.35});const [a,b]=P(22.5,-19.8),g=frame(a,b,D.turn);loose(LEAD,PLAIN,()=>{k.box(g,.95,.95,18.3,19);for(const [i,j] of [[-.36,-.36],[.36,-.36],[.36,.36],[-.36,.36]]){const [c,d]=[P(22.5+i,-19.8+j)][0];k.box(frame(c,d,D.turn),.11,.11,19,20.3)}k.solid(round(a,b,.72,4,D.turn+45),20.3,20.4);o.bell(a,b,[[.75,20.35],[.3,21],[.04,21.9]],{n:4})});loose('#6c5a3c',PLAIN,()=>k.cone(a,b,.24,.1,19.5,20,8));t.stack(P(23.7,-15.9),1.3,.9,12,19.4)
  })
}
/** Small crosses cut into the stone under the eaves. */
const slits=(k,m,o,faces,y)=>m.loose('#2f2b28',PLAIN,()=>{for(const f of faces){const n=Math.round(f.long/1.15);for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;m.block(f,u-.06,u+.06,y-.3,y+.3,.02,-.02);m.block(f,u-.2,u+.2,y-.03,y+.1,.02,-.02)}}})

/** The gallery wing: seven arches, seven tall windows and a parapet pierced by small flowers of stone. */
function gallery(k,m,o,t){
  const {loose,block}=m,W=19.45,X=25.9,N=-15.2,S=11.2,n=7,d=(S-N)/n
  k.using(story(['Gallery wing','Galerieflügel'],['Seven flat arches open to the court, with one tall window above each of them.','Sieben flache Bögen öffnen sich zum Hof, über jedem steht ein hohes Fenster.']),()=>{
    const w=west(W,N,S),x=east(X,N,S),vs=Array.from({length:n},(_,i)=>N+(i+.5)*d)
    k.solid(box(W,N,X,S),-16,11.3,{openings:[...vs.flatMap(v=>[[w.at(w.c(v)),.12,'segment',3.05,3.15,2.7,'stone'],...t.win(w,v,4.75,1.5,3,{bars:[.36,.68],panes:0})]),...vs.flatMap(v=>[...t.win(x,v,4.75,1.4,2.8),...t.win(x,v,.9,1.1,1.9,{bars:[]})])]})
    for(const v of vs){const u=w.c(v);t.ogee(w,u,3.1,3.3,.95);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(w,u+s*1.6-.09,u+s*1.6+.09,0,2.9,.12)});o.pinnacle(...o.spot(w,u,.14,8.3),.7,.11)}
    loose(TRIM,PLAIN,()=>{for(let i=0;i<=n;i++){const u=Math.min(w.long-.15,Math.max(.15,i*d));block(w,u-.2,u+.2,0,4.4,.3);block(w,u-.12,u+.12,4.4,8,.2);o.pinnacle(...o.spot(w,u,.14,7.8),1.1,.12)}});loose('#4a4037',PLAIN,()=>{for(const i of [1,3,5,6])block(w,(i+.5)*d-.5,(i+.5)*d+.5,.12,2.4,-2.55,-2.72)})
    o.lines(w,[[4.4,.2,.18]]);t.label(w,vs,1.5,7.75,8.3);t.tracery(w,9.75,11.3,{every:.94,holes:vs.map(v=>w.c(v))});o.lines(x,[[4.2,.2,.14],[11,.3,.24]])
    k.using({ink:SLATES,kind:SLATE},()=>{const p=(u,v,y)=>at(P(u,v),y);o.up(p(W-.25,N,11.35),p(23.7,N,13.9),p(23.7,S,13.9),p(W-.25,S,11.35));o.up(p(23.7,N,13.9),p(X+.3,N,12.1),p(X+.3,S,12.1),p(23.7,S,13.9));k.solid(box(W+.4,N,X,S),11.2,11.4)});loose(LEAD,PLAIN,()=>k.beam(at(P(23.7,N),13.95),at(P(23.7,S),13.95),.3,.16))
  })
}

/** The Renaissance wing under its steep roof. */
function renaissance(k,m,o,t){
  const {loose,block}=m,W=-16.7,X=26.5,N=17.6,S=29.3,Y=11.9,A=[-11.2,-4.6,2.4,9.9,16.9],B=[-11.6,-4.8,2.6,10.2]
  k.using(story(['Renaissance wing','Renaissanceflügel'],['Fluted pilasters, dark stones laid in the frieze and dormers with twin arches mark the long wing. Little of the 16th century is left in it; much was renewed later.','Gerillte Pilaster, dunkle Steine im Fries und Gauben mit Doppelbögen prägen den langen Flügel. Aus dem 16. Jahrhundert ist wenig erhalten, vieles wurde später erneuert.']),()=>{
    const n=north(N,W,19.3),s=south(S,W,17.8),w=west(W,N,S),low=[A[0],A[1],A[3],A[4]]
    k.solid(box(W,N,X,S),-14,Y,{openings:[...low.flatMap(u=>t.win(n,u,2.5,1.75,3.5,{bars:[.33,.67],panes:0})),...A.flatMap(u=>t.win(n,u,7.8,1.6,2.1,{bars:[],panes:2})),[n.at(n.c(2.4)),1.55,'round',1.25,2.9,.4,'door'],...[...low,low[0]+1.3,low[2]+1.2,low[3]-1.3].map(u=>[n.at(n.c(u)),.15,'round',.75,.95,.3,'dark']),
      ...B.flatMap(u=>[...t.win(s,u,3.5,1.7,3.3,{bars:[.33,.67],panes:0}),...t.win(s,u,7.9,1.6,2.1,{bars:[],panes:2})])]})
    for(const f of [n,s]){o.lines(f,[[11,.12,.1],[11.55,.38,.4]]);t.inlay(f,11.3)}o.lines(n,[[1.2,.16,.1]]);loose(TRIM,PLAIN,()=>{for(const u of [A[1]-3.3,A[1]+3.4,A[2]+3.6,A[3]+3.5,W+.7]){const c=n.c(u);block(n,c-.36,c+.36,1.35,9.7,.14);block(n,c-.46,c+.46,1.35,1.8,.22);block(n,c-.44,c+.44,9.7,10.5,.26,-.1,.15);block(n,c-.52,c+.52,10.5,10.7,.3);for(const q of [-.2,0,.2])block(n,c+q-.05,c+q+.05,2,9.6,.18)}})
    // The door with its columns, gable and double stairs.
    const c=n.c(2.4);loose(TRIM,PLAIN,()=>{for(const q of [-1.15,-.85,.85,1.15])k.column(...n.at(c+q,.3),.12,1.55,4.3,{n:8});block(n,c-1.5,c+1.5,4.3,4.95,.5);m.arch(n,c,4.95,4.95-.75,1.45,.24,.42,8,31,149);for(const q of [-1.25,1.25]){block(n,c+q-.42,c+q+.42,5.3,5.5,.12);block(n,c+q-.42,c+q+.42,6.9,7.05,.12)}});loose(RED,WOOD,()=>{for(const q of [-1.25,1.25])block(n,c+q-.32,c+q+.32,5.5,6.9,.04)})
    k.solid(box(.7,15.2,4.1,N),-.3,1.5,{openings:[[north(15.2,.7,4.1).at(1.7),-.1,'round',1.1,1.4,.6,'dark']]});k.stairs([...P(-3.2,16.3),0],[...P(.75,16.3),1.5],1.9,{solidTo:-.3});k.stairs([...P(8,16.3),0],[...P(4.05,16.3),1.5],1.9,{solidTo:-.3});loose(TRIM,PLAIN,()=>{const q=(u,y)=>at(P(u,15.25),y);k.beam(q(-3.2,.6),q(.8,2.3),.25,.2);k.beam(q(8,.6),q(4,2.3),.25,.2);k.beam(q(.8,2.35),q(4,2.35),.25,.2);for(const [u,y] of [[-3.2,.7],[.8,2.4],[4,2.4],[8,.7]])k.solid(box(u-.18,15.1,u+.18,15.45),-.2,y)})
    for(const u of [-3,-2.2,-1.4,-.6,.2])k.solid(box(u,15.18,u+.12,15.32),0,.7+(u+3.2)*.42)
    // The front to the west, two storeys of great windows with a balcony between them.
    const f=west(W-.7,19.9,27);k.solid(box(W-.7,19.9,W+.5,27),-6,Y-.1,{openings:[21.75,25.15].flatMap(v=>[...t.win(f,v,3.2,2.2,3.3,{bars:[.66],panes:3}),...t.win(f,v,7.8,2.1,2.5,{bars:[.66],panes:3})])});for(const g of [w,f]){o.lines(g,[[10.6,.2,.16],[11.55,.38,.42]]);t.inlay(g,11.25)}
    loose(TRIM,PLAIN,()=>{for(const v of [20.15,23.45,26.75])for(const [a,b] of [[2.6,6.6],[7.5,10.5]])block(f,f.c(v)-.24,f.c(v)+.24,a,b,.16);for(const u of [.5,1.5,w.long-.5,w.long-1.5]){block(w,u-.32,u+.32,2.4,10,.16);block(w,u-.42,u+.42,10,10.5,.26)}block(f,.4,f.long-.4,6.8,7.1,1.3);for(const v of [20.6,23.45,26.3]){const q=f.c(v);k.beam(o.spot(f,q,0,5.9),o.spot(f,q,1.1,6.8),.3,.3)}});m.balustrade(f,.5,f.long-.5,7.1,{h:.95,step:.34,out:1.2,every:3});{const p=y=>[f.at(.5,0),f.at(.5,1.2),f.at(f.long-.5,1.2),f.at(f.long-.5,0)].map(q=>at(q,y));const q=p(7.95);k.beam(q[0],q[1],.2,.14);k.beam(q[2],q[3],.2,.14)}
    // Roof with dormers and chimneys.
    o.hip(box(W,N,X,S),P(-12.1,23.4),P(24.6,23.4),Y,18.7,{over:.45});{const [x,z]=P(-12.1,23.4);t.rod(x,18.6,z,2)}
    for(const u of A)o.lucarne(...P(u,N+.05),bear(0),Y,{w:2,h:2.4,rows:[[.45,1.5]],wide:1.15,n:2,deep:2.6,crest:1.5});for(const u of B)o.lucarne(...P(u,S-.05),bear(180),Y,{w:2,h:2.4,rows:[[.45,1.5]],wide:1.15,n:2,deep:2.6,crest:1.5});o.lucarne(...P(W-.55,23.45),bear(270),Y,{w:3.4,h:3,rows:[[.5,1.9]],wide:2.1,n:3,deep:4.5,crest:2})
    for(const [u,v,l,y] of [[-1.3,25.2,1.7,20.1],[-4.9,24.2,1.1,19.6],[4.4,24.2,1.1,19.7],[12.6,22.6,1.9,20.4],[24.8,22.7,1.2,20.6]])t.stack(P(u,v),l,1.1,15,y)
  })
}

/** The eastern end over the moat: square pavilion, round corner tower and an old wing at the edge. */
function eastEnd(k,m,o,t){
  const {loose}=m
  k.using(story(['East pavilion','Ostpavillon'],['The square pavilion joins the gallery to the Renaissance wing. An iron crest runs along its roof.','Der viereckige Pavillon verbindet die Galerie mit dem Renaissanceflügel. Ein eiserner Kamm läuft über sein Dach.']),()=>{
    const W=19.25,X=26.2,N=11.2,S=18.4,w=west(W,N,17.6),n=north(N,W,X),x=east(X,N,S);k.solid(box(W,N,X,S),-16,14.3,{openings:[1.1,5.3,10].flatMap(y=>[...t.win(w,12.5,y,.8,y>9?1.3:1.8,{n:1,bars:[],panes:3}),...t.win(w,16.4,y+(y>9?.4:1),.75,1.3,{n:1,bars:[],panes:3})])})
    slits(k,m,o,[w,n,x],13);for(const f of [w,n,x])o.lines(f,[[12.1,.22,.2],[14,.32,.32]]);o.hip(box(W,N,X,S),P(21.6,14.8),P(23.8,14.8),14.3,18.4,{over:.35});o.lucarne(...P(W+.5,14.6),bear(270),14.3,{w:1.7,h:2,rows:[[.3,1.4]],wide:1,deep:2.6,crest:1.7,n:2})
    loose('#5c6570',IRON,()=>{for(const v of [14.55,15.05])k.beam(at(P(21.4,v),18.9),at(P(24,v),18.9),.06);for(let i=0;i<7;i++)k.beam(at(P(21.4+i*.43,14.8),18.4),at(P(21.4+i*.43,14.8),18.95),.05)});for(const u of [21.4,24]){const [a,b]=P(u,14.8);t.rod(a,18.4,b,2.2)}
    const y=box(X-.2,14.4,29.6,20.5),q=north(14.4,X-.2,29.6),z=east(29.6,14.4,20.5);k.solid(y,-16,12.6,{openings:[...t.win(q,28,6,.9,1.8,{n:1,bars:[]}),...[2,6.4].flatMap(h=>t.win(z,16.8,h,1.2,2.1))]});loose('#c9ccca',CLOTH,()=>k.lid(y,12.63));for(const f of [q,z])o.lines(f,[[12.2,.35,.25]])
  })
  k.using(story(['Round east tower','Runder Ostturm'],['A round tower under a pointed roof closes the eastern end of the wing, high above the moat.','Ein runder Turm mit spitzem Dach schließt das östliche Ende des Flügels ab, hoch über dem Graben.']),()=>{
    const [x,z]=P(25.7,23.9),r=5.6,bs=[62,105,140],h=bs.flatMap(b=>{const f=side(x,z,r,bear(b),1.5);return [[7.6,1.9],[3,2.3]].flatMap(([y,a])=>t.win(f,.75,y,1.1,a,{bars:[]}))});k.solid(drum(x,z,r,bs.map(b=>[bear(b),1.5]),36),-16,12.2,{openings:h});loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.03,r+.4,11.8,12.2,36);k.cone(x,z,r+.03,r+.12,1.7,1.95,36)});o.bell(x,z,[[r+.5,12.15],[r*.8,13.7],[.05,20.4]],{n:36})
    const y=[P(17.8,29),P(25.6,29),P(25,30.8),P(20.9,35),P(17.8,35)],w=west(17.8,29,35),g=face(P(20.9,35),P(25,30.8));k.solid(y,-14,12,{openings:[...t.win(w,31.8,3.4,1.2,2.6),...t.win(w,31.8,8,1.2,1.9,{bars:[]}),...[3,7.8].flatMap(a=>t.win(g,2.9,a,1.1,2,{bars:[]}))]})
    for(const f of [w,g,face(P(17.8,35),P(20.9,35))])o.lines(f,[[11.65,.35,.3]]);k.using({ink:SLATES,kind:SLATE},()=>{const a=[P(17.4,28),P(17.4,35.3),P(21.1,35.3),P(25.5,30.9),P(25.5,28)].map(p=>at(p,11.95)),b=at(P(21.4,31.8),16),c=at(P(21.4,24.5),16);o.up(a[0],a[1],b,c);o.up(a[1],a[2],b);o.up(a[2],a[3],b);o.up(a[3],a[4],c,b);k.lid(a.map(q=>[q[0],q[2]]),11.94,[],true)});t.stack(P(22,31.6),1.3,.9,13,17.3)
  })
}

/** Long barn, a small house and the dovecotes in front of the castle. */
function outside(k,m,o,t){
  const {loose,block}=m,G=turned(0,0,146.2),g=sides(G),q=G.box,YELLOW='#e0cf9f'
  const dome=(x,z,r,y,wall,top,n)=>{k.solid(drum(x,z,r,[],28),y-2,wall,{openings:n.map(b=>[b,y+2.6,'rect',.6,1,.3,'dark'])});loose(TRIM,PLAIN,()=>k.cone(x,z,r+.05,r+.35,wall-.3,wall,28));k.using({ink:'#a49c89',kind:ASHLAR},()=>{const h=top-wall;for(let i=0;i<6;i++){const a=i/6*1.4,b=(i+1)/6*1.4;k.cone(x,z,(r+.15)*Math.cos(a),(r+.15)*Math.cos(b),wall+h*Math.sin(a),wall+h*Math.sin(b),28,{under:!i})}});k.cone(x,z,.95,.95,top-.25,top+.1,14);for(let i=0;i<6;i++)k.column(x+Math.sin(i*1.0472)*.72,z-Math.cos(i*1.0472)*.72,.13,top,top+1.5,{n:6});k.cone(x,z,.98,.98,top+1.45,top+1.7,14);k.cone(x,z,.9,.55,top+1.7,top+2.2,14);k.cone(x,z,.55,.03,top+2.2,top+2.55,14)}
  k.using({...story(['Dovecote and barn','Taubenhaus und Scheune'],['A round dovecote under a dome of stone stands at the end of the long outbuildings.','Ein rundes Taubenhaus unter einer Kuppel aus Stein steht am Ende der langen Nebengebäude.']),ink:YELLOW,kind:ASHLAR},()=>{
    dome(-5,-128.6,4.6,-.5,5.2,11.2,[250,300]);const a=-94.3,b=-9.1,N=-72.1,M=-67.2,S=-63,f=g.south(S,a,-44),h=g.south(-54.5,-44,b),c=g.south(-64.4,-106,a)
    k.solid(q(a,N,b,S),-3,7.6,{openings:[-88,-72,-56].map(u=>[f.at(f.c(u)),-.3,'round',1.4,2.8,.4,'door']).concat([-80,-64,-50].map(u=>[f.at(f.c(u)),3.4,'rect',.9,1.5,.35,'pane']))});for(let u=-92;u<-46;u+=8)block(f,f.c(u)-.5,f.c(u)+.5,-2,5.6,.9,-.1,1.7)
    o.hip(q(a,N,b,S),G.P(a,M),G.P(b+4,M),7.6,13,{gables:[1,0],over:.35});{const w=g.west(a,N,S);k.plate(w.frame(w.long/2,-.25),[[-w.long/2,7],[w.long/2,7],[w.long/2,8],[M-(N+S)/2,13.5],[-w.long/2,8]],[],.5)}
    k.solid(q(-44,-66,b,-54.5),-3,4.6,{openings:[-40,-33,-20,-13].map(u=>[h.at(h.c(u)),.3,'segment',1.5,2.6,.4,'door'])});k.using({ink:SLATES,kind:SLATE},()=>{const p=(u,v,y)=>at(G.P(u,v),y);o.up(p(-44.2,-54.1,4.5),p(b-3,-54.1,4.5),p(b-4,M,13),p(-44.2,M,13));o.up(p(b-3,-54.1,4.5),p(b+.3,-63,7.4),p(b-4,M,13))});k.plate(g.west(-44,-67.2,-54.5).frame(6.35,-.2),[[-6.35,4.4],[6.35,4.4],[-6.35,12.8]],[],.4)
    k.solid(q(-106,N,a,-64.4),-3,6.4,{openings:[-103.6,-100.2,-96.6].flatMap(u=>{const n=u===-100.2?2:1,w=n>1?1.4:.8;return [...t.win(c,u,3.9,w,2,{n,bars:[]}),...t.win(c,u,.2,w,2,{n,bars:[]})]})});o.hip(q(-106,N,a,-64.4),G.P(-106,-68.2),G.P(a,-68.2),6.4,12,{gables:[1,1],over:.3});for(const u of [-105.8,-94.5]){const w=g.west(u,N,-64.4);k.plate(w.frame(w.long/2,-.2),[[-w.long/2,6],[w.long/2,6],[0,12.3]],[],.4)}t.stack(G.P(-99.5,-68.2),1.2,1,10,13.6,G.turn);t.stack(G.P(-107,-66),1.2,1,4,13.2,G.turn)
    dome(-66,-100.7,5.5,-5,3.6,9,[200,280])
  })
}

function court(k,m){
  const {loose}=m
  loose(LAWN,CLOTH,()=>{for(const [a,c] of [[-9.6,-2.6],[8.2,15.6]])k.lid([P(a,-10.4),P(a+1.4,-12),P(c-1.4,-12),P(c,-10.4),P(c,.6),P(c-1.4,2.2),P(a+1.4,2.2),P(a,.6)],.05)});loose('#8c7a5c',PLAIN,()=>{for(const [a,c] of [[-9.6,-2.6],[8.2,15.6]])for(const u of [a,c-.12])k.solid(box(u,-10.4,u+.12,.6),-.1,.1)})
  const ball=(u,v,r)=>{const [x,z]=P(u,v);loose(k.roll()<.5?'#6f7a3e':'#5f7238',LEAVES,()=>{for(let i=0;i<5;i++){const a=-.9+i*.494,b=a+.494,c=r*.75;k.cone(x,z,Math.cos(a)*r,Math.max(.02,Math.cos(b)*r),c+Math.sin(a)*r*.85,c+Math.sin(b)*r*.85,12,{under:false})}})}
  for(const u of [-9.6,-2.4,8.3,15.7])for(const v of [-12.6,2.8])ball(u,v,1.25+k.roll()*.25);for(const v of [-7.5,-3])for(const u of [8.4,15.5])ball(u,v,.8)
  loose('#8a3b46',LEAVES,()=>{for(let i=0;i<20;i++){const u=[-3.3,8.9][i%2]+k.roll()*.6,v=-9.5+k.roll()*9.5,[x,z]=P(u,v);k.cone(x,z,.3,.12,.35,.85,5)}});loose(HEDGE,LEAVES,()=>{k.solid(box(-14.8,16.2,-4.4,17.1),-.1,1);k.solid(box(9.4,16.2,18.4,17.1),-.1,1);k.solid(E.box(-20.8,-21,-13,-20),-.1,1.4)})
}

export const castle=surveyed({
  id:'breze',name:['Château de Brézé','Schloss Brézé'],place:['Brézé, France','Brézé, Frankreich'],spot:[-0.0574,47.1745],zero:68,survey:170,office:'fr',park:90,reach:130,themes:[['4',['Middle Ages and Renaissance','Mittelalter und Renaissance']]],
  clear:clearOf([wider(EDGE,3),...BARE.slice(1),[[-34,-42],[-10,-46],[-22,-78],[-40,-74]]]),
  level:[[wider(EDGE,2),(x,z,natural)=>Math.abs(natural-floor(x,z))<1.3?natural:floor(x,z)]],
  look:{loose:true,wall:['#dccfae',6],trim:'#e0d6bd',eaves:(x,y,z)=>Math.hypot(x,z)<140?.3:0,windows:{wide:.9,high:1.6,every:8,story:4},parts:[]},
  more,
  about:['The ground, trees and outbuildings come from the laser survey of the French mapping agency, and so do the outlines of the castle and its moat and the heights of walls and roofs. Fronts, dormers, chimneys, parapets and the barn with its dovecote are drawn by hand after photographs, to about half a metre. Estimated are the fronts towards the park in the east and south and the doors in the moat. The cellars and passages under the court are not shown.','Gelände, Bäume und Nebengebäude stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse von Schloss und Graben und die Höhen der Mauern und Dächer. Fronten, Gauben, Kamine, Brüstungen und die Scheune mit dem Taubenhaus sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Fronten zum Park im Osten und Süden und die Tore im Graben. Die Keller und Gänge unter dem Hof fehlen.'],
  stages:[[2026,['Today','Heute'],['The castle on its block of rock in the dry moat.','Das Schloss auf seinem Felsblock im trockenen Graben.']]],
  mini:{view:[[4,0,4],320,26,190],foot:-6},home:[[-2,3,2],300,16,105],cover:[[2,3,0],318,18,110],
  sights:[[['Entrance front','Eingangsfront'],[-11,5,-26],335,6,54],[['Court','Hof'],[9,6,-2],240,11,40],[['Gallery','Galerie'],[17,5,-6],245,4,34],[['Renaissance wing','Renaissanceflügel'],[6,6,10],292,14,40],[['In the moat','Im Graben'],[-31,-7,-10],168,-8,24],[['From above','Von oben'],[2,0,4],330,58,150]],
  story:[['A fortified castle stood here in 1063. Around 1449 Gilles de Maillé-Brézé had it fortified again. King Charles IX and his mother Catherine de Médicis were guests in 1565.','Schon 1063 stand hier eine befestigte Burg. Um 1449 ließ Gilles de Maillé-Brézé sie neu befestigen. König Karl IX. und seine Mutter Katharina von Medici waren 1565 zu Gast.'],
    ['Little of the 16th century is left. The castle was changed in the 18th and 19th centuries; the architect René Hodé restored it in the troubadour style for the family Dreux-Brézé.','Aus dem 16. Jahrhundert ist wenig geblieben. Im 18. und 19. Jahrhundert wurde das Schloss umgebaut; der Architekt René Hodé erneuerte es im Troubadourstil für die Familie Dreux-Brézé.'],
    ['Below lies a second castle in the rock: stables, kitchens, cellars, wine presses and a room for silkworms open to a moat that is among the deepest dry ones in Europe.','Darunter liegt ein zweites Schloss im Fels: Ställe, Küchen, Keller, Kelterräume und ein Raum für Seidenraupen öffnen sich zu einem Graben, der zu den tiefsten trockenen in Europa zählt.']],
  sources:[['Regional nature park Loire-Anjou-Touraine: Brézé, booklet (French)','https://www.parc-loire-anjou-touraine.fr/sites/default/files/2020-02/livret_cp_breze.pdf'],['Pays de la Loire: Château de Brézé (French)','https://www.enpaysdelaloire.com/visites/chateaux/chateau-de-breze']]
})
