import {arc,at,CLOTH,DARK,EARTH,frame,PLAIN,PLASTER,rect,WOOD} from './kit.js'
import {props} from './props.js'
import {between,chance} from './ruin.js'
import {LOOKS,maya,outside,soft} from './maya.js'

// Uxmal, in metres around 89.7713 W, 20.3603 N, 50 m above the sea. Low hills of the Puuc begin in the south.
// Heights of the ground at the buildings: [x, z, height]. Elsewhere the satellite's heights, with some of the low forest taken off.
const KNOWN=[[38,8,.8],[70,-40,.8],[110,-20,1],[130,30,1.4],[20,40,1],[-40,-60,2],[-90,-190,3],[72,-112,1.6],[72,-175,3],[150,-110,1],[170,-60,1],[215,-60,1],[-182,-62,4.4],[-120,40,2.6],[-130,125,4],[-154,206,7],[-84,170,6],[-20,40,1.4],[150,120,1.4],[110,200,3],[60,270,6],[-10,250,8],[-84,290,8],[-160,300,10],[-218,97,5]]
const known=between(KNOWN),BOX=[-560,-560,560,560],beyond=(x,z)=>Math.max(BOX[0]-x,x-BOX[2],BOX[1]-z,z-BOX[3])
export function land(x,z,natural,year=910){
  let d=1e9;for(const [a,b] of KNOWN)d=Math.min(d,Math.hypot(a-x,b-z))
  const own=natural-5,w=soft(150,50,d),y=w?own+(known(x,z)-own)*w:own;return year<=1100?y:y+(natural-1-y)*soft(-6,40,beyond(x,z))
}
const F={
  wizard:frame(171,-59.5,278),birds:frame(118,-70,98),north:frame(82,-148.5,194.5),east:frame(108,-103,283),west:frame(28.5,-117,106),south:frame(62,-77,190.8),ball:frame(37.5,7,98),
  lord:frame(14.5,172,117.7),turtles:frame(11,87.5,203),great:frame(-84,230.5,20),doves:frame(-154.5,191.5,8),dead:frame(-182,-84,190),mirador:frame(-211.5,-68,105),stones:frame(-90.5,-191,186),round:frame(-218,97,0),old:frame(170,383,25),temple:frame(-160,295,10),group:frame(-11,-414,27)
}
const ESPLANADE=[[-2,62],[128,127],[64,254],[-62,190]]
const CLEAR=[[[22,-172],[140,-152],[205,-104],[208,-18],[70,46],[66,58],[10,48],[4,-60]],[[-10,54],[134,124],[70,260],[-50,290],[-146,264],[-128,172],[-60,150]],[[-196,76],[-106,82],[-96,176],[-112,214],[-196,204]],[[-222,-94],[-166,-94],[-160,-40],[-222,-44]],arc(-218,97,16,0,360,10),[[-108,-206],[-74,-204],[-74,-176],[-108,-178]],[[200,-40],[380,-60],[380,10],[290,10],[205,-10]]]
const clearing=(x,z)=>Math.min(...CLEAR.map(r=>outside(r,x,z)))
const HACKED=[[[30,-150],[124,-150],[206,-100],[206,-20],[110,-24],[24,-66]],[[-6,58],[132,124],[70,250],[-10,228]]],hacked=(x,z)=>Math.min(...HACKED.map(r=>outside(r,x,z)))

