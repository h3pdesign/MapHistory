import {surveyed} from './survey.js'
import {drum} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {phases} from './heidelbergPhases.js'
import {aboveTown} from './heidelbergTown.js'
import {arc,ASHLAR,DARK,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within} from './kit.js'

// The ruin keeps the measured walls and roofs of the official survey, with real windows cut into them, open to the sky where the roofs are gone.
// The show fronts, Frederick's wing, the towers with their upper storeys, the gate tower and the terraces are drawn by hand after photographs. The court lies at -4.4.
const RED='#ad8071',PALE='#c39c8a',TRIM='#b98f7f',ROUGH='#ae8c7d',BUFF='#c3ac93',SLATES='#62656b',TILE='#9c5f4b',STATUE='#a58a78',DARKEN='#a87360'
const OTTO={court:F([17.7,-46.6],[33.5,-19.1]),courtIn:F([35.1,-20.1],[19.4,-47.5]),field:F([52.6,-30.1],[36.9,-57.5]),fieldIn:F([35.9,-56.9],[51.6,-29.5])}
// Years in which something is seen. FULL: Frederick's wing with its high roof, before the destruction and since Carl Schäfer.
const since=(from,to=1e4)=>({span:[from,to]}),FULL=[[1607,1692],[1897,1e4]]
const GOTHIC=F([36.19,-58.77],[31.77,-65.49])
const BAY=5.72,bays=[0,1,2,3,4].map(i=>2.9+BAY*(i+.5))
const FRED=F([-21.8,-27.4],[3.5,-39.5]),DEEP=16.05,NORTH=F(FRED.at(FRED.long,-DEEP),FRED.at(0,-DEEP)),EAST=F(FRED.at(FRED.long),FRED.at(FRED.long,-DEEP)),WEST=F(FRED.at(0,-DEEP),FRED.at(0))
const BELL=[24.02,-71.02],APOTHECARY=[59.6,-22.02],GATE=[[-7.9,61],[5.6,61.7],[6.4,48.2],[-7.2,47.5]]
const ENGLISH=F([-75.6,-13],[-39.6,-20.4]),VALLEY=F([-53.6,-41.2],[-77.6,-26.4]),RUPERT=F([-7.7,10.2],[-22.9,12.7]),RUPERTS=F([-4.6,28.1],[-7.6,11]),RUPERTL=F([-2,43.3],[-4.5,29])
const CASK=F([-39,-34.3],[-45.1,-47.4]),CASKN=F([-45.1,-47.4],[-56,-41.7]),HALL=F([-11.3,-6.1],[-20.2,-24.3]),HALLS=F([-18.4,-2.6],[-11.3,-6.1]),LIBRARY=F([-22.9,12.7],[-26.3,2.9]),WELL=F([8.9,25.9],[7.2,19.6]),WELLN=F([13.7,17.9],[7.2,19.6])
/** The same place on the wall opposite, for windows that one looks through. */
const across=(f,g,u)=>{const p=f.at(u);return (p[0]-g.at(0)[0])*g.d[0]+(p[1]-g.at(0)[1])*g.d[1]}
/** A flat face w wide on a round wall. */
const sideOf=(x,z,r,bearing,w)=>{const a=bearing/57.2958,c=[x+Math.sin(a)*r,z-Math.cos(a)*r],d=[-Math.cos(a)*w/2,-Math.sin(a)*w/2];return F([c[0]-d[0],c[1]-d[1]],[c[0]+d[0],c[1]+d[1]])},drumOf=drum
const steps=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*(i+.5)/n)

const tools=k=>{
  const m=carpenter(k,{stone:RED,trim:TRIM,roof:SLATES,dark:'#3a3532',bar:'#4d4844'}),{loose,block,figure}=m
  /** A cornice of three steps. */
  const cornice=(f,a,b,y,h=.55,out=.4)=>loose(TRIM,PLAIN,()=>{block(f,a,b,y,y+h*.35,out*.35);block(f,a-.05,b+.05,y+h*.35,y+h*.7,out*.65);block(f,a-.1,b+.1,y+h*.7,y+h,out)})
  /** A low pointed gable over a window: u its middle, w its width. */
  const crest=(f,u,y,w,h=.5,out=.26)=>loose(TRIM,PLAIN,()=>{block(f,u-w/2,u+w/2,y,y+.16,out);for(const s of [-1,1])k.beam(spot(f,u+s*w/2,out/2,y+.18),spot(f,u,out/2,y+h+.1),out,.14);k.tri(spot(f,u-w/2,.05,y+.1),spot(f,u+w/2,.05,y+.1),spot(f,u,.05,y+h),[[0,0],[w,0],[w/2,h]])})
  /** A shell over a statue on its console. */
  const statue=(f,u,y,h,{arm=false,shell=true}={})=>{
    loose(TRIM,PLAIN,()=>{block(f,u-.42,u+.42,y-.2,y,.72);block(f,u-.3,u+.3,y-.65,y-.2,.6,-.1,.12);if(shell){block(f,u-.62,u-.46,y,y+h*.92,.12);block(f,u+.46,u+.62,y,y+h*.92,.12);m.arch(f,u,y+h*.92,y+h*.92,.46,.17,.3,8)}})
    loose('#6d4f45',PLAIN,()=>block(f,u-.46,u+.46,y,y+h*.92,.015));const [x,z]=f.at(u,.36);figure(x,y,z,h,{ink:STATUE,turn:f.turn+90,arm,n:7})
  }
  const shield=(f,u,y,r)=>loose(PALE,PLAIN,()=>{k.polygon([[-.8,.7],[-.8,-.3],[0,-1.05],[.8,-.3],[.8,.7]].map(([a,b])=>spot(f,u+a*r,.14,y+b*r)));block(f,u-r*1.05,u+r*1.05,y+r*.7,y+r*1.15,.2);block(f,u-r*.35,u+r*.35,y+r*1.1,y+r*1.7,.26)})
  /** A shaft with a foot and a capital; rough: of blocks. */
  const post=(f,u,y0,y1,{w=.7,out=.24,rough=false}={})=>rough?m.pilaster(f,u,y0,y1,{w,out,step:.42}):loose(TRIM,PLAIN,()=>{block(f,u-w*.62,u+w*.62,y0,y0+.75,out+.1);block(f,u-w/2,u+w/2,y0+.75,y1-.5,out);for(const s of [-.26,0,.26])block(f,u+s*w-.03,u+s*w+.03,y0+1,y1-.7,out+.04,out-.02);block(f,u-w*.6,u+w*.6,y1-.5,y1-.25,out+.12);block(f,u-w*.72,u+w*.72,y1-.25,y1,out+.2)})
  return {...m,cornice,crest,statue,shield,post}
}

