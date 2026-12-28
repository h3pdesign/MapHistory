import {area,ASHLAR,cutWall,at,DARK,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,rect,ROCK,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {face,facesOf,mason} from './facade.js'
import {along,beside,blend,boulder,cannon,fence,flag,hipped,relief,scarp,turf} from './bastion.js'
import {props} from './props.js'
import {pave,surveyed} from './survey.js'
import {drawTown,townOf} from './town.js'
import ground_ from './rocks/kristiansten.js'
import around from './towns/kristiansten.js'

// Kristiansten Fortress above Trondheim. Metres around 10.41058 E, 63.42689 N; level 0 is the sea, the fortress stands 58 to 68 m above it. Walls,
// ramparts and roofs were measured in the open laser survey of Norway (hoydedata.no, 25 cm), fronts were drawn after photographs.
const RING=[[-18.3,-75.2],[-14.6,-16.8],[-31.6,-6],[-9.8,20.6],[-19.6,36.1],[-2.3,38],[-8.7,62],[14.4,61.7],[20.2,69.4],[25.2,58.7],[42.6,69.4],[46.4,53.2],[58,51.8],[36.6,9.7],[58.6,-19.9],[77,-18.6],[94.8,-47.5],[55.6,-57.5],[56,-77.2],[47,-98],[28.4,-83.7],[21.2,-63.2]]
const COURT=[[27,-54],[35,-74],[43.5,-73],[42.6,-48],[76,-41],[70,-30.4],[50.6,-31.6],[42.4,-17]],LOW=[[-10,21],[7.2,24],[19.2,55]],YARD=[...COURT,[36,-22],[34,-46]],TEN=[...LOW,[14.4,61],[-8.7,61],[-2.3,38],[-19.6,36]]
const GATE=[56,-16.4],mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t))
/** The yard between the casemates lies some five metres below the ramparts and rises towards the tower. */
const floor=(x,z)=>61.2+Math.max(0,Math.min(3,(58-x)*.1))*(z>-42?1:.5)+Math.max(0,(z+32)*.17)
const wide=grow(YARD,.9),low=grow(TEN,.9),shape=(x,z,y)=>within(wide,x,z)?Math.min(y,floor(x,z)):within(low,x,z)?Math.min(y,60.5):y
const fort=relief(ground_,RING,{shape}),{high,inside}=fort,TOP=(x,z)=>{const y=high(...fort.near(x,z,-1.4)[1]);return y>64.2?mix(y-.45,66.9,.55):y-.25}
const STONE='#a09b90',GREEN='#a7a99c',GRASS=['#5f7a3e','#6d8646','#7b7d47','#9c9159'],WHITE='#efece4',ROOF='#a3563d'
const town=townOf(around),MINE=grow(RING,5),HAUB=[[125.7,44.6],[100.9,82.6],[109.7,88.6],[134.4,50.4]]
const mine=(x,z)=>within(MINE,x,z)||within(grow(HAUB,3),x,z)
const land=(x,z,natural)=>Math.hypot(x,z)<150?fort.land(x,z,natural):natural<(Math.max(Math.abs(x),Math.abs(z))>1420?14:.6)?-3:natural
const WAYS=beside([[3.4,[[46,-23],[42,-34],[36,-50],[38,-64],[39,-70]]],[3,[[40,-38],[56,-36],[70,-36]]],[2.6,[[36,-48],[28,-46],[27,-37],[14,-34],[2,-33],[-5,-24],[-8,-13],[-2,-11.5]]],[2.8,[[-5,-26],[-7.5,-40],[-7,-56],[-9,-64],[4,-62],[22,-58],[27,-50]]],[1.5,[[-13,-22],[-13.4,-62]]],[1.8,[[-8,-13],[-18,-6],[-12,8],[4,17],[10,16]]],[1.2,[[8,-14],[24,0],[33,6],[41,30],[50,49]]],[2,[[12,40],[12,56]]]])
const grass=(x,z,y,slope)=>{
  const e=Math.sin(x*127.1+z*311.7)*43758.5453,t=((Math.sin(x*.41+Math.sin(z*.27)*2)+Math.sin(z*.53+x*.17))*.25+.5)*.55+(e-Math.floor(e))*.45,way=WAYS(x,z)
  if(slope>2.2)return '#8a8474'
  const green=blend(blend(GRASS[0],GRASS[1],t),slope>.5?GRASS[3]:GRASS[2],slope>.5?.6:t*.3)
  return way<.7?blend('#a39b8b',green,(way+.2)*1.2):green
}
/* The tower: corners of its walls from the north-west against the clock, each with the height of the eaves. */
const NW=[-7.9,-7.1],SW=[-6.9,9.2],SE=[8,8.2],NE=[6.6,-8.4],WEST=77.45,EAST=79.95,KN=[-5.2,-7.35],KS=[-4.3,9.05],KINK=79,RN=[.9,-4.2],RS=[1.5,5.4],RIDGE=83.6