export function build(k,ground){
  const G=(x,z)=>ground(x,z,910),W=(x,z)=>ground(x,z,2025),m=maya(k,G),own=props(k,G),{person,tree}=own,{pyramid,stair,court,serpent,rainmask,stela,hut,palm,mound,way,tiles,loose,paint,spot,strip}=m
  const during=(span,draw)=>k.using({span},draw),story=(name,text,draw)=>k.using({item:{name,text}},draw),pale=(o,by)=>({...o,...by})
  const EARLY=[0,800],CITY=[800,1100],OLD=[0,1100],WILD=[1100,1920],RUIN=[1100,1e4],NOW=[1920,1e4]
  const cream=pale(LOOKS.cream,{body:'#eadcc0',trim:'#b8402c',comb:'#d9a184'}),today=pale(LOOKS.today,{body:'#c4b193',trim:'#bca888',comb:'#b7a283',stair:'#b9a98e',high:'#cfbd9f',skin:'#c6b394',deep:'#9a876b',floor:'#a59c80'}),lost=LOOKS.lost
  const box=(look,f,...q)=>paint(look.body,look.kind,()=>m.box(f,...q)),trim=(look,f,...q)=>paint(look.trim,look.kind,()=>m.box(f,...q))
  /** A squared spiral, the stepped fret of the Puuc. */
  function fret(f,p,u,v,s,side,w){const q=[[-.5,-.5],[.5,-.5],[.5,.5],[-.22,.5],[-.22,-.08],[.16,-.08]].map(([a,b])=>[u+side*a*s,v+b*s]);for(let i=1;i<q.length;i++)strip(f,p(...q[i-1]),p(...q[i]),w,.2)}
  /**
   * A long building of the Puuc: smooth walls below, above them a tall frieze of thousands of cut stones. art: what fills it, one letter for each part
   * from left to right: x lattice, f fret, m three masks one above the other, h a small house over a door, . plain.
   */
  function puuc(f,deep,long,y,{doors=5,backs=false,wall=3,frieze=3.4,plinth=.5,look=cream,art='xmx',worn=0,sink=1,gate=0,rooms=false,sides=true}={}){
    const y0=y+plinth,y1=y0+wall,y2=y1+frieze,gap=long/doors,holes=[],top=[look.floor,look.kind]
    for(let i=0;i<doors;i++){const b=(i-(doors-1)/2)*gap;if(Math.abs(b)<gate)continue;holes.push([at(f,deep/2,b),y0+.05,'rect',1.7,2.2,1.8,'dark']);if(backs)holes.push([at(f,-deep/2,b),y0+.05,'rect',1.7,2.2,1.8,'dark'])}
    const parts=gate?[-1,1].map(s=>[s*(long/4+gate/2),long/2-gate]):[[0,long]]
    for(const [b,l] of parts){const g=frame(...at(f,0,b),f.turn),own=holes.filter(([p])=>{const u=(p[0]-g.x)*Math.cos(g.turn/57.29578)+(p[1]-g.z)*Math.sin(g.turn/57.29578);return Math.abs(u)<l/2})
      trim(look,g,0,0,deep+1.4,l+(gate?.4:1.4),y-sink,y0,{top});paint(look.body,look.kind,()=>{k.solid(rect(g,deep,l),y0-.02,y1,{openings:own});k.solid(rect(g,deep-.2,l-.2),y1+.3,y2-.4)})}
    if(gate)box(look,f,0,0,deep-.2,gate*2+.6,y1+1.2,y2-.4)
    trim(look,f,0,0,deep+.6,long+.6,gate?y1+1.2:y1-.02,gate?y1+1.22:y1+.32);if(gate)for(const [b,l] of parts)trim(look,frame(...at(f,0,b),f.turn),0,0,deep+.6,l+.4,y1-.02,y1+.32)
    trim(look,f,0,0,deep+.7,long+.7,y2-.42,y2,{top})
    const face=(g,d,l,code)=>{const p=spot(g),n=code.length,w=l/n,h=frieze-.9,mid=y1+.4+h/2,q=(u,v)=>p(d/2+.02,u,v);[...code].forEach((c,i)=>{const b=(i-(n-1)/2)*w
      if(c==='x')loose(look.comb,PLAIN,()=>{const s=1.15,c0=Math.max(1,Math.round((w-.3)/s)),e=(w-.3)/c0;for(let j=0;j<c0;j++)for(let r=0;r<2;r++){const u=b-w/2+.15+j*e,v=y1+.42+r*h/2;strip(g,q(u,v),q(u+e,v+h/2),.17,.16);strip(g,q(u+e,v),q(u,v+h/2),.17,.16)}})
      if(c==='f')loose(look.high,PLAIN,()=>{const s=h*.92,c0=Math.max(1,Math.floor(w/(s*1.12)));for(let j=0;j<c0;j++)fret(g,q,b+(j-(c0-1)/2)*s*1.12,mid,s,j*2<c0?1:-1,.24)})
      if(c==='m')for(let r=0;r<3;r++)rainmask(g,d/2,b,y1+.36+r*h/3,Math.min(w,2.7),h/3,look)
      if(c==='h'){loose(look.trim,PLAIN,()=>{const r=q(b,0);k.quad(q(b-1.3,mid-.2),q(b+1.3,mid-.2),q(b+.3,mid+h*.45),q(b-.3,mid+h*.45));m.box(g,d/2+.04,b,.24,1.9,mid-h*.48,mid-.2)});loose('#4a2c22',DARK,()=>m.box(g,d/2+.1,b,.2,.6,mid-h*.44,mid-.3))}})}
    face(f,deep,long,art);if(backs)face(frame(f.x,f.z,f.turn+180),deep,long,art);if(sides)for(const s of [-1,1])face(frame(...at(f,0,0),f.turn+s*90),long,deep,'mxm')
    if(rooms)k.using({ink:'#e0d5bc',kind:PLASTER},()=>{for(const s of [-1,1])k.vault(frame(...at(f,s*deep*.24,0),f.turn+90),long-2,deep*.34,y0+.02,y0+wall*.75,y1+frieze*.6,{floor:[look.floor,PLASTER]})})
    return y2
  }

  /* ---- The Pyramid of the Magician ---- */
  const oval=(f,a,b,n=30)=>Array.from({length:n},(_,i)=>{const e=i/n*6.28319,c=Math.cos(e),s=Math.sin(e),q=(Math.abs(c)**2.7+Math.abs(s)**2.7)**(-1/2.7);return at(f,c*q*a,s*q*b)})
  function wizard(look,r){
    const f=F.wizard,top=[look.floor,look.kind],bodyLook=r?today:pale(cream,{body:'#c9604a'})
    paint(bodyLook.body,look.kind,()=>{k.solid(oval(f,14.6,22.6),-.6,18.6,{out:9.6,top});k.solid(oval(f,7.6,14.4),18.5,27.4,{out:4.6,top})})
    paint(look.trim,look.kind,()=>{k.solid(oval(f,15,23),18.2,18.9,{top});k.solid(oval(f,8,14.8),27,27.7,{top})})
    // West: a very steep stair between masks, over the oldest temple, up to a temple whose door is the mouth of a monster.
    stair(f,30.4,.8,15.2,18.8,9.2,{look:r?today:cream,rise:.33,back:2,sink:2});for(const s of [-1,1])for(let i=0;i<6;i++)rainmask(f,28.6-i*2.62,s*6,1.6+i*3.05,2.3,2.2,look)
    puuc(frame(...at(f,21.4,0),f.turn),5.6,22,.4,{look,doors:5,wall:2.7,frieze:2.6,art:'xmxmx',gate:0,sides:false})
    const g=frame(...at(f,11,0),f.turn);box(look,g,0,0,8.4,12.4,18.6,27.4,{top});trim(look,g,0,0,9,13,27.2,27.8,{top});loose('#241a14',DARK,()=>m.box(g,4.1,0,.4,2.3,19,22.2));for(const s of [-1,1])for(let i=0;i<4;i++)rainmask(g,4.2,s*3.9,19.4+i*1.9,2.8,1.7,look);rainmask(g,4.3,0,22.6,4.4,3.4,look)
    loose(look.high,PLAIN,()=>{for(let i=0;i<7;i++)m.box(g,4.5,-1.05+i*.35,.3,.2,22.1,22.6);for(const s of [-1,1])m.box(g,5,s*1.6,1.6,.7,18.8,19.6)})
    // Up to the topmost temple a broad stair on the east side, and two narrow ones beside the monster.
    stair(frame(f.x,f.z,f.turn+180),31,.8,8.4,27.6,12,{look:r?today:cream,rise:.36,ramps:.7,back:1.6,sink:2});for(const s of [-1,1])stair(frame(...at(f,0,s*8.4),f.turn),14.4,18.8,7.4,27.5,2.6,{look:r?today:cream,rise:.4,back:.6,sink:.5})
    puuc(frame(...at(f,0,0),f.turn),5.4,22,27.5,{look,doors:3,backs:true,wall:3.4,frieze:3.4,art:r?'x.x.x':'xfxfx',plinth:.4,sink:.2})
  }
  function rooms(){
    const f=F.wizard,room=(a,b,l,w,y,s,c)=>k.vault(frame(...at(f,a,b),f.turn+90),l,w,y,s,c,{floor:['#b5a888',PLASTER]});k.using({ink:'#e0d5bc',kind:PLASTER},()=>{room(19.9,0,7,2.1,.95,3.2,5.4);room(22.8,0,7,2,.95,3.2,5.4);room(12.4,0,7,2.5,18.9,22,26.4);room(8.6,0,8,2.3,18.9,21.4,24.4);room(5.6,0,8,2,18.9,21.4,24.4);room(-1.6,0,8,2.2,17.5,20.4,23.4);room(0,0,6,2.6,27.95,31,34.2)})
  }
  const WIZARD=[['Pyramid of the Magician','Pyramide des Zauberers'],['A legend tells of a dwarf, hatched from an egg, who built it in a single night to win a wager with the king. In truth there are five temples, set above and before each other for some three centuries. Its plan is an oval, rare among the Maya, and it is about 35 metres high.','Eine Legende erzählt von einem Zwerg, aus einem Ei geschlüpft, der sie in einer einzigen Nacht baute, um eine Wette mit dem König zu gewinnen. In Wahrheit sind es fünf Tempel, in rund drei Jahrhunderten über- und voreinander gesetzt. Ihr Grundriss ist oval, bei den Maya selten, und sie ist etwa 35 Meter hoch.']]
  during(EARLY,()=>story(['First pyramid of the Magician','Erste Pyramide des Zauberers'],['The oldest temple lies at ground level, with masks of the rain god on its front. Behind it a pyramid is already rising.','Der älteste Tempel liegt zu ebener Erde und trägt Masken des Regengottes. Dahinter wächst schon eine Pyramide.'],()=>{const f=F.wizard;paint('#c9604a',PLASTER,()=>k.solid(oval(f,8,15),-.6,17.2,{out:9,top:[cream.floor,PLASTER]}));stair(frame(f.x,f.z,f.turn+180),24.5,.8,7.6,17.2,9,{look:cream,rise:.34,ramps:.7,sink:2});puuc(frame(...at(f,0,0),f.turn+180),5,15,17.1,{doors:3,wall:2.8,frieze:2.4,art:'xmx',plinth:.3,sink:.1});puuc(frame(...at(f,21.4,0),f.turn),5.6,22,.4,{doors:5,wall:2.7,frieze:2.6,art:'xmxmx',sides:false})}))

  /* ---- The Nunnery ---- */
  function nunnery(look,r){
    const st=r?today:cream,flat=[st.floor,st.kind],base=(f,l,w,y0,y1,o=1.2)=>paint(st.body,st.kind,()=>m.box(f,0,0,l,w,y0,y1,{out:o,top:flat}))
    paint(st.body,st.kind,()=>k.solid([[32,-156],[124,-134],[104,-62],[14,-80]].reverse(),-1,5,{out:1.4,top:flat}));stair(frame(...at(F.south,0,0),F.south.turn),14.4,.9,7.2,5,30,{look:st,rise:.3,sink:2})
    puuc(F.south,8.4,84,5,{look,doors:r?16:16,backs:true,gate:2.6,wall:2.9,frieze:2.9,art:'xhxhxhxhx.xhxhxhxhx',plinth:.6});
    base(frame(...at(F.east,-.8,0),F.east.turn),15,52,4.6,7);stair(F.east,10.6,5,6.6,7,32,{look:st,rise:.3,sink:.4});puuc(F.east,10.4,48,7,{look,doors:5,art:'mxxmxxm',frieze:3.6})
    // Bars in the shape of a wedge, each with an owl's head, on the lattice of the eastern building.
    const e=spot(F.east);loose(look.high,PLAIN,()=>{for(const b of [-18,-9,9,18])for(let i=0;i<6;i++)strip(F.east,e(5.35,b-.5-i*.42,11+i*.46),e(5.35,b+.5+i*.42,11+i*.46),.2,.2)})
    base(frame(...at(F.west,-.8,0),F.west.turn),15,57,4.6,6.6);stair(F.west,10,5,6.6,6.6,36,{look:st,rise:.3,sink:.4});puuc(F.west,10.4,53,6.6,{look,doors:7,art:'mfhxfmfxhfm',frieze:3.7});const w=frame(...at(F.west,5.4,0),F.west.turn);for(const s of [-1,1])serpent(w,.1,s*20,9.4,.9,look)
    const n=F.north;base(frame(...at(n,-.4,0),n.turn),19,88,4.6,11.4,2.4);stair(n,17.6,5,9.2,11.4,26,{look:st,rise:.32,ramps:.8,sink:.4});puuc(n,9.6,81,11.4,{look,doors:11,art:'fxmxfxmxfxmxfxmxf',frieze:3.8});for(const b of r?[-21.4,-7.1,21.4]:[-21.4,-7.1,7.1,21.4]){const t=frame(...at(n,3.6,b),n.turn);box(look,t,0,0,1.6,3.4,19,r?21.6+chance(b,1)*.6:23);for(let i=0;i<(r?1:2);i++)rainmask(t,.8,0,19.2+i*1.9,3,1.8,look)}
    for(const s of [-1,1])puuc(frame(...at(n,13.6,s*(s>0?26:-0)+(s<0?-26:0)),n.turn),5,15,5,{look:r?today:cream,doors:s<0?5:4,wall:2.5,frieze:1.4,art:'.',plinth:.2,sides:false,sink:.3})
    // The jaguar altar and the column in the middle of the court.
    const c=frame(67,-109,194);box(st,c,0,0,4,4,5,5.8);loose(st.trim,PLAIN,()=>k.cone(c.x,c.z,.42,.3,5.7,8.2,9))
  }
  const NUNS=[['Nunnery Quadrangle','Nonnenviereck'],['A Spanish friar was reminded of a convent. Four long buildings with 74 rooms stand around the court, each at another height, the northern one highest. Dates painted on their vaults fall in the years 906 and 907. It was probably a palace.','Ein spanischer Mönch fühlte sich an ein Kloster erinnert. Vier lange Gebäude mit 74 Räumen stehen um den Hof, jedes auf anderer Höhe, das nördliche am höchsten. Daten an ihren Gewölben fallen in die Jahre 906 und 907. Wahrscheinlich war es ein Palast.']]

  /* ---- The House of the Governor ---- */
  function lord(look,r){
    const st=r?today:cream,flat=[st.floor,st.kind],f=F.lord,p=spot(f)
    story(['House of the Governor','Gouverneurspalast'],['Almost 100 metres long, built about 900, probably for King Chan Chaak K’ak’nal Ajaw. Some 20,000 cut stones form its frieze. It does not face the other buildings but, as many think, the place where Venus rises farthest south.','Fast 100 Meter lang, um 900 erbaut, wahrscheinlich für König Chan Chaak K’ak’nal Ajaw. Rund 20.000 behauene Steine bilden seinen Fries. Er blickt nicht zu den anderen Gebäuden, sondern, wie viele meinen, dorthin, wo die Venus am weitesten südlich aufgeht.'],()=>{
      paint(st.body,st.kind,()=>m.box(f,0,0,27,111,8,13.4,{out:1.6,top:flat}));stair(f,21.4,8.2,13.2,13.4,40,{look:st,rise:.3,sink:.5})
      const y=13.4;puuc(f,12,58,y,{look,doors:7,wall:3.4,frieze:4.4,art:'fxfxmxfxf',rooms:false,sides:false});for(const s of [-1,1]){puuc(frame(...at(f,-.6,s*41.5),f.turn),10.8,15.4,y,{look,doors:2,wall:3.4,frieze:4.4,art:'mfm'});
        // Two arched passages, later walled up, as tall as the building itself.
        const g=frame(...at(f,-1.6,s*31.4),f.turn),q=spot(g);box(look,g,0,0,8,5.4,y,y+8.2);trim(look,g,0,0,8.4,5.4,y+7.8,y+8.4);loose('#2a211a',DARK,()=>k.quad(q(4.06,-1.6,y+.4),q(4.06,1.6,y+.4),q(4.06,.2,y+7),q(4.06,-.2,y+7)))}
      // The ruler over the middle door, among bars with the heads of serpents.
      loose(look.high,PLAIN,()=>{for(let i=0;i<7;i++)strip(f,p(6.4,-3.4+i*.36,y+4.5+i*.52),p(6.4,3.4-i*.36,y+4.5+i*.52),.24,.3)});m.ruler(f,6.5,0,y+4.6,3.6,look)
      loose(look.comb,PLAIN,()=>{for(let i=0;i<28;i++){const b=(i-13.5)*2.02;strip(f,p(6.1,b,y+4.5),p(6.1,b+1,y+4.5+Math.abs(((i%7)/3)-1)*1.6+.4),.4,.2)}})
    })
    story(['Jaguar throne and leaning column','Jaguarthron und schiefe Säule'],['Two jaguars joined into one seat look north and south. A road of 18 kilometres began on this square and led to Nohpat and Kabah.','Zwei zu einem Sitz verbundene Jaguare blicken nach Norden und Süden. Auf diesem Platz begann eine 18 Kilometer lange Straße nach Nohpat und Kabah.'],()=>{
      const g=frame(66,198.5,f.turn);box(st,g,0,0,7,7,7.8,9);loose(look.skin,PLAIN,()=>{m.box(g,0,0,.7,2,9.3,9.8);for(const s of [-1,1]){m.box(g,0,s*1.1,.5,.5,9.5,10.1);m.box(g,0,s*.7,.6,.16,9,9.4)}});const c=[55,194.4];loose(st.trim,PLAIN,()=>k.beam([c[0],7.6,c[1]],[c[0]+.8,r?11.6:12,c[1]+.3],.7))})
    story(['House of the Turtles','Haus der Schildkröten'],['Named after the small stone turtles on its cornice. They belong to water and rain, for which people here prayed in the dry months.','Benannt nach den kleinen Schildkröten aus Stein auf seinem Gesims. Sie gehören zu Wasser und Regen, um den man hier in den trockenen Monaten betete.'],()=>{const g=F.turtles,q=spot(g),y=puuc(g,10.4,28,8,{look,doors:3,backs:true,wall:3,frieze:2.6,art:'.',sides:false});loose(look.comb,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<48;i++)k.beam(q(s*5.3,-13.6+i*.58,11.9),q(s*5.3,-13.6+i*.58,13.6),.3)});loose(look.high,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<8;i++)m.box(g,s*5.6,(i-3.5)*3.5,.5,.8,y-.5,y-.02)})})
  }
  const esplanade=st=>{paint(st.body,st.kind,()=>k.solid(ESPLANADE.slice().reverse(),-2,8,{out:1.2,top:[st.floor,st.kind]}));stair(frame(...at(F.lord,82,-6),F.lord.turn),4,2.4,-8,8,38,{look:st,rise:.33,ramps:.9,sink:3})}

  /* ---- The south: Great Pyramid and House of the Doves ---- */
  function great(look,r){const f=F.great,y=5;pyramid(f,{base:[-34,34,35],top:[-15,13,16],y0:y,y1:y+27,n:9,c:3,corner:'round',look:r?today:look,apron:.12,share:.6,worn:r?.5:0,sink:5});stair(f,45,y+1,13.4,y+27,14,{look:r?today:cream,rise:.34,ramps:.9,worn:r?.05:0});const g=frame(...at(f,-1,0),f.turn);if(r){puuc(g,9,24,y+27,{look:today,doors:3,wall:3,frieze:2.6,art:'mfxfm',plinth:.3,sink:.1})}else puuc(g,10,25,y+27,{look,doors:3,wall:3,frieze:3,art:'mfxfm',plinth:.3,sink:.1})}
  const PARROTS=[['Great Pyramid','Große Pyramide'],['Nine terraces, about 30 metres high, on a base of some 70 by 70 metres. Carved macaws around the temple on top belong to the sun god. Only the northern side has been rebuilt.','Neun Absätze, etwa 30 Meter hoch, auf rund 70 mal 70 Metern. Gemeißelte Aras am Tempel oben gehören zum Sonnengott. Nur die Nordseite wurde wieder aufgebaut.']]
  function doves(look,r){
    const f=F.doves,y=6.4;box(r?today:cream,f,0,0,12,70,2,y,{out:.6,top:[look.floor,look.kind]});if(r)for(const b of [-27,-18,-9,9,18,27])box(look,f,2.4,b,3,6.4,y,y+1.6+Math.abs(chance(b,1))*1.6);else puuc(frame(...at(f,2.6,0),f.turn),5,66,y,{look,doors:14,gate:2,wall:2.8,frieze:1.8,art:'.',sides:false})
    // Nine stepped gables pierced like a dovecote, on the wall in the middle.
    const g=frame(...at(f,-1.4,0),f.turn+90);paint(look.body,look.kind,()=>{for(let i=0;i<9;i++){const h=frame(...at(g,(i-4)*7.1,0),g.turn),edge=[[-3.4,y+4.4],[3.4,y+4.4]],n=6;for(let j=0;j<n;j++)edge.push([3.4-j*.52,y+5+j*.98],[3.4-(j+1)*.52+.02,y+5+j*.98]);for(let j=n-1;j>=0;j--)edge.push([-3.4+(j+1)*.52-.02,y+5+j*.98],[-3.4+j*.52,y+5+j*.98]);const holes=[];for(let j=0;j<4;j++)for(let q=0;q<5-j;q++){const u=(q-(4-j)/2)*1.05,v=y+5.1+j*1.06;holes.push([[u-.24,v],[u-.24,v+.62],[u+.24,v+.62],[u+.24,v]])}k.plate(h,edge,holes,.9)}
      for(const s of [-1,1])m.box(f,-1.4,s*17.5,1.4,30,y-.2,y+4.5)});box(look,f,-1.4,0,1.4,5.2,y+3.4,y+4.5)
  }
  const PIGEONS=[['House of the Doves','Taubenhaus'],['Nine pierced gables on the roof look like a dovecote. They carried figures in stucco. This court is older than the Nunnery.','Neun durchbrochene Giebel auf dem Dach sehen aus wie ein Taubenschlag. Sie trugen Figuren aus Stuck. Dieser Hof ist älter als das Nonnenviereck.']]
  function small(look,r){
    const st=r?today:cream;story(['Cemetery Group','Friedhofsgruppe'],['Low altars in this court are carved with skulls and crossed bones, so later people took it for a graveyard.','Niedrige Altäre in diesem Hof tragen Schädel und gekreuzte Knochen, darum hielt man ihn später für einen Friedhof.'],()=>{pyramid(F.dead,{base:[-7,7,9],top:[-4,4,6.4],y0:4,y1:8.4,n:2,c:0,corner:'plain',look:st,worn:r?.3:0});stair(F.dead,10,4.4,4,8.4,6,{look:st,rise:.32});puuc(F.dead,5.4,11,8.3,{look,doors:3,wall:2.6,frieze:1.8,art:'.',plinth:.2,sides:false});for(const [a,b] of [[18,-7],[18,1],[26,-4],[26,5]]){const g=frame(...at(F.dead,a,b),F.dead.turn),p=spot(g);box(st,g,0,0,4,4,3.6,5.2);loose(look.high,PLAIN,()=>{for(let i=0;i<4;i++)m.box(g,2.02,-1.4+i*.95,.16,.5,4.5,5)})}if(r)box(today,F.mirador,0,0,5,26,3.4,5.6);else puuc(F.mirador,5.4,26,4.4,{look,doors:7,art:'.',wall:2.6,frieze:1.6,sides:false})})
    const s=F.stones;box(st,s,0,0,17,22,1,4.2);for(let i=0;i<8;i++)stela(...at(s,(i%2)*6-3,-8+(i>>1)*5.2),s.turn+(r?chance(i,1)*20:0),2.4,{y:4.2,look:st,altar:false,lean:r?chance(i,2)*.3:0})
    paint(st.body,st.kind,()=>k.solid(arc(-218,97,9,0,360,22),3,6.6,{out:.4,top:[st.floor,st.kind]}))
  }
  const birds=(look,r)=>story(['Quadrangle of the Birds','Hof der Vögel'],['Stone birds sit on the roofs that slope here like thatch. The court lies at the foot of the pyramid.','Auf den Dächern, die hier wie aus Stroh geneigt sind, sitzen Vögel aus Stein. Der Hof liegt am Fuß der Pyramide.'],()=>{for(const [x,z,t,l,d] of [[114,-69,98,46,7],[134,-93,187,26,6],[131,-37,7,24,6]])puuc(frame(x,z,t),d,l,1,{look,doors:Math.round(l/5),wall:2.7,frieze:r?1.2:2.2,art:'.',sides:false});loose(look.high,PLAIN,()=>{const g=frame(114,-69,98);for(let i=0;i<16;i++)m.box(g,3.7,-21+i*2.8,.5,.9,r?4.7:4.9,r?5.1:5.5)})})
  const BALLS=[['Ball court','Ballspielplatz'],['A stone ring with a date of the year 905 hung on each wall. Feathered serpents ran along the benches.','An jeder Wand hing ein Steinring mit einem Datum des Jahres 905. An den Bänken liefen gefiederte Schlangen entlang.']]
  const ball=(look,r)=>story(...BALLS,()=>{for(const s of [-1,1]){const g=frame(...at(F.ball,s*11.6,0),F.ball.turn+(s>0?180:0)),p=spot(g);box(look,g,-1.6,0,11,33,-.6,4.4,{out:.2});box(look,g,5,0,2.6,33,-.6,1.4,{out:.1});trim(look,g,-1.6,0,11.2,33.2,4.3,4.8);if(!r)puuc(frame(...at(g,-3,0),g.turn),4.4,22,4.7,{look,doors:5,wall:2.4,frieze:1.4,art:'.',plinth:.2,sides:false});loose(look.high,PLAIN,()=>{for(let i=0;i<12;i++){const e=t=>p(4.5+Math.cos(t/12*6.283)*.45,0,3.4+Math.sin(t/12*6.283)*.45);k.beam(e(i),e(i+1),.3,.2)}});serpent(g,6.4,16.2,.9,.7,look)}})
  during(EARLY,()=>{for(const [x,z,t,l] of [[60,-90,190,40],[30,-120,106,34],[14,150,118,40]])puuc(frame(x,z,t),7,l,1.6+(z>100?0:0),{doors:Math.round(l/5),wall:2.7,frieze:1.8,art:'.',sides:false,sink:4})})
  during(OLD,()=>{story(...PARROTS,()=>great(pale(cream,{body:'#c9604a'}),false));story(...PIGEONS,()=>doves(cream,false));small(cream,false)})
  during(CITY,()=>{story(...WIZARD,()=>wizard(cream,false));story(...NUNS,()=>nunnery(cream,false));esplanade(cream);lord(cream,false);birds(cream,false);ball(cream,false)})
  during(RUIN,()=>{story(...WIZARD,()=>wizard(today,true));story(...NUNS,()=>nunnery(today,true));esplanade(today);lord(today,true)})
  during(NOW,()=>{birds(today,true);ball(today,true);story(...PARROTS,()=>great(today,true));story(...PIGEONS,()=>doves(today,true));small(today,true)})
  during([800,1e4],rooms)
  for(const [f,l,w,h] of [[F.old,30,34,14],[F.temple,30,52,9],[F.group,56,90,10]])during(RUIN,()=>mound(f,l/2,w/2,G(f.x,f.z)-2,h+2,{seed:h,tip:.4}))
  during(OLD,()=>{for(const [f,l,w,h] of [[F.old,30,34,14],[F.temple,30,52,8],[F.group,56,90,7]]){const y=G(f.x,f.z)-1;pyramid(f,{base:[-l/2,l/2,w/2],top:[-l*.24,l*.24,w*.34],y0:y,y1:y+h,n:h>10?5:2,c:.8,corner:'round',look:cream,sink:4});stair(f,l/2+h*.6,y+.6,l*.23,y+h,9,{look:cream,rise:.33,sink:2});puuc(frame(...at(f,-1,0),f.turn),6,w*.5,y+h,{doors:5,wall:2.7,frieze:2,art:'.',plinth:.3,sink:.1,sides:false})}})

  /* ---- Ground, people, houses ---- */
  const SQUARE=[[8,-60],[16,-82],[100,-64],[112,-44],[150,-28],[206,-26],[200,-96],[150,-104],[126,-128],[150,-20],[134,118],[4,54],[-4,20]]
  during(CITY,()=>{tiles([[0,-58],[14,-78],[102,-60],[150,-30],[134,122],[-6,56]],'#e0d4bb',.12,14,PLASTER,G,'floor');tiles([[104,-60],[108,-96],[150,-104],[208,-94],[206,-24],[150,-28]],'#ded1b6',.12,12)});during(OLD,()=>tiles([[-196,84],[-112,90],[-100,186],[-190,180]],'#ded1b6',.12,12))
  const folk=(...q)=>m.folk(person,...q),built=(x,z,d)=>clearing(x,z)<d||[F.old,F.temple,F.group].some(f=>Math.hypot(f.x-x,f.z-z)<d+34)
  during(CITY,()=>{
    const f=F.lord;for(let i=0;i<20;i++)folk(...at(f,26+i*2.2,i%2?1.2:-1.2),f.turn+180,i,i%5===0,8.05);folk(...at(f,8.4,0),f.turn,1,true,13.5);for(const b of [-3,3])folk(...at(f,8.2,b),f.turn,b,false,13.5)
    for(let i=0;i<50;i++){const x=70+chance(i,5)*76,z=20+chance(i,6)*66;if(outside([[0,-58],[102,-56],[146,-26],[130,112],[4,50]],x,z)>-4||outside(rect(F.ball,42,40),x,z)<0)continue;folk(x,z,chance(i,7)*180,i,i%9===0)}
    for(let i=0;i<34;i++)folk(...at(frame(66,-110,194),chance(i,8)*17,chance(i,9)*22),chance(i,7)*180,i,i%6===0,5.05);for(let i=0;i<8;i++)folk(...at(F.ball,chance(i,3)*4,chance(i,4)*13),chance(i,2)*180,i%2?2:4)
  })
  during(OLD,()=>{
    let n=0;for(let i=0;i<900&&n<84;i++){const x=chance(i,21)*530,z=chance(i,22)*530;if(built(x,z,26))continue;n++;const t=15+chance(i,23)*12,f=frame(x,z,t);k.using({span:n<46?OLD:CITY},()=>{[[8.5,0,180],[-8.5,0,0],[0,-9.5,90]].forEach(([u,v,s],j)=>{if(j&&chance(i+j,24)<-.2)return;const [hx,hz]=at(f,u,v);hut(hx,hz,t+s+90,7.4+chance(i,j)*1.4,4.4)});for(let j=0;j<2;j++){const e=chance(i,j+31)*3.14,r=17+j*3;palm(x+Math.cos(e)*r,z+Math.sin(e)*r,7+chance(i,j)*2)}
      // The round mouth of a cistern: Uxmal has neither river nor cenote.
      const [a,b]=at(f,5,8);loose('#d8ccb2',PLASTER,()=>k.cone(a,b,2.6,2.2,G(a,b)-.3,G(a,b)+.35,12));loose('#2a2620',DARK,()=>k.cone(a,b,.4,.4,G(a,b)+.3,G(a,b)+.4,8))})}
    for(let i=0;i<150;i++){const x=chance(i,41)*560,z=chance(i,42)*560;if(built(x,z,24))continue;tiles(rect(frame(x,z,18+chance(i,43)*20),30+chance(i,44)*8,20),['#7f8c42','#98934f','#6d7f3c','#a08d5c'][i%4],.12,12,EARTH)}
    for(let i=0,c=0;i<14000&&c<(k.trees?5000:1000);i++){const x=chance(i,51)*720,z=chance(i,52)*720;if(built(x,z,10))continue;c++;m.jungle(x,z,G(x,z)-.3,5+Math.abs(chance(i,53))*6,['#5b7737','#6a8440','#4e6b30','#7b8d48'][i%4])}
  })

  /* ---- 1841 and today ---- */
  const LOW=['#5a7636','#688340','#4d682f','#788f47','#5f7a3a'],forest={h:8.5,step:11.5,size:13,rim:60,inks:LOW}
  during(RUIN,()=>m.woods(BOX,(x,z)=>Math.min(clearing(x,z),hacked(x,z)),W,forest))
  during(WILD,()=>{
    m.woods([-240,-220,390,300],(x,z)=>Math.min(hacked(x,z),12-clearing(x,z)),W,{...forest,rim:0,count:200});for(const [f,a,b,y,h] of [[F.great,34,34,4,30],[F.dead,8,9,3,8],[F.ball,17,17,0,5],[F.doves,7,34,4,7]])mound(f,a,b,y,h,{seed:h,tip:.3})
    const w=F.wizard;for(const [a,b,y,h] of [[8,18,18.6,4],[-12,14,16,4],[-18,-6,12,4],[20,-14,9,4],[16,12,13,3],[-4,-18,18.6,5],[2,7,35,3]]){const [x,z]=at(w,a,b);tree(x,z,{y:y-.3,h,kind:'bush',ink:LOW[Math.round(h)%5]})}
    for(let i=0;i<60;i++){const [x,z]=i%2?at(F.lord,16+Math.abs(chance(i,61))*40,chance(i,62)*52):[66+chance(i,61)*28,-109+chance(i,62)*20];tree(x,z,{y:i%2?7.8:4.8,h:1.2+Math.abs(chance(i,63))*2.4,kind:'bush',ink:LOW[i%5]})}
    story(['Catherwood draws the palace','Catherwood zeichnet den Palast'],['Stephens and Catherwood came twice, in 1840 and for some weeks from November 1841. They lived in the House of the Governor until fever drove them out. The scene is invented.','Stephens und Catherwood kamen zweimal, 1840 und ab November 1841 für einige Wochen. Sie wohnten im Gouverneurspalast, bis das Fieber sie vertrieb. Die Szene ist erfunden.'],()=>{
      const f=F.lord,q=(a,b)=>at(f,a,b),y=8.1;for(const [a,b,t,c] of [[36,6,298,'#3b3a40'],[37,2,290,'#d8d2c0'],[30,-9,120,'#e2dcc8'],[42,12,60,'#cfc4a8']])person(...q(a,b),t,{y,coat:c});const [x,z]=q(34.6,6.4);loose('#6b5135',WOOD,()=>{for(const e of [0,2.1,4.2])k.beam([x,y+1.4,z],[x+Math.cos(e)*.6,y,z+Math.sin(e)*.6],.05)});loose('#efe8d8',PLAIN,()=>m.box(frame(x,z,298),0,0,.06,.8,y+1.2,y+1.75));loose('#cbb489',CLOTH,()=>k.beam([...q(8,16)].reduce((a,b)=>[a,15,b]),[...q(8,19)].reduce((a,b)=>[a,15,b]),.8,.14))
    })
  })
  during(NOW,()=>{
    for(let i=0;i<60;i++){const x=70+chance(i,91)*90,z=-10+chance(i,92)*70;if(clearing(x,z)>-5||outside(rect(F.ball,44,42),x,z)<0||outside(rect(F.wizard,70,60),x,z)<0||outside([[14,-80],[32,-156],[124,-134],[104,-62]],x,z)<3||outside(ESPLANADE,x,z)<3||x>106&&z<-30)continue;person(x,z,chance(i,93)*180,{coat:['#4d7fa8','#c94f3f','#e4e0d6','#5c8a57','#d9a53f','#3b3f49'][i%6]})}for(let i=0;i<16;i++)person(...at(frame(66,-110,194),chance(i,94)*16,chance(i,95)*20),i*50,{y:5,coat:['#4d7fa8','#c94f3f','#e4e0d6','#d9a53f'][i%4]})
    for(const l of [[[246,-20],[210,-40],[204,-14],[150,-18],[104,-40],[70,-52]],[[70,-52],[62,-30],[60,40],[40,56],[24,66]]])way(l,2.6,{lift:.14,ink:'#d6c6a6',edge:0,every:6});for(const [x,z,h] of [[130,-10,9],[0,-30,10],[90,50,9],[6,40,8],[214,-60,10],[-150,120,9],[-120,170,10]])tree(x,z,{h,kind:'round',ink:LOW[h%5]})
  })
}

