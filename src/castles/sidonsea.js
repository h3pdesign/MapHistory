import {ASHLAR,EARTH,frame,TILES,IRON,PAVING,PLAIN,RUBBLE,WOOD,within} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,flat,round,turn} from './crusader.js'
import {drawTown,townOf} from './town.js'
import around from './towns/sidonsea.js'

// Sidon Sea Castle. Outlines from OpenStreetMap (ODbL); heights worked out from two photographs of the southern side, whose place was
// solved from the plan. Level 0 is the sill of the gate, two metres above the sea.
const SEA=-2,town=flat(townOf(around))
const ISLE=[[-44.9,10.4],[-43.1,19.5],[-37.2,22.5],[-33.7,24],[-27.4,26.8],[-23.5,27],[2.3,28.1],[28.9,26.2],[34.6,27.9],[40.4,24.8],[40.7,20.5],[38.4,17.1],[36.8,-1.7],[35.3,-8.4],[24.2,-7.5],[21.6,-23.4],[6.2,-18.3],[3.8,-26.5],[-22.3,-19.6],[-21.2,-13.4],[-34.1,-9.3],[-32.9,-5.2],[-41.3,-4.8],[-40.3,9.1]]
const COURT=[[-31,-4],[-14,-9.5],[-15.6,-16.4],[2.4,-20.8],[5.6,-12.4],[15.4,-15.6],[21,-17],[25,-5],[29.5,-1],[34,-1],[34.6,15],[29,25],[2,27],[-22,26],[-33,8]]
const COAST=[[700,700],[700,-654],[654,-599],[559,-420],[516,-280],[457,-151],[419,-92],[401,-56],[360,1],[342,18],[278,64],[255,80],[165,92],[149,84],[112,49],[81,34],[72,35],[81,118],[47,135],[43,122],[27,129],[6,130],[0,140],[-65,174],[-123,225],[-146,206],[-152,215],[-142,223],[-237,348],[-259,360],[-314,255],[-195,193],[-188,198],[-162,194],[-149,161],[-91,-27],[-112,-97],[-122,-99],[-129,10],[-133,44],[-160,110],[-182,133],[-231,159],[-251,147],[-345,182],[-352,127],[-352,120],[-377,119],[-385,221],[-406,271],[-430,410],[-430,490],[-438,540],[-434,574],[-405,660],[-405,700]]
export function land(x,z){
  if(within(COURT,x,z))return -.3
  if(within(ISLE,x,z))return -.3-1.2*Math.min(1,apart(COURT,x,z)/3.4)-(x>26&&z>0?.1:0)
  if(Math.abs(x)<700&&Math.abs(z)<700&&within(COAST,x,z))return .45
  const d=apart(ISLE,x,z),spit=Math.hypot((x-46)/14,(z-36)/9)
  return Math.max(-7,Math.min(-1.75,-1.55-d*.13+.6*Math.max(0,1-spit)))
}