function build(k,ground0){
  const ground=(x,z)=>inside(x,z)?high(x,z):ground0(x,z),p=props(k,ground),{person,tree}=p,m=mason(k,{stone:STONE,trim:'#d8d4c8',roof:'#50545a'}),{block,arch,ledge}=m
  const u=(o,f)=>k.using(o,f),named=(name,text,draw)=>u({item:{name,text}},draw),ccw=r=>area(r)<0?r:[...r].reverse(),{roll}=k
  turf(k,fort,grass,{edge:.7,rim:TOP})

  named(['Ramparts and bastions','Wälle und Bastionen'],['Walls of field stones hold ramparts of earth that jut out in sharp angles, so that guns could cover every side of the hill. The first ones are of the 1680s; between 1745 and 1750 the fortress was rebuilt and made stronger on the side of the land.','Mauern aus Feldsteinen halten Erdwälle, die in spitzen Winkeln vorspringen, damit Geschütze jede Seite des Hügels decken konnten. Die ersten entstanden in den 1680er Jahren; von 1745 bis 1750 wurde die Festung umgebaut und zur Landseite hin verstärkt.'],()=>{
    const g=along(RING,...GATE);scarp(k,RING,{top:TOP,foot:(x,z,on)=>ground0(...on(2.4))-1,thick:1.6,lean:.1,gaps:[[g-3,g+3]],ink:STONE,every:3.4})
    scarp(k,LOW,{closed:false,top:(x,z,on)=>Math.max(62,high(...on(-1.8))-.1),foot:59.9,thick:1.2,lean:.08,ink:STONE})
  })
  portal(k,m,u,named)
  casemates(k,m,u,named)
  donjon(k,m,u,named)
  houses(k,m,u,named,ccw)

  named(['Saluting guns','Salutkanonen'],['Guns stand along the western parapet above the town. Salutes are still fired from the fortress on festive days.','Entlang der westlichen Brustwehr stehen Geschütze über der Stadt. An Festtagen wird von der Festung noch Salut geschossen.'],()=>{
    for(const z of [-53,-48.6,-44.3,-40,-35.8,-31.3,-27]){const y=high(-10.5,z);u({ink:'#a9a498',kind:PLASTER},()=>k.solid(rect(frame(-10.4,z,268),3.4,1.5),y-.4,y+.1,{under:false}));cannon(k,-10.5,z,y+.1,268,{ink:'#2c2e2f',long:2.9,up:.08})}
    for(const [x,z,t] of [[-.8,-67.5,12],[2,-67,12],[6,-66.4,12]])cannon(k,x,z,high(x,z),t,{ink:'#2c2e2f',long:2.6})
  })
  named(['Guns on red carriages','Geschütze auf roten Lafetten'],['Iron guns on wooden carriages of the kind used in fortresses and on ships look out from the bastions.','Eiserne Kanonen auf hölzernen Lafetten, wie sie in Festungen und auf Schiffen üblich waren, blicken von den Bastionen.'],()=>{
    for(const [x,z,t] of [[49,-88,30],[88,-47,60],[73,-23,120],[52.5,-18.5,125],[36,3,130],[52,46,110],[40,63,160],[20.5,64,190],[-26,-6,250],[-14,33,230]])cannon(k,x,z,high(x,z),t,{ink:'#a23a2b',long:2.7})
  })
  named(['Anti-aircraft position','Flakstellung'],['During the occupation from 1940 to 1945 German troops held the fortress and put anti-aircraft guns here. This position of concrete in the north-western corner is left. The fortress was also a prison and a place of execution for people of the Norwegian resistance.','Während der Besatzung von 1940 bis 1945 lag deutsches Militär in der Festung und stellte hier Flakgeschütze auf. Diese Stellung aus Beton in der Nordwestecke ist geblieben. Die Festung war auch Gefängnis und Hinrichtungsstätte für Menschen des norwegischen Widerstands.'],()=>{
    const [x,z]=[-11.6,-69.6],y=66.45,oct=(r,t=22.5)=>Array.from({length:8},(_,i)=>{const a=(t+i*45)/57.2958;return [x+Math.sin(a)*r,z-Math.cos(a)*r]})
    u({ink:'#aaa69b',kind:PLASTER},()=>{
      const o=oct(4.9),i=oct(4.4);for(let j=0;j<8;j++){if(j===3)continue;const n=(j+1)%8;k.solid([o[j],o[n],i[n],i[j]],y-1,y+1.25)}
      k.lid(oct(4.8),y+.06);k.solid(oct(1.15),y-.2,y+1.05)
      for(const a of [45,135,270]){const f=frame(x+Math.sin(a/57.3)*5,z-Math.cos(a/57.3)*5,a);k.solid(rect(f,2,2.4),y-1,y+1.45);u({ink:'#1f1e1b',kind:DARK,loose:true},()=>{const c=at(f,-1.03,0);k.box(frame(...c,a),.05,1.3,y+.3,y+1.05)})}
    });u({ink:'#6a6258',kind:IRON,loose:true},()=>{for(let i=0;i<8;i++)k.cone(x+Math.sin(i*.785)*.8,z+Math.cos(i*.785)*.8,.05,.05,y+1.05,y+1.17,6)})
  })
  flag(k,-13.6,-60,high(-13.6,-60),{high:17,wide:4.2,wind:80})

  /* Bare rock below the south-eastern corner of the tower and stones on the slope. */
  u({ink:'#77746a',kind:ROCK,loose:true},()=>{for(const [x,z,r] of [[9.4,7.5,1.5],[10,5,1.3],[8.4,9.6,1.5],[6.4,10.2,1.2],[10.6,2.4,1],[4,10.6,1],[9.8,-.5,.8],[-9,-9,.7]])for(let i=0;i<4;i++){const a=x+(roll()-.5)*2,b=z+(roll()-.5)*2;boulder(k,a,b,high(a,b)-r*.35,r*(.5+roll()*.5))}for(const [x,z] of [[18,-26],[24,-22],[9,-27],[30,-14]])boulder(k,x,z,high(x,z)-.25,.5)})
  u({ink:'#8f897b',kind:RUBBLE},()=>scarp(k,[[-12.5,-9.5],[-9,-13.6],[-2,-15.5]],{closed:false,top:(x,z,on)=>high(...on(-1))+.25,foot:(x,z,on)=>high(...on(1))-.5,thick:.6,every:1.4,ink:'#8f897b'}))
  const leaf=['#4d6833','#587239','#46602f','#607a3e'],green=()=>leaf[Math.floor(roll()*4)]
  for(const [x,z,h] of [[36,-43,8],[33,-40,6.5],[38,-39,6.5],[26,-39.5,5],[-3,-52,4.6],[-4,-48,5],[-2.5,-44,4.4],[-3.4,-39.5,4.2],[-3,-36,4]])tree(x,z,{h,kind:'round',ink:green()})
  for(const [x,z,h] of [[4,-44.5,1.6],[7,-43.5,1.8],[1,-46.5,1.6]])tree(x,z,{h,kind:'bush',ink:green()})
  // Clipped hedges around the garden.
  u({ink:'#4a6231',kind:LEAVES},()=>{const hedge=(a,b,w,h)=>{const f=face(a,b),y=Math.min(high(...a),high(...b));k.solid([f.at(0,w/2),f.at(f.long,w/2),f.at(f.long,-w/2),f.at(0,-w/2)],y-.4,y+h,{out:.12,under:false})};hedge([2,-37.8],[16,-36.4],2.1,1.9);hedge([0,-56.6],[18,-54.9],1.1,1);hedge([.6,-53.4],[9,-52.6],.9,.8);hedge([2.6,-50],[3.4,-47],.9,.8);hedge([6.6,-51],[7,-46],.9,.8)})
  fence(k,[[-15.6,-73],[-13,-24]],high,{every:3,high:1,rails:[.5,.95],thin:.03,ink:'#55524a'})
  const coats=['#b84a3a','#3f6a94','#e0d9c8','#4a4f58','#d8a94a','#6f8f7a'];for(const [x,z,t] of [[-13.2,-42,260],[-13.4,-41,250],[-8,-30,200],[-6,-29,20],[15,-33,120],[38,-46,60],[60,-37,90],[58,-36,280],[30,2,120],[-20,-4,250],[12,44,200],[90,-44,70],[1,-12.6,170],[50,48,130],[-7,-60,300]])person(x,z,t,{coat:coats[Math.floor(roll()*6)],size:.95+roll()*.08})

  named(['Trondheim','Trondheim'],['The town in the bend of the river Nidelva below the hill, with the harbour on the fjord. Streets and outlines of the houses are those of today.','Die Stadt in der Schleife des Flusses Nidelva unterhalb des Hügels, mit dem Hafen am Fjord. Straßen und Umrisse der Häuser sind die von heute.'],()=>drawTown(k,town,{y:(x,z)=>ground0(x,z),sea:0,clear:(x,z)=>mine(x,z)||Math.hypot(x+690,z)<62,ground:'#94927f',walls:['#e0dccf','#d9d2c0','#c9b27c','#a8533f','#e4e1d8','#b98268','#8f9698'],roofs:[['#7c4a3a',TILES],['#4a4a4f',SLATE],['#8a4d3a',TILES]]}))
  named(['Nidaros Cathedral','Nidarosdom'],['The green spire of the cathedral of Nidaros stands about 700 metres to the west, above the grave of Saint Olaf. It is drawn here only in its main outlines.','Der grüne Turmhelm des Nidarosdoms steht rund 700 Meter westlich über dem Grab des heiligen Olav. Er ist hier nur in seinen Hauptformen gezeichnet.'],()=>cathedral(k,u,ground0))
}