/** Windows in the measured walls. */
function openings(k,ground,data){
  // The survey closes Ottheinrich's wing with a flat roof at 9 metres. Its two upper storeys are open, so the floor lies lower.
  for(const b of data)for(const q of b.points)if(Math.abs(q[1]-9)<.1&&within([[17,-47],[36,-58],[53,-30],[34,-18]],q[0],q[2]))q[1]=6.9
  k.using({ink:'#8b8884',kind:PLAIN,...since(1556)},()=>k.lid([OTTO.courtIn.at(0),OTTO.courtIn.at(OTTO.courtIn.long),OTTO.fieldIn.at(0),OTTO.fieldIn.at(OTTO.fieldIn.long)],6.9))
  const m0=tools(k),{pane,cornice,crest,statue,post,loose,block,arch,ledge,figure}=m0,list=[],when=(from,draw)=>k.using(since(from),draw),twin=(f,u,y,w,h,o)=>list.push(...pane(f,u,y,w,h,{n:2,gap:.24,frame:.16,bars:[2,4],...o}))
  const seen=(f,g,u,y,w,h,o)=>{twin(f,u,y,w,h,{back:'open',deep:.6,...o});list.push(...[-1,1].map(s=>[g.at(across(f,g,u+s*(w+.24)/2)),y,'rect',w,h,.6,'open']))}
  // Ottheinrich's wing to the court: five bays, each with two windows and a statue.
  const c=OTTO.court,r=RUPERT,s=RUPERTS,t=RUPERTL
  when(1556,()=>{bays.forEach((b,i)=>{
    for(const s of [-1,1]){
      const u=b+s*1.45
      if(i!==2){twin(c,u,1.1,.66,3.1);crest(c,u,4.5,2.1,.62);loose(TRIM,PLAIN,()=>block(c,u-.8,u+.8,2.45,2.62,.06))}
      else list.push(...pane(c,b+s*2.05,1.2,.62,2.5,{bars:[2,4]}))
      seen(c,OTTO.courtIn,u,7.45,.66,2.6);loose(TRIM,PLAIN,()=>{block(c,u-1.05,u+1.05,10.3,10.5,.24);for(const q of [-1,1])k.beam(spot(c,u+q*.9,.1,10.6),spot(c,u+q*.15,.1,10.95),.2,.22)})
      seen(c,OTTO.courtIn,u,12.55,.66,2.1);loose(TRIM,PLAIN,()=>{block(c,u-1.05,u+1.05,14.85,15.02,.24);for(const q of [-1,1])k.beam(spot(c,u+q*.85,.1,15.15),spot(c,u+q*.15,.1,15.45),.18,.2)})
    }
    if(i!==2)statue(c,b,1.95,2.2,{arm:i%2===1});statue(c,b,7.95,2,{arm:i===2});statue(c,b,12.95,1.8,{arm:i===3})
  })
  for(let i=0;i<6;i++){const u=2.9+BAY*i+(i===0?.35:i===5?-.35:0);post(c,u,.75,6.35,{rough:true,w:.8});post(c,u,7.15,11.6);post(c,u,12.3,16)}
  for(const [y,h] of [[6.35,.8],[11.6,.7],[16,.78]])cornice(c,2.9,31.6,y,h,.5);loose(TRIM,PLAIN,()=>block(c,2.9,31.6,.55,.95,.2))
  // The portal with its two pairs of bearers and the tablet above.
  const p=bays[2];list.push([c.at(p),.78,'round',1.7,3.1,.8,'door']);loose(TRIM,PLAIN,()=>arch(c,p,.78,3.03,.86,.2,.2,10))
  loose(TRIM,PLAIN,()=>{for(const s of [-1,1])for(const [d,w] of [[1.2,.34],[2.62,.3]]){block(c,p+s*d-w/2,p+s*d+w/2,.78,1.9,.55);block(c,p+s*d-w*.7,p+s*d+w*.7,3.95,4.2,.6)};block(c,p-2.9,p+2.9,4.2,4.6,.62);block(c,p-1.15,p+1.15,4.6,6.1,.4);block(c,p-1.35,p+1.35,6.1,6.35,.55);block(c,p-.5,p+.5,6.35,7.3,.35)})
  loose(PALE,PLAIN,()=>block(c,p-.85,p+.85,4.85,5.85,.47));for(const s of [-1,1])for(const d of [1.2,2.62]){const [x,z]=c.at(p+s*d,.36);figure(x,1.9,z,2.05,{ink:STATUE,turn:c.turn+90,n:7})}
  // To the field: ten pairs of windows, two rows of them open to the sky or the hall.
  const e=OTTO.field;for(const u of steps(.9,e.long-.6,10)){seen(e,OTTO.fieldIn,u,12.2,.8,2.2,{frame:.18});seen(e,OTTO.fieldIn,u,7.35,.8,2.35,{frame:.18})}
  for(const u of steps(12,e.long-3,5))twin(e,u,.8,.6,3.4);for(const u of steps(3,e.long-2,7))list.push(...pane(e,u,-4.4,.6,1.2,{bars:[2,2]}))
  ledge(e,.2,e.long-.2,16.5,.3,.14)})
  // The end of the Hall of Mirrors beside it, older than its hall.
  when(1549,()=>{const g=GOTHIC;for(const u of [2.1,5.7]){list.push(...m0.round(g,u,2.6,1,3),...pane(g,u,-.6,.8,1.5,{bars:[2,2]}),...pane(g,u,-4.2,.8,1.5,{bars:[2,2]}))};list.push([g.at(1.5),8.3,'round',1,2.9,.6,'dark'],[g.at(6.6),8.3,'round',1,2.9,.6,'dark'],...pane(g,3.9,5.4,.5,.9,{bars:null}))})
  // The hall over the great cask: windows with tracery.
  when(1590,()=>{for(const [f,us,w] of [[CASK,[4.6,9.4],2.7],[CASKN,[3.2,7.6],1.9]])for(const u of us){
    list.push([f.at(u),-3.6,'pointed',w,4.3,.55,'pane']);const h=.7,r=w*.86;loose(TRIM,PLAIN,()=>{for(const q of [-w/6,w/6])block(f,u+q-.07,u+q+.07,-3.6,-.6,-.2,-.32);block(f,u-w/2-.1,u+w/2+.1,-3.85,-3.6,.14);for(const q of [-1,0,1])for(let i=0;i<6;i++){const g=t=>[u+q*w/3+Math.cos(t)*w/6,-.7+Math.sin(t)*w/6],a=g(i/6*Math.PI),b=g((i+1)/6*Math.PI);k.beam(spot(f,a[0],-.26,a[1]),spot(f,b[0],-.26,b[1]),.1,.1)};for(const q of [-1,1])for(let i=0;i<8;i++){const a=i/8*6.2832,b=(i+1)/8*6.2832,c=u+q*w*.14,y=-.7+r*.42;k.beam(spot(f,c+Math.cos(a)*w*.11,-.26,y+Math.sin(a)*w*.11),spot(f,c+Math.cos(b)*w*.11,-.26,y+Math.sin(b)*w*.11),.08,.08)}});void h
  }
  list.push([CASK.at(7.4),-8.3,'segment',1.7,2.2,.4,'door']);loose(TRIM,PLAIN,()=>{for(const f of [CASK,CASKN]){block(f,0,f.long,-5.4,-5.2,.12);block(f,-.1,f.long+.1,3.2,3.5,.3)}})})
  // King's hall, ladies' wing.
  when(1520,()=>{for(const u of [3,8,13,17.4])list.push(...pane(HALL,u,-2.6,1.7,3.8,{kind:'segment',bars:[3,5]}));for(const u of [2.4,5.6])list.push(...pane(HALLS,u,-2.4,1.3,3,{kind:'segment',bars:[2,4]}))})
  // Rupert's wing.
  when(1410,()=>{for(const [u,n] of [[3.1,4],[7.6,4],[12.6,2]])list.push(...pane(r,u,3.7,.5,2.1,{n,gap:.14,bars:[1,3]}));for(const u of [3.4,8.6])list.push(...pane(r,u,-2.4,.55,3.9,{n:3,gap:.16,bars:[2,6]}))
  for(const u of steps(.8,s.long-.6,6))list.push(...pane(s,u,3.7,.62,2.1,{n:2,gap:.18,bars:[1,3]}))
  for(const u of [14.4,9.8])list.push([s.at(u),-2.7,'round',1.35,3.7,.5,'pane']);list.push(...m0.door(s,6.2,-4.05,1.3,2.5),...pane(s,3,-1.8,.9,1,{kind:'round'}))
  for(const u of steps(.7,t.long-.4,5))list.push(...pane(t,u,3.6,.62,2.1,{n:2,gap:.18,bars:[1,3]}));for(const u of [3,8])list.push(...pane(t,u,-2,1,1.7));list.push(...m0.door(t,11.4,-3.9,1.5,2.7))})
  // Library, stair towers, the soldiers' house with the well hall.
  when(1524,()=>{for(const y of [-2.5,2,8.6])list.push(...pane(LIBRARY,2.4,y,.7,1.6,{n:2,gap:.18}));list.push(...pane(LIBRARY,8.2,-2.4,1.3,3.2,{kind:'round'}))})
  when(1556,()=>{for(const y of [-1,2.6,6.1,9.6,13.2])list.push(...pane(F([15.2,-44.6],[17.5,-43.5]),1.27,y,.8,1.2,{bars:[2,2]}))})
  for(const u of [1.75,4.8])list.push([WELL.at(u),-3.7,'pointed',2.4,3.7,2.4,'wall']);list.push([WELLN.at(3.4),-3.7,'pointed',2.6,3.7,2.4,'wall'])
  when(1525,()=>{for(const [f,us] of [[WELL,[1,2.4,4,5.5]],[WELLN,[1.2,2.7,4.2,5.6]]])for(const u of us)list.push(...pane(f,u,3.4,.8,1.5,{bars:[2,2]}))
  const long=F([42.1,12.8],[14.4,20.7]),back=F([17.9,37.4],[47.3,29.6]),west=F([8.9,25.9],[12,37.5]);for(const u of steps(1,27.6,8)){list.push(...pane(long,u,4.6,1,1.7,{bars:[2,3]}));list.push(...pane(long,u,1,1,1.8,{bars:[2,3]}))}
  for(const u of steps(1,29.5,8))list.push(...pane(back,u,4.6,.9,1.5,{bars:[2,3]}));for(const u of [2,5.2,8.6])for(const y of [-1.6,3.8])list.push(...pane(west,u,y,1.1,1.8,{bars:[2,3]}))})
  // Walls between the wings, and the ruins to the east and south.
  when(1524,()=>list.push(...pane(F([-28.4,2.3],[-25.7,1]).part(0,3),1.4,7,.7,1.4)))
  return list
}

/** The terraces of the great garden, laid out anew as a park since 1804. */
const inGarden=(x,z)=>x>104&&x<204&&z>2&&z<98||x>120&&x<204&&z>-36&&z<0||x>190&&x<226&&z>-186&&z<62