export function build(k,ground){
  const SAND='#cdb083',WORN='#b89b70',PALE='#dcc79c',c=crusader(k,ground,{stone:SAND,trim:PALE,roof:'#b5a37d'}),{u,named,made,loose,block,wall,line,mass,wedges,discs,hole,R,sides,on,arches,fallen,person,tree,roll,chance}=c
  const W=turn([[-44.9,10.4],[-43.1,19.5],[-37.2,22.5],[-31.6,24.4],[-22.4,21.5],[-22.4,12.3],[-24.9,4.3],[-40.3,9.1]]),T=[-27.3,22.1,4.9]

  named(['Western tower','Westturm'],['The great tower stands on the seaward side. Its core is from the 1200s; after the crusaders left in 1291 Mamluk builders repaired it. A round stair turret rises above its southern corner.','Der große Turm steht auf der Seeseite. Sein Kern ist aus dem 13. Jahrhundert; nach dem Abzug der Kreuzfahrer 1291 besserten mamlukische Bauleute ihn aus. Ein runder Treppenturm überragt seine Südecke.'],()=>{
    const east=face([-22.4,21.5],[-22.4,12.3]),north=face([-24.9,4.3],[-40.3,9.1]),west=face([-44.9,10.4],[-43.1,19.5]),south=face([-43.1,19.5],[-37.2,22.5])
    mass(W,-3.4,11.4,{rag:.55,high:1,step:1.2,openings:[[east.at(5),5.7,'pointed',1.9,4.2,1.1,'dark'],[west.at(4.6),5.6,'pointed',1,2.2,1],[south.at(3.4),5.4,'pointed',1.2,2.6,1.1],[north.at(8),6.2,'rect',.8,1.3,1]]})
    made(()=>k.solid(round(...T,28),-3.6,14,{out:.35,openings:[[[-29.4,28],9.2,'rect',.7,1.3,1],[[-24.4,27],10.4,'slit',.16,1.5,.9],[[-31,26],3.6,'slit',.16,1.3,.9]],top:['#b5a37d',EARTH]}));made(()=>wall(round(...T,28),(x,z)=>14.5+.25*chance(x,z),{rag:.3,step:.9,inner:[round(T[0],T[1],T[2]-.9,28)],foot:13.7}))
    // Door of the lost wing: a pointed recess with a white tablet above it, marks of beams.
    wedges(east,5,5.7,1.9,4.2,{wide:.36,n:4,ink:SAND});loose('#e8e2d2',PLAIN,()=>block(east,4.7,5.5,10.5,10.95,.04));for(const [v,y] of [[1.6,4.4],[2.6,7.4],[7.2,5.2],[8,8.6]])hole(east,v,y,.35,.5);for(const [v,y] of [[2.2,8],[6.8,3]])hole(east,v,y,.12,1.3)
    wedges(west,4.6,5.6,1,2.2,{wide:.3,n:3,ink:SAND});wedges(south,3.4,5.4,1.2,2.6,{wide:.3,n:3,ink:SAND})
    // Brackets of a box that hung on the corner towards the sea.
    loose(WORN,ASHLAR,()=>{for(const [f,list] of [[west,[6.2,7.1,8]],[south,[.5,1.4,2.3]]])for(const v of list)for(let i=0;i<3;i++)block(f,v-.2,v+.2,9.6+i*.4,10+i*.4,.3*(i+1));block(west,5.9,9.1,10.8,11.6,.95);block(south,-.2,2.6,10.8,11.6,.95)})
    // Courses that the sea has eaten.
    loose('#9b835e',RUBBLE,()=>{for(const f of [west,south,face([-37.2,22.5],[-32,24.4])])block(f,0,f.long,-3,-1.1,.12)})
    u({ink:'#d2bd92',kind:ASHLAR},()=>{const t=15.5;k.vault(frame(-33.2,13.6,-72.6),12.6,8.2,.1,3,7.4,{ribs:2})})
    c.flag(-27.3,22,14,3.6,[['#c8372f',0,.26],['#eeece4',.26,.74],['#c8372f',.74,1]],[1.7,.9]);loose('#4f7a4a',PLAIN,()=>{const p=(s,v)=>[-27.3+s*.93,17.5-.9*v-s*.1,22+s*.36];for(const o of [.012,-.012]){const q=[p(.7,.66),p(1,.66),p(.85,.34)].map(([x,y,z])=>[x-o*.36,y,z+o*.93]);k.polygon(o>0?q:q.reverse())}})
  })
  named(['Northern annexe of the tower','Nördlicher Anbau des Turms'],['A lower block leans against the tower on the side of the open sea and breaks the waves.','Ein niedrigerer Bau lehnt sich zum offenen Meer hin an den Turm und bricht die Wellen.'],()=>{
    const N=turn([[-41.3,-4.8],[-40.3,9.1],[-33.8,7],[-34,-.2],[-30.4,-.4],[-30.6,-5.4]]),w=face([-41.3,-4.8],[-40.3,9.1]);mass(N,-3.4,7.4,{left:[[-41,-5,9.2],[-40,8,9.6],[-34,5,8.4],[-30.6,-5,8.6],[-30.4,-.4,8.4]],rag:.8,step:1.1,openings:[[w.at(7),2.2,'pointed',1,2,1]]});c.slits(w,-.2,[3,10.6],1.2)
  })
  named(['Gate','Tor'],['The bridge ends before this pointed gate. Its wedge stones are over a metre long. Brackets above it carried a box from which the defenders dropped stones on attackers. The wall around it has crumbled into steps.','Die Brücke endet vor diesem spitzbogigen Tor. Seine Keilsteine sind über einen Meter lang. Konsolen darüber trugen einen Erker, aus dem die Verteidiger Steine auf Angreifer warfen. Die Mauer um das Tor ist zu Stufen verfallen.'],()=>{
    const a=[-22.4,25.6],b=[0,27],d=[29.6,25],f=face(a,b),g=face(b,d),mid=[1.1,26.9],gate=face([-7.6,27.6],[8,27.2]),q=x=>x<-8.6?2.4:x<-6.4?3.9:x<-4.9?5.6:x<-2.9?7.2:x<4.6?8.1:x<5.9?6.8:x<7.2?5.6:2.7
    // Three pieces: a low wall in the west, the gate, a low wall in the east.
    made(()=>{line(a,[-7.9,26.6],2.1,(x)=>2.4+(x<-17?-.6:0),{rag:.5,step:1.1,foot:-3});line([-8,26.9],[8,26.9],2.5,q,{rag:.12,step:.4,foot:-3,windows:[[mid[0],28.2,.02,3.1,5.3,'pointed']]});line([7.9,26.6],[26,25.2],2,2.7,{rag:.3,step:1.2,foot:-3});line([26,25.3],[30.4,25],2,[[26,25,1.2],[30,25,-.2]],{rag:.3,step:.8,foot:-3.2})})
    const F=face([-8,28.15],[8,28.15]);wedges(F,9.1,.02,3.1,5.3,{wide:1.25,out:.12,n:6,legs:false,ink:'#e3d3ad'})
    loose(WORN,ASHLAR,()=>{for(const v of [5.6,7.6,10.6,12.4])for(let i=0;i<3;i++)block(F,v-.24,v+.24,6.1+i*.42,6.52+i*.42,.32*(i+1));block(F,7.3,10.8,7.5,7.9,.12)})
    made(()=>{for(const x of [-.55,1.95])k.solid(turn([[x-.42,26.3],[x+.42,26.3],[x+.42,27.5],[x-.42,27.5]]),7.6,9.35+.2*(x>0))},WORN)
    // Grille of iron.
    loose('#4a3f33',IRON,()=>{const z=26.6;for(let i=0;i<=8;i++){const x=-.4+i*.375,h=5.2-Math.abs(x-1.1)**1.7*1.15;k.beam([x,.05,z],[x,h,z],.05)}for(let i=0;i<7;i++){const y=.3+i*.62;k.beam([-.4,y,z],[2.6,y,z],.05)}})
    // Granite and marble columns from ancient Sidon lie crosswise in the walls.
    const L=face([-22.4,26.65],[-7.9,27.65]),E=face([7.9,27.6],[26,26.2]),row=(f,y,from,to,every,s)=>{const l=[];for(let v=from;v<to;v+=every*(1+.18*chance(v,y,s)))l.push([v,y+.12*chance(v,y,s+1),.23+.07*chance(y,v,s)]);discs(f,l)}
    row(L,.35,3,14,1.9,1);row(L,1.7,5,14,2.4,2);row(E,-.75,.6,17.6,1.7,3);row(E,.45,1.3,17.6,2.1,4);row(E,1.75,.8,17,2.5,5);discs(F,[[3.6,1.7,.34],[4.4,1.7,.3],[13.2,1.6,.26],[14.6,1.6,.26]])
  })
  named(['Hall','Saalbau'],['Vaulted rooms fill the eastern half of the castle. Many columns from the ancient city were laid through their thick wall like bolts, so that a battering ram could not open it. Grass grows on the vaults.','Gewölbte Räume füllen die östliche Hälfte der Burg. Viele Säulen der antiken Stadt liegen wie Riegel quer in ihrer dicken Mauer, damit ein Rammbock sie nicht aufbrechen konnte. Auf den Gewölben wächst Gras.'],()=>{
    const H=turn([[4.8,1.7],[5,8.7],[5.1,17.4],[26.1,14.9],[25.3,-.1],[10.7,1.3]]),s=face([5.1,17.4],[26.1,14.9]),w=face([4.8,1.7],[5,8.7]),n=face([25.3,-.1],[10.7,1.3]);mass(H,-2.6,5.5,{left:(x,z)=>z>13.5?6.7:x>22?6.4:x>12?6.9:6.1,rag:.45,step:1.1,thick:1,top:['#9c9a62',EARTH],openings:[[w.at(3.5),-.25,'pointed',2.4,3.4,2.4],[n.at(4),-.25,'pointed',2.6,3.6,2],[n.at(10),-.25,'pointed',2,3,2]]})
    wedges(w,3.5,-.25,2.4,3.4,{wide:.45,n:4});wedges(n,4,-.25,2.6,3.6,{wide:.45,n:4});wedges(n,10,-.25,2,3,{wide:.45,n:4})
    const list=[];for(const [y,from,every] of [[3.5,1,2.9],[4.6,1.4,2.2],[5.7,.9,2.5]])for(let v=from;v<20.5;v+=every*(1+.2*chance(v,y)))list.push([v,y+.1*chance(v,y,3),.25+.06*chance(v,y,7)]);discs(s,list)
    u({ink:'#d2bd92',kind:ASHLAR},()=>k.vault(frame(15.4,8,83.2),18.6,11,-.2,2,5,{groin:true,ribs:3}))
    // What is left of upper rooms: the arches of a lost vault on the roof.
    made(()=>line([14.4,8],[24,7],.9,[[14,8,8.6],[17,8,9.1],[20,7.6,8.8],[24,7,6.8]],{rag:.5,step:.8,foot:5,windows:[[17,7.5,5.6,2.2,2.6,'pointed'],[20.8,7.2,5.6,1.5,2,'pointed']]}),WORN,RUBBLE)
    for(let i=0;i<70;i++){const x=7+roll()*17,z=2.5+roll()*11;if(x<16&&z>8.6)continue;tree(x,z,{h:.4+roll()*.7,kind:'bush',ink:['#8d9152','#a39d61','#75824a'][i%3],y:5.5})}
  })
  named(['Mosque','Moschee'],['In Ottoman times a small mosque with a dome was built on the roof of the hall. Its prayer niche stands out over the wall as a box, between two little windows.','In osmanischer Zeit entstand auf dem Dach des Saalbaus eine kleine Moschee mit Kuppel. Ihre Gebetsnische ragt als Kasten aus der Wand, zwischen zwei kleinen Fenstern.'],()=>{
    const M=turn([[5.15,9.6],[5.2,17.5],[14.1,16.45],[13.4,8.8]]),s=face([5.2,17.5],[14.1,16.45]),e=face([14.1,16.45],[13.4,8.8]),w=face([5.15,9.6],[5.2,17.5]);made(()=>k.solid(M,5.3,11.7,{openings:[[s.at(2.75),7.3,'rect',.75,1.05,.5,'dark'],[s.at(6.2),7.3,'rect',.75,1.05,.5,'dark'],[s.at(4.6),10.4,'rect',.32,.6,.4,'dark'],[e.at(5.2),5.6,'pointed',1.1,2.1,.6,'door'],[w.at(3.4),7.4,'rect',.7,1,.5,'dark']],top:['#c4b189',PAVING]}))
    loose(PALE,PLAIN,()=>{for(const v of [2.75,6.2]){block(s,v-.55,v+.55,8.35,8.62,.05);block(s,v-.5,v+.5,7.1,7.3,.08)}for(const f of sides(M))block(f,-.04,f.long+.04,11.5,11.72,.07)})
    loose(SAND,ASHLAR,()=>{block(s,3.85,5.35,6.3,10.1,.85);block(s,4.05,5.15,5.8,6.3,.8,-.1,.1);block(s,3.95,5.25,10.1,10.4,.6,-.1,.85)})
    const [x,z]=[9.7,13.2];made(()=>{k.solid(round(x,z,2.45,16),11.6,12.1);k.sweep([[2.3,12.05],[2.3,12.7],[2.12,13.35],[1.7,13.95],[1.1,14.4],[.5,14.62],[.02,14.68]].map(([r,y])=>Array.from({length:20},(_,i)=>[x+Math.sin(i/10*Math.PI)*r,y,z+Math.cos(i/10*Math.PI)*r])))},'#c9ad82',PLAIN)
    // A stepped stump of the old wall beside it.
    made(()=>line([14.6,15.6],[17.4,15.2],1.3,[[14.6,15.6,9.4],[15.6,15.5,8.2],[17.4,15.2,6.6]],{rag:.3,step:.5,foot:4.8}))
  })
  named(['North-eastern tower','Nordostturm'],['A block with a broken top closes the court towards the north-east. It once carried the wall that faced the harbour.','Ein Bau mit abgebrochener Krone schließt den Hof nach Nordosten. An ihm setzte einst die Mauer zum Hafen an.'],()=>{
    const N=turn([[10.6,-2.1],[10.7,1.2],[22.3,.05],[22.1,-5],[24.6,-5.1],[22.2,-19.3],[18.7,-18.4],[19.4,-16.3],[16.7,-12.8],[12.3,-6.9]]),e=face([24.6,-5.1],[22.2,-19.3]);mass(N,-2.8,5.2,{left:[[24,-7,7.4],[22.4,-18,8.2],[17,-13,5.6],[12,-6,5.4],[11,0,5.7],[22,-3,6.8]],rag:.9,step:1.1,thick:1.4,top:['#a89d6d',EARTH],openings:[[e.at(6),1.4,'pointed',1,2,1.2],[[14.4,-9.8],-.25,'pointed',2,3,2.4],[[17.6,-14],-.25,'rect',1.1,2.1,2]]});c.slits(e,-.4,[2.4,10.6],1.2)
  })
  named(['Eastern battery','Ostbatterie'],['Low vaults for guns look over the old harbour. They belong to the later centuries of the castle.','Niedrige Gewölbe für Geschütze blicken über den alten Hafen. Sie gehören in die späteren Jahrhunderte der Burg.'],()=>{
    const f=face([30.4,-1.5],[30.6,15.9]);mass([[30.3,-1.5],[30.6,15.9],[35.5,15.8],[35.1,-1.6]],-2.6,2.6,{high:.7,rag:.5,top:['#a89d6d',EARTH],openings:[[f.at(3.6),-.25,'pointed',2.8,2.5,3.6],[f.at(8.7),-.25,'pointed',2.8,2.5,3.6],[f.at(13.8),-.25,'pointed',2.8,2.5,3.6]]});for(const v of [3.6,8.7,13.8])wedges(f,v,-.25,2.8,2.5,{wide:.4,n:4,legs:false})
    // The low quay that bends round the corner, with fallen columns on it.
    made(()=>{const P=[[30.4,25.2],[34.6,26.9],[38,26],[39.6,23.6],[39.4,20.6],[37.4,17],[36.6,6],[36.2,-1.6]];for(let i=1;i<P.length;i++)line(P[i-1],P[i],1.7,i>4?.3:-.5,{rag:.22,step:1.2,foot:-3.4})});discs(face([30.4,26.05],[34.4,27.7]),[[.8,-1,.26],[2,-1.1,.24],[3.2,-1,.27]]);discs(face([34.9,27.75],[38.4,26.8]),[[.8,-1.1,.25],[2.2,-1,.26]])
    for(const [x,z,t,l] of [[32,23,.3,3.2],[33.6,21.4,1.2,2.6],[35.6,23.4,.1,2.4]])loose('#97938c',PLAIN,()=>{const c=Math.cos(t)*l/2,s=Math.sin(t)*l/2,y=ground(x,z)+.32,p=[-1,1].map(e=>Array.from({length:9},(_,i)=>{const a=i/4.5*Math.PI;return [x+c*e-Math.sin(t)*Math.cos(a)*.32,y+Math.sin(a)*.32,z+s*e+Math.cos(t)*Math.cos(a)*.32]}));k.sweep(p)})
  })
  named(['Court and Ottoman rooms','Hof und osmanische Räume'],['Walls of small rooms from the Ottoman centuries stand hip-high along the court.','Mauern kleiner Räume aus den osmanischen Jahrhunderten stehen hüfthoch entlang des Hofs.'],()=>{
    c.rooms([[[[-14.4,-.9],[-19.2,.5],[-18.7,3],[-14.1,1.7]],1.5],[[[-20.9,1.1],[-24.9,2.3],[-24.9,4.3],[-20.3,3.4]],1.6],[[[-7.3,-2.9],[-13,-1.4],[-12.6,1.3],[-7,-.2]],1.4],[[[.1,-4.5],[-5.4,-3.4],[-5.3,-.6],[.3,-2]],1.3],[[[6.8,-5.6],[1.8,-4.8],[1.9,-2.4],[7.2,-2.8]],1.7]],{thick:.6,ink:WORN})
    // Room behind the gate, and the wall that ran along the sea.
    made(()=>{const r=turn([[2.7,9.4],[-12.1,13.1],[-11.4,16.2],[-8.1,14.8],[-6.3,20.3],[4.9,17]]);wall(r,[[2.7,9.4,2.8],[-12,13,1.6],[-6.3,20.3,3.2],[4.9,17,3.6]],{rag:.7,step:1,inner:[turn([[2,10.7],[-9.6,13.6],[-7,13.6],[-5.3,18.8],[3.9,16.2]])],foot:-1.6,windows:[[-1,19,-.28,1.3,2.2,'pointed'],[-4,11,-.28,1.2,1.9,'pointed']]});for(const [a,b,h] of [[[-30.6,-5],[-15.2,-9.6],1.1],[[-15.4,-10],[-16.6,-16.8],.7],[[-16.4,-16.9],[-4,-19.8],.5],[[5.6,-13.2],[14,-15.8],1.4]])line(a,b,1.6,(x,z)=>-.3+h+.4*chance(x,z,3),{rag:.4,step:1.3,foot:-2.6})},WORN,RUBBLE)
    loose('#c9b88f',PAVING,()=>k.lid(turn([[-14.8,13.7],[2.7,9.4],[2.7,4.7],[5,4.3],[4.8,1.7],[10.6,1.2],[10.6,-3],[-24.9,4.3],[-22.4,12.3]]),-.18));loose('#bfae86',PAVING,()=>k.lid(turn([[-.6,18.8],[3,18],[3,28],[-.6,28]]),-.02))
    const spots=[[-26,-9,14,5],[-6,-22,14,4],[14,-19,9,4],[29,-5,5,5],[-14,20,7,3],[18,21,9,2]];fallen(150,i=>{const s=spots[i%6];return [s[0]+(roll()-.5)*2*s[2],s[1]+(roll()-.5)*2*s[3]]},{y:(x,z)=>Math.max(ground(x,z),-1.95)});for(let i=0;i<40;i++)tree(-30+roll()*44,-9+roll()*16,{h:.3+roll()*.6,kind:'bush',ink:['#8d9152','#a39d61'][i%2]})
    // Rocks in the surf.
    for(let i=0;i<130;i++){const a=roll()*6.28,x=-2+Math.cos(a)*(42+roll()*9),z=2+Math.sin(a)*(27+roll()*8);if(within(ISLE,x,z)||z>24)continue;fallen(1,()=>[x,z],{size:[.5,1.3],inks:['#7f7256','#91825f','#6f6650'],y:-2.15})}
  })
  named(['Bridge','Brücke'],['A bridge of stone about 80 metres long joins the island to the town. Its broad piers with sloping sides stand against the waves. It was built after the time of the crusaders and later renewed; a last wooden piece could once be drawn up before the gate.','Eine rund 80 Meter lange Steinbrücke verbindet die Insel mit der Stadt. Ihre breiten Pfeiler mit schrägen Seiten halten den Wellen stand. Sie entstand nach der Zeit der Kreuzfahrer und wurde später erneuert; vor dem Tor ließ sich einst ein letztes Stück aus Holz hochziehen.'],()=>{
    const A=[1.2,31.4],B=[5.6,46.6],C=[10.6,44.8],D=[44.7,133.4],p=face(A,B),q=face(C,D),fl='#cdbb93'
    // The first piece with its broad platform, then arches to the shore.
    const block4=(ring,y,o=1.5)=>made(()=>k.solid(turn(ring),-3.4,y,{out:o,top:[fl,PAVING]}),PALE)
    block4([p.at(0,-2.1),p.at(0,4.6),p.at(8.6,4.6),p.at(8.6,-2.1)].map(x=>x),-.12,1.7);made(()=>k.solid(turn([p.at(8.4,-2),p.at(8.4,2),p.at(p.long+1,2),p.at(p.long+1,-2)]),-3.4,-.1,{top:[fl,PAVING]}));block4([[1.2,47.4],[9.6,43.6],[14.4,50.4],[8.8,54.4]],-.06,1.2)
    arches(q,4.1,-3.6,-.06,.8,{span:5.4,pier:4.4,crown:.75,from:7})
    // Cutwaters against the swell from the west, and smaller ones in the lee.
    made(()=>{const n=Math.round((q.long-7-4.4)/9.8),s=(q.long-7-4.4*(n+1))/n;for(let i=0;i<=n;i++){const v=7+i*(s+4.4),y=-.5+.86*v/q.long;for(const [e,o] of [[1,3.2],[-1,2]])k.sweep([[[v+.2,e*2],[v+4.2,e*2],[v+3.2,e*(2+o)],[v+1.2,e*(2+o)]].map(([a,b])=>on(q,a,-3.6,b)),[[v+.2,e*2],[v+4.2,e*2],[v+3.6,e*2.25],[v+.8,e*2.25]].map(([a,b])=>on(q,a,y,b))])}},PALE)
    // Paving and low kerbs.
    loose(fl,PAVING,()=>{const y=v=>-.05+.86*v/q.long,n=14;for(let i=0;i<n;i++){const a=i*q.long/n,b=(i+1)*q.long/n;k.quad(on(q,a,y(a),1.75),on(q,b,y(b),1.75),on(q,b,y(b),-1.75),on(q,a,y(a),-1.75))}})
    made(()=>{const go=(f,o,from,to,h0,h1)=>{for(let v=from;v<to-.2;v+=1.15){const h=h0+(h1-h0)*v/f.long;k.solid(R(f,v+.02,Math.min(to,v+1.13),o-.22,o+.22),h-.6,h+.34+.1*chance(v,o))}};go(p,1.95,0,p.long-1,-.1,-.08);go(p,-1.95,0,p.long+.6,-.1,-.08);go(q,2,9,q.long,-.06,.8);go(q,-2,0,q.long,-.06,.8)},WORN,PLAIN)
    // The footbridge of steel before the gate and an old gun.
    loose('#7d7a72',IRON,()=>{k.quad([-.2,.02,31.8],[2.6,.02,31.8],[2.4,.12,28],[-.2,.12,28]);for(const x of [-.2,2.5]){k.beam([x,1.05,31.8],[x,1.15,28],.05);k.beam([x,.6,31.8],[x,.7,28],.04);for(let i=0;i<5;i++)k.beam([x,-.1,31.8-i*.95],[x,1.1,31.8-i*.95],.05)}});made(()=>k.solid(turn([[-.4,28],[2.7,28],[2.7,31.6],[-.4,31.6]]),-.35,-.02),'#8d8576',PLAIN)
    loose('#5a3a2b',IRON,()=>k.sweep([[0,.2],[.3,.24],[2.6,.17],[2.7,.2]].map(([d,r])=>Array.from({length:9},(_,i)=>{const a=i/4.5*Math.PI,[x,z]=p.at(.6,-2.6-d);return [x+p.d[0]*Math.cos(a)*r,.16+Math.sin(a)*r,z+p.d[1]*Math.cos(a)*r]}))))
    for(let i=0;i<9;i++){const v=8+roll()*74,[x,z]=q.at(v,(roll()-.5)*2.4);person(x,z,roll()*360,{y:-.05+.86*v/q.long,coat:['#c9824a','#3f5a78','#e3ddd0','#a44b3c'][i%4]})}
  })
  for(let i=0;i<9;i++)person(-12+roll()*16,4+roll()*6,roll()*360,{y:-.18,coat:['#c9824a','#3f5a78','#e3ddd0','#54603f'][i%4]})
  for(const [x,z,t] of [[62,96,20],[-34,96,80],[-58,128,60],[-20,118,300]])c.boat(x,z,SEA,t)
  drawTown(k,town,{y:.8,sea:SEA,tree,trees:300,ground:'#b0a48e',quay:'#a39680',walls:['#dccfb2','#cdb994','#e2dbca','#d3c09a','#c9b08a','#e0d3b8'],roofs:[['#c4b698',PLAIN],['#b3a588',PLAIN],['#a4583f',TILES]],flat:[['#c4b698',PLAIN],['#b0a283',PLAIN],['#cdc1a6',PLAIN]]})
}