/** The gate through the curtain: a portal of dressed stone outside, a white one towards the yard. */
function portal(k,m,u,named){
  const {block,arch}=m
  named(['Main gate','Haupttor'],['The gate of the 18th century leads through the rampart into the yard. A crown and the cipher of King Frederik V stand in its gable.','Das Tor aus dem 18. Jahrhundert führt durch den Wall in den Hof. Im Giebel stehen eine Krone und das Monogramm König Friedrichs V.'],()=>{
    const f=face(RING[13],RING[14]),c=(GATE[0]-RING[13][0])*f.d[0]+(GATE[1]-RING[13][1])*f.d[1],q=f.part(c-3,c+3,.3),y=62.75,s=y+2.35,r=1.45
    u({ink:GREEN,kind:ASHLAR},()=>k.solid([q.at(0),q.at(6),q.at(6,-2.6),q.at(0,-2.6)],y-1.2,y+5.05,{openings:[[q.at(3),y,'round',r*2,2.35+r,2.5,'dark']]}))
    u({ink:'#b3b5a8',kind:PLAIN},()=>{
      for(const a of [.62,5.38]){block(q,a-.46,a+.46,y-.3,y+3.75,.16);for(let i=0;i<5;i++)block(q,a-.4,a+.4,y+.15+i*.72,y+.75+i*.72,.21);block(q,a-.56,a+.56,y+3.75,y+3.9,.24);block(q,a-.62,a+.62,y+3.9,y+4.05,.32);block(q,a-.5,a+.5,y+2.2,y+2.35,.26)}
      arch(q,3,y,s,r+.02,.4,.12,16);block(q,2.72,3.28,s+r-.05,y+4.35,.26);block(q,-.1,6.1,y+4.35,y+4.5,.16);block(q,-.2,6.2,y+4.95,y+5.12,.36);block(q,-.3,6.3,y+5.12,y+5.24,.46)
      // The gable with its raised edge.
      const p=(a,h,o)=>{const [x,z]=q.at(a,o);return [x,h,z]},g=y+5.24,t=y+7
      k.tri(p(0,g,.12),p(6,g,.12),p(3,t-.1,.12),[[0,0],[6,0],[3,1.7]]);k.tri(p(6,g,-.6),p(0,g,-.6),p(3,t,-.6),[[0,0],[6,0],[3,1.7]])
      for(const [a,b] of [[-.3,3],[6.3,3]]){k.beam(p(a,g,.1),p(b,t,.1),.75,.24);k.beam(p(a,g+.17,.18),p(b,t+.17,.18),.9,.12);k.beam(p(a,g,-.4),p(b,t,-.4),.5,.24)}
    })
    u({ink:'#c5c6ba',kind:PLAIN,loose:true},()=>{const g=y+5.4,bar=(a,b,c,d)=>{const [x,z]=q.at(a,.2),[v,w]=q.at(c,.2);k.beam([x,b,z],[v,d,w],.09)};bar(2.78,g+.62,3,g+.05);bar(3,g+.05,3.22,g+.62);bar(2.7,g+.6,2.62,g+.1);bar(2.7,g+.6,2.95,g+.6);for(const a of [-.2,-.07,.07,.2])bar(3+a*.8,g+.72,3+a*1.25,g+.98);bar(2.8,g+.72,3.2,g+.72);bar(3,g+.95,3,g+1.18)})
    u({ink:'#3f2e25',kind:WOOD,loose:true},()=>{for(const a of [1.62,4.3])block(q,a,a+.08,y,y+3,-.4,-1.7)})
    // The way in from outside.
    u({ink:'#a49d8d',kind:PAVING},()=>{const w=f.part(c-2,c+2,1.2);k.solid([w.at(0),w.at(4),w.at(4,-3.2),w.at(0,-3.2)],y-1.2,y+.02,{under:false})})
    // Towards the yard.
    const n=COURT.length,d=face(COURT[n-2],COURT[n-1]),e=(46.6-COURT[n-2][0])*d.d[0]+(-24.4-COURT[n-2][1])*d.d[1],w=d.part(e-2.5,e+2.5,.12),b=high(...w.at(2.5,1.3))
    u({ink:WHITE,kind:PLASTER},()=>{k.solid([w.at(0),w.at(5),w.at(5,-2),w.at(0,-2)],b-1,b+3.9,{openings:[[w.at(2.5),b,'round',2.7,3.3,1.9,'dark']]});const p=(a,h,o)=>{const [x,z]=w.at(a,o);return [x,h,z]};for(const o of [0,-1.2]){const t=[p(0,b+3.9,o),p(5,b+3.9,o),p(2.5,b+4.9,o)];k.polygon(o?t.reverse():t)}for(const a of [-.1,5.1])k.beam(p(a,b+3.95,-.55),p(2.5,b+4.98,-.55),1.5,.16);block(w,-.12,5.12,b+3.72,b+3.92,.12);arch(w,2.5,b,b+1.95,1.4,.2,.05,12)})
  })
}
/** Fronts of the vaulted rooms in the ramparts around the yard. */
function casemates(k,m,u,named){
  const {block}=m,n=COURT.length,top=(x,z,on)=>Math.max(65.6,Math.min(66.6,high(...on(-2.2))-.15))
  named(['Casemates','Kasematten'],['Rooms vaulted against shells lie in the ramparts around this yard. They were built in the middle of the 18th century as quarters and stores, and later served as cells. A memorial in the yard names 23 people of the resistance who were shot here in the Second World War.','In den Wällen um diesen Hof liegen Räume mit Gewölben, die Beschuss standhalten sollten. Sie entstanden Mitte des 18. Jahrhunderts als Unterkünfte und Lager und dienten später als Zellen. Im Hof nennt eine Tafel 23 Menschen des Widerstands, die hier im Zweiten Weltkrieg erschossen wurden.'],()=>{
    const s=face(COURT[n-2],COURT[n-1]),run=COURT.slice(0,-2).reduce((a,p,i)=>a+Math.hypot(COURT[i+1][0]-p[0],COURT[i+1][1]-p[1]),0),e=run+(46.6-COURT[n-2][0])*s.d[0]+(-24.4-COURT[n-2][1])*s.d[1]
    scarp(k,COURT,{closed:false,top,foot:60.4,thick:1.3,lean:.03,ink:'#a89f8d',gaps:[[e-2.5,e+2.5]]})
    // Windows and doors with white surrounds and black shutters, in groups of a door between two windows.
    const hole=(f,s,y,w,h)=>{const r=w/2+.17,q=(a,b,o)=>{const [x,z]=f.at(s+a,o);return [x,b,z]},rise=w*.16,ring=(r,h,rise)=>[[-r,0],[r,0],...[1,.5,0,-.5,-1].map(t=>[r*t,h+rise*(1-t*t)])]
      u({ink:WHITE,kind:PLAIN},()=>{k.polygon(ring(r,h+.12,rise).map(([a,b])=>q(a,y+b-(h<1.8?.14:0),.2)));block(f,s-r,s+r,y-(h<1.8?.14:0),y+h+.1,.195)})
      u({ink:'#2b2a28',kind:WOOD},()=>{k.polygon(ring(w/2,h,rise).map(([a,b])=>q(a,y+b,.235)));block(f,s-.02,s+.02,y,y+h,.26)})
      u({ink:'#4a4845',kind:IRON,loose:true},()=>{for(const t of [.2,.8])block(f,s-w/2+.04,s+w/2-.04,y+h*t,y+h*t+.06,.27)})}
    const group=(f,s,wide=2.05)=>{const [x,z]=f.at(s,1.4),y=high(x,z);hole(f,s,y+.12,1.05,2);hole(f,s-wide,y+.85,.95,1.1);hole(f,s+wide,y+.85,.95,1.1);u({ink:'#8d8676',kind:PLAIN},()=>block(f,s-.8,s+.8,y-.3,y+.12,.75))}
    const F=COURT.slice(0,-1).map((p,i)=>face(p,COURT[i+1]))
    for(const s of [6,13.4])group(F[2],s);for(const s of [20])group(F[2],s);for(const s of [5,12,19,26.5])group(F[3],s);group(F[4],6,1.9);for(const s of [4.4,14])group(F[5],s);{const f=F[1],y=high(...f.at(4,1.4));hole(f,2.6,y+.12,1,2);hole(f,5.4,y+.85,.9,1.05)}for(const s of [16.5])group(F[0],s,1.8)
    // The place of the memorial.
    const f=F[1],[x,z]=f.at(4.2,2.6),y=high(x,z);u({ink:'#8f8b80',kind:PAVING},()=>k.solid(rect(frame(x,z,f.turn),5,1.8),y-.3,y+.14,{under:false}));u({ink:'#6f6c64',kind:ROCK},()=>boulder(k,x,z-.3,y+.2,.75));u({ink:'#5b4a34',kind:IRON,loose:true},()=>k.box(frame(x,z+.45,90),.9,.05,y+.35,y+.85))
  })
}
/** The white tower. */
function donjon(k,m,u,named){
  const {block}=m,at3=([x,z],y)=>[x,y,z],RIM=[NW,SW,SE,NE],LEAN=.03
  named(['Donjon','Donjon'],['The white tower was built from 1682 to 1684 as the last refuge of the fortress, after a fire had destroyed the town in 1681. General Johan Caspar de Cicignon planned the new town and its defences with Anthony Coucheron. Behind the round-headed niches stand guns that could fire to all sides.','Der weiße Turm entstand von 1682 bis 1684 als letzter Rückzugsort der Festung, nachdem 1681 ein Brand die Stadt zerstört hatte. General Johan Caspar de Cicignon plante mit Anthony Coucheron die neue Stadt und ihre Verteidigung. Hinter den gewölbten Nischen stehen Geschütze, die nach allen Seiten feuern konnten.'],()=>{
    // Each front: its upper edge, and the niches of guns, small windows and arches [along, foot, kind, wide, high, deep].
    const niche=(s,y)=>[s,y,'segment',2.05,1.15,.95,'wall'],slit=(s,y)=>[s,y,'round',.5,1,.6,'dark'],tall=(s,y,w,h,d,b='wall')=>[s,y,'round',w,h,d,b]
    const tops=[[[0,WEST],[16.3,WEST]],[[0,WEST],[2.6,KINK],[14.9,EAST]],[[0,EAST],[16.7,EAST]],[[0,EAST],[11.8,KINK],[14.5,WEST]]]
    const open=[
      [niche(4.2,74.6),niche(8.4,74.9),niche(12.6,74.6),niche(5.2,71.4),niche(11.4,71.4),slit(2.2,72),slit(14.4,72),tall(4.4,64.7,2.1,4.7,.8),tall(11.9,64.7,2.1,4.7,.8),slit(8.2,67.4)],
      [niche(4.6,74.8),niche(10.2,76.6),niche(3.8,71.6),niche(8,73),niche(12,73.4),slit(6,69.2),slit(10,70.4)],
      [niche(5.9,76.9),niche(11,76.9),niche(3,73.7),niche(8.1,73.7),niche(12.9,73.7),slit(4.6,71),slit(8.4,71),slit(11.4,71),slit(13.8,71)],
      [niche(4.4,76.8),niche(9.1,76.6),niche(4.1,73.7),niche(8.7,73.5),slit(4.1,70.9),[9,68.75,'rect',1.25,2.2,.45,'dark']]
    ]
    RIM.forEach((a,i)=>{
      const b=RIM[(i+1)%4],f=face(a,b),L=f.long,out=v=>(80-v)*LEAN,place=(s,v)=>{const o=out(v),[x,z]=f.at(s+(s/L*2-1)*o,o);return [x,v,z]},scale=L/tops[i].at(-1)[0],line=tops[i].map(([s,y])=>[s*scale,y])
      const ring=[[0,62.5],[L,62.5],...line.reverse()]
      u({ink:WHITE,kind:PLASTER},()=>cutWall(k,ring,open[i],place,[-f.n[0],-f.n[1]]))
      // The mouth for the gun at the back of each niche, with its shutter.
      for(const [s,y,kind,w,h,d] of open[i])if(kind==='segment'){const q=(e,v,o)=>{const [x,,z]=place(s+e,y+v);return [x-f.n[0]*o,y+v,z-f.n[1]*o]},e=s<L/2?.18:-.18
        u({ink:'#1c1a18',kind:DARK},()=>k.polygon([[-.36,.02],[.36,.02],[.36,.6],[.2,.78],[-.2,.78],[-.36,.6]].map(([a,v])=>q(a+e,v,d-.04))));u({ink:'#d9d5ca',kind:PLAIN,loose:true},()=>{const r=[q(-w/2,.012,.02),q(w/2,.012,.02),q(w/2,.012,d),q(-w/2,.012,d)];k.quad(...r)});void h}
      u({ink:'#2f2b28',kind:IRON,loose:true},()=>{const n=i%2?4:5;for(let j=0;j<n;j++)for(const [v,o] of [[73.1,0],[76.3,.5]]){const s=(j+.55+o*.6)*L/(n+.3);if(open[i].some(q=>Math.abs(q[0]-s)<q[3]/2+.12&&q[1]<v+1.3&&q[1]+q[4]>v)||v+1.4>Math.min(WEST,99)&&(i===1&&s<3||i===3&&s>L-3))continue;const p=(e,h)=>{const [x,y,z]=place(s+e,h);return [x+f.n[0]*.05,y,z+f.n[1]*.05]};k.beam(p(-.05,v),p(.05,v+1.25),.07,.09)}})
    })
    // The door in the north with its landing.
    const n=face(NE,NW),q=n.part(0,n.long,.42);u({ink:'#25231f',kind:WOOD,loose:true},()=>block(q,8.4,9.62,68.75,70.95,-.3,-.5));u({ink:'#6b6761',kind:IRON,loose:true},()=>{for(const a of [8.75,9.15])for(const y of [70.1,70.45])block(q,a,a+.22,y,y+.24,-.27,-.4)})
    u({ink:'#bdb8aa',kind:ASHLAR},()=>{k.solid([q.at(5.6,1.75),q.at(10.2,1.75),q.at(10.2,-.3),q.at(5.6,-.3)],66,68.72,{under:false});k.stairs([...q.at(3.2,.95),67.6],[...q.at(5.7,.95),68.72],1.3,{solidTo:66.4})});fence(k,[q.at(5.7,1.65),q.at(10.1,1.65),q.at(10.1,.3)],()=>68.72,{every:1.5,high:1,ink:'#3b3b39'})
    // The foot of darker plaster.
    u({ink:'#cfcabc',kind:PLASTER,loose:true},()=>RIM.forEach((a,i)=>{const f=face(a,RIM[(i+1)%4]).part(-.4,face(a,RIM[(i+1)%4]).long+.4,.4),n=12;for(let j=0;j<n;j++){const s0=f.long*j/n,s1=f.long*(j+1)/n,y=high(...f.at((s0+s1)/2,.9));if(i===0&&[4.4,11.9].some(c=>s1>c-1&&s0<c+1.9)||i===3&&y<68.7&&s1>8&&s0<10.4)continue;block(f,s0,s1,y-.6,y+.45,.035+j%2*.004,-.05,.07)}}))
  })
  named(['Roof of the donjon','Dach des Donjons'],['The hipped roof is laid with square slabs of slate set on their points. It reaches lower on the side of the town.','Das Walmdach ist mit quadratischen, auf die Spitze gestellten Schieferplatten gedeckt. Zur Stadt hin reicht es tiefer hinab.'],()=>{
    const over=(q,o=.42)=>{const c=[.05,.1],l=Math.hypot(q[0]-c[0],q[1]-c[1]);return [q[0]+(q[0]-c[0])/l*o*1.35,q[1]+(q[1]-c[1])/l*o*1.35]},nw=at3(over(NW),WEST-.18),sw=at3(over(SW),WEST-.18),se=at3(over(SE),EAST-.2),ne=at3(over(NE),EAST-.2),kn=at3([KN[0],KN[1]-.5],KINK+.05),ks=at3([KS[0],KS[1]+.5],KINK+.05),rn=at3(RN,RIDGE),rs=at3(RS,RIDGE)
    const flat=(pts,along_)=>{const o=pts[0],l=Math.hypot(along_[1][0]-along_[0][0],along_[1][2]-along_[0][2]),d=[(along_[1][0]-along_[0][0])/l,(along_[1][2]-along_[0][2])/l],uv=pts.map(q=>{const a=(q[0]-o[0])*d[0]+(q[2]-o[2])*d[1],b=-(q[0]-o[0])*d[1]+(q[2]-o[2])*d[0];return [a,Math.hypot(b,q[1]-o[1])*(1)]});for(let i=1;i<pts.length-1;i++)k.tri(pts[0],pts[i],pts[i+1],[uv[0],uv[i],uv[i+1]])}
    u({ink:'#7d7f80',kind:SLATE},()=>{flat([se,ne,rn,rs],[se,ne]);flat([ne,kn,rn],[ne,kn]);flat([sw,ks,rs,se].reverse(),[se,sw]);flat([kn,ks,rs,rn],[kn,ks]);flat([nw,sw,ks,kn],[nw,sw])
      const d=.24,low=q=>[q[0],q[1]-d,q[2]];for(const [a,b] of [[nw,sw],[sw,ks],[ks,se],[se,ne],[ne,kn],[kn,nw]])k.quad(low(a),low(b),b,a);k.polygon([nw,kn,ne,se,ks,sw].map(low))
      // The raised part towards the town.
      const y=(x,o)=>RIDGE-(1-x)*.72+o,a=-3.6,b=1.1,e=-5.5,t=(x,z,o)=>[x+(z-a)*.05,y(x,o),z];k.quad(t(e,a,1.05),t(e,b,1.05),t(.6,b,.1),t(.6,a,.1));u({ink:'#4b4744',kind:WOOD},()=>{k.quad([e,78.6,a],[e+.23,78.6,b],t(e,b,1.05),t(e,a,1.05));k.polygon([t(e,b,-.4),t(.6,b,.1),t(e,b,1.05)]);k.polygon([t(.6,a,.1),t(e,a,-.4),t(e,a,1.05)])})
    })
    u({ink:'#6b6f72',kind:PLAIN,loose:true},()=>{for(const [a,b] of [[rn,rs],[rn,ne],[rs,se],[rn,kn],[rs,ks]])k.beam([a[0],a[1]+.05,a[2]],[b[0],b[1]+.05,b[2]],.28,.08)});u({ink:'#35322f',kind:PLAIN,loose:true},()=>{for(const [a,b] of [[nw,sw],[se,ne],[ne,kn],[ks,se]])k.beam([a[0],a[1]-.3,a[2]],[b[0],b[1]-.3,b[2]],.14,.16)})
    u({ink:'#8b8e90',kind:IRON},()=>k.cone(1.2,.6,.05,.02,83.5,87.5,6))
  })
}
/** Commandant's house, the small house in the yard and the magazine in the east. */
function houses(k,m,u,named,ccw){
  const {block,lights}=m,FR='#f4f1ea',win=(f,s,y,o)=>lights(f,s,y,{n:2,w:.58,h:1.45,gap:.09,kind:'rect',over:false,deep:.14,frame:[FR,.13],bars:[2,3],...o}),one=o=>({n:1,w:.9,h:1.1,bars:[3,3],...o}),boards=(f,from,to,y0,y1)=>u({ink:'#dcd9cf',kind:PLAIN,loose:true},()=>{for(let s=from;s<=to;s+=.27)block(f,s,s+.045,y0,typeof y1==='function'?y1(s):y1,.035)})
  const door=(f,s,y,ink,h=2.05,w=1)=>{u({ink,kind:WOOD,loose:true},()=>block(f,s-w/2,s+w/2,y,y+h,.05));u({ink:FR,kind:PLAIN,loose:true},()=>{block(f,s-w/2-.12,s-w/2,y,y+h+.12,.09);block(f,s+w/2,s+w/2+.12,y,y+h+.12,.09);block(f,s-w/2-.12,s+w/2+.12,y+h,y+h+.14,.1)})}
  named(['Commandant’s house','Kommandantenhaus'],['The house of the commandant from the 1770s has been a restaurant since the army left the fortress.','Das Haus des Kommandanten aus den 1770er Jahren ist seit dem Abzug des Militärs ein Restaurant.'],()=>{
    const r=[[12.2,-53.3],[10,-41],[17.6,-39.7],[19.8,-52]],f=facesOf(r),y=64.75,E=67.75,o=[...[2.3,5.4,8.6,11].flatMap(s=>win(f[0],s,y+.75)),...win(f[1],2.1,y+.75),...win(f[1],5.6,y+.75),...win(f[3],2.2,y+.75),...win(f[3],5.4,y+.75)]
    u({ink:WHITE,kind:PLASTER},()=>k.solid(r,63.8,E,{openings:o,under:false}))
    // Gables of upright boards; the ends of the ridge are cut back.
    const c=frame(14.9,-46.5,190.1),L=12.5,W=7.7,H=2.95,cut=1.15
    for(const s of [1,-1]){const g=s>0?f[1]:f[3],p=(a,h)=>{const [x,z]=g.at(a,.01);return [x,h,z]},w=g.long,e=cut/H*w/2;u({ink:WHITE,kind:PLASTER},()=>k.polygon([p(0,E),p(w,E),p(w/2+e,E+H-cut),p(w/2-e,E+H-cut)]));boards(g,.1,w-.1,E,q=>E+Math.max(.05,Math.min(H-cut,H*(1-Math.abs(q-w/2)*2/w))));u({ink:FR,kind:PLAIN,loose:true},()=>{block(g,0,w,E-.1,E+.06,.08);block(g,w/2-.6,w/2+.6,E+.4,E+1.6,.08)});u({ink:'#39444c',kind:GLASS,loose:true},()=>{for(let i=0;i<4;i++)for(let j=0;j<3;j++)block(g,w/2-.52+i*.27,w/2-.3+i*.27,E+.48+j*.37,E+.78+j*.37,.1)})}
    u({ink:ROOF,kind:TILES},()=>{const q=(a,b,h)=>{const [x,z]=at(c,a,b);return [x,h,z]},A=L/2+.35,B=W/2+.4,lo=E-.3,hi=E+H,eb=cut/H*W/2,m_=A-1.1,sl=Math.hypot(B,H+.3)
      for(const s of [1,-1]){const v=[q(-A,s*B,lo),q(A,s*B,lo),q(A,s*eb,hi-cut),q(m_,0,hi),q(-m_,0,hi),q(-A,s*eb,hi-cut)],t=[[0,0],[2*A,0],[2*A,sl*(1-eb/B)],[A+m_,sl],[A-m_,sl],[0,sl*(1-eb/B)]],go=s>0?[0,1,2,3,4,5]:[1,0,5,4,3,2];for(let i=1;i<5;i++){const w=[go[0],go[i],go[i+1]];k.tri(...w.map(j=>v[j]),w.map(j=>t[j]))}const a=[q(s*A,eb,hi-cut),q(s*A,-eb,hi-cut),q(s*m_,0,hi)];k.tri(...(s>0?a:[a[1],a[0],a[2]]),[[0,0],[2*eb,0],[eb,1.5]].map((z,i)=>s>0?z:[[2*eb,0],[0,0],[eb,1.5]][i]))}
      k.polygon([q(-A,-B,lo-.03),q(-A,B,lo-.03),q(A,B,lo-.03),q(A,-B,lo-.03)].reverse())})
    // The square wing with its bell-shaped chimney, and the low link behind it.
    const w=ccw([[24.2,-44.6],[18.9,-45.6],[17.7,-39.2],[23.1,-38.3]]),g=facesOf(w),front=g.find(e=>e.n[1]>.8),east=g.find(e=>e.n[0]>.8),z=64.7
    u({ink:WHITE,kind:PLASTER},()=>{k.solid(w,63.8,67.5,{openings:[...win(front,3.9,z+.7),...win(front,.75,z+1.1,one({w:.6,h:.9,bars:[2,2]})),...win(east,2,z+.7),...win(east,4.6,z+.7)],under:false});k.solid(ccw([[19.8,-52],[18.7,-45.5],[24.4,-44.6],[25.4,-51]]),63.8,67.35,{under:false,top:['#6b6862',PLASTER]})})
    door(front,2.25,z,'#c9c6bc');hipped(k,w,67.5,3.1,2.55,{over:.4,ink:ROOF,kind:TILES,trim:'#e9e5da'})
    const bell=(x,z,y0,y1,s)=>u({ink:WHITE,kind:PLASTER},()=>{const c=frame(x,z,10);k.box(c,1*s,1*s,y0,y1);k.box(c,1.25*s,1.25*s,y1,y1+.16);k.box(c,1.05*s,1.05*s,y1+.16,y1+.7);for(const a of [[1.05,.35],[.7,.35]])k.box(c,a[0]*s,a[0]*s,y1+.7+(a[0]<1?.18:0),y1+.7+(a[0]<1?.36:.18));u({ink:'#22201e',kind:DARK,loose:true},()=>{for(const [l,b] of [[1.07,.45],[.45,1.07]])k.box(c,l*s,b*s,y1+.26,y1+.62)})});bell(21,-42,70,71.9,1);bell(15.5,-46.3,70,72,.95);bell(14.8,-50,70,71.6,.8)
  })
  named(['Entrance to the casemates','Eingang zu den Kasematten'],['A small white wooden house stands before the way into the rooms below the rampart.','Ein kleines weißes Holzhaus steht vor dem Zugang zu den Räumen unter dem Wall.'],()=>{
    const r=[[31.4,-61.1],[29.2,-54.8],[33.4,-53.3],[35.6,-59.7]],f=facesOf(r),y=62.3;u({ink:WHITE,kind:PLAIN},()=>k.solid(r,61,64.9,{under:false}));for(const g of f)boards(g,.05,g.long-.05,y-.2,64.85)
    u({ink:'#5d5f61',kind:SLATE},()=>k.roof(frame(32.4,-57.2,199.2),6.7,4.45,64.9,2.05,{over:.3,gable:{ink:WHITE,kind:PLAIN}}));door(f[1],1.5,y,'#3a3a38',1.95,.95);for(const s of [3.3])block(f[1],s-.4,s+.4,y+.9,y+1.8,.06);for(const s of [1.8,4.7]){u({ink:'#39444c',kind:GLASS,loose:true},()=>block(f[2],s-.4,s+.4,y+.9,y+1.85,.06));u({ink:FR,kind:PLAIN,loose:true},()=>{block(f[2],s-.02,s+.02,y+.9,y+1.85,.09);block(f[2],s-.5,s+.5,y+.78,y+.9,.1);block(f[2],s-.5,s+.5,y+1.85,y+1.97,.1)})}
  })
  named(['Howitzer magazine','Haubitzmagasinet'],['The long store for howitzers was built early in the 20th century, when the fortress was no longer meant to be defended.','Das lange Lager für Haubitzen entstand Anfang des 20. Jahrhunderts, als die Festung nicht mehr verteidigt werden sollte.'],()=>{
    const f=facesOf(HAUB),y=62.6,E=66.2,g=f[0],L=g.long;u({ink:WHITE,kind:PLASTER},()=>k.solid(HAUB,61,E,{under:false}))
    const c=[(HAUB[0][0]+HAUB[2][0])/2,(HAUB[0][1]+HAUB[2][1])/2];u({ink:'#6a6e70',kind:SLATE},()=>k.roof(frame(...c,g.turn),L-.9,f[1].long,E,4.2,{over:.45}));
    for(const e of [f[1],f[3]])u({ink:WHITE,kind:PLASTER},()=>{const p=(a,h,o)=>{const [x,z]=e.at(a,o);return [x,h,z]},w=e.long;for(const o of [.05,-.55]){const q=[p(-.45,E-.5,o),p(w+.45,E-.5,o),p(w+.45,E+.25,o),p(w/2,E+4.75,o),p(-.45,E+.25,o)];k.polygon(o>0?q:q.reverse())}for(const [a,b] of [[-.45,w/2],[w+.45,w/2]])k.beam(p(a,E+.28,-.25),p(b,E+4.78,-.25),.8,.12)})
    u({ink:'#8e9a72',kind:WOOD,loose:true},()=>{for(const s of [4.5,23.4])block(g,s-1.5,s+1.5,y,y+2.75,.05);for(const s of [8.2,9.9,11.6,14.6,18.2,20.1,27.2,30.6,32.3,34])block(g,s-.68,s+.68,y+1.5,y+2.45,.05)});u({ink:'#6b6d6d',kind:PLAIN,loose:true},()=>{for(const s of [.2,17,26,L-.2])block(g,s-.05,s+.05,y,E,.12)})
  })
}
/** The cathedral far below, in its main bodies only. */
function cathedral(k,u,ground0){
  const y=ground0(-690,0),f=frame(-690,-1.5,92),g='#88a595',s='#b4b3a8',box=(a,b,l,w,h,rise,turn=0)=>{const [x,z]=at(f,a,b),q=frame(x,z,92+turn);u({ink:s,kind:ASHLAR},()=>k.box(q,l,w,y-3,y+h));u({ink:'#5e6a66',kind:SLATE},()=>k.roof(q,l,w,y+h,rise,{over:.3,gable:{ink:s,kind:ASHLAR}}))}
  box(0,0,92,11,21,8);box(-8,0,60,21,10,4);box(12,0,42,10,20,7,90);box(56,0,16,15,17,7)
  const [x,z]=at(f,12,0),c=frame(x,z,92);u({ink:s,kind:ASHLAR},()=>k.box(c,12.5,12.5,y,y+38));u({ink:g,kind:PLAIN},()=>{k.cone(x,z,7.4,1.1,y+38,y+78,8);k.cone(x,z,1.1,.05,y+78,y+92,8);for(const a of [-5.6,5.6])for(const b of [-5.6,5.6]){const [p,q]=at(c,a,b);k.cone(p,q,1.4,.05,y+38,y+50,6)}})
  for(const b of [-14,14]){const [p,q]=at(f,-41,b);u({ink:s,kind:ASHLAR},()=>k.box(frame(p,q,92),9.5,9.5,y-2,y+36));u({ink:g,kind:PLAIN},()=>k.cone(p,q,6.4,.1,y+36,y+43,4))}
}