/** What the survey does not show. */
function more(k,ground,p,data){
  const m=tools(k),{pane,loose,block,cornice,crest,statue,shield,post,arch,figure,saddle,chimney,ledge,spire,cupola,flag}=m
  const u=(o,draw)=>k.using(o,draw)
  // What the surface model takes for trees on terraces and at walls.
  data.around.trees=data.around.trees.filter(([x,z])=>!(x>-50&&x<8&&z<-33&&z>-77||x>-14&&x<9&&z>58&&z<92))
  // The trees near the castle and in the garden are those of today.
  const near=data.around.trees.filter(([x,z])=>Math.hypot(x,z)<118||inGarden(x,z));data.around.trees=data.around.trees.filter(t=>!near.includes(t))
  u(since(1740),()=>{for(const [i,[x,z,h]] of near.entries()){const far=Math.hypot(x,z)>118;p.tree(x,z,{y:ground(x,z)-.3,h:Math.max(3,h*(far?1:.82)),ink:['#5d7540','#688048','#54703a','#74894c'][i%4],kind:far?'crown':h<5?'bush':'round'})}})
  u({item:{name:['Frederick’s Wing','Friedrichsbau'],text:['Built from 1601 to 1609 by Johannes Schoch for Elector Frederick IV, with his forebears in stone on the front and the palace chapel below. Carl Schäfer gave it back its roof and gables from 1893.','Von Johannes Schoch 1601 bis 1609 für Kurfürst Friedrich IV. gebaut, mit seinen Ahnen in Stein an der Front und der Schlosskapelle im Erdgeschoss. Carl Schäfer gab ihm ab 1893 Dach und Giebel zurück.']},...since(1607)},frederick)
  u({item:{name:['Hall of Mirrors','Gläserner Saalbau'],text:['Galleries on round arches, three above each other, from 1549 under Frederick II. The hall with mirrors from Venice behind them burned after the lightning of 1764.','Laubengänge auf Rundbögen, drei übereinander, um 1549 unter Friedrich II. gebaut. Der Saal mit Spiegeln aus Venedig dahinter brannte nach dem Blitzschlag von 1764 aus.']},...since(1549)},()=>{mirrors();oriel()})
  u({item:{name:['Bell Tower','Glockenturm'],text:['Begun as a low gun tower about 1490, later raised by storeys with eight sides. The lightning of 1764 burned it out.','Um 1490 als niedriger Geschützturm begonnen, später um achteckige Geschosse erhöht. Der Blitz von 1764 brannte ihn aus.']},...since(1490)},bell)
  u({item:{name:['Apothecary’s Tower','Apothekerturm'],text:['A gun tower of about 1490 that became a tower for living around 1600. Its floors are gone.','Ein Geschützturm von etwa 1490, um 1600 zum Wohnturm umgebaut. Seine Decken fehlen.']},...since(1490)},apothecary)
  u({item:{name:['Gate Tower','Torturm'],text:['Built from 1531 to 1541, 52 metres high from the moat. Two giants of stone guard the arms over the gate. The curved roof was added around 1716.','Von 1531 bis 1541 gebaut, 52 Meter hoch ab dem Graben. Zwei steinerne Riesen bewachen das Wappen über dem Tor. Die Haube kam um 1716 dazu.']},...since(1541)},gate)
  u({item:{name:['English Wing','Englischer Bau'],text:['Frederick V built it from 1612 to 1615 for his bride Elizabeth Stuart, on the rampart towards the town.','Friedrich V. baute ihn 1612 bis 1615 für seine Braut Elisabeth Stuart, auf dem Wall zur Stadt hin.']},...since(1615)},english)
  u({item:{name:['Altan','Altan'],text:['The terrace over the town, on tall arches in front of Frederick’s Wing. Two small round pavilions stand at its corners.','Die Terrasse über der Stadt, auf hohen Bögen vor dem Friedrichsbau. An ihren Ecken stehen zwei kleine Erker.']},...since(1607)},altan)
  u({item:{name:['Bridge House','Brückenhaus'],text:['The way into the castle: a gatehouse in front of the moat and a bridge of stone to the gate tower. Its drawbridge is long gone.','Der Weg in das Schloss: ein Torhaus vor dem Graben und eine steinerne Brücke zum Torturm. Die Zugbrücke ist längst verschwunden.']},...since(1541)},bridge)
  u({item:{name:['Elizabeth Gate','Elisabethentor'],text:['Frederick V had it put up in 1615 for his wife Elizabeth Stuart, in a single night according to the tale. Its columns are carved as tree trunks wound with ivy.','Friedrich V. ließ es 1615 für seine Frau Elisabeth Stuart errichten, der Sage nach in einer einzigen Nacht. Die Säulen sind als Baumstämme gemeißelt, von Efeu umrankt.']},...since(1615)},elizabeth)
  towers();court();phases(k,ground,p,m,{FRED,ENGLISH,VALLEY,OTTO,CASK,HALL,HALLS,BELL,APOTHECARY,GATE,DEEP,sideOf})
  function altan(){
    const ring=[[-46.6,-56.4],[-11,-73],[-8.4,-64],[-14,-60],[-22.5,-55.6],[-28,-51.5],[-38,-47.6],[-44.6,-46.4]],N_=F(ring[1],ring[0]),E_=F(ring[2],ring[1]),W_=F(ring[0],ring[7]),L=N_.long,top=-8.45,ops=steps(2.5,L-2.5,4).map(v=>[N_.at(v),-20,'round',5.6,8.6,3.2,'dark'])
    u({ink:ROUGH,kind:ASHLAR},()=>k.solid(ring,-22,top,{openings:ops,top:['#a9978a',PAVING]}))
    loose(TRIM,PLAIN,()=>{for(const v of steps(2.5,L-2.5,4))arch(N_,v,-20,-14.2,2.85,.5,.12,14);for(const f of [N_,E_,W_])block(f,-.1,f.long+.1,top-.5,top-.1,.35)})
    m.balustrade(N_,1.6,L-1.6,top,{h:1,every:3.1,out:-.15,ink:TRIM});m.balustrade(E_,.4,E_.long-1.4,top,{h:1,out:-.15,ink:TRIM})
    for(const [x,z] of [[-46.8,-56.2],[-11.6,-72.8]]){
      const R=arc(x,z,1.75,22.5,382.5,8),g=R.map((a,i)=>F(R[(i+1)%8],a)),inner=arc(x,z,1.45,22.5,382.5,8),H=R.map((_,i)=>F(inner[(i+1)%8],inner[i]))
      loose(TRIM,PLAIN,()=>{k.cone(x,z,.25,1.1,top-3.6,top-2.1,12);k.cone(x,z,1.1,1.85,top-2.1,top-.6,12);k.cone(x,z,2,2,top-.6,top-.1,16)})
      u({ink:RED,kind:ASHLAR},()=>k.solid(R,top-.1,top+3.4,{holes:[inner],openings:g.map(f=>[f.at(f.long/2),top+1.1,'rect',.72,1.6,.16,'open']),yard:H.map(f=>[f.at(f.long/2),top+1.1,'rect',.72,1.6,.16,'open'])}))
      loose(TRIM,PLAIN,()=>{k.cone(x,z,1.98,1.98,top+.75,top+.95,8);k.cone(x,z,2.1,2.15,top+3.2,top+3.5,8)})
      cupola(x,z,[[2.3,top+3.5],[2.05,top+4.1],[1.9,top+4.7],[1.55,top+5.4],[.95,top+5.95],[.35,top+6.4],[.1,top+7]],{n:8,ink:SLATES});m.finial(x,top+7,z,.9)
    }
    // The round turret at the corner of Frederick's wing.
    const [x,z]=[-28.9,-41.8];u({ink:RED,kind:ASHLAR},()=>k.cone(x,z,1.5,1.5,6.2,13.9,14));loose(TRIM,PLAIN,()=>{k.cone(x,z,.3,1.6,3.8,6.2,14);for(const y of [7.4,13.3])k.cone(x,z,1.72,1.72,y,y+.55,14)});loose(SLATES,SLATE,()=>k.cone(x,z,1.95,.06,13.85,19,14));m.finial(x,19,z,1)
    loose('#3a3532',DARK,()=>{for(const t of [250,320,20]){const g=sideOf(x,z,1.5,t,.6);k.quad(...[[.1,9.6],[.5,9.6],[.5,11.2],[.1,11.2]].map(([a,y])=>spot(g,a,.05,y)))}})
    // The terrace on the cask hall.
    for(const f of [CASK,CASKN])m.balustrade(f,.1,f.long-.1,3.5,{h:.95,out:-.2,ink:TRIM})
  }
  function bridge(){
    const x0=-2.3,x1=1.7,z0=61,z1=81.6,E_=F([x1,z1],[x1,z0]),W_=F([x0,z0],[x0,z1]),deck=-2.75,at=[67.2,75.6]
    u({ink:ROUGH,kind:RUBBLE},()=>k.solid([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],-20,deck,{top:['#9d8c80',PAVING],openings:[E_,W_].flatMap((f,i)=>at.map(z=>[f.at(i?z-z0:z1-z),-20,'round',6.6,14.6,2,'open']))}))
    u({ink:ROUGH,kind:ASHLAR},()=>{for(const [a,b] of [[x0,x0+.4],[x1-.4,x1]])k.solid([[a,z0],[b,z0],[b,z1],[a,z1]],deck,deck+1.1)})
    loose(TRIM,PLAIN,()=>{for(const [f,w] of [[E_,0],[W_,1]]){for(const z of at)arch(f,w?z-z0:z1-z,-20,-8.7,3.35,.42,.08,14);block(f,0,f.long,deck+1.05,deck+1.25,.08,-.48)}})
    // The house: red walls, a passage, a bay for the guard and a tiled roof with hipped ends.
    const S=F([-8.6,88.4],[4.8,87.1]),E=F(S.at(S.long),[4.1,80.4]),N=F(E.at(E.long),[-9,81.7]),W=F(N.at(N.long),S.at(0)),mid=S.long/2+.35,ops=[],foot=-15,eave=5.1
    for(const v of [2.3,mid-.2,S.long-2.2]){ops.push(...pane(S,v,2.2,1.05,1.5,{bars:[2,3]}));loose('#6f5a3c',PLAIN,()=>{for(const s of [-1,1])block(S,v+s*.92-.3,v+s*.92+.3,2.1,3.8,.09)})}
    for(const v of [2.4,6.8,11])ops.push(...pane(N,v,2.2,1,1.5,{bars:[2,3]}));for(const f of [E,W])ops.push(...pane(f,f.long/2,2.2,1,1.5,{bars:[2,3]}))
    ops.push([S.at(mid),-3.5,'round',2.6,3.9,3.45,'open']);const nu=(S.at(mid)[0]-N.at(0)[0])*N.d[0]+(S.at(mid)[1]-N.at(0)[1])*N.d[1];ops.push([N.at(nu),-3.5,'round',2.6,3.9,3.45,'open'])
    u({ink:'#b5705c',kind:PLASTER},()=>k.solid([S.at(0),W.at(0),N.at(0),E.at(0)],foot,eave,{openings:ops}))
    for(const f of [S,E,N,W])loose(DARKEN,PLAIN,()=>{block(f,-.08,f.long+.08,1,1.3,.14);block(f,-.1,f.long+.1,eave-.25,eave,.25)});for(const f of [S,N])for(const v of [0,f.long])m.quoins(f,v,-6,eave-.3,{out:.05});loose(DARKEN,PLAIN,()=>arch(S,mid,-3.5,-.9,1.35,.35,.12,12))
    u({ink:TILE,kind:TILES},()=>{const [x,z]=[(S.at(0)[0]+E.at(E.long)[0])/2,(S.at(0)[1]+E.at(E.long)[1])/2];k.roof(frame(x,z,S.turn),S.long,E.long,eave,4.4,{over:.5,hip:1.6})})
    {const g=S.frame(1.9,.45);loose(DARKEN,PLAIN,()=>{k.box(g,2.1,.95,-3.2,-.5);k.box(g,2.3,1.1,-3.45,-3.2)});loose(TILE,TILES,()=>k.roof(g,2.3,1.2,-.5,1.1,{hip:.6,over:.1}));loose('#363e45',GLASS,()=>k.quad(...[[-.4,-2.3],[.4,-2.3],[.4,-1.1],[-.4,-1.1]].map(([a,y])=>spot(S,1.9+a,.96,y))))}
  }
  function elizabeth(){
    const f=F([-61.5,95.3],[-50.2,93.9]),c=f.long/2,g=-1.1,R=n=>[f.at(c-n),f.at(c+n),f.at(c+n,-1.05),f.at(c-n,-1.05)],back=F(f.at(f.long,-1.05),f.at(0,-1.05)),w=.95,y1=g+4.35
    u({ink:'#b9806c',kind:ASHLAR},()=>k.solid(R(3.3),g-.4,g+5.7,{openings:[[f.at(c),g,'round',1.95,3.35,.53,'open'],[back.at(back.long-c),g,'round',1.95,3.35,.53,'open'],...[-1,1].flatMap(s=>[[f.at(c+s*2.35),g+1,'round',.48,1,.22,'stone'],[f.at(c+s*2.35),g+2.5,'round',.48,1.25,.22,'stone']])]}))
    loose('#b07863',PLAIN,()=>{arch(f,c,g,g+2.37,1,.24,.1,12)
      for(const s of [-1,1]){block(f,c+s*2.35-w,c+s*2.35+w,g-.2,g+.95,.62);block(f,c+s*2.35-w-.1,c+s*2.35+w+.1,g-.3,g+.15,.72)
        for(const d of [-.6,.6]){const [x,z]=f.at(c+s*2.35+d,.32);k.cone(x,z,.27,.25,g+.95,g+1.15,10);for(let i=0;i<9;i++)k.cone(x,z,i%2?.18:.215,i%2?.215:.18,g+1.15+i*.33,g+1.15+(i+1)*.33,9);k.cone(x,z,.18,.32,g+4.1,g+4.4,10)}
        block(f,c+s*2.35-w,c+s*2.35+w,y1,g+4.75,.5);block(f,c+s*2.35-w+.05,c+s*2.35+w-.05,g+4.75,g+5.35,.42);for(const d of [-.75,.75])block(f,c+s*2.35+d-.14,c+s*2.35+d+.14,g+4.8,g+5.3,.5);block(f,c+s*2.35-w-.2,c+s*2.35+w+.2,g+5.35,g+5.7,.78,-1.15)
        // Half a scroll gable on each side.
        for(let i=0;i<8;i++){const h=t=>[c+s*(3.4-t*1.75),g+5.75+t*t*.62],a=h(i/8),b=h((i+1)/8);block(f,Math.min(a[0],b[0]),Math.max(a[0],b[0]),g+5.7,b[1]+.12,.55)}
        for(let i=0;i<10;i++){const h=t=>[c+s*1.62+Math.cos(t)*.26,g+6.38+Math.sin(t)*.26],a=h(i/10*6.2832),b=h((i+1)/10*6.2832);k.beam(spot(f,a[0],.05,a[1]),spot(f,b[0],.05,b[1]),1.05,.16)}
        const [x,z]=f.at(c+s*.8,.22);figure(x,g+3.35,z,1.25,{ink:STATUE,turn:f.turn+90,arm:true,n:6});const [x2,z2]=f.at(c+s*.45,.2);k.box(frame(x2,z2,f.turn),.75,.24,g+4.75,g+5.1);k.cone(...f.at(c+s*.22,.2),.13,.1,g+5,g+5.3,7)
      }
      block(f,c-1.35,c+1.35,g+4.6,g+4.75,.25);block(f,c-1.5,c+1.5,g+5.4,g+5.7,.4);block(f,c-1.15,c+1.15,g+5.7,g+6.7,.2,-.9);block(f,c-1.3,c+1.3,g+6.7,g+6.85,.35,-1)})
    // Stumps of the wall that once ran on.
    u({ink:'#a08d7c',kind:RUBBLE},()=>{for(const s of [-1,1])for(const [a,b,h] of s>0?[[3.3,3.9,5],[3.9,4.4,3.4],[4.4,5.4,1.7]]:[[3.3,3.7,3],[3.7,4.3,2.1],[4.3,5.5,.9]])k.solid([f.at(c+s*(s>0?a:b),-.1),f.at(c+s*(s>0?b:a),-.1),f.at(c+s*(s>0?b:a),-1),f.at(c+s*(s>0?a:b),-1)],g-.4,g+h)})
  }
  function towers(){
    const dark=(g,c,y,w,h)=>loose('#332f2c',DARK,()=>k.quad(...[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(([a,b])=>spot(g,c+a,.07,y+b))))
    for(const [a,b,r,list,y0] of [[62.06,34.72,12.35,[[20,2],[55,-2],[95,2],[60,9],[100,9.5],[30,10],[75,-6]],1490],[-89.38,-18.88,14.15,[[200,-4],[240,-8],[285,-6],[320,-10],[215,3],[265,2],[340,-3]],1533],[-33.86,55.73,5.25,[[150,-8],[210,-8],[260,-11],[180,-12],[110,-11]],1525]])for(const [t,y] of list)u(since(y0),()=>{const g=sideOf(a,b,r,t,2);dark(g,1,y,1.15,.6);loose(TRIM,PLAIN,()=>{block(g,.3,1.7,y+.6,y+.85,.12);block(g,.3,1.7,y-.22,y,.12)})})
    // The two electors on the Thick Tower with the tablet between them.
    const g=sideOf(-89.38,-18.88,14.15,165,7);u(since(1616),()=>{loose(TRIM,PLAIN,()=>{block(g,2.4,4.6,.2,3.2,.3);block(g,2.2,4.8,3.2,3.6,.5)});loose(PALE,PLAIN,()=>block(g,2.6,4.4,.5,2.9,.34));for(const s of [1.2,5.8])statue(g,s,.4,2.3)})
    // The ruined upper storey of Rupert's wing.
    u({ink:'#b9a18b',kind:RUBBLE,...since(1693)},()=>{const f=RUPERT;[14,13.6,13.7,12.9,13,12.3,12.4,11.7].forEach((h,i,a)=>{const w=f.long/a.length,p=f.part(i*w,(i+1)*w);k.solid([p.at(0),p.at(w),p.at(w,-.9),p.at(0,-.9)],10.2,h,{openings:i%2?[]:[[p.at(w/2),10.6,'rect',.75,1.05,.45,'open'],[p.at(w/2,-.9),10.6,'rect',.75,1.05,.45,'open']]})});
      for(const [f,n] of [[RUPERTS,7],[RUPERTL,6]])for(let i=0;i<n;i++){const w=f.long/n,p=f.part(i*w,(i+1)*w);k.solid([p.at(.1),p.at(w*.62),p.at(w*.62,-.7),p.at(.1,-.7)],7.6,8.7+[1.6,.6,2,.9,1.3,.3,1.7][i])}})
    // The oriel of the library.
    u(since(1524),()=>{const l=LIBRARY.part(3.6,7.6,0),b=[l.at(0),l.at(.7,1.35),l.at(3.3,1.35),l.at(4)],o=[];const s=[F(b[0],b[1]),F(b[1],b[2]),F(b[2],b[3])];s.forEach((f,i)=>o.push(...pane(f,f.long/2,6.2,i===1?.55:.6,2.2,{n:i===1?3:1,gap:.16,bars:[1,3]})))
    loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++){const q=(i+1)/5,c=l.at(2),h=b.map(([x,z])=>[c[0]+(x-c[0])*(.35+.65*q),c[1]+(z-c[1])*(.35+.65*q)]);k.solid([...h].reverse(),4+i*.3,4.3+i*.3)}});u({ink:RED,kind:ASHLAR},()=>k.solid([...b].reverse(),5.5,9.1,{openings:o}));loose(TRIM,PLAIN,()=>{for(const f of s){block(f,-.05,f.long+.05,5.5,5.75,.12);block(f,-.05,f.long+.05,8.9,9.2,.16)}});loose(SLATES,SLATE,()=>{const t=l.at(2,.05);for(const f of s)k.tri(spot(f,-.1,.15,9.2),spot(f,f.long+.1,.15,9.2),[t[0],10.6,t[1]],[[0,0],[2,0],[1,2]])})})
  }
  function court(){
    // The basin of the well in the garden of the court.
    u(since(1840),()=>{const [x,z]=[20.6,-1.2],g=ground(x,z);loose('#a5958a',PLAIN,()=>{k.cone(x,z,.42,.3,g,g+1.25,8);k.cone(x,z,.5,1.35,g+1.2,g+1.75,12);k.cone(x,z,1.4,1.4,g+1.72,g+1.86,12);k.cone(x,z,.24,.17,g+1.8,g+2.6,8);k.cone(x,z,.2,.75,g+2.6,g+2.95,12)});loose('#6f7f78',GLASS,()=>{k.cone(x,z,1.25,1.25,g+1.86,g+1.89,12);k.cone(x,z,.62,.62,g+2.95,g+2.97,12)})})
    // Steps up to the portal of Ottheinrich's wing.
    u(since(1556),()=>{const f=F([25,-34],[28.6,-27.7]);loose('#a9978a',PLAIN,()=>{for(let i=0;i<8;i++)block(f,.9-i*.02,f.long-.9+i*.02,-3.4,.55-i*.5,3+i*.34,2.4)})})
    // Stone posts and lanterns.
    u(since(1850),()=>{loose('#8f857b',PLAIN,()=>{for(let i=0;i<14;i++){const t=i/13,a=-12+t*17,b=-14-t*9-Math.sin(t*3)*2.6;k.cone(a,b,.16,.13,ground(a,b),ground(a,b)+.8,7)}for(const [a,b] of [[-4,12],[-4,16],[-3.4,22]])k.cone(a,b,.2,.16,ground(a,b),ground(a,b)+.8,7)})
    for(const [a,b] of [[6,8],[8,-16],[-48,-12],[-52,30],[-58,60]]){const y=ground(a,b);loose('#33363a',IRON,()=>k.cone(a,b,.07,.05,y,y+3.6,6));loose('#efe9d8',PLAIN,()=>{k.cone(a,b,.12,.24,y+3.55,y+3.8,8);k.cone(a,b,.24,.08,y+3.8,y+4.05,8)})}})
    // Vines on the walls.
    u(since(1740),()=>loose('#4f6d35',LEAVES,()=>{for(const [q,a,b,h,y0] of [[RUPERTS,8,11,5.5,-4.4],[HALL,.5,2.4,5,-4.6],[F([42.1,12.8],[14.4,20.7]),4,8,3.4,-1],[F([17.7,-46.6],[33.5,-19.1]),.6,2.6,3,-4.2]])for(let i=0,n=(b-a)*h*2.2;i<n;i++){const t=(i*.618)%1,y=y0+h*((i*.381+.1)%1)*(1-.35*Math.abs(t-.5)),v=a+(b-a)*t;k.polygon(Array.from({length:6},(_,j)=>spot(q,v+Math.cos(j*1.047+i)*.55,.08+(i%4)*.05,y+Math.sin(j*1.047+i)*.55)))}}))
  }
  function mirrors(){
    const f=F([8,-41.2],[15.3,-44.65]),L=f.long,ops=[]
    for(const c of [L*.27,L*.73]){ops.push([f.at(c),-3.5,'round',3.3,3.5,2.4,'wall']);loose(TRIM,PLAIN,()=>arch(f,c,-3.5,-1.65,1.66,.3,.1,12))}
    for(const y of [.9,5.9])for(const c of steps(.5,L-.5,3)){ops.push([f.at(c),y+.95,'round',2.05,2.75,2.4,'wall']);loose(TRIM,PLAIN,()=>{arch(f,c,y+2.65,y+2.65,1.04,.2,.09,10);block(f,c-1.02,c+1.02,y+.82,y+.96,.06,-.3)})}
    u({ink:BUFF,kind:PLASTER},()=>front(k,f,[[0,-7],[L,-7],[L,11],[0,11]],ops))
    for(const y of [.9,5.9])for(const c of [.5,L/3+.17,L*2/3-.17,L-.5]){const [x,z]=f.at(c,-.16);loose(TRIM,PLAIN,()=>{k.column(x,z,.19,y+.95,y+2.7,{n:9})})}
    {const [x,z]=f.at(L/2,-.2);loose(TRIM,PLAIN,()=>k.column(x,z,.34,-3.6,-1.5,{n:10}))}
    loose(TRIM,PLAIN,()=>{for(const y of [.6,5.6])block(f,0,L,y,y+.24,.14);block(f,-.1,L+.1,10.7,11.05,.3)});shield(f,L/2,.2,.5)
    const P=(v,o,y)=>spot(f,v,o,y);u({ink:TILE,kind:TILES},()=>k.quad(P(-.1,.5,10.9),P(L+.1,.5,10.9),P(L+.1,-3.4,13.5),P(-.1,-3.4,13.5)));u({ink:BUFF,kind:PLASTER},()=>{const w=F(f.at(L),f.at(L,-3.4));front(k,w,[[0,-7],[3.4,-7],[3.4,13.4],[0,11]])})
    // The narrow house beside it with its stepped gable and a sundial.
    const h=F([3.56,-34.83],[8.95,-37.68]),H=h.long,line=[[H,10.3],[H,10.9],[H-.55,10.95],[H-.7,11.9],[H-1.25,12],[H-1.35,13.2],[H-1.9,13.3],[H-2.05,14.6],[H-2.5,14.75],[H-2.6,15.9]],o2=[]
    for(const y of [-1.2,3,7.1])o2.push(...pane(h,H/2,y,.46,1.7,{n:4,gap:.12,bars:[1,3]}));o2.push(...pane(h,H/2,11.4,.5,1.1,{n:2,gap:.12,bars:[1,2]}),...m.door(h,H*.5,-5.5,1.9,2.6,'round','dark',.4))
    u({ink:BUFF,kind:PLASTER},()=>front(k,h,[[0,-8],[H,-8],...line,...line.slice().reverse().map(([a,y])=>[H-a,y])],o2,.5))
    loose(TRIM,PLAIN,()=>{for(const s of [0,1])for(let i=0;i<line.length;i+=2){const [a,y]=line[i+1]||line[i],x=s?H-a:a,[c,d]=h.at(x+(s?-.05:.05),-.2);k.cone(c,d,.24,.14,y-.1,y+.55,7);k.cone(c,d,.18,.02,y+.55,y+.95,7)}for(let i=0;i<14;i++){const g=t=>[H/2+Math.cos(t)*.95,9.95+Math.sin(t)*.75],a=g(i/14*6.2832),b=g((i+1)/14*6.2832);k.beam(spot(h,a[0],.1,a[1]),spot(h,b[0],.1,b[1]),.07,.05)}});m.quoins(h,0,-6,10.3,{out:.1});m.quoins(h,H,-6,10.3,{out:.1})
  }
  // The Gothic oriel towards the hill, on a corbel, with open arches and a hat of stone slabs.
  function oriel(){
    const l=GOTHIC.part(2.9,5.3,0),b=[l.at(0),l.at(.5,1),l.at(1.9,1),l.at(2.4)],s=[F(b[0],b[1]),F(b[1],b[2]),F(b[2],b[3])],c=l.at(1.2),t=l.at(1.2,.05)
    loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++){const q=.25+.75*(i+1)/5;k.solid(b.map(([x,z])=>[c[0]+(x-c[0])*q,c[1]+(z-c[1])*q]).reverse(),6+i*.4,6.4+i*.4)}})
    u({ink:RED,kind:ASHLAR},()=>k.solid([...b].reverse(),8,12.6,{openings:s.map((f,i)=>[f.at(f.long/2),9,'pointed',i===1?.95:.72,2.9,.3,'dark'])}))
    loose(TRIM,PLAIN,()=>{for(const f of s){block(f,-.05,f.long+.05,8,8.25,.14);block(f,-.05,f.long+.05,12.4,12.7,.16)}});loose(SLATES,SLATE,()=>{for(const f of s)k.polygon([spot(f,-.12,.18,12.7),spot(f,f.long+.12,.18,12.7),[t[0],14.8,t[1]]])})
  }
  function bell(){
    const [x,z]=BELL,oct=arc(x,z,7.7,22.5,382.5,8),hole=arc(x,z,6.4,22.5,382.5,8),f=oct.map((a,i)=>F(oct[(i+1)%8],a)),W={ink:ROUGH,kind:ASHLAR}
    u({ink:ROUGH,kind:RUBBLE},()=>{k.cone(x,z,9.3,8.8,-22,11.2,40);k.cone(x,z,8.8,7.3,11.2,12.2,40)});loose(TRIM,PLAIN,()=>k.cone(x,z,8.95,8.95,11,11.25,40))
    loose('#3a3532',DARK,()=>{for(const [a,y] of [[40,2],[95,5],[330,0],[10,7],[70,-3],[300,5],[240,4]]){const g=sideOf(x,z,9,a,1.3);k.quad(spot(g,.1,.06,y),spot(g,1.2,.06,y),spot(g,1.2,.06,y+.7),spot(g,.1,.06,y+.7))}})
    const low=[],high=[],yard=[];f.forEach((g,i)=>{const c=g.long/2;u(since(1549),()=>{if(i!==4)low.push(...pane(g,c,12.9,.62,1.9,{n:2,gap:.2,bars:[1,2]}),...pane(g,c,17.1,.6,3.3,{n:2,gap:.2,kind:'pointed',bars:[1,3],frame:.14}))})
      high.push([g.at(c),23.9,'round',1.9,3.6,.65,'open']);yard.push([g.at(c,-1.2),23.9,'round',1.9,3.6,.65,'open']);u(since(1601),()=>loose(TRIM,PLAIN,()=>{arch(g,c,23.9,26.55,.96,.24,.1,10);block(g,c-.07,c+.07,23.9,26.4,-.45,-.7);for(const s of [-1,1])for(let j=0;j<5;j++){const t=q=>[c+s*.48+Math.cos(q)*.42,26+Math.sin(q)*.42],a=t(j/5*Math.PI),b=t((j+1)/5*Math.PI);k.beam(spot(g,a[0],-.55,a[1]),spot(g,b[0],-.55,b[1]),.1,.1)}}))
      for(const [y0,a,b] of [[1549,12,22.3],[1601,22.8,28.6]])u(since(y0),()=>{for(const q of [0,g.long])m.quoins(g,q,a,b,{w:.95,h:.62,out:.07})})
      u(since(1549),()=>loose(TRIM,PLAIN,()=>{block(g,-.15,g.long+.15,22.3,22.75,.34);block(g,-.1,g.long+.1,16.2,16.45,.14)}));u(since(1601),()=>loose(TRIM,PLAIN,()=>block(g,-.2,g.long+.2,28.5,28.95,.4)))
    })
    u({...W,...since(1549)},()=>k.solid(oct,11.3,22.6,{openings:low}));u({...W,...since(1601)},()=>k.solid(oct,22.6,28.8,{holes:[hole],openings:high,yard}));u({ink:'#8f8478',kind:PAVING,...since(1601)},()=>k.lid(hole,23.2))
    // The stair turret on the court side.
    const [a,b]=[18.6,-65.6];u(since(1549),()=>{u(W,()=>{k.cone(a,b,2,2,-9,28.9,14);loose('#3a3532',DARK,()=>{for(const [y,t] of [[13,215],[16.5,235],[20,215],[24,235],[27,215],[8,225]]){const g=sideOf(a,b,2.02,t,.6);k.quad(spot(g,0,.03,y),spot(g,.55,.03,y),spot(g,.55,.03,y+1.1),spot(g,0,.03,y+1.1))}})});loose(TRIM,PLAIN,()=>{for(const y of [14.6,18.4,22.4,28.6])k.cone(a,b,2.15,2.15,y,y+.28,14)})})
    u(since(1952),()=>flag(x+1,23.2,z-1,16,['#2d2b29','#dcb63c'],70))
  }
  function apothecary(){
    const [x,z]=APOTHECARY,turns=[345,15,45,75,105,135,165,195],flats=turns.map(a=>[a,2.6]),ring=drumOf(x,z,9.4,flats,40),hole=drumOf(x,z,7.5,flats,40),ops=[],yard=[]
    for(const t of turns){const g=sideOf(x,z,9.4,t,2.6),c=1.3;for(const [y,h,open] of [[15.6,2.3,1],[10.4,2.3,1],[4.6,2,0],[-1.2,1.3,0]]){if(!open&&(t===195||t===345))continue;u(since(open?1600:1490),()=>{ops.push([g.at(c),y,'rect',1.75,h,open?.95:.4,open?'open':'pane']);if(open)yard.push([sideOf(x,z,7.5,t,2.6).at(c),y,'rect',1.75,h,.95,'open']);loose(TRIM,PLAIN,()=>{for(const s of [-1,0,1])block(g,c+s*.9-(s?.1:.06),c+s*.9+(s?.1:.06),y,y+h,s?.06:-.15,-.3);block(g,c-1,c+1,y+h,y+h+.2,.07);block(g,c-1.05,c+1.05,y-.18,y,.12)})})}}
    u({ink:ROUGH,kind:RUBBLE},()=>{k.solid(ring,-13,9,{openings:ops.filter(o=>o[1]<8)});u(since(1600),()=>k.solid(ring,9,18.8,{holes:[hole],openings:ops.filter(o=>o[1]>8),yard}))
      // Broken edge.
      u(since(1693),()=>{for(let i=0;i<20;i++){const h=[2.2,1.2,2.4,.4,2.6,1.6,0,2.3][i*3%8];if(h)k.solid([...arc(x,z,9.4,i*18,i*18+15,4),...arc(x,z,7.5,i*18,i*18+15,4).reverse()],18.8,18.8+h)}})});u({ink:'#857b70',kind:PAVING,...since(1600)},()=>k.lid(hole,9.05))
  }
  function gate(){
    const f=GATE.map((a,i)=>F(a,GATE[(i+1)%4])),[S,E,N,O]=f,ops=[[S.at(S.long/2),-4.7,'round',3.6,5.2,5,'dark'],[N.at(N.long/2),-4.4,'pointed',3.4,5,5,'dark']]
    f.forEach((g,i)=>{const c=g.long/2;for(const q of i===0?[-3.4,3.4]:i===2?[-4.6,-3.4,3.4,4.6]:[-3.6,0,3.6])ops.push(...pane(g,c+q,21.6,.75,1.3,{bars:[2,2]}));for(const [q,y] of [[-3.8,15.4],[0,16.2],[3.8,15.2],[-3.6,9],[3.6,9.3]])if(i!==0||y>12)ops.push(...pane(g,c+q,y,.5,1.5,{bars:null}))
      loose(DARKEN,PLAIN,()=>{for(const [y,h,o] of [[20.3,.3,.2],[13,.3,.2],[24,.45,.42]])block(g,-o,g.long+o,y,y+h,o)});m.frieze(g,0,g.long,6.6,{every:.95,drop:.75,out:.3,ink:DARKEN})
    })
    u({ink:'#a87868',kind:ASHLAR},()=>k.solid(GATE,-19,24.3,{openings:ops}));loose(TRIM,PLAIN,()=>{arch(S,S.long/2,-4.7,-1.3,1.82,.45,.12,12)})
    // Clocks on three sides.
    for(const g of [S,E,N,O]){const c=g.long/2,y=22.1,disc=(r,o,ink)=>loose(ink,PLAIN,()=>k.polygon(Array.from({length:24},(_,i)=>spot(g,c+Math.cos(i/24*6.2832)*r,o,y+Math.sin(i/24*6.2832)*r))));if(g===O)continue;disc(1.45,.08,'#8f887a');disc(1.3,.1,'#cfc8b0');disc(.75,.12,'#566257');loose('#c9a24a',PLAIN,()=>{for(let i=0;i<12;i++){const a=i/12*6.2832;k.beam(spot(g,c+Math.cos(a)*.95,.14,y+Math.sin(a)*.95),spot(g,c+Math.cos(a)*1.2,.14,y+Math.sin(a)*1.2),.09,.04)}k.beam(spot(g,c,.16,y),spot(g,c+.55,.16,y+.35),.12,.04);k.beam(spot(g,c,.16,y),spot(g,c-.35,.16,y+1),.09,.04)})}
    // The arms between two giants over the gate.
    const c=S.long/2;loose(DARKEN,PLAIN,()=>{block(S,c-2,c+2,7.2,11,.12);block(S,c-2.2,c-1.9,7.2,11.2,.3);block(S,c+1.9,c+2.2,7.2,11.2,.3);block(S,c-2.3,c+2.3,11.1,11.5,.45);arch(S,c,11.5,11.5,1.7,.3,.3,10);for(const s of [-1,1]){const [x,z]=S.at(c+s*3,.5);k.cone(x,z,.15,.8,6.4,7.4,10)}});shield(S,c-.8,9,.7);shield(S,c+.8,9,.7)
    for(const s of [-1,1]){const [x,z]=S.at(c+s*3,.55);figure(x,7.4,z,3.4,{ink:'#8a6a5c',turn:S.turn+90});loose('#4c4642',IRON,()=>k.beam(spot(S,c+s*3.7,.9,7.4),spot(S,c+s*3.9,.7,12.2),.08))}
    // The curved roof with its lantern.
    u(since(1718),()=>{const x=-.75,z=54.6,turn=S.turn+45-90;cupola(x,z,[[10.2,24.2],[8.9,25.1],[7.7,26.5],[6.2,28],[4.2,29.2],[2.2,30],[1.5,30.3]],{n:4,turn,ink:'#54585e'})
    loose('#c9c3b4',PLAIN,()=>{for(let i=0;i<8;i++){const a=(i/8*360+22.5)/57.2958;k.cone(x+Math.sin(a)*1.05,z-Math.cos(a)*1.05,.12,.12,30.3,32.7,6)}});u({ink:'#54585e',kind:PLAIN},()=>{k.cone(x,z,1.3,1.3,30,30.7,8);k.cone(x,z,1.5,1.3,32.6,32.9,8);k.cone(x,z,1.3,.9,32.9,33.7,8);k.cone(x,z,.9,.12,33.7,34.7,8)});m.finial(x,34.7,z,1.8)
    for(const g of f){const c=g.long/2;loose('#54585e',SLATE,()=>{for(const q of [-2.2,2.2]){const p=(a,o,y)=>spot(g,c+q+a,o,y);k.polygon([p(-.4,-2.1,25.9),p(.4,-2.1,25.9),p(0,-2.1,26.7)]);k.quad(p(-.5,-2,25.8),p(0,-2,26.8),p(0,-3.2,26.9),p(-.5,-3.2,26.4));k.quad(p(0,-2,26.8),p(.5,-2,25.8),p(.5,-3.2,26.4),p(0,-3.2,26.9))}})}})
  }
  function english(){
    const S=ENGLISH,L=S.long,T=1.4,ops=[],yard=[],ring=(a,b,o=0,t=T)=>[S.at(a,o),S.at(b,o),S.at(b,o-t),S.at(a,o-t)],inner=F(S.at(L,-T),S.at(0,-T))
    for(const u0 of steps(3.2,L-.8,12)){
      ops.push([S.at(u0),5.4,'rect',1.35,5.1,.72,'open'],[S.at(u0),-3.9,'rect',1.35,5,.45,'pane']);yard.push([S.at(u0,-T),5.4,'rect',1.35,5.1,.72,'open'])
      loose(PALE,PLAIN,()=>{for(const [y,h] of [[5.4,5.1],[-3.9,5]]){for(const s of [-1,1])block(S,u0+s*.82-.14,u0+s*.82+.14,y-.1,y+h+.1,.16);block(S,u0-1.05,u0+1.05,y+h+.1,y+h+.4,.24);block(S,u0-1,u0+1,y-.35,y-.1,.2)}block(S,u0-.05,u0+.05,-3.9,1.1,-.25,-.35);block(S,u0-.67,u0+.67,-.8,-.7,-.25,-.35)})
    }
    const W={ink:PALE,kind:ASHLAR};u(W,()=>k.solid(ring(0,L),-21,12.66,{openings:[...ops,...yard]}))
    loose(PALE,PLAIN,()=>{for(const [y,h,o] of [[12.4,.5,.45],[3.4,.4,.3],[-5.2,.4,.3]])block(S,0,L,y,y+h,o)});u(W,()=>k.solid(ring(3.5,L-4.5,-.1,.9),12.66,13.6))
    // Two pieces of its gables, open to the sky.
    for(const [a,b] of [[6.6,16],[20.4,28.8]]){const o=[],w=(b-a)/2;for(const s of [-1,1]){const c=(a+b)/2+s*w*.5;for(const q of [-.55,.55])for(const d of [-.1,-1])o.push([S.at(c+q,d),14.9,'rect',.8,2.7,.45,'open']);loose(PALE,PLAIN,()=>{for(const q of [-1.15,0,1.15])block(S,c+q-.12,c+q+.12,14.7,17.8,.12)})}
      u(W,()=>k.solid(ring(a,b,-.1,.9),13.6,18.7,{openings:o}));loose(PALE,PLAIN,()=>{block(S,a-.3,b+.3,18.6,19.2,.5,-1.2);for(const c of [a+.4,(a+b)/2,b-.4])block(S,c-.4,c+.4,13.6,18.6,.22)})}
    // Towards the valley: a tall storey with round arches.
    const V=VALLEY,o=[],t=1.5;for(const v of steps(.6,V.long-1,8))for(const d of [0,-t])o.push([V.at(v,d),4.7,'round',1.35,4.4,.75,'open'])
    u({ink:ROUGH,kind:ASHLAR},()=>k.solid([V.at(0),V.at(V.long),V.at(V.long,-t),V.at(0,-t)],3.4,10.8,{openings:o}));loose(PALE,PLAIN,()=>{block(V,-.2,V.long+.2,3.3,3.65,.3);block(V,0,V.long,10.5,10.9,.3);for(const v of steps(.6,V.long-1,8))arch(V,v,4.7,8.4,.7,.2,.12,8)})
  }
  function frederick(){
    const L=FRED.long,WALL={ink:RED,kind:ASHLAR},ROOF={ink:SLATES,kind:SLATE},foot={south:-8.6,north:-19}
    for(const f of [FRED,NORTH]){
      const south=f===FRED,ops=[]
      for(let b=0;b<4;b++){
        const c=L/4*(b+.5)
        for(const s of [-1,1]){
          const v=c+s*1.7;ops.push(...pane(f,v,south?-3.4:-3.6,1.55,south?3.7:4,{kind:'round',bars:null,frame:0}));loose(TRIM,PLAIN,()=>arch(f,v,south?-3.4:-3.6,south?-.48:-.4,.78,.24,.12,10))
          // Tracery: a shaft, two small arches and a ring.
          loose(PALE,PLAIN,()=>{const w=(a,y0,y1)=>block(f,a-.05,a+.05,y0,y1,-.12,-.24);w(v,-3.5,-.6);for(const q of [-.39,.39])for(let i=0;i<6;i++){const g=t=>[v+q+Math.cos(t)*.36,-.95+Math.sin(t)*.36],a=g(i/6*Math.PI),b2=g((i+1)/6*Math.PI);k.beam(spot(f,a[0],-.18,a[1]),spot(f,b2[0],-.18,b2[1]),.09,.09)}for(let i=0;i<10;i++){const g=t=>[v+Math.cos(t)*.3,-.12+Math.sin(t)*.3],a=g(i/10*6.2832),b2=g((i+1)/10*6.2832);k.beam(spot(f,a[0],-.18,a[1]),spot(f,b2[0],-.18,b2[1]),.09,.09)}block(f,v-.75,v+.75,-2.35,-2.25,-.12,-.24)})
          for(const [y,h] of [[3.4,2.85],[9.35,2.2]]){ops.push(...pane(f,v,y,.8,h,{n:2,gap:.26,frame:.2,bars:[2,5]}));crest(f,v,y+h+.3,2.6,.5);loose(TRIM,PLAIN,()=>{for(const q of [-1,1])block(f,v+q*.85-.12,v+q*.85+.12,y-.55,y-.2,.2)})}
          crest(f,v,.75,2.4,.42)
        }
        if(south){statue(f,c,-2.6,2.3,{arm:b%2===0});statue(f,c,3.6,2.2,{arm:b===1});statue(f,c,9.5,2.1,{arm:b===2})}
        else for(const [a,b2] of [[-4,1.3],[2.6,7.2],[8.6,12.9]])post(f,c,a,b2,{w:.5})
      }
      for(let i=0;i<5;i++){const v=Math.max(.45,Math.min(L-.45,L/4*i));post(f,v,-4.4,1.3,{rough:true,w:.8});post(f,v,2.6,7.2);post(f,v,8.6,12.9)}
      for(const [y,h] of [[1.3,.8],[7.2,.75],[12.9,.9]])cornice(f,0,L,y,h,.55);for(const y of [2.1,7.95])loose(TRIM,PLAIN,()=>block(f,0,L,y,y+.5,.12))
      u(WALL,()=>front(k,f,[[0,foot[south?'south':'north']],[L,foot[south?'south':'north']],[L,13.8],[0,13.8]],ops))
      const all=draw=>{for(const [a,b] of FULL)u(since(a,b),draw)}
      for(const c of [L/4,L*3/4])south?gable(f,c,south):all(()=>gable(f,c,south))
      // The dormer between the gables, and the small ones in the roof.
      all(()=>{dormer(f,L/2,15.2,1.5,1.9,2.6,true);for(const [v,y] of [[1.4,16.2],[L-1.4,16.2],[L/2-1.5,19.8],[L/2+1.5,19.8],[1.8,20.4],[L-1.8,20.4]])dormer(f,v,y,.8,.8,1.5)})
      if(south)statue(f,L/2,14.5,2,{shell:false,arm:true})
    }
    // The main roof with its two cross roofs.
    const P=(v,o,y)=>spot(FRED,v,o,y);for(const [a,b] of FULL)u({...ROOF,...since(a,b)},()=>{k.quad(P(-.1,.45,13.3),P(L+.1,.45,13.3),P(L+.1,-DEEP/2,24.6),P(-.1,-DEEP/2,24.6));k.quad(P(L+.1,-DEEP-.45,13.3),P(-.1,-DEEP-.45,13.3),P(-.1,-DEEP/2,24.6),P(L+.1,-DEEP/2,24.6))})
    for(const [f,ends] of [[EAST,true],[WEST,false]]){
      const half=DEEP/2,ops=[];for(const [y,us] of [[14.6,[half-3.2,half,half+3.2]],[18.3,[half-1.6,half+1.6]]])FULL.forEach(([a,b],i)=>u(since(a,b),()=>{for(const v of us){const o=pane(f,v,y,.62,1.5,{n:2,gap:.2,bars:[2,3]});if(!i)ops.push(...o)}}))
      const low=[];if(!ends)for(const [y,h] of [[3.6,2],[9.4,2]])for(const v of [3.4,half,DEEP-3.4])low.push(...pane(f,v,y,.62,h,{n:2,gap:.2,bars:[2,3]}))
      const scroll=ends?[[8.05,13.8],[8.3,14],[8.3,15.1],[7.5,15.5],[7.2,16.7],[6.6,17],[6.6,17.6],[5.7,18],[5.4,19.2],[4.7,19.5],[4.7,20.1],[3.8,20.5],[3.5,21.7],[2.7,22],[2.7,22.6],[1.9,23],[1.6,24.2],[.9,24.5],[.9,25.3],[0,25.9]]:[[8.05,13.8],[8.4,14],[0,25.5]]
      u({...WALL,...since(1693,1896)},()=>front(k,f,[[0,-18.4],[DEEP,-18.4],[DEEP,13.8],[0,13.8]],low))
      for(const [a,b] of FULL)u(since(a,b),()=>{u(WALL,()=>front(k,f,[[0,-18.4],[DEEP,-18.4],...scroll.map(([a,y])=>[half+a,y]),...scroll.slice(0,-1).reverse().map(([a,y])=>[half-a,y])],[...low,...ops]))
      // Its back, seen over the roof, and its stones along the edge.
      u(WALL,()=>{const E=(a,y)=>spot(f,half+a,-.5,y),line=[...scroll.map(([a,y])=>[a,y]),...scroll.slice(0,-1).reverse().map(([a,y])=>[-a,y])];for(let i=0;i<line.length-1;i++){const [a,b]=[line[i],line[i+1]];k.quad(E(...b),E(...a),E(a[0],a[1]-2.2),E(b[0],b[1]-2.2))}})
      loose(TRIM,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<scroll.length-1;i++){const [a,b]=[scroll[i],scroll[i+1]];k.beam(spot(f,half+s*a[0],-.25,a[1]+.05),spot(f,half+s*b[0],-.25,b[1]+.05),.62,.2)}})
      if(ends){const [x,z]=f.at(half,-.25);k.using({ink:TRIM,kind:PLAIN,loose:true},()=>{k.cone(x,z,.3,.08,25.9,27.3,8)})}})
    }
    for(const [v,o,y] of [[L/2,-5.4,25.4],[-.4+1,-DEEP/2+.4,27.4],[L-1.2,-DEEP/2+.5,27.8]]){const [x,z]=FRED.at(v,o),g=frame(x,z,FRED.turn);for(const [a,b] of FULL)u({ink:PALE,kind:ASHLAR,loose:true,...since(a,b)},()=>{k.box(g,1,.8,19,y-1);k.box(g,1.3,1.1,y-1.05,y-.8);for(const s of [-.45,.45])for(const t of [-.32,.32]){k.box(frame(...FRED.at(v+t,o+s),FRED.turn),.18,.18,y-.8,y-.1)}k.box(g,1.3,1.1,y-.1,y+.12);k.roof(g,1.3,1.1,y+.1,.7,{hip:.5,over:.05})})}
    // A gable of two storeys with scrolls, over the half of two bays.
    function gable(f,c,south){
      const W=4.15,right=[[W,13.8],[W,18.6],[4.05,18.75],[4.1,19.3],[3.8,19.75],[3.3,19.8],[3.05,20.3],[3.05,20.6],[3.3,20.8],[2.75,21],[2.45,21.7],[2.15,21.9],[2.15,22.7],[1.5,22.75],[1.4,23.2],[1.1,23.65],[.6,23.95],[.25,24]],edge=[[-W,13.8],...right,...right.slice(1).reverse().map(([a,y])=>[-a,y])]
      const g=f.frame(c,-.22),rows=[[-1.72,15.05,1.6],[1.72,15.05,1.6],[0,19,1.45]],hole=([v,y,h])=>[-1,1].map(s=>[[v+s*.46-.34,y],[v+s*.46+.34,y],[v+s*.46+.34,y+h],[v+s*.46-.34,y+h]])
      u(WALL,()=>k.plate(g,edge,rows.flatMap(hole),.5))
      for(const [v,y,h] of rows){loose('#363e45',GLASS,()=>k.quad(spot(f,c+v-.85,-.36,y),spot(f,c+v+.85,-.36,y),spot(f,c+v+.85,-.36,y+h),spot(f,c+v-.85,-.36,y+h)));loose('#4d4844',PLAIN,()=>{for(const s of [-1,1]){block(f,c+v+s*.46-.02,c+v+s*.46+.02,y,y+h,-.25,-.3);for(let i=1;i<4;i++)block(f,c+v+s*.46-.34,c+v+s*.46+.34,y+h*i/4-.02,y+h*i/4+.02,-.25,-.3)}});loose(TRIM,PLAIN,()=>{for(const s of [-1,0,1])block(f,c+v+s*.92-.1,c+v+s*.92+.1,y-.1,y+h+.1,.1);block(f,c+v-1.1,c+v+1.1,y-.25,y-.1,.18)});crest(f,c+v,y+h+.1,2.5,.45)}
      post(f,c,14,17.9,{w:.6});for(const s of [-1,1]){post(f,c+s*(W-.35),14,17.9,{w:.5});if(south)statue(f,c+s*3.45,14.75,1.95,{arm:s>0,shell:true});shield(f,c+s*1.95,19.9,.52)}
      cornice(f,c-W,c+W,17.9,.7,.45);cornice(f,c-2.3,c+2.3,22.1,.6,.35);loose(TRIM,PLAIN,()=>{
        for(const q of [-1,1])for(let i=2;i<right.length-1;i++){const [a,b]=[right[i],right[i+1]];k.beam(spot(f,c+q*a[0],-.2,a[1]),spot(f,c+q*b[0],-.2,b[1]),.74,.16)}
        for(const q of [-1,1])for(let i=0;i<9;i++){const t=j=>[c+q*3.72+Math.cos(j/9*6.2832)*.3,19.2+Math.sin(j/9*6.2832)*.3],[a,b]=[t(i),t(i+1)];k.beam(spot(f,a[0],.08,a[1]),spot(f,b[0],.08,b[1]),.14,.12)}
        for(let i=0;i<10;i++){const t=j=>[c+Math.cos(j/10*6.2832)*.36,23.1+Math.sin(j/10*6.2832)*.24],[a,b]=[t(i),t(i+1)];k.beam(spot(f,a[0],.08,a[1]),spot(f,b[0],.08,b[1]),.12,.1)}
      });loose('#3a3532',DARK,()=>k.polygon(Array.from({length:10},(_,i)=>spot(f,c+Math.cos(i/10*6.2832)*.34,.05,23.1+Math.sin(i/10*6.2832)*.22))))
      const [x,z]=f.at(c,-.2);u({ink:TRIM,kind:PLAIN,loose:true},()=>k.cone(x,z,.34,.24,23.9,24.6,8));if(south)figure(x,24.6,z,1.9,{ink:'#5e564d',turn:f.turn+90,arm:c>L/2});else k.using({ink:TRIM,kind:PLAIN,loose:true},()=>k.cone(x,z,.24,.05,24.6,26,8))
      // Its roof, which runs into the main one, and its cheeks.
      const q=(v,o,y)=>spot(f,c+v,o,y),rise=1.345,o1=y=>-(y-13.8)/rise;for(const [a,b] of [[1607,1692],[1694,1e4]])u({...ROOF,...since(a,b)},()=>{for(const s of [-1,1]){const r=[q(s*(W+.15),-.3,18.3),q(0,-.3,22.6),q(0,o1(22.6),22.6),q(s*(W+.15),o1(18.3),18.3)];s>0?k.quad(r[0],r[3],r[2],r[1]):k.quad(...r)}})
      for(const [a,b] of [[1607,1692],[1694,1e4]])u({ink:SLATES,kind:SLATE,...since(a,b)},()=>{for(const s of [-1,1]){const a=[q(s*W,-.4,13.8),q(s*W,o1(18.4),18.4),q(s*W,-.4,18.4)];k.polygon(s>0?a:[...a].reverse())}})
    }
    /** A dormer on the main roof with its foot at y: painted wood under a steep hat. */
    function dormer(f,v,y,w,h,hat,spike){
      const o=-(y-13.8)/1.345,back=o-(h+.3)/1.345,q=(a,b,c)=>spot(f,v+a,b,c),r=w/2,s=r+.14
      loose('#8c3b34',PLAIN,()=>{k.quad(q(-r,o,y),q(r,o,y),q(r,o,y+h),q(-r,o,y+h));k.tri(q(r,o,y),q(r,back,y+h),q(r,o,y+h),[[0,0],[1,1],[0,1]]);k.tri(q(-r,o,y),q(-r,o,y+h),q(-r,back,y+h),[[0,0],[0,1],[1,1]])});loose('#363e45',GLASS,()=>k.quad(q(-r*.65,o+.03,y+h*.2),q(r*.65,o+.03,y+h*.2),q(r*.65,o+.03,y+h*.85),q(-r*.65,o+.03,y+h*.85)))
      loose(SLATES,SLATE,()=>{const a=q(-s,o+.15,y+h),b=q(s,o+.15,y+h),t=q(0,o-.55,y+h+hat),c=q(s,o-(h+.6)/1.345,y+h),d=q(-s,o-(h+.6)/1.345,y+h);k.polygon([a,b,t]);k.polygon([b,c,t]);k.polygon([d,a,t])});if(spike||w>0){const [x,z]=f.at(v,o-.55);loose('#c9a24a',IRON,()=>k.cone(x,z,.05,.01,y+h+hat-.1,y+h+hat+.6,6))}
    }
  }
}

