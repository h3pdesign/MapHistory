import {inValley} from './valley.js'
import town from './towns/reichenstein.js'
import {face,facesOf,mason,side} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler,front} from './battlements.js'
import {arc,CLOTH,DARK,frame,grow,LEAVES,PAVING,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// Main castle, walls and both outer towers drawn by hand on the measured heights and the aerial picture, after photographs; the hotel wing stands on its survey.
const STONE='#a29687',PALE='#b0a593',RED='#bd8075',LEAD='#878f96',TILE='#c9694a',DOOR='#4d3028'
const story=(name,text)=>({item:{name,text}})
const MAIN=turned([[-13.7,3.6],[-14.5,-4.2],[-3.7,-9.2],[3.3,6.2],[-11.7,13.6]]),SLIVER=turned([[-11.7,13.6],[-15,15.2],[-16,13],[-12.5,11.4]])
const NORTH=turned([[-6.6,-20.6],[1.6,-21.6],[3.9,-12.8],[3.2,-10.6],[-4,-8.6]]),MIDDLE=turned([[-13.9,-18.6],[-6.6,-20.6],[-4.2,-9.2],[-13.6,-5.2]]),CORNER=turned([[-23,-12.2],[-20.4,-16],[-13.9,-18.6],[-13.7,-9.6],[-20,-9.4]])
const WEST=turned([[-26.3,-8],[-20,-9.4],[-19.6,-1.2],[-14.6,-3.4],[-13.7,3.6],[-12.5,11.4],[-16,13],[-22.6,5.4],[-25.4,-1.4]]),ANNEX=turned([[-2.4,-8.3],[4,-10.2],[5.9,-3],[.3,-.6]])
const SHIELD=[[-3.2,-23.4],[-9.7,-22],[-15.7,-20.2],[-20.7,-18.4],[-23.8,-15.4],[-26,-12.2]],INNER=[[-3.4,-20.9],[-9.2,-19.6],[-15,-17.9],[-19.4,-16.3],[-21.8,-13.9],[-23.6,-11.4]]
const PASS=turned([[-1.2,-28.4],[6,-29.8],[7.4,-27.8],[8,-24.2],[1.4,-22.3]]),KEEPER=turned([[11.4,16.1],[18.1,14],[19.7,19.6],[13.7,22.2]])
const NAVE=turned([[-8.3,20.9],[-4.4,17.4],[1.1,22.7],[-2.6,26.3]]),CHOIR=turned([[-2.2,26.2],[1,23.1],[2.9,24.4],[3,26.8],[1,28.3],[-1,27.9]])
const COURT=turned([[-7,12.4],[3,8],[4.6,0],[8.4,-1],[13.4,15],[13.4,21],[4,25.6],[-1.6,30.8],[-7,27.4],[-13,21]]),WAY=turned([[4.6,-22.6],[9.9,-21],[12.2,-15.8],[16,-11.2],[16.6,-2.3],[17.8,6],[18.4,14],[11.6,16.2],[8.4,-1.6],[5.9,-3],[3.8,-12]])
const KEEP=turned([[-57.8,-113],[-53.6,-114.4],[-52.6,-111],[-56.7,-109.6]]),BODY=turned([[-60.4,-114.2],[-52.8,-117.2],[-50.4,-109.8],[-57.4,-106.3]]),FOOT=turned([[-57.4,-106.3],[-50.4,-109.8],[-52.8,-117.2],[-48.8,-117.6],[-45.9,-108.3],[-54.3,-104.9]])
const LODGE=turned([[-14.2,-99.7],[-4.8,-103.5],[-.6,-92.8],[-10.7,-90.9]]),LODGE2=turned([[-9.6,-91.6],[-2.5,-92.1],[-1.5,-89.6],[-8,-87.2]])
function draw(k,ground){
  const m=mason(k,{stone:STONE,trim:RED,roof:'#626a72',metal:'#3e4247'}),{block,arch,loose}=m,R=roofer(k,m,{ink:'#626a72',edge:'#50565c'}),B=battler(k,m,R,{stone:STONE,trim:RED,shade:'#5f5447',lead:LEAD,ground}),{row,hall,tower,flag,door,yard}=B
  const w=(n,a,b,more)=>({n,w:a,h:b,gap:.16,kind:'rect',over:false,sill:false,deep:0,frame:[RED,.2],bars:[1,3,'#6b4a42'],...more}),two=(h=2.7,a=.62,more)=>w(2,a,h,more),slit=(a=.3,b=1.1,more)=>w(1,a,b,{bars:null,frame:[RED,.1],...more}),gothic=(a,b,more)=>w(1,a,b,{kind:'pointed',...more})
  const dress=(f,list)=>m.dress(f.part(0,f.long,.06),list),W={ink:STONE,thick:.8,merlon:[1.3,.8,.8]},plain={ink:STONE,thick:.8}

  /* ---- The great house ---- */
  k.using(story(['Great house','Hauptbau'],['The house of the ironmaster Kirsch-Puricelli, raised from 1899 on the old walls. Frames of red sandstone stand out from the dark stone of the hill.','Das Haus des Hüttenherrn Kirsch-Puricelli, ab 1899 auf den alten Mauern errichtet. Rahmen aus rotem Sandstein heben sich vom dunklen Stein des Berges ab.']),()=>{
    hall(MAIN,-5,10.1,10.9,{high:1,breast:.75});hall(SLIVER,-5,10.1,10.9,{high:1,breast:.75})
    const e=face([3.3,6.2],[-3.7,-9.2]),s=face([-15,15.2],[3.3,6.2])
    dress(e,[[4.6,[2.8,9,14.8],two(2.7,.68)],[-.8,[2.8,14.8],two(2.7,.68)],[-.6,[9],w(3,.62,2.7,{kind:'pointed',gap:.14})]]);door(e,2.2,-4,1.25,2.2,{round:true})
    dress(s,[[4.6,[9.7],two(2.7,.5)],[-.8,[9.7],two(2.7,.5)],[4.5,[14.4],gothic(1,1.9)]])
    // Bay window of red stone over the court, with a small gable of merlons.
    {const u=14.1,p=turned([s.at(u-1.35,-.1),s.at(u-.95,1),s.at(u+.95,1),s.at(u+1.35,-.1)]);k.using({ink:RED,kind:PLAIN},()=>{k.solid(p,-1.6,2.8);for(const y of [-1.7,-.5,2.6])k.solid(grow(p,.12),y,y+.2);R.crest(p,2.8,{breast:.2,high:.5,merlon:.45,gap:.35,thick:.25})
      for(const [y,o] of [[-2.2,.8],[-2.7,.5],[-3.2,.25]])block(s,u-o-.3,u+o+.3,y,y+.55,o,-.05,o*.5);block(s,u-.55,u+.55,2.8,4.4,.14)});for(const g of facesOf(p))if(g.long>.9&&g.n[0]*s.n[0]+g.n[1]*s.n[1]>.2)dress(g,[[-.4,g.long>1.5?[.5,g.long-.5]:[g.long/2],gothic(.58,2.7,{frame:['#d39a8e',.08]})]])}
    // Turrets on the corners and the stair turrets of the inner yard.
    for(const [x,z,r,y] of [[3.1,6.1,1.75,8.9],[-14.9,14.9,1.45,8.9],[-3.7,-9,1.25,9.6]]){k.solid(arc(x,z,r-.1,0,360,20),y,12);tower(x,z,r-.08,11.8,12.9,13.5,{breast:.35,high:.7,merlon:.7,gap:.45,out:.18});for(const [h,o] of [[y-.5,.8],[y-1,.55],[y-1.5,.3]])k.cone(x,z,(r-.1)*(o-.15),(r-.1)*o+.1,h,h+.52,16);for(const f of facesOf(arc(x,z,r-.25,0,360,8)))row(f,0,f.long,y+.35,{every:f.long,out:.12})}
    tower(-16.6,-3.4,1.8,-3,11.4,12,{arches:false,breast:.4,high:.7});dress(front(arc(-16.6,-3.4,1.8,0,360,10),300),[[7,[.5],slit()],[2.5,[.5],slit()]])
    for(const [x,z] of [[-9,6],[-6.2,1],[-3.4,7.4],[-8.4,-3]])m.chimney(x,z,-24,10.9,12.9,{l:.7,w:.6,flues:0,hat:false,ink:'#d9d4c8',box:1})
    // Round tower at the foot, beside the chapel.
    tower(-8.7,14.6,2.3,-5.4,5.6,6.1,{arches:false,breast:.5,high:.8,merlon:1,gap:.7});loose(RED,PLAIN,()=>k.band(arc(-8.7,14.6,2.3,0,360,20),0,k.lengthOf(arc(-8.7,14.6,2.3,0,360,20)),-.05,.1,3.9,4.15));for(const [b,y] of [[130,1.4],[175,-.6],[220,1.4]])dress(side(-8.7,14.6,2.32,b),[[y,[1],gothic(.55,1.7,{frame:[STONE,.12]})]])
  })

  /* ---- North house with the wooden-looking red bay, between stair tower and gate tower ---- */
  k.using(story(['North house and stair tower','Nordbau und Treppenturm'],['The main door lies between the eight-sided stair tower and the gate tower, under a wide bay window of red sandstone.','Das Hauptportal liegt zwischen dem achteckigen Treppenturm und dem Torturm, unter einem breiten Erker aus rotem Sandstein.']),()=>{
    hall(NORTH,-8.5,9.6,10.4,{high:1,breast:.75});hall(MIDDLE,-4,11.6,12.2,{arches:false,breast:.4,high:.6});hall(CORNER,-4,10.6,11.2,{arches:false,breast:.3,high:.01,merlon:9})
    const f=face([3.9,-12.8],[1.6,-21.6]);dress(f,[[4.7,[2.2],two(2.8,.62)],[4.9,[7.4],two(1.9,.55,{bars:null})],[-.9,[2.2],gothic(1.05,2.7,{bars:[2,3,'#6b4a42']})],[-6.1,[2.2],w(3,.5,2.4,{kind:'pointed',gap:.12})]]);door(f,7.1,-7,.95,4.1,{ink:DOOR})
    {const u=7.7,p=turned([f.at(u-1.9,-.1),f.at(u-1.75,1.25),f.at(u+1.3,1.25),f.at(u+1.4,-.1)]);k.using({ink:RED,kind:PLAIN},()=>{k.solid(p,-1.9,3.4);for(const y of [-2,-.5,3.2])k.solid(grow(p,.12),y,y+.22);R.crest(p,3.4,{breast:.45,high:.55,merlon:.6,gap:.4,thick:.25});for(const v of [-1.5,-.5,.5,1.15])for(const [y,o] of [[-2.5,1.15],[-3.05,.75],[-3.6,.4]])block(f,u+v-.16,u+v+.16,y,y+.6,o,-.05,o*.6)});for(const g of facesOf(p))if(g.long>1&&g.n[0]*f.n[0]+g.n[1]*f.n[1]>-.1){const c=g.long>2?4:1;dress(g,[[-.2,Array.from({length:c},(_,i)=>(i+.5)*g.long/c),gothic(.52,3.1,{frame:['#d39a8e',.07],bars:[1,3,'#6b4a42']})]]);loose('#8d564c',PLAIN,()=>{for(let v=.2;v<g.long;v+=.38)block(g,v-.09,v+.09,-1.6,-.6,.02)})}}
    // Stair tower with a red niche at its foot.
    const T=[4.5,-11.4],ring=arc(...T,2.3,22.5,382.5,8);hall(ring,-8.6,11.1,13.3,{out:.28,every:.6,breast:.5,high:.95,merlon:1,gap:.62,thick:.35});loose(RED,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.05,.12,2.5,2.7));const t=b=>front(ring,b);dress(t(90),[[4.4,[.88],w(1,.55,2.9)],[-1.2,[.88],w(1,.5,2.2)]]);dress(t(45),[[4.4,[.88],w(1,.5,2.7)]]);dress(t(135),[[4.4,[.88],w(1,.5,2.7)],[-.9,[.88],gothic(.6,2.6)]])
    k.using({ink:RED,kind:PLAIN},()=>{const g=t(90);k.solid(turned([g.at(-.5,-.1),g.at(-.2,.55),g.at(1.96,.55),g.at(2.26,-.1)]),-7.6,-2.4);block(g,.1,1.66,-2.4,-1.8,.5,-.05,.5)});{const g=t(90).part(0,1.76,.56);door(g,.4,-4.8,.3,1.9,{edge:'#d39a8e'});door(g,1.36,-4.8,.3,1.9,{edge:'#d39a8e'});door(g,.88,-7.5,.42,1.4,{edge:'#d39a8e'})}
    // Glass roof and lesser roofs behind the battlements.
    k.using({ink:LEAD,kind:SLATE},()=>R.up([[-13,12.4,-16.8],[-9.6,12.4,-18],[-8,13.2,-9.6],[-11.4,13.2,-8.4]]));loose('#cfd9dc',PLAIN,()=>{for(let i=0;i<7;i++)k.beam([-12.7+i*.25,12.55+i*.1,-16.2+i*1.1],[-10+i*.25,12.55+i*.1,-17.2+i*1.1],.55,.06)})
    R.hip(turned(rect(frame(-3.4,-17,18),3.6,2.8)),[-3.1,-18],[-3.7,-16],10.4,12.4,{over:0});k.solid(arc(-17,-12,2.8,0,360,20),8,11.6);R.crest(arc(-17,-12,2.8,0,360,20),11.6,{breast:.2,high:.6,merlon:.8,gap:.5,thick:.35})
  })
  k.using(story(['Annex','Vorbau'],['A low house before the great house, with a flat roof behind battlements.','Ein niedriger Bau vor dem Hauptbau, mit flachem Dach hinter Zinnen.']),()=>{
    hall(ANNEX,-8.5,.9,1.05,{arches:false,breast:.35,high:.85});const e=face([5.9,-3],[4,-10.2]),s=face([.3,-.6],[5.9,-3]);dress(e,[[-3.4,[2,5.9],w(1,.75,2)],[-6.6,[2],w(1,.7,1.3)]]);dress(s,[[-2.6,[2,4],w(1,.45,.9)]])
  })

  /* ---- Shield wall, flag tower and the tower with two turrets ---- */
  k.using(story(['Shield wall','Schildmauer'],['The high wall bends around the side of the hill, where an attack was easiest. A walk runs along its top.','Die hohe Mauer schließt die Burg zum Berg hin ab, wo ein Angriff am leichtesten war. Auf ihrer Krone läuft ein Wehrgang.']),()=>{
    k.solid(turned([...SHIELD,...[...INNER].reverse()]),-10,12.7);loose(LEAD,PAVING,()=>k.lid(turned([...SHIELD,...[...INNER].reverse()]),12.75));const P=[...SHIELD].reverse();k.parapet(P,12.7,{closed:false,thick:.5,breast:.75,high:.85,merlon:1.5,gap:.8,loops:false});k.parapet(INNER,12.7,{closed:false,thick:.4,breast:.5,high:.6,merlon:1.5,gap:.8,loops:false})
    for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]);row(f,0,f.long,12.6,{ink:STONE,every:.85});dress(f,[[7.6,[f.long/2],slit(.22,1.3,{frame:[STONE,.1]})]])}
    const D=turned([[-27.2,-11.4],[-23.4,-12.4],[-22.6,-8.4],[-26.8,-7.6]]);hall(D,-4,15.2,15.8,{out:.2,breast:.5,high:.8,merlon:.9,gap:.6});for(const [x,z] of [[-26.9,-10.9],[-26.4,-7.9]]){tower(x,z,1.05,12.6,17.2,17.7,{out:.14,breast:.3,high:.65,merlon:.55,gap:.38,every:.5});k.cone(x,z,.4,1.05,11.6,12.62,14)}dress(face([-22.6,-8.4],[-23.4,-12.4]),[[13,[2.05],gothic(.6,1.6)]]);dress(face([-26.8,-7.6],[-22.6,-8.4]),[[13,[2.4],gothic(.6,1.6)],[6,[2.4],slit()]])
  })
  k.using(story(['Flag tower','Fahnenturm'],['The highest tower of the main castle stands at the end of the shield wall, above the bridge.','Der höchste Turm der Kernburg steht am Ende der Schildmauer über der Brücke.']),()=>{
    const x=-1.2,z=-23.8;k.solid(arc(x,z,2.65,0,360,24),-10,12);for(const f of facesOf(arc(x,z,2.6,0,360,18)))row(f,0,f.long,12.3,{every:f.long,out:.3});tower(x,z,2.85,12.1,18.6,19.7,{n:24,out:.42,every:.72,breast:.55,high:1.1,merlon:1.1,gap:.75,thick:.45});for(const [b,y] of [[60,15],[120,14.2],[330,15],[20,6],[350,1]])dress(side(x,z,2.88-(y<12?.2:0),b),[[y,[1],gothic(.42,1.3)]]);flag(x,z,19.7,5.4)
  })

  /* ---- The west wing and the inner terrace ---- */
  k.using(story(['West wing','Westflügel'],['Low houses line the wall over the valley of the Morgenbach.','Niedrige Bauten säumen die Mauer über dem Tal des Morgenbachs.']),()=>{
    hall(WEST,-7,7.8,8.1,{arches:false,breast:.4,high:.8,merlon:1.4,gap:.8});R.hip(turned([[-24.9,-7],[-20.4,-8.2],[-20.2,-.8],[-24.1,-1]]),[-22.5,-5.8],[-22.2,-3],8.1,9.6,{over:0});R.hip(turned([[-24,0],[-17,-1.4],[-15,1.4],[-22.4,4]]),[-21,1.6],[-17.4,.4],8.1,11,{over:0})
    for(const [a,b,l] of [[[-26.3,-8],[-25.4,-1.4],[2,4.6]],[[-22.6,5.4],[-16,13],[2.4,5,7.6]],[[-25.4,-1.4],[-22.6,5.4],[4,6]]])dress(face(a,b),[[4,l,two(1.7,.5)],[.2,l,w(1,.6,1.5)]]);const V=turned([[-29.2,-1.7],[-26,-2.8],[-25,2.6],[-27.7,4]]);hall(V,-6,4.6,4.9,{arches:false,breast:.3,high:.75});dress(face([-29.2,-1.7],[-27.7,4]),[[1,[3],slit(.3,1.2)]])
  })

  /* ---- Gate tower and the way over the bridge ---- */
  k.using(story(['Gate tower','Torturm'],['Behind the bridge the way passes through this tower into the narrow outer court.','Hinter der Brücke führt der Weg durch diesen Turm in den schmalen Vorhof.']),()=>{
    hall(PASS,-14,3.7,4.5,{high:.95,breast:.7});const e=face([8,-24.2],[7.4,-27.8]),s=face([1.4,-22.3],[8,-24.2]),n=face([6,-29.8],[-1.2,-28.4]),o=face([7.4,-27.8],[6,-29.8])
    dress(s,[[-.3,[1.6,4.9],gothic(.55,2.6)]]);door(s,3.2,-7.4,1.45,4.6,{ink:'#2c2622'});dress(e,[[-.3,[1.8],gothic(.7,2.8)]]);dress(n,[[-.3,[2,5.2],gothic(.55,2.4)]]);door(n,3.6,-7,1.5,4.4,{ink:'#2c2622'});dress(o,[[-.4,[1.2],w(1,.8,1.3)]]);{const g=face([8,-24.2],[7.4,-27.8]);block(g,-.3,1,-3.4,2.8,.35);for(const u of [0,.75])block(g,u-.18,u+.18,-4.2,-3.4,.32,-.05,.1)}
    k.using({ink:'#4b4b4e',kind:SLATE},()=>k.polygon([[4.4,-3.2,-23],[4.6,-3.9,-21.2],[7.6,-3.9,-22],[7.6,-3.2,-24]].reverse()))
    const F=turned([[3.6,-34],[9,-35.2],[10,-31],[6.4,-30.2],[4.4,-30.8]]);k.using({ink:PALE},()=>hall(F,-15,-5.7,-5.2,{breast:.4,high:.8,merlon:1.1,gap:.7}));R.rampart([[9.8,-32.4,-5.4],[14.2,-32.4,-5]],ground,W)
    // Bridge on two arches.
    const N=[-3,-48.8],Z=[.4,-32.6],a=face(Z,N),L=a.long;for(const o of [2.6,-2]){const f=a.part(0,L,o),holes=[[4.6,3],[11.4,3]].map(([u,r])=>[[u-r-L/2,-15],[u+r-L/2,-15],...Array.from({length:11},(_,i)=>{const t=i/10*Math.PI;return [u-L/2+Math.cos(t)*r,-11.6+Math.sin(t)*r]})]);k.plate(f.frame(L/2,-.3),[[-L/2,-16],[L/2,-16],[L/2,-7],[-L/2,-7]],holes,.7);const g=o>0?f:face(f.at(L,-.6),f.at(0,-.6));row(g,0,L,-6.7,{ink:STONE,every:1});k.solid(turned([g.at(0,.25),g.at(L,.25),g.at(L,-.35),g.at(0,-.35)]),-7,-5.9)}
    k.solid(turned([a.at(0,2.4),a.at(L,2.4),a.at(L,-2.4),a.at(0,-2.4)]),-7.9,-7);loose('#a99c88',PAVING,()=>k.lid(turned([a.at(-1,2.3),a.at(L+1,2.3),a.at(L+1,-2.3),a.at(-1,-2.3)]),-6.93));for(const u of [1,8,15])k.solid(turned([a.at(u-.7,3),a.at(u+.7,3),a.at(u+.7,-2.4),a.at(u-.7,-2.4)]),-16,-11)
    // Tower and pier at the outer end of the bridge.
    const G=turned([[-11.8,-50],[-8.4,-51.5],[-6.8,-47.9],[-10.3,-46.7]]);hall(G,-9,-.2,.05,{arches:false,breast:.35,high:.85,merlon:.9,gap:.6});dress(front(G,120),[[-3.4,[1.4],slit(.25,1.2)]]);{const f=front(G,30);block(f,.4,1,-3.6,-1.4,.3);block(f,2.6,3.2,-3.6,-1.4,.3)}
    hall(turned([[-1.4,-51],[.4,-51.4],[.9,-49.6],[-.9,-49]]),-13,-4.6,-4.4,{arches:false,breast:.2,high:.5,merlon:.6,gap:.4});R.rampart([[.6,-50,-9.4],[2.8,-50.4,-9.4],[3.4,-53,-10],[7,-54.6,-10.6],[11.8,-44,-12.6]],ground,plain)
  })

  /* ---- Way, court and the long walls ---- */
  k.using(story(['Outer court','Vorhof'],['A paved way runs along the great house to the lower tower.','Ein gepflasterter Weg läuft am Hauptbau entlang zum unteren Turm.']),()=>{
    yard(WAY,-13,-7);R.rampart([[18.4,14,-5.9],[17.8,6,-5.9],[16.6,-2.3,-5.9],[16.1,-3.4,-5.9]],ground,W);R.rampart([[16.6,-3.6,-5.3],[16.1,-11.2,-5.3],[14.4,-12.6,-5.3]],ground,W);R.rampart([[14.6,-12.6,-5.8],[12.2,-15.8,-5.8],[9.9,-21,-5.8],[7.6,-24,-5.8]],ground,W)
    yard(COURT,-12,-4.05,'#c9ab96');loose('#7c8c54',LEAVES,()=>{for(const [x,z] of [[8.6,-6],[9.6,-2],[7.4,-13],[7.6,-16.6],[6.6,-19.2]]){k.cone(x,z,.4,.8,-7,-6.2,7);k.cone(x,z,.8,.15,-6.2,-5.4,7)}})
    // The roofed walk between court and way, and its bend around the chapel.
    const walk=turned([[5.2,-.8],[8.6,-2.2],[13.5,14.8],[13.6,20.4],[9.6,20.6]]),bend=turned([[9.4,20.4],[13.7,21.8],[6,28.6],[-1,31],[-2.2,28.6],[3.8,25.4]]);k.solid(walk,-12,-2.8);k.solid(bend,-12,-2.8);k.using({ink:'#4f5358',kind:SLATE},()=>{R.up([[4.9,-2,-.8],[8.9,-2.7,-2.5],[13.8,-2.7,14.8],[9.9,-2,14.8]]);R.up([[9.9,-2,14.8],[13.8,-2.7,14.8],[13.8,-2.7,20.8],[9.3,-2,20.8]]);k.lid(walk,-2.75)});k.using({ink:LEAD,kind:SLATE},()=>{R.up([[9.3,-2,20.2],[13.9,-2.7,21.9],[6.1,-2.7,28.9],[3.6,-2,25.2]]);R.up([[3.6,-2,25.2],[6.1,-2.7,28.9],[-1,-2.7,31.3],[-2.4,-2,28.4]]);k.lid(bend,-2.75)})
    dress(face([13.5,14.8],[8.6,-2.2]),[[-5,[2.6,6,9.4,12.8,16],slit(.45,1)]]);const g=face([-1,31],[6,28.6]),h=face([6,28.6],[13.7,21.8]);dress(g,[[-4.8,[1.5,4,6.2],w(1,.6,1,{frame:null})]]);dress(h,[[-4.8,[1.6,4.4,7.4],w(1,.6,1,{frame:null})]]);loose('#efe4cf',CLOTH,()=>k.cone(2.6,12.6,3,.1,-1.6,-.5,8));loose('#8a8272',PLAIN,()=>k.cone(2.6,12.6,.06,.05,-4,-1,5))
    // Tower at the lower gate.
    hall(KEEPER,-15,-.4,.4,{breast:.75,high:1.05,merlon:1.3,gap:.8});const s=face([13.7,22.2],[19.7,19.6]),e=face([19.7,19.6],[18.1,14]),o=face([11.4,16.1],[13.7,22.2]);dress(e,[[-4.4,[1.9,4.1],two(1.6,.42,{gap:.1})]]);dress(s,[[-4.4,[4.9],w(1,.6,1.5)]]);door(s,2.4,-11.6,.85,2.7,{ink:'#33291f'});k.using({ink:RED,kind:WOOD},()=>{block(s,1.2,3.2,-5.4,-2.6,.85);block(s,1.1,3.3,-2.6,-2.3,.95);for(const u of [1.4,3])block(s,u-.15,u+.15,-6.3,-5.4,.75,-.05,.1)});dress(s.part(0,s.long,.86),[[-4.5,[1.7,2.7],w(1,.5,1.3,{frame:null})]]);dress(o,[[-1.6,[3],slit()]])
    for(let i=0;i<9;i++)k.solid(turned([[13.4-i*.55,23.4+i*.4],[15,25],[14.6-i*.55,26+i*.2],[12.4-i*.55,24.8+i*.4]]),-14,-11.6+i*.7)
  })
  k.using(story(['Chapel','Kapelle'],['The chapel was built new in 1902 and 1903, with red frames and a roof of red tiles.','Die Kapelle wurde 1902 und 1903 neu gebaut, mit roten Fensterrahmen und einem Dach aus roten Ziegeln.']),()=>{
    k.solid(NAVE,-6,1.9);k.solid(CHOIR,-6,1.5);k.using({ink:TILE,kind:SLATE},()=>{const c=[-6.35,19.15],d=[-.75,24.5];R.up([[-8.6,1.7,21.1],[-2.7,1.7,26.6],[d[0],6.1,d[1]],[c[0],6.1,c[1]]]);R.up([[-4.3,1.7,17.1],[1.4,1.7,22.6],[d[0],6.1,d[1]],[c[0],6.1,c[1]]])});
    roofer(k,m,{ink:TILE}).peak(grow(CHOIR,.3),[.4,25.6],[[0,1.45],[.98,5.08]]);for(const [a,b,y] of [[[-8.3,20.9],[-4.4,17.4],8],[[1.1,22.7],[-2.6,26.3],6.8]]){const f=face(a,b),L=f.long;k.plate(f.frame(L/2,-.3),[[-L/2-.2,-4],[L/2+.2,-4],[L/2+.2,2.4],[.5,6.5],[.3,y],[-.3,y],[-.5,6.5],[-L/2-.2,2.4]],[],.6)}
    loose(RED,PLAIN,()=>{const c=[-6.35,19.15];k.solid(rect(frame(...c,-42),1.3,.7),6.4,8.4);k.cone(...c,.5,.05,8.4,9.6,4);k.beam([-.75,6.7,24.5],[-.75,8,24.5],.13);k.beam([-1.05,7.5,24.8],[-.45,7.5,24.2],.13)})
    const n=face([1.1,22.7],[-4.4,17.4]),q=face([-8.3,20.9],[-2.6,26.3]);for(const f of [n,q])for(const u of [1.1,3,4.9,6.8]){dress(f,[[-2.6,[u],gothic(.8,3.7,{bars:[2,4,RED]})]]);k.using({ink:STONE},()=>block(f,u+.72,u+1.14,-5,1,.55,-.05,.8))}for(const f of facesOf(CHOIR))if(f.long>1.2)dress(f,[[-2.4,[f.long/2],gothic(.62,3.2,{bars:[2,4,RED]})]])
    hall(turned([[-12,17],[-8.6,14.6],[-6,16.4],[-8.4,20.8]]),-6,3.6,3.8,{arches:false,breast:.3,high:.75})
  })
  k.using(story(['Lower walls','Untere Mauern'],['High walls hold the garden terrace over the vineyards. Round towers stand at two of its corners.','Hohe Mauern halten die Gartenterrasse über den Weinbergen. An zwei Ecken stehen runde Türme.']),()=>{
    R.rampart([[16.2,25.4,-6],[11.6,29.8,-6],[3,31.8,-6],[-3.6,31.7,-6],[-8.6,28.2,-6],[-13,22.6,-6],[-17.6,17.4,-5.6],[-21.2,12.2,-5],[-25.4,7.2,-4.4],[-27.8,3,-3.6]],ground,W)
    const E=[[15.8,-30,-9.4],[18.5,-23.5,-9.2],[21.5,-15.7,-9.5],[23.8,-8,-9.8],[26,1.3,-10.3],[27.4,12,-11.2],[28.4,21,-12.2],[30.4,31,-12.4],[32.2,38.4,-12.4]];R.rampart(E,ground,{ink:STONE,thick:1,sunk:3});for(let i=1;i<E.length;i++){const f=face(E[i-1],E[i]);for(let u=f.long*.5;u<f.long;u+=6)block(f,u-.45,u+.45,ground(...f.at(u,1.5))-1,E[i][2]-1.4,.12,-.2,1.1)}
    R.rampart([[32.2,40.6,-13],[20,42.4,-12.8],[8,41.4,-12.8],[-4,39.2,-12.8],[-12,37.4,-13],[-20.4,33.4,-13.2],[-30,25.4,-13.2],[-38,14,-13],[-43.4,4,-13],[-46.6,-3,-13]],ground,{ink:STONE,thick:1,sunk:2.4});R.rampart([[-1.4,31,-9],[-2.4,38.6,-11.4]],ground,plain)
    tower(15.8,-31.3,2,-20,-4.5,-4,{breast:.4,high:.75});tower(32.4,39.6,2.35,-22,-11.6,-11.2,{breast:.4,high:.8});dress(side(32.4,39.6,2.36,120),[[-17.4,[1],gothic(.7,1.9,{frame:[STONE,.14]})]]);dress(side(15.8,-31.3,2.02,100),[[-9,[1],slit()]])
    for(const [x,z,t] of [[20.6,16.4,16],[17.6,1.2,6]]){const r=turned(rect(frame(x+1.4,z+.4,t),3,4));k.using({ink:'#8a5a40',kind:WOOD},()=>k.solid(r,-13,-8.6));k.using({ink:'#5d656c',kind:SLATE},()=>k.lid(grow(r,.35),-8.3))}
    // Vines in rows along the slope.
    const vines=(path,rows,first,gap)=>loose('#5d7440',LEAVES,()=>{for(let i=1;i<path.length;i++){const f=face(path[i],path[i-1]),n=Math.round(f.long/5);for(let j=0;j<rows;j++)for(let q=0;q<n;q++){const at=u=>{const [x,z]=f.at(u,first+j*gap);return [x,ground(x,z)+.75,z]},u=f.long*q/n;k.beam(at(u),at(u+f.long/n*.96),.4,1.1)}}})
    vines([[15.8,-26],[18.5,-23.5],[21.5,-15.7],[23.8,-8],[26,1.3],[27.4,12],[28.4,21],[30.4,31]],7,4,3.1);vines([[27,42],[8,41.4],[-4,39.2],[-12,37.4],[-20.4,33.4],[-30,25.4],[-38,14],[-43.4,4]],4,3.6,3);vines([[1,-128],[6,-102],[13,-78],[20,-54]],7,3,3.1)
    // A row of tables on the lawn, the glasshouse roof below the west side.
    loose('#e9e6de',CLOTH,()=>{for(let i=0;i<7;i++){const y=ground(23.4+i*.3,3+i*2.6);k.solid(rect(frame(21.6+i*.35,3+i*2.6,10),1.3,1),y+.6,y+.72);k.solid(rect(frame(23.7+i*.3,2.6+i*2.6,10),1.3,1),y+.6,y+.72)}});k.using({ink:'#6f7c93',kind:SLATE},()=>{const r=turned([[-26.4,23.8],[-22.4,20],[-14,29],[-17.6,32.8]]);k.solid(r,-16,-13);k.lid(grow(r,.2),-12.8)})
  })

  /* ---- The upper tower on its rock ---- */
  k.using(story(['Upper tower','Oberer Turm'],['A tower in three steps on the rock above the way guards the castle from the hill.','Ein Turm in drei Stufen auf dem Felsen über dem Weg sichert die Burg zum Berg hin.']),()=>{
    k.solid(BODY,8,25.3,{out:.3});R.crest(BODY,25.3,{breast:.3,high:.75,merlon:1.7,gap:.8,thick:.55});loose('#c3b9a6',PAVING,()=>k.lid(grow(BODY,-.4),25.4));hall(KEEP,20,32.6,32.9,{out:.25,breast:.35,high:.75,merlon:.95,gap:.55,arches:false});k.solid(FOOT,4,17.4,{out:.3});R.crest(FOOT,17.4,{breast:.3,high:.75,merlon:1.7,gap:.8,thick:.55})
    const s=face([-57.4,-106.3],[-50.4,-109.8]),e=face([-50.4,-109.8],[-52.8,-117.2]),a=front(KEEP,160),b=front(KEEP,70);dress(s,[[21.6,[1.6,6],slit(.45,1.2)],[17.8,[4],gothic(.9,1.6,{frame:[STONE,.16]})]]);dress(e,[[21.6,[2,5.6],slit(.45,1.2)],[17.8,[4],gothic(.8,1.5,{frame:[STONE,.16]})]]);dress(a,[[28.6,[2.1],slit(.5,1.4)]]);dress(b,[[28.6,[1.7],slit(.5,1.4)]]);dress(front(FOOT,160),[[13.4,[3,6],slit(.45,1.4)]]);flag(-55.2,-112,32.9,4.6,'#e8dcd0')
    R.rampart([[-45.8,-108.4,16.2],[-43.2,-105.8,15],[-44.6,-103,14.2]],ground,plain);R.rampart([[-56,-104.6,22],[-52.2,-101,20],[-46.4,-100,11.4]],ground,plain);R.rampart([[-45,-95.4,12.6],[-39.6,-96.8,7.6]],ground,plain);R.rampart([[-37.4,-86,8.6],[-31,-88.6,5]],ground,plain);R.rampart([[-36,-76,7],[-29,-75,3.4]],ground,plain)
  })
  k.using(story(['Hanging gardens','Terrassengärten'],['Long walls hold the meadow and the planted terraces above the way to the bridge.','Lange Mauern halten die Wiese und die bepflanzten Terrassen über dem Weg zur Brücke.']),()=>{
    R.rampart([[-19.4,-51.4,3],[-30.2,-71,3]],ground,plain);R.rampart([[-38.6,-40.4,2.6],[-29.6,-44.6,2.6],[-18.6,-51.2,2.9]],ground,plain);const P=[[-9.4,-52.4,-1.8],[-12.6,-61,-2],[-16.2,-73.4,-2]];R.rampart(P,ground,{ink:STONE,thick:.9});const f=face(P[1],P[2]);for(const u of [6,9.6])door(f,u,ground(...f.at(u,1))+.4,.75,3.2,{ink:'#5e5343',edge:PALE,round:true});R.rampart([[-14,-44.4,-3.4],[-24,-40,-3],[-32,-35.4,-1]],ground,plain)
    R.rampart([[-1.6,-52.6,-6.6],[-6,-65,-7.4],[-7.6,-84,-9]],ground,plain);for(const p of [[-6.6,-66.6]])tower(...p,1.1,-14,-5.8,-5.6,{breast:.2,high:.5,merlon:.5,gap:.35,arches:false});loose('#6b3a45',LEAVES,()=>{for(const [x,z,r] of [[-1.4,-86.4,1.6],[-.4,-78.4,1.7],[-2.6,-73.2,1.4],[.8,-67.6,1.4],[1.2,-61.6,1.7]]){const y=ground(x,z);k.cone(x,z,r*.6,r,y,y+r,9);k.cone(x,z,r,r*.2,y+r,y+r*1.9,9)}})
  })

  /* ---- The lodge at the way ---- */
  k.using(story(['Lodge','Torhaus'],['The lodge at the outer court has a steep slate roof with a small open turret.','Das Torhaus am äußeren Hof trägt ein steiles Schieferdach mit einem kleinen offenen Türmchen.']),()=>{
    k.solid(LODGE,-20,-5.2);k.solid(LODGE2,-18,-6.4);R.peak(grow(LODGE,.6),[-8.1,-97],[[0,-5.4],[.2,-4.2],[.93,-.9]]);R.cornice(LODGE,-5.2);R.peak(grow(LODGE2,.5),[-6,-91],[[0,-6.6],[.96,-3.2]]);k.using({ink:'#5d656c',kind:WOOD},()=>k.solid(rect(frame(-8.1,-97,-20),1.7,1.7),-1.4,.6));for(const f of facesOf(turned(rect(frame(-8.1,-97,-20),1.7,1.7))))dress(f,[[-.6,[.55,1.15],w(1,.4,1,{frame:['#59606a',.06],bars:null})]]);R.cap(-8.1,-97,1.15,.6,2.7,{n:4,turn:25,lip:.35})
    const e=front(LODGE,110),s=front(LODGE2,160),n=front(LODGE,340),o=front(LODGE,250);dress(e,[[-9.6,[3,3.9],gothic(.6,1.9)],[-9.6,[8],two(1.6,.6)]]);dress(s,[[-9.6,[2.6],two(1.5,.65)]]);dress(n,[[-9.6,[3,7],two(1.6,.6)]]);dress(o,[[-9.4,[2.4,6],two(1.5,.6)]]);for(const [f,u,y,run] of [[s,2.8,-5.7,2.4],[e,6.4,-4,5],[front(LODGE,200),3,-3.4,4]])m.dormer(...f.at(u,-.5),f.turn+90,y,{w:1.3,h:.95,deep:run*.5,ink:'#5b4a40',kind:PLAIN})
    tower(-3.7,-104.4,2.05,-22,-10.4,-10,{breast:.3,high:.75});R.rampart([[-3,-106.4,-12],[-9,-122,-12.4],[-17.6,-146,-13.4]],ground,plain)
  })
  // Windows and gables of the hotel wing on the measured walls.
  k.using(story(['Hotel wing','Hotelflügel'],['The former farm court of the castle, with stepped gables, now a hotel and restaurant.','Der ehemalige Wirtschaftshof der Burg mit Treppengiebeln, heute Hotel und Restaurant.']),()=>{
    const step=(a,b,y0,top,n=6)=>{const f=face(a,b),L=f.long;for(let i=0;i<n;i++)block(f,L/2/n*i-.1,L-L/2/n*i+.1,y0+(top-y0)*i/n-.5,y0+(top-y0)*(i+1)/n+.35,.12,-.55)}
    step([-30.3,-102.6],[-21.9,-105.8],-5.2,1.3);step([-24.6,-141.3],[-28.2,-149.2],-4.8,1.2);step([-35.3,-115.9],[-27.6,-118.8],-5.2,1.4)
    const s=face([-30.3,-102.6],[-21.6,-105.9]),e=face([-27.6,-118.6],[-33.6,-134.1]),q=face([-19.1,-108.1],[-22.2,-116]),t=face([-24.5,-141.3],[-26.6,-146.8]);dress(s,[[-3,[4.4],gothic(.8,1.6)],[-7,[2.2,5.2],w(1,.9,1.7)],[-11.4,[2.2],w(1,1,1.7)]]);door(s,6.3,-13.1,.7,2.3,{ink:DOOR});dress(e,[[-8.9,[2,5.4,8.8,12.2,15],w(2,.6,2,{frame:['#e6ddc9',.1],bars:[1,2,'#efe9dc']})]]);dress(q,[[-8.6,[2.4,5.8],two(1.8,.6)],[-12.4,[2.4,5.8],two(1.8,.6)]]);dress(t,[[-8.6,[2.4],two(1.7,.6)],[-12.8,[2.4],two(1.8,.6)],[-4,[2.6],gothic(.6,1.4)]]);const g=face([-20.9,-121.2],[-27,-136.7]);dress(g,[[-12.7,[1.6,3.4,5.2,7,8.8,10.6,12.4,14.2],w(1,1.3,2.3,{frame:['#efe9dc',.16],bars:[2,2,'#efe9dc']})]])
    const r=face([-35,-115.8],[-42.3,-134.4]);dress(r,[[-9.6,[2.5,6,9.5,13,16.5],w(1,.8,1.6)]])
    for(const u of [4,8,12])m.dormer(...e.at(u,-1),e.turn+90,-5.3,{w:1,h:1,deep:1.6,ink:'#5b4a40',kind:PLAIN})
    loose('#f2efe7',CLOTH,()=>{for(const [x,z] of [[-24.2,-137.2],[-22.6,-133.4],[-21.2,-129.6]])k.cone(x,z,2.6,.1,-10.6,-9.8,4)})
  })
}
const skip=[[-14.5,-1],[-4,-3],[-10,-95],[-9,-101],[-5,-89.8],[-6,-97],[-3.6,-104]].map(([x,z])=>[x,z,{skip:true}])
export const castle=inValley(town,{river:-55.1},{
  id:'reichenstein',name:['Reichenstein Castle','Burg Reichenstein'],place:['Germany','Deutschland'],spot:[7.85354,50.00514],zero:130,survey:160,office:'rp',park:70,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[STONE,RUBBLE],trim:RED,roof:['#747a80',SLATE],chimneys:false,finial:0,parts:skip},
  clear:(x,z)=>x>-32&&x<36&&z>-56&&z<44||x>-31&&x<2&&z>-110&&z<-40||x>-62&&x<-40&&z>-119&&z<-100,mini:{view:[[-4,2,-4],70,14,150],foot:-13},
  soil:{uGrass:'#5a693b',uDry:'#747649',uSoil:'#84765f',uRock:'#7d7468',uTree:'#465a30',uPath:'#a0967f',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground)),
  about:['Heights of walls, roofs and ground come from the official survey of today and from its aerial picture. Houses, towers, battlements, windows, chapel, bridge and garden walls are drawn by hand after photographs from the Rhine side and from the air, to about half a metre. The west side, the inner yard and the back of the hotel wing are estimated, and the rooms are not shown.','Die Höhen von Mauern, Dächern und Gelände stammen aus der amtlichen Vermessung von heute und ihrem Luftbild. Häuser, Türme, Zinnen, Fenster, Kapelle, Brücke und Gartenmauern sind von Hand nach Fotografien von der Rheinseite und aus der Luft gezeichnet, auf etwa einen halben Meter genau. Die Westseite, der innere Hof und die Rückseite des Hotelflügels sind geschätzt, die Räume fehlen.'],
  stages:[[2025,['Today','Heute'],['Rebuilt from 1899 to 1902 for an ironmaster, today a museum with hotel.','Von 1899 bis 1902 für einen Hüttenherrn wieder aufgebaut, heute Museum mit Hotel.']]],
  home:[[-2,2,-6],95,13,135],
  sights:[[['From the Rhine','Vom Rhein'],[-10,4,-40],70,3,230],[['Great house','Hauptbau'],[1,4,-6],88,6,62],[['Chapel','Kapelle'],[-1,2,20],135,16,62],[['Bridge and shield wall','Brücke und Schildmauer'],[-6,2,-26],30,10,75],[['Upper tower','Oberer Turm'],[-52,18,-108],120,6,80],[['Hotel wing','Hotelflügel'],[-20,-6,-112],110,14,85],[['From above','Von oben'],[-4,2,-4],140,48,140]],
  story:[['The castle is first named in 1213. Its lords of Hohenfels robbed traders on the Rhine; the archbishop of Mainz took it in 1253, and King Rudolf of Habsburg starved it out and destroyed it in 1282.','Die Burg wird 1213 zuerst genannt. Ihre Herren von Hohenfels beraubten die Händler am Rhein; 1253 eroberte sie der Erzbischof von Mainz, und 1282 hungerte König Rudolf von Habsburg sie aus und zerstörte sie.'],
    ['Built again around 1300, it later belonged to Mainz and fell into ruin. From 1899 to 1902 the ironmaster Nikolaus Kirsch-Puricelli had it rebuilt as a home for his family. Parts became a hotel after 1987, and the house is a museum.','Um 1300 neu errichtet, gehörte sie später zu Mainz und verfiel. Von 1899 bis 1902 ließ der Hüttenherr Nikolaus Kirsch-Puricelli sie als Wohnsitz seiner Familie wieder aufbauen. Nach 1987 wurden Teile zum Hotel, das Haus ist heute Museum.']],
  sources:[['Burgenwelt: Burg Reichenstein','https://www.burgenwelt.org/deutschland/reichenst/burgenwelt-reichenst-deutschland.pdf'],['regionalgeschichte.net: Reichenstein','https://www.regionalgeschichte.net/fileadmin/Superportal/Bibliothek/sammlungen/Ortslexikon/ReichensteinHOL.pdf']]
})