export const castle={...surveyed({
  id:'kristiansten',name:['Kristiansten Fortress','Festung Kristiansten'],place:['Norway','Norwegen'],spot:[10.41058,63.42689],zero:0,office:'no',survey:400,seed:59,reach:150,sea:{y:0,ink:'#3b5661'},clear:(x,z)=>mine(x,z)||x>58&&x<118&&z>-40&&z<50&&Math.hypot(x-100,z+3)>14,woods:[0,.15],look:{wall:['#d8d2c4',PLASTER],parts:[]},park:110,
  soil:{uGrass:'#66803f',uDry:'#7f8a4c',uSoil:'#867d63',uRock:'#7f8a5c',uTree:'#435a31',uPath:'#a09a8d'},sun:[205,36],air:['#7fa8d2','#dde6e8'],haze:.00012,farthest:620,fields:0,
  stages:[[2025,['Today','Heute'],['The fortress above Trondheim as it is today: donjon of 1682 to 1684, ramparts and casemates rebuilt from 1745 to 1750.','Die Festung über Trondheim, wie sie heute ist: Donjon von 1682 bis 1684, Wälle und Kasematten aus dem Umbau von 1745 bis 1750.']]],
  home:[[14,66,-6],132,26,215],cover:[[6,70,-2],128,17,130],mini:{view:[[18,64,-10],140,34,260],foot:50},table:[20,-12,96,135],
  sights:[
    [['Donjon','Donjon'],[0,73,0],62,8,52],[['Door of the donjon','Tür des Donjons'],[0,71,-7],8,7,34],[['Main gate','Haupttor'],[56,65,-16],126,9,30],[['Yard of the casemates','Hof der Kasematten'],[54,63,-38],240,24,48],
    [['Commandant’s house','Kommandantenhaus'],[17,67,-46],172,12,42],[['Saluting guns','Salutkanonen'],[-11,67,-42],318,14,36],[['Anti-aircraft position','Flakstellung'],[-12,67,-69],20,30,30],[['Over the town','Über der Stadt'],[-10,66,0],96,14,150],[['From the south','Von Süden'],[14,66,20],196,20,150],[['Towards the fjord','Blick zum Fjord'],[10,66,-40],165,13,190]
  ],
  story:[
    ['In 1681 a fire destroyed Trondheim. General Johan Caspar de Cicignon planned the town anew with wide straight streets, and above it a fortress on the hill from which guns could have fired on the town. The donjon was finished in 1684, the outworks in 1691.','1681 zerstörte ein Brand Trondheim. General Johan Caspar de Cicignon plante die Stadt neu mit breiten, geraden Straßen und darüber eine Festung auf dem Hügel, von dem aus man die Stadt hätte beschießen können. Der Donjon war 1684 fertig, die Außenwerke 1691.'],
    ['In the autumn of 1718 a Swedish army under Carl Gustaf Armfeldt stood before Trondheim, but did not storm the town. After the death of Charles XII it withdrew over the mountains, where thousands of its soldiers froze to death.','Im Herbst 1718 stand ein schwedisches Heer unter Carl Gustaf Armfeldt vor Trondheim, stürmte die Stadt aber nicht. Nach dem Tod Karls XII. zog es über das Gebirge ab, wo Tausende seiner Soldaten erfroren.'],
    ['The fortress was given up in 1816 and then served as a watch post against fires. From 1941 to 1945 it was a German prison and place of execution. The last soldiers left in 2002, and since 2014 the fortress has been protected as a monument. It is a park of the town today.','1816 wurde die Festung aufgegeben und diente danach als Feuerwache. Von 1941 bis 1945 war sie deutsches Gefängnis und Hinrichtungsstätte. Die letzten Soldaten zogen 2002 ab, seit 2014 steht die Festung unter Denkmalschutz. Heute ist sie ein Park der Stadt.']
  ],
  themes:[],
  sources:[['Store norske leksikon: Kristiansten festning','https://snl.no/Kristiansten_festning'],['Forsvarsbygg: Kristiansten (PDF)','https://forsvarsbygg.no/contentassets/a261682a88064c69a79680d3bab73a8a/200622---kristiansten-norsk.pdf']],
  about:['Ramparts, walls and roofs were measured in the open laser survey of Norway, with a point every 25 cm, and the row of guns stands where the survey shows it. The fronts of the donjon, the gate, the casemates and the houses are drawn after photographs. The niches on the western and southern side of the donjon, the number of doors in the yard and the guns on the outer bastions are partly estimated. Houses and streets of the town follow OpenStreetMap, with recorded or estimated heights; their windows and colours are only a likeness.','Wälle, Mauern und Dächer sind in der offenen Laservermessung Norwegens mit einem Punkt alle 25 cm gemessen, und die Reihe der Kanonen steht dort, wo die Vermessung sie zeigt. Die Fronten des Donjons, das Tor, die Kasematten und die Häuser sind nach Fotografien gezeichnet. Die Nischen an der West- und Südseite des Donjons, die Zahl der Türen im Hof und die Geschütze auf den äußeren Bastionen sind teilweise geschätzt. Häuser und Straßen der Stadt folgen OpenStreetMap, mit erfassten oder geschätzten Höhen, Fenster und Farben sind nur ähnlich.'],
  more:(k,ground,p,data)=>{pave(data,[[64,-12],[84,-22],[104,-12],[124,40],[100,80],[86,62],[72,20]],(x,z)=>Math.hypot(x-100,z+3)<13);build(k,ground)}
}),land}