const STANDS=[
  [1410,[-13.3,19],[-21.4,18.6],[-8.5,29.3],[-12.7,42.8],[-5.5,39.4],[-22.1,13]],[1540,[-19.3,29]],
  [1524,[-39.8,1.6],[-29,2.7],[-41.4,5.3],[-24.8,15.8],[-36.8,4.4],[-30.8,17.1]],
  [1525,[-36.7,41.2],[-24.9,49.3],[-25.1,22.8],[-33.9,52.5],[7.6,19.7],[14.6,47.1],[16.4,50.1],[31.2,45.5],[41.3,42.4]],
  [1526,[-51.9,-39.1],[-42,-21.1],[-73.6,-16.3],[-56.5,-31.4],[-45.6,-27.7],[-72.6,-14.8],[-63.7,-15.9]],
  [1535,[26,-84.5],[30.6,-78.9],[8.3,-62.6],[-4.1,-58.7],[18.3,-80.8]],
  [1549,[3.5,-52.4],[5,-51.3],[18.3,-53.7],[2.8,-49.9],[3.1,-44],[11.1,-49.5],[-1.3,-53.2],[13.4,-45.8],[1.6,-47.1]],
  [1556,[34.2,-56.8],[18.1,-46.7],[18,-44.6],[23,-32.7],[51.1,-31.5]],
  [1590,[-54.4,-41.4],[-47.2,-33.2],[-43.7,-36.1]],
  [1616,[57.7,130.2],[89,115.9],[79.8,126.7],[73.7,128.8],[49.8,129],[79.1,119.6]],
  [1675,[3.9,-120],[6.2,-104.6],[26.9,-136.2],[19.4,-139.4],[13.4,-131.3],[26.8,-112.8],[8.2,-125.1]],
  [1693,[33.9,-19.1],[41.4,-13.3],[47.6,-26.5],[36.2,-13],[35.5,-20],[36.9,-11.1],[34.3,-14.6],[38.3,-6.2],[35,-17.3],[34.5,-18.9],[34.9,-18.4],[54.5,-5.3],[68.4,37.3],[53,40.8],[-92.1,-6.1],[-82.1,-26.2],[-96.1,-13.7]],
  [1694,[-44.5,-31.4],[-39.2,-14.6],[-33,-5.5],[-20,-1]]]