export const castle={
  id:'uxmal',name:['Uxmal','Uxmal'],place:['Yucatán, Mexico','Yucatán, Mexiko'],spot:[-89.7713,20.3603],zero:50,dem:'uxmal',usual:910,seed:907,reach:170,wide:13,grid:{step:2.8,till:600},fields:.3,field:[40,0,440,440],shade:[60,20,250],farthest:1700,
  soil:{uGrass:'#77884a',uDry:'#a39a62',uSoil:'#b07a58',uRock:'#b5ab92',uTree:'#4a6430',uPath:'#d8cdb0'},sun:[232,42],air:['#5f9ede','#e4ebe8'],haze:.00013,lands:[800,1100,1920],
  stages:[
    [700,['Older city','Ältere Stadt'],['The Great Pyramid and the House of the Doves stand in the south. The Pyramid of the Magician is smaller and will be built over again and again.','Im Süden stehen die Große Pyramide und das Taubenhaus. Die Pyramide des Zauberers ist kleiner und wird noch mehrmals überbaut.']],
    [910,['Thrice built','Dreimal erbaut'],['So the name is often read. Under King Chan Chaak K’ak’nal Ajaw Uxmal rules the hills of the Puuc and gets its finest buildings. Colours are assumed after traces of paint.','So wird der Name oft gedeutet. Unter König Chan Chaak K’ak’nal Ajaw beherrscht Uxmal das Hügelland Puuc und erhält seine schönsten Bauten. Die Farben sind nach Farbresten angenommen.']],
    [1841,['Under thorns','Unter Dornen'],['Given up for centuries. The land belongs to a hacienda, and its workers have cut some of the ruins free for two travellers.','Seit Jahrhunderten verlassen. Das Land gehört zu einer Hacienda, deren Arbeiter einige Ruinen für zwei Reisende freigelegt haben.']],
    [2025,['Today','Heute'],['World Heritage since 1996. Much of it stood through the centuries, because its walls are clad with well cut stone over a core like concrete.','Seit 1996 Welterbe. Vieles überstand die Jahrhunderte, weil die Mauern gut behauene Steine über einem Kern wie aus Beton tragen.']]
  ],
  home:[[104,8,-62],206,19,200],cover:[[112,12,-72],214,17,152,910],mini:{view:[[120,10,-80],210,28,190],foot:-1},table:[90,-60,90,206],
  sights:[
    [['Pyramid of the Magician','Pyramide des Zauberers'],[167,15,-60],262,11,104,910],[['Mouth of the monster','Maul des Ungeheuers'],[158,23,-62],278,8,38,910],[['Court of the Nunnery','Hof des Nonnenvierecks'],[74,8,-118],196,17,82,910],[['House of the Governor','Gouverneurspalast'],[18,15,174],112,9,92,910],[['House of the Turtles','Haus der Schildkröten'],[11,11,88],216,14,50,910],[['Ball court','Ballspielplatz'],[37,2,8],186,22,60,910],
    [['Great Pyramid and Doves','Große Pyramide und Taubenhaus'],[-112,14,206],340,20,170,700],[['Catherwood at the palace','Catherwood vor dem Palast'],[26,13,178],108,11,70,1841],[['Magician today','Der Zauberer heute'],[168,15,-60],248,10,104,2025],[['Nunnery today','Nonnenviereck heute'],[74,8,-118],192,16,84,2025],[['From above','Von oben'],[40,0,40],205,36,430,2025]
  ],
  cuts:[[['Five temples in one','Fünf Tempel in einem'],[-.1392,.9903],-82.7,[[170,16,-60],188,6,74]]],
  story:[
    ['The Puuc, a low range of hills, has the best soil of Yucatán but no rivers and no cenotes. People lived on rain that they gathered in cisterns below their courtyards, and prayed to Chaak, the god of rain.','Der Puuc, eine niedrige Hügelkette, hat den besten Boden Yucatáns, aber weder Flüsse noch Cenotes. Man lebte vom Regen, den man in Zisternen unter den Höfen sammelte, und betete zu Chaak, dem Gott des Regens.'],
    ['The builders worked with stones cut to pattern, like a puzzle: masks, lattices and frets for the friezes were made in large numbers and then put together on the wall.','Die Baumeister arbeiteten mit vorgefertigten Steinen wie bei einem Puzzle: Masken, Gitter und Mäander für die Friese wurden in großer Zahl gehauen und dann an der Wand zusammengesetzt.'],
    ['The last dates are from about 907. Soon after, building ended. Drought may have been a cause, or war with Chichén Itzá.','Die letzten Daten stammen von etwa 907. Bald danach endete das Bauen. Dürre könnte ein Grund gewesen sein oder Krieg mit Chichén Itzá.']
  ],
  themes:[['Y',['The Maya','Die Maya']]],
  about:['Outlines and places follow OpenStreetMap. Published are the height and base of the Pyramid of the Magician, the length of the House of the Governor and the number of rooms of the Nunnery. Other heights, terraces, the order of the ornaments, the old pyramid of 700 and the rooms inside the Magician are simplified and estimated after photographs and a published section. Paint is assumed after traces of red. Heights of the ground come from a satellite and may be wrong by some metres. Houses, cisterns, people and the scene of 1841 are invented.','Umrisse und Lage folgen OpenStreetMap. Veröffentlicht sind Höhe und Grundfläche der Pyramide des Zauberers, die Länge des Gouverneurspalasts und die Zahl der Räume des Nonnenvierecks. Andere Höhen, Terrassen, die Ordnung des Schmucks, die alte Pyramide von 700 und die Räume im Zauberer sind vereinfacht und nach Fotografien und einem veröffentlichten Schnitt geschätzt. Die Bemalung ist nach Resten von Rot angenommen. Die Höhen des Bodens stammen von einem Satelliten und können um einige Meter falsch sein. Häuser, Zisternen, Menschen und die Szene von 1841 sind erfunden.'],
  sources:[['INAH: Uxmal','https://www.inah.gob.mx/zonas/110-zona-arqueologica-de-uxmal'],['Mayan.org: Uxmal','https://mayan.org/ruins/uxmal/'],['National Geographic: Stephens and Catherwood','https://www.nationalgeographic.com/history/history-magazine/article/history-maya-archaeology-stephens-catherwood'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Copernicus GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