export const castle={
  id:'sidonsea',name:['Sidon Sea Castle','Seeburg von Sidon'],place:['Sidon, Lebanon','Sidon, Libanon'],spot:[35.371,33.5672],zero:2,dem:'sidonsea',usual:2026,seed:29,reach:300,
  soil:{uGrass:'#a89f78',uDry:'#b9a97f',uSoil:'#b3a07b',uRock:'#8f8264',uTree:'#76824f'},sun:[232,40],air:['#5f9bd6','#e6e8e4'],haze:.00012,sea:{y:SEA,ink:'#3b6c7c'},
  stages:[[2026,['Today','Heute'],['The ruin of today, after photographs from 2005 to 2015.','Die Ruine von heute, nach Fotografien von 2005 bis 2015.']]],
  home:[[-4,4,14],162,12,78],cover:[[-5,4.5,16],166,11,66],mini:{view:[[-4,3,12],160,24,92],foot:-6},table:[-1,9,49,160],
  sights:[
    [['From the bridge','Von der Brücke'],[-3,4.4,20],166,4,48],[['Gate','Tor'],[1.1,4,27],176,6,17],[['Western tower','Westturm'],[-32,6.5,14],206,8,40],[['Mosque','Moschee'],[9.4,8.6,15],168,10,20],[['Columns in the wall','Säulen in der Mauer'],[18,2.4,22],170,8,19],[['Court','Hof'],[-4,1.6,6],320,30,40],[['From the sea','Vom Meer'],[-4,4,4],330,14,86],[['Town and castle','Stadt und Burg'],[0,2,60],350,20,230]
  ],
  cuts:[[['Through tower and hall','Durch Turm und Saalbau'],[0,1],12.6,[[-8,3,12],178,10,62]]],
  story:[['Crusaders began the castle in the winter of 1227 to 1228, while they waited for Emperor Frederick II. They chose a rock in the sea before the harbour of Sidon. In 1260 the Templars bought town and castle from the lord of Sidon. After the fall of Acre in 1291 they sailed away without a fight, and the Mamluks pulled much of it down. Later it was repaired to guard the harbour, and in Ottoman times a small mosque was set on its roof.','Im Winter 1227 auf 1228 begannen Kreuzfahrer die Burg, während sie auf Kaiser Friedrich II. warteten. Sie wählten einen Felsen im Meer vor dem Hafen von Sidon. 1260 kauften die Templer Stadt und Burg vom Herrn von Sidon. Nach dem Fall von Akkon 1291 segelten sie kampflos fort, und die Mamluken rissen vieles ab. Später wurde die Burg zum Schutz des Hafens ausgebessert, und in osmanischer Zeit kam eine kleine Moschee auf ihr Dach.']],
  themes:[['k',['Crusades','Kreuzzüge']],['é',['Knights Templar','Tempelritter']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The model shows the ruin of today, nothing was completed. Outlines are from OpenStreetMap, heights were worked out from photographs taken on the bridge and are right to about a metre. The side to the open sea is known to us only from aerial photographs of 1936 to 1947, so it may look different today. Vaults inside are our guess. In the town, outlines of houses are from the map, their heights mostly estimated.','Das Modell zeigt die Ruine von heute, nichts wurde ergänzt. Die Umrisse stammen aus OpenStreetMap, die Höhen wurden aus Fotografien von der Brücke bestimmt und stimmen auf etwa einen Meter. Die Seite zum offenen Meer kennen wir nur aus Luftbildern von 1936 bis 1947, sie kann heute anders aussehen. Die Gewölbe im Inneren sind unsere Annahme. In der Stadt stammen die Umrisse der Häuser aus der Karte, ihre Höhen sind meist geschätzt.'],
  sources:[['OpenStreetMap','https://www.openstreetmap.org/#map=18/33.5672/35.371'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Sea_Castle_(Sidon)']],
  land,build
}