export const castle=surveyed(aboveTown({
  id:'heidelberg',name:['Heidelberg Castle','Schloss Heidelberg'],place:['Germany','Deutschland'],spot:[8.7153,49.4106],zero:195,survey:190,reach:170,office:'bw',
  look:{wall:[ROUGH,ASHLAR],roof:[TILE,TILES],trim:TRIM,windows:null,eaves:.3,flat:['#a9978a',PLAIN],finial:0,chimneys:false,openings,...since(1800),parts:[
    // The first year in which each measured part stands. The rest are houses of the town and later ones.
    ...STANDS.flatMap(([from,...places])=>places.map(([x,z])=>[x,z,{...since(from),windows:null}])),
    [-13,-43,{skip:true}],[33,-42.9,{skip:true}],[45,-43,{wall:[RED,ASHLAR],roof:[PALE,PLAIN]}],[26,-33,{wall:[RED,ASHLAR],roof:[PALE,PLAIN]}],
    ...[[-60,-16.6],[-60,-17.5],[-75,-13.6],[-75.1,-14.35],[-1.6,56.2],[24,-71],[18.2,-65],[19.1,-65.9],[24,-78.3],[17,-68],[31.3,-71],[-14,83.4],[7,82],[-2,84],[59.6,-31],[12,-44.5]].map(([x,z])=>[x,z,{skip:true}]),
    ...[[-14,22],[-6,36.6],[-14,37],[-17,11.8],[-11,29.6],[-25,10]].map(([x,z])=>[x,z,{wall:['#b9a18b',RUBBLE],roof:['#b09a86',PLAIN]}]),[-19,31,{roof:[TRIM,PLAIN]}],...[[-38.3,-12.6],[-48.3,-17.8],[-44.3,1],[9.6,-59.7],[8.6,-60.4],[17,-52],[8,-52.6],[21.2,-56],[-32.7,-4.7],[-43.1,-.6],[-19.7,-1.1],[-38,37],[-22.9,33.4],[-38.9,17.8],[-28,49.6]].map(([x,z])=>[x,z,{roof:['#a9978a',PLAIN]}]),[-8,37,{wall:[ROUGH,RUBBLE],roof:['#9fb6c4',GLASS]}]
  ]},more,
  woods:[90,.3],mini:{view:[[-6,-2,-10],340,24,250],foot:-20},
  about:['Walls and roofs come from the official 3D survey of today. Ottheinrich’s and Frederick’s wings, the towers, the English wing, the terrace and the bridge are drawn by hand after the surface model, aerial pictures and photographs. Small heights, windows that no photograph shows, the inside of the passages and the details of the bridge are estimated. The survey does not show the inside, so the great cask is missing. The earlier phases are reconstructed: outlines follow walls that still stand, lost roofs and storeys follow old views from Merian to Kraus and the age plan by Koch and Seitz, so their heights may be wrong by metres. Before 1500 nearly everything above the ground is guessed. The ground, with its moat and terraces, is that of today in every phase. The old town below is measured too, roof by roof, and is shown so from 1698 on, although many of these houses are younger. The town before the fire of 1693 is not known house by house: its houses are invented along the old lanes, while walls, gates, bridges and churches follow the views of Merian and the town’s own history. The new quarters beyond the old town are only hinted at.','Mauern und Dächer stammen aus der amtlichen 3D-Vermessung von heute. Ottheinrichsbau und Friedrichsbau, Türme, Englischer Bau, Altan und Brücke sind von Hand nach Oberflächenmodell, Luftbildern und Fotografien gezeichnet. Kleine Höhen, Fenster, die kein Foto zeigt, das Innere der Durchgänge und Einzelheiten der Brücke sind geschätzt. Das Innere zeigt die Vermessung nicht, darum fehlt das Große Fass. Die früheren Phasen sind rekonstruiert: Umrisse folgen Mauern, die noch stehen, verlorene Dächer und Geschosse den alten Ansichten von Merian bis Kraus und dem Altersplan von Koch und Seitz. Ihre Höhen können um Meter falsch sein. Vor 1500 ist fast alles über dem Boden vermutet. Das Gelände mit Graben und Terrassen ist in jeder Phase das heutige. Auch die Altstadt darunter ist Dach für Dach vermessen und steht so ab 1698 da, obwohl viele dieser Häuser jünger sind. Die Stadt vor dem Brand von 1693 ist nicht Haus für Haus bekannt: Ihre Häuser sind entlang der alten Gassen erfunden, Mauern, Tore, Brücken und Kirchen folgen den Ansichten Merians und der Stadtgeschichte. Die neuen Viertel außerhalb der Altstadt sind nur angedeutet.'],
  stages:[
    [1350,['First castle','Erste Burg'],['A ring wall around the court, first named in 1225, a hall and the palace chapel. The line of the wall and the site of the chapel are known; the shape of every house, the towers and all heights are guessed.','Eine Ringmauer um den Hof, 1225 erstmals genannt, mit Palas und Schlosskapelle. Der Mauerverlauf und der Platz der Kapelle sind bekannt; die Form aller Häuser, die Türme und alle Höhen sind vermutet.']],
    [1410,['King Rupert','König Ruprecht'],['Rupert, King of the Germans since 1400, adds his own house. Its stone walls still stand and are measured. The timber storey and the roof are reconstructed.','Ruprecht, seit 1400 römisch-deutscher König, baut sein eigenes Haus. Die steinernen Mauern stehen noch und sind vermessen. Fachwerkgeschoss und Dach sind rekonstruiert.']],
    [1500,['Gun towers','Geschütztürme'],['Three round towers guard the side towards the hill. Their lower walls are measured. The pointed roofs follow a view printed in 1550, their heights are guessed.','Drei Rundtürme sichern die Seite zum Berg. Ihre unteren Mauern sind vermessen. Die spitzen Dächer folgen einer 1550 gedruckten Ansicht, ihre Höhen sind vermutet.']],
    [1544,['Fortress','Festung'],['Louis V has built the Thick Tower, the gate tower, the moat walls and new houses around the court. Walls and towers are measured, roofs and lost storeys follow old views. The houses on the site of Ottheinrich’s wing are a guess.','Ludwig V. hat den Dicken Turm, den Torturm, die Mauern am Graben und neue Häuser um den Hof gebaut. Mauern und Türme sind vermessen, Dächer und verlorene Geschosse folgen alten Ansichten. Die Häuser an der Stelle des Ottheinrichsbaus sind vermutet.']],
    [1570,['Renaissance','Renaissance'],['The Hall of Mirrors stands since about 1549, Ottheinrich’s wing was begun in 1556. Both fronts are measured. The two great gables are reconstructed, their ornament is guessed.','Der Gläserne Saalbau steht seit etwa 1549, der Ottheinrichsbau wurde 1556 begonnen. Beide Fronten sind vermessen. Die zwei großen Giebel sind rekonstruiert, ihr Schmuck ist vermutet.']],
    [1619,['Height of splendour','Glanzzeit'],['The castle of the Winter King, with Frederick’s and the English wing, new hoods on the towers and the Hortus Palatinus, which was never finished. After Merian, Fouquières and the reconstruction by Koch and Seitz. The pattern of the beds is simplified.','Das Schloss des Winterkönigs mit Friedrichsbau, Englischem Bau, neuen Hauben auf den Türmen und dem nie vollendeten Hortus Palatinus. Nach Merian, Fouquières und der Rekonstruktion von Koch und Seitz. Das Muster der Beete ist vereinfacht.']],
    [1683,['Before the war','Vor dem Krieg'],['Repaired after the Thirty Years’ War: small gables on Ottheinrich’s wing, a taller bell tower, works against guns below. After the views by Ulrich Kraus. The great garden has run wild.','Nach dem Dreißigjährigen Krieg ausgebessert: kleine Giebel am Ottheinrichsbau, ein höherer Glockenturm, neue Schanzen darunter. Nach den Ansichten von Ulrich Kraus. Der große Garten ist verwildert.']],
    [1693,['Blown up','Gesprengt'],['French troops burned the castle in 1689 and blew it up in September 1693. The broken walls are measured as they stand today. How much more stood right after the mines is not known.','Französische Truppen brannten das Schloss 1689 nieder und sprengten es im September 1693. Die gebrochenen Mauern sind so vermessen, wie sie heute stehen. Wie viel mehr direkt nach den Minen stand, ist nicht bekannt.']],
    [1750,['Patched up','Notdürftig geflickt'],['Plain roofs on the wings that could still be used and a new hood on the gate tower. The court had moved to Mannheim in 1720. The shape of the roofs is guessed.','Schlichte Dächer auf den Flügeln, die noch zu brauchen waren, und eine neue Haube auf dem Torturm. Der Hof war 1720 nach Mannheim gezogen. Die Form der Dächer ist vermutet.']],
    [1800,['Romantic ruin','Romantische Ruine'],['Lightning burned the castle out on 24 June 1764. Painters and poets discover the ruin. Only Frederick’s wing keeps a plain roof, drawn after paintings.','Am 24. Juni 1764 brannte das Schloss nach einem Blitzschlag aus. Maler und Dichter entdecken die Ruine. Nur der Friedrichsbau behält ein schlichtes Dach, gezeichnet nach Gemälden.']],
    [2025,['Today','Heute'],['The ruin above the old town, measured, with the high roof and gables that Carl Schäfer gave Frederick’s wing around 1900.','Die Ruine über der Altstadt, vermessen, mit dem hohen Dach und den Giebeln, die Carl Schäfer dem Friedrichsbau um 1900 gab.']]],
  home:[[-4,0,-12],338,24,205],
  sights:[[['Court','Schlosshof'],[6,3,-28],188,22,56],[['Old town and Neckar','Altstadt und Neckar'],[-350,-80,-250],130,20,520],[['Old Bridge','Alte Brücke'],[-450,-80,-250],345,9,330],[['From the Philosophers’ Walk','Vom Philosophenweg'],[-320,-60,-140],345,15,640],[['Ottheinrich’s Wing','Ottheinrichsbau'],[24,5,-33],243,24,44],[['Frederick’s Wing','Friedrichsbau'],[-7,6,-33],168,22,44],[['From the town','Von der Stadt'],[-12,0,-45],335,8,120],[['Gate tower and bridge','Torturm und Brücke'],[-1,2,72],188,22,62],[['English Wing','Englischer Bau'],[-58,3,-20],186,24,62],[['Blown-up tower','Gesprengter Turm'],[56,6,28],96,24,62],[['Elizabeth Gate','Elisabethentor'],[-56,2,94],186,6,15],[['At its height, 1619','Glanzzeit, 1619'],[-14,0,8],214,24,215,1619],[['Old town, 1619','Altstadt, 1619'],[-500,-85,-200],345,14,620,1619],[['Hortus Palatinus, 1619','Hortus Palatinus, 1619'],[140,0,10],100,30,215,1619],[['Before the war, 1683','Vor dem Krieg, 1683'],[8,0,-45],20,14,175,1683]],
  story:[['A castle of the Counts Palatine stood here from the 13th century. King Rupert, elected in 1400, gave it its oldest standing wing, and the electors after him turned the fortress into a palace. Ottheinrich began his wing in 1556 with a front full of figures by Alexander Colin, and Frederick IV added his from 1601.','Eine Burg der Pfalzgrafen stand hier seit dem 13. Jahrhundert. König Ruprecht, 1400 gewählt, gab ihr den ältesten erhaltenen Bau, und die Kurfürsten nach ihm machten aus der Festung einen Palast. Ottheinrich begann 1556 seinen Bau mit einer Front voller Figuren von Alexander Colin, Friedrich IV. fügte ab 1601 den seinen hinzu.'],
    ['French troops burned the castle in 1689, in the War of the Palatine Succession, and blew up its towers in 1693. One half of the tower at the south-east corner slid into the moat, where it still lies. Lightning burned what had been repaired in 1764, and the court gave the castle up.','Französische Truppen brannten das Schloss 1689 im Pfälzischen Erbfolgekrieg nieder und sprengten 1693 seine Türme. Vom Krautturm an der Südostecke rutschte die eine Hälfte in den Graben, wo sie noch liegt. 1764 brannte ein Blitzschlag das Ausgebesserte nieder, und der Hof gab das Schloss auf.'],
    ['Painters and poets of the 19th century made the ruin famous. Whether to rebuild it was fought over for decades. In the end only Frederick’s Wing was restored, by Carl Schäfer, and the rest was kept as it stood.','Maler und Dichter des 19. Jahrhunderts machten die Ruine berühmt. Jahrzehntelang stritt man, ob sie wieder aufgebaut werden soll. Am Ende stellte Carl Schäfer nur den Friedrichsbau her, und alles andere blieb, wie es war.']],
  sources:[['Heidelberg Castle: the buildings','https://www.schloss-heidelberg.de/en/visitor-experience/castle-garden/buildings/ottheinrichs-wing'],['Studies on the building of the castle, KIT','https://publikationen.bibliothek.kit.edu/1000043430'],['The castle under Louis V, KIT','https://publikationen.bibliothek.kit.edu/1000041275'],['History of the town in dates, Stadt Heidelberg','https://www.heidelberg.de/hd/HD/Leben/Geschichte+in+Zahlen.html'],['Heidelberg Castle at burgen-web.de','https://www.burgen-web.de/heidelberg.pdf']]
}))
