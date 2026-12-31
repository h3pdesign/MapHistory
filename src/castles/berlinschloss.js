import {PAVED,SIDE,surveyed} from './survey.js'
import {carpenter,F,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {axes} from './axes.js'
import {arc,ASHLAR,DARK,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,SLATE,WATER,within} from './kit.js'

// Drawn by hand: plan and heights after the survey of Berlin, windows measured in aerial photographs whose cameras were solved with it.
// u runs along the fronts to the Spree in the east, v towards the Schlossplatz in the south; heights are metres over 35.7.
const YELLOW='#f0dda9',STONE='#ddd3bc',SHADE='#c9bea5',PALE='#e9e2d0',ROOF='#4b4541',COPPER='#5b4539',GOLD='#d9a534',CONCRETE='#d2cec2',GREEN='#4c6236',WATERS='#46585c',SPREE=-5
const P=axes(0,0,-36.4),{L,W,at,box}=P,line=(...q)=>q.map(o=>L(...o))

// Around the palace: water, bridges and lawns, traced from the aerial picture.
const RIVERS=[
  [[-122,-250],[-85,-250],[-102,-162],[-114,-150],[-160,-180],[-146,-208]],
  [[-160.7,-162],[-120,-140],[-121.7,-103],[-128,-87],[-130,-46],[-152,-40],[-158,-20],[-158,28],[-166,36],[-187,33],[-185,17],[-168,-90]],
  [[-194,55],[-175,60],[-196,142],[-215,172],[-226,166],[-207,140]],
  [[93,-250],[108,-250],[148,-212],[180,-206],[177,-150],[168,-124],[136,-124],[138,-150],[146,-200],[126,-226]],
  [[132,-98],[163,-98],[165,-50],[162,-10],[153,98],[118,96],[122,27],[130,-50]],
  [[120,116],[150,116],[150,250],[110,250]]
]
const wet=(u,v)=>RIVERS.some(q=>within(q,u,v))
const LAWNS=[[[-225,-62],[-186,-62],[-196,-30],[-224,-30]],[[70,-155],[128,-155],[128,-131],[70,-129]],[[166,-104],[232,-104],[232,86],[155,84]],[[-172,152],[-60,166],[-60,232],[-178,212]]]
function lawn(u,v){
  if(u>-47&&u<37&&v>-250&&v<-162){const r=Math.hypot(u+5,v+202);return r>14.5&&Math.abs(v+202)>2.6&&Math.abs(v+236)>1.4&&(v<-202?Math.abs(u+4)>2.4:Math.abs(u+18)>1.8&&Math.abs(u-3)>4.4)}
  return LAWNS.some(q=>within(q,u,v))&&!(u>150&&(Math.abs(u-206+v*.05)<2.2||Math.abs(v+16)<1.8||Math.abs(v-14-Math.abs(u-180)*.2)<1.6))
}
const HEDGES=[[-71,-12,-65,-59.6],[-71,-12,-75,-69],[12,40,-65,-58.2],[14,48,-75,-69]]

function more(k,ground,p,data){
  const m=carpenter(k,{stone:STONE,trim:STONE,roof:ROOF,bar:'#e9e7df'}),{loose,block,arch,pane,figure}=m
  const S=scrollwork(k,m,ground,{wall:YELLOW,trim:STONE,slate:ROOF}),{u,item,wall,up}=S,roof=(q,ink=ROOF)=>S.roof(q,ink),bare={under:false,over:false}
  const paved=data.around?.paved;if(paved)for(let i=0;i<PAVED;i++)for(let j=0;j<PAVED;j++){const [a,b]=P.own(((j+.5)/PAVED-.5)*SIDE,((i+.5)/PAVED-.5)*SIDE);paved[i*PAVED+j]=lawn(a,b)?0:1}

  // Windows of the palace of Schlüter and Eosander: a storey each.
  const lit=(f,c,y,w,h,kind='rect',back='pane',deep=.36)=>pane(f,c,y,w,h,{kind,back,frame:0,deep,bars:[w>2.4?4:2,Math.max(2,Math.round(h/1.1))]})
  const rim=(f,c,y,w,h,ink=STONE,t=.24)=>loose(ink,PLAIN,()=>{block(f,c-w/2-t,c-w/2,y,y+h,.1);block(f,c+w/2,c+w/2+t,y,y+h,.1);block(f,c-w/2-t,c+w/2+t,y+h,y+h+t,.1);block(f,c-w/2-t-.12,c+w/2+t+.12,y-.24,y,.24)})
  const roundRim=(f,c,y,w,h,ink=STONE,t=.3)=>loose(ink,PLAIN,()=>arch(f,c,y,y+h-w/2,w/2,t,.14,10))
  /** A hood on two brackets: rise 0 is level, else a bow of that height. */
  const hood=(f,c,y,w,rise=0,out=.62)=>{loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(w/2-.32)-.15,c+s*(w/2-.32)+.15,y-.85,y,.34,-.05,.14);if(!rise){block(f,c-w/2,c+w/2,y,y+.17,out-.16);block(f,c-w/2-.12,c+w/2+.12,y+.17,y+.32,out);return}
    const n=6,q=i=>{const a=-1+2*i/n;return [c+a*w/2,y+.1+rise*(1-a*a)]};for(let i=0;i<n;i++){const [a,b]=q(i),[d,e]=q(i+1);k.beam(spot(f,a,out/2,b),spot(f,d,out/2,e),out,.24)}k.polygon([...Array.from({length:n+1},(_,i)=>{const [a,b]=q(i);return spot(f,a,.1,b)})].reverse())})
    if(rise>.7)loose(SHADE,PLAIN,()=>{k.polygon([-.55,-.2,.2,.55].map((a,i)=>spot(f,c+a,.18,y+.12+(i%3?rise*.62:0))).reverse());block(f,c-w*.36,c-w*.2,y+.12,y+.38,.2);block(f,c+w*.2,c+w*.36,y+.12,y+.38,.2)})}
  const cellar=(f,c)=>loose('#4a4a46',DARK,()=>block(f,c-.5,c+.5,1.05,1.6,.17,0))
  const bay=(f,c,{ground:low=true,first=true,wide=1.55}={})=>{
    const out=[];if(low){out.push(...lit(f,c,3.05,wide,3.45));rim(f,c,3.05,wide,3.45);hood(f,c,7.05,wide+1.7);cellar(f,c)}
    if(first){out.push(...lit(f,c,10.1,wide,3.35));rim(f,c,10.1,wide,3.35);hood(f,c,14.15,wide+1.75,.34)}
    out.push(...lit(f,c,17.05,wide,3.55),...lit(f,c,22.95,1.45,1.5));rim(f,c,17.05,wide,3.55);hood(f,c,20.95,wide+1.75,.8,.7);rim(f,c,22.95,1.45,1.5,STONE,.2)
    return out
  }
  const band=(f,y,h=.3,o=.16,a=0,b=f.long,ink=STONE)=>loose(ink,PLAIN,()=>block(f,a,b,y,y+h,o))
  /** The main cornice with its brackets, and the balustrade: piers between panels of balusters, one panel over each window. */
  const crown=(f,panels,{a=0,b=f.long,ends=[1,1],teeth=true,top=30.35,y=25.5}={})=>{
    loose(STONE,PLAIN,()=>{block(f,a,b,y,y+.35,.2);block(f,a,b,y+.35,y+1.05,.12);block(f,a-ends[0]*.6,b+ends[1]*.6,y+1.05,y+1.35,.62);block(f,a-ends[0]*1.5,b+ends[1]*1.5,y+1.35,y+1.75,1.35);block(f,a-ends[0]*1.7,b+ends[1]*1.7,y+1.75,y+2.2,1.65)
      if(teeth)for(let c=a+.55;c<b-.3;c+=1.36)block(f,c-.17,c+.17,y+.45,y+1.32,1.05,0,.3)})
    if(!top)return
    loose(PALE,PLAIN,()=>{const cut=panels.map(([c,w])=>[c-w/2,c+w/2]).filter(([c,d])=>c>a&&d<b).sort((c,d)=>c[0]-d[0]),lo=y+2.2;block(f,a,b,lo,top-1.25,.1,-.7);block(f,a,b,top-.22,top,.16,-.76);let from=a
      for(const [c,d] of [...cut,[b,b]]){if(c-from>.05)block(f,from,c,top-1.25,top-.22,.06,-.66);for(let q=c+.28;q<d-.1;q+=.46){const [x,z]=f.at(q,-.3);k.cone(x,z,.13,.09,top-1.25,top-.22,5,bare)}from=d}})
  }
  const corner=(f,at,w=1.5,y1=25.5)=>loose(STONE,ASHLAR,()=>{for(const c of at)for(let y=.1;y<y1-.4;y+=.86)block(f,c-w/2,c+w/2,y,Math.min(y1,y+.74),.13)})
  const base=(f,a=0,b=f.long,top=1.95)=>loose(STONE,ASHLAR,()=>{block(f,a,b,S.low(f),top,.16);block(f,a,b,top,top+.2,.26)})
  /** One stretch of a front: windows at the places cs on the axis. */
  const stretch=(f,cs,{corners=[],wide,ends,ops=[],below}={})=>{
    const q=cs.map(c=>f.of(c));wall(f,28,[...q.flatMap((c,i)=>bay(f,c,{wide:wide?.includes(i)?2.35:1.55})),...ops],{ink:YELLOW,...below===undefined?{}:{y0:below}});base(f);band(f,8.15,.4,.2);band(f,8.55,.75,.1,0,f.long,PALE);band(f,15.75,.28,.14);band(f,16.4,.24,.2);corner(f,corners);crown(f,q.map(c=>[c,3.3]),{ends})
  }
  const column=(f,c,o,r,y0,y1,{plinth=1.2,ink=STONE}={})=>{const [x,z]=f.at(c,o),h=r*2.1;loose(ink,PLAIN,()=>{
    if(plinth){k.solid([f.at(c-r*1.4,o+r*1.4),f.at(c+r*1.4,o+r*1.4),f.at(c+r*1.4,o-r*1.4),f.at(c-r*1.4,o-r*1.4)],y0,y0+plinth);y0+=plinth}
    k.cone(x,z,r*1.25,r*1.2,y0,y0+r*.35,12);k.cone(x,z,r,r*.86,y0+r*.35,y1-h,14,bare);k.cone(x,z,r*.88,r*1.2,y1-h,y1-r*.3,10);k.solid([f.at(c-r*1.35,o+r*1.35),f.at(c+r*1.35,o+r*1.35),f.at(c+r*1.35,o-r*1.35),f.at(c-r*1.35,o-r*1.35)],y1-r*.3,y1)})
    loose(SHADE,PLAIN,()=>{for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,e=[Math.cos(a),Math.sin(a)];for(const [s,t] of [[0,.5],[.45,.95]])k.beam([x+e[0]*r*.95,y1-h+h*s,z+e[1]*r*.95],[x+e[0]*r*1.42,y1-h+h*t*.93,z+e[1]*r*1.42],r*.42,r*.14)}})}
  const pilaster=(f,c,w,y0,y1,o=.22)=>loose(STONE,PLAIN,()=>{block(f,c-w/2,c+w/2,y0,y1,o);block(f,c-w/2-.14,c+w/2+.14,y0,y0+.7,o+.14);block(f,c-w/2-.1,c+w/2+.1,y1-1.7,y1-1.5,o+.1);block(f,c-w/2-.2,c+w/2+.2,y1-1.5,y1-.3,o+.22,-.1,o+.05);block(f,c-w/2-.28,c+w/2+.28,y1-.3,y1,o+.3)})
  const stand=(f,c,o,y,h=3,ink=STONE,arm)=>{const [x,z]=f.at(c,o);loose(STONE,PLAIN,()=>k.solid([f.at(c-.55,o+.45),f.at(c+.55,o+.45),f.at(c+.55,o-.45),f.at(c-.55,o-.45)],y-.5,y));figure(x,y,z,h,{ink,turn:f.turn,arm,n:7})}
  const rail=(f,a,b,y,o,h=1.05)=>loose(PALE,PLAIN,()=>{block(f,a,b,y,y+.16,o,o-.34);block(f,a,b,y+h-.16,y+h,o+.04,o-.38);for(let c=a+.2;c<b;c+=.42){const [x,z]=f.at(c,o-.17);k.cone(x,z,.12,.08,y+.16,y+h-.16,5,bare)}for(const c of [a+.2,b-.2])block(f,c-.22,c+.22,y,y+h,o+.02,o-.36)})

  // The portals of Schlüter on the Schlossplatz: a rusticated storey, four giant columns, a heavy cornice, figures.
  function south(c0){
    const f=W('s',c0-9.35,c0+9.35,57.2),c=9.35,cols=[-7.7,-3.25,3.25,7.7]
    wall(f,28,[...[-5.45,5.45].flatMap(q=>[...lit(f,c+q,10.9,1.6,4.1),...lit(f,c+q,18,1.6,4.6)]),...lit(f,c,10.9,3.4,4.1),...lit(f,c,17.9,3.6,4.9,'round'),[f.at(c),.05,'rect',5.6,7.7,5,'dark']],{ink:STONE})
    for(const q of [-5.45,5.45]){rim(f,c+q,10.9,1.6,4.1);rim(f,c+q,18,1.6,4.6);loose(SHADE,PLAIN,()=>block(f,c+q-1.1,c+q+1.1,16,17.2,.12))}rim(f,c,10.9,3.4,4.1);roundRim(f,c,17.9,3.6,4.9)
    // The lower storey stands out, an opening between two blocks with small doors.
    for(const s of [-1,1]){const a=c0+s*2.85,b=c0+s*9.45,g=W('s',Math.min(a,b),Math.max(a,b),60),w=g.long/2;u({ink:STONE,kind:ASHLAR},()=>k.solid(box(Math.min(a,b),Math.max(a,b),57,59.98),S.low(g),8))
      loose('#6b4a34',PLAIN,()=>block(g,w-.75,w+.75,.6,3.8,.06,-.1));rim(g,w,.9,1.5,2.9);hood(g,w,4.5,3);loose(STONE,PLAIN,()=>arch(g,w,5.9,5.9,.5,.24,.16,12,0,360));loose('#30373b',DARK,()=>k.polygon(Array.from({length:12},(_,i)=>spot(g,w+Math.cos(i*Math.PI/6)*.5,.05,5.9+Math.sin(i*Math.PI/6)*.42))))
      loose(STONE,PLAIN,()=>{for(let y=.9;y<7.4;y+=.95)for(const e of [.35,g.long-.35])block(g,e-.35,e+.35,y,y+.82,.1);block(g,-.2,g.long+.2,7.75,8.15,.34)})}
    loose(STONE,PLAIN,()=>{k.solid(box(c0-3,c0+3,56.9,59.7),7.7,8.4)});rail(f,c-2.6,c+2.6,9.3,2.5);loose(STONE,PLAIN,()=>block(f,c-2.8,c+2.8,8.4,9.3,2.5))
    loose(SHADE,PLAIN,()=>{block(f,c-1.9,c+1.9,15.5,16.4,.7);block(f,c-1.2,c+1.2,16.4,17.2,.25)});for(const s of [-1,1])loose(SHADE,PLAIN,()=>block(f,c+s*1.5-.18,c+s*1.5+.18,14.7,15.6,.6,-.05,.2))
    for(const q of cols)column(f,c+q,1.35,.84,8.15,23)
    loose(STONE,PLAIN,()=>{block(f,.2,18.5,23,24.1,2.1);block(f,.1,18.6,24.1,25.5,1.95);for(const q of cols)block(f,c+q-1.05,c+q+1.05,23,25.5,2.45)});crown(f.part(0,f.long,1.6),[[2,2.6],[6.4,2.6],[12.3,2.6],[16.7,2.6]],{ends:[1,1]})
    loose(STONE,PLAIN,()=>k.solid(box(c0-9.3,c0+9.3,54.4,58.7),27.6,29.2));for(const q of cols)stand(f,c+q,1.1,30.7,3.3,STONE,q>0)
    for(const d of ['w','e']){const g=W(d,55.8,57.3,d==='w'?c0-9.35:c0+9.35);wall(g,28,[],{ink:STONE})}
  }
  // The portals on the Lustgarten: pilasters, a balcony on columns, herms, a high arched window.
  function north(c0,herms){
    const o=-54.9,f=W('n',c0-9.4,c0+9.4,o-.3),c=9.4
    wall(f,28,[...[-6,6].flatMap(q=>[...lit(f,c+q,3,1.7,3.9),...lit(f,c+q,10.1,1.7,4),...lit(f,c+q,17,1.7,5)]),[f.at(c),.05,'rect',3.6,7.3,5,'dark'],...lit(f,c,10,3.2,4.2),...lit(f,c,17,3.4,6.3,'round')],{ink:STONE})
    for(const q of [-6,6]){rim(f,c+q,3,1.7,3.9);hood(f,c+q,7.4,3.4,.35);rim(f,c+q,10.1,1.7,4);rim(f,c+q,17,1.7,5);loose(SHADE,PLAIN,()=>block(f,c+q-1,c+q+1,22.7,24,.16))}rim(f,c,10,3.2,4.2);roundRim(f,c,17,3.4,6.3)
    for(const q of [-8.8,-3.5,3.5,8.8]){pilaster(f,c+q,1.15,8.8,15.1);pilaster(f,c+q,1.1,16.4,25.4)}base(f);band(f,8.1,.7,.5);loose(STONE,PLAIN,()=>{block(f,0,f.long,15.1,15.6,.34);block(f,-.2,f.long+.2,15.6,16.1,.75)})
    for(const q of [-3.6,-2.5,2.5,3.6])column(f,c+q,1.9,.42,.2,8.1,{plinth:1.4});loose(STONE,PLAIN,()=>{block(f,c-4.4,c+4.4,8.1,8.9,2.6);block(f,c-4.6,c+4.6,8.9,9.15,2.8);block(f,c-4.2,c+4.2,15,16.2,1.9)});rail(f,c-4.3,c+4.3,9.15,2.65);rail(f,c-3.9,c+3.9,16.2,1.8)
    for(const s of [-1,1]){const [x,z]=f.at(c+s*2.75,1.05);if(herms){loose(STONE,PLAIN,()=>k.cone(x,z,.34,.6,9.15,12,6));figure(x,11.6,z,3.3,{ink:PALE,turn:f.turn,arm:true,n:7})}else column(f,c+s*2.75,1.05,.38,9.15,15,{plinth:.8})}
    loose(SHADE,PLAIN,()=>{block(f,c-1.6,c+1.6,23.6,25,.5);for(const s of [-1,1])k.beam(spot(f,c+s*.4,.5,25),spot(f,c+s*2.4,.4,23.9),.4,.5)})
    crown(f,[[3.4,3.6],[9.4,4],[15.4,3.6]],{ends:[0,0]});for(const q of [-8.6,8.6])stand(f,c+q,-.2,30.8,2.9)
  }

  const fronts=['Fronts of Schlüter and Eosander','Fronten von Schlüter und Eosander'],told=['Andreas Schlüter gave the old castle of the electors its baroque fronts from 1698, Eosander doubled the length to the west until 1716. They were blown up in 1950 and rebuilt from 2013 to 2020 in brick and sandstone, carved after photographs, old plans and saved pieces.','Andreas Schlüter gab dem alten Kurfürstenschloss ab 1698 seine barocken Fronten, Eosander verdoppelte die Länge bis 1716 nach Westen. 1950 wurden sie gesprengt und von 2013 bis 2020 aus Ziegeln und Sandstein neu gebaut, nach Fotografien, alten Plänen und geretteten Stücken.']
  item(fronts,told,()=>{
    // South.
    stretch(W('s',-75.8,-56.4,55.7),[-72.3,-67.5,-62.7,-58.3],{corners:[.75],ends:[1,0]})
    stretch(W('s',-56.4,-6.85,56),[-50.8,-46.2,-41.4,-36.9,-32.1,-27.3,-22.5,-17.8,-13.3,-9],{wide:[0,1],ends:[0,0]});loose('#8a8478',PLAIN,()=>{const f=W('s',-57,-56,55.8);block(f,.42,.56,.4,28,.2)})
    stretch(W('s',11.85,41.95,55.9),[14,18.2,22.5,26.8,31.3,35.7,39.8],{ends:[0,0]});stretch(W('s',60.65,84.4,55.9),[63,67.6,72.6,77.7,82.2],{ends:[0,0]})
    // North.
    stretch(W('n',-75.8,-38.8,-57.6),[-73,-68.2,-62.9,-57.6,-52.4,-47.4,-42.4],{ends:[0,1],corners:[36.2]});stretch(W('n',-38.8,-6.8,-54.9),[-35.8,-31,-26.2,-21.4,-16.5,-11.4],{ends:[0,0]})
    stretch(W('n',12,43.3,-54.8),[15.6,20.6,25.5,30.6,35.7,40.4],{ends:[0,0]});stretch(W('n',62.1,88.9,-54.6),[64.3,69,73.2,77.5,82],{ends:[0,0]})
    {const g=W('e',-57.6,-54.9,-38.8);wall(g,28,[],{ink:YELLOW});crown(g,[],{ends:[0,1]})}
    // West.
    stretch(W('w',-57.6,-17.4,-75.8),[-52.6,-47,-41.2,-35.8,-30.4,-25,-19.8],{corners:[.75],wide:[1,2],ends:[1,0]});stretch(W('w',18.2,55.7,-75.8),[22.6,27.3,32.1,36.9,41.6,46.3,51.4],{corners:[36.7],ends:[0,1]})
  })
  item(['Portal I','Portal I'],['The gate to Schlüter’s court. Four giant columns stand on a rough lower storey and carry figures above the cornice.','Das Tor zum Schlüterhof. Vier Riesensäulen stehen auf einem groben Sockelgeschoss und tragen Figuren über dem Gesims.'],()=>south(51.3))
  item(['Portal II','Portal II'],['Eosander repeated Schlüter’s portal here for the longer palace. Behind it opens the new passage through the building.','Eosander wiederholte hier Schlüters Portal für das längere Schloss. Dahinter öffnet sich die neue Passage durch das Haus.'],()=>south(2.45))
  item(['Portal IV','Portal IV'],['The gate from the Lustgarten into the passage. Pieces of the original stand in the former State Council building on the Schlossplatz. East Germany saved them because Karl Liebknecht was said to have proclaimed the socialist republic from this balcony on 9 November 1918. He more likely stood at a window.','Das Tor vom Lustgarten in die Passage. Teile des Originals stecken im früheren Staatsratsgebäude am Schlossplatz. Die DDR rettete sie, weil Karl Liebknecht am 9. November 1918 von diesem Balkon die sozialistische Republik ausgerufen haben soll. Wahrscheinlich stand er an einem Fenster.'],()=>north(2.6,true))
  item(['Portal V','Portal V'],['The older of the two gates on the Lustgarten, by Schlüter. Bearded men of stone carry its balcony.','Das ältere der beiden Tore am Lustgarten, von Schlüter. Bärtige Männer aus Stein tragen den Balkon.'],()=>north(52.7,true))

  // Eosander's gate after a Roman triumphal arch.
  item(['Eosander’s portal','Eosanderportal'],['Portal III of 1713 follows the Arch of Septimius Severus in Rome. The great arch leads into the entrance hall. Above it a crowned eagle shield breaks through the cornice.','Portal III von 1713 folgt dem Bogen des Septimius Severus in Rom. Der große Bogen führt ins Foyer. Darüber durchbricht ein gekrönter Adlerschild das Gesims.'],()=>{
    const f=W('w',-14.8,15.8,-80.9),c=15.3,ys=[-9.1,9.1]
    wall(f,28,[[f.at(c),.05,'round',7,15.4,3,'glass'],...ys.map(q=>[f.at(c+q),.05,'round',3.6,8.9,3,'glass'])],{ink:STONE})
    // Glass and its bars behind the arches.
    loose('#8d9998',PLAIN,()=>{for(const q of [-1.75,0,1.75])block(f,c+q-.06,c+q+.06,.1,14,-2.7,-2.9);for(const y of [4.4,8,11.8])block(f,c-3.5,c+3.5,y,y+.14,-2.7,-2.9);for(const q of ys){block(f,c+q-.05,c+q+.05,.1,8.6,-2.7,-2.9);block(f,c+q-1.8,c+q+1.8,4.3,4.42,-2.7,-2.9)}})
    roundRim(f,c,.2,7,15.25,STONE,.55);loose(STONE,PLAIN,()=>{for(const s of [-1,1]){block(f,c+s*4.05-.65,c+s*4.05+.65,11.5,12.1,.34);k.beam(spot(f,c+s*3.6,.3,15.2),spot(f,c+s*1.1,.35,17.6),.4,.7)}block(f,c-.6,c+.6,14.9,17.6,.5,-.1,.3)})
    for(const [i,s] of [-1,1].entries()){const [x,z]=f.at(c+s*2.7,.35);figure(x,15.4,z,2.6,{ink:PALE,turn:f.turn+s*25,arm:i>0,n:7})}
    for(const q of ys){roundRim(f,c+q,.2,3.6,8.75,STONE,.35);loose(STONE,PLAIN,()=>{block(f,c+q-2.4,c+q+2.4,9.9,10.2,.3);block(f,c+q-2.5,c+q+2.5,14.1,14.6,.4);block(f,c+q-2.2,c+q+2.2,11,13.8,.12);block(f,c+q-2.45,c+q+2.45,15,17.6,.12)});loose('#5b4730',PLAIN,()=>{block(f,c+q-1.9,c+q+1.9,11.3,13.5,.17);block(f,c+q-2.15,c+q+2.15,15.3,17.3,.17)});loose('#82694a',PLAIN,()=>{for(let i=0;i<4;i++){const a=c+q-1.4+i*.93;block(f,a-.24,a+.24,11.5,12.6+(i%2)*.4,.24);block(f,a-.2,a+.2,15.5,16.5+(i%2)*.3,.24)}})}
    const cols=[-12.8,-5.35,5.35,12.8];for(const q of cols){u({ink:STONE,kind:ASHLAR},()=>{k.solid([f.at(c+q-1.45,2.7),f.at(c+q+1.45,2.7),f.at(c+q+1.45,-.1),f.at(c+q-1.45,-.1)],S.low(f),4.3)});loose(STONE,PLAIN,()=>block(f,c+q-1.65,c+q+1.65,4.3,4.75,2.9));column(f,c+q,1.35,.98,4.75,19.6,{plinth:.5})}
    loose(STONE,PLAIN,()=>{block(f,0,30.6,19.6,20.6,.4);block(f,0,30.6,20.6,21.7,.3);block(f,-.1,30.7,21.7,22,.7);block(f,-.2,30.8,22,22.5,1.1);for(const q of cols){block(f,c+q-1.35,c+q+1.35,19.6,21.7,2.6);block(f,c+q-1.8,c+q+1.8,21.7,22.5,3.1)}for(let a=.8;a<30;a+=.98)block(f,a-.18,a+.18,21.1,21.7,.6)})
    for(const q of cols)stand(f,c+q,1.5,23.1,3,PALE,q<0);loose(SHADE,PLAIN,()=>{for(const q of ys){block(f,c+q-2.6,c+q+2.6,23.4,25.4,.12);k.polygon(Array.from({length:10},(_,i)=>spot(f,c+q+Math.cos(i*Math.PI/5)*1.6,.2,24.4+Math.sin(i*Math.PI/5)*.8)))}})
    // The cornice bends up over the arms.
    const top=[[-15.3,26.6],[-6.4,26.6],[-5.2,27],[-4.2,28.2],[-3,29.3],[-1.6,29.8],[1.6,29.8],[3,29.3],[4.2,28.2],[5.2,27],[6.4,26.6],[15.3,26.6]]
    loose(STONE,PLAIN,()=>{for(let i=1;i<top.length;i++){const [a,y]=top[i-1],[b,z]=top[i];k.beam(spot(f,c+a,.5,y),spot(f,c+b,.5,z),1.5,.5);k.beam(spot(f,c+a,.7,y+.45),spot(f,c+b,.7,z+.45),2.4,.45);k.quad(...[[a,y-1.2],[b,z-1.2],[b,z],[a,y]].map(([q,h])=>spot(f,c+q,.16,h)))}});u({ink:PALE,kind:PLASTER},()=>{k.solid([f.at(0,.2),f.at(30.6,.2),f.at(30.6,-1),f.at(0,-1)],27.2,29.7);k.solid([f.at(c-4.6,.1),f.at(c+4.6,.1),f.at(c+4.6,-1),f.at(c-4.6,-1)],29.5,31.1)});loose(PALE,PLAIN,()=>block(f,-.1,30.7,29.7,30,.4,-1.2))
    loose('#26231f',IRON,()=>{for(const s of [-1,1]){const w=[[.7,24.4],[1.7,24.5],[2.1,23.9],[2.7,24.9],[3.4,24.7],[3.6,25.7],[4.2,25.9],[3.9,26.7],[3.3,27.1],[1.8,26.9],[.7,27]].map(([a,y])=>spot(f,c+s*a,.75,y));k.polygon(s<0?w.reverse():w);for(let i=0;i<4;i++)k.beam(spot(f,c+s*(1.1+i*.75),.85,26.7),spot(f,c+s*(1.5+i*.8),.85,24.7+i*.25),.2,.16)}k.polygon([[-1.2,23.4],[0,22.6],[1.2,23.4],[1.6,25.5],[1,27.4],[-1,27.4],[-1.6,25.5]].map(([a,y])=>spot(f,c+a,.85,y)));k.beam(spot(f,c,.9,27.2),spot(f,c+.5,.9,28.4),.7,.6)})
    loose(GOLD,IRON,()=>{k.polygon(Array.from({length:14},(_,i)=>spot(f,c+Math.sin(-i/7*Math.PI)*1.15,1,25.2+Math.cos(i/7*Math.PI)*1.45)));const [x,z]=f.at(c,.9);k.cone(x,z,.7,.9,28.5,29.1,10);k.cone(x,z,.9,.2,29.1,29.9,10);k.cone(x,z,.2,.25,29.9,30.3,6)});loose('#2b2b2f',IRON,()=>k.polygon(Array.from({length:10},(_,i)=>spot(f,c+Math.sin(-i/5*Math.PI)*.55,1.06,25.2+Math.cos(i/5*Math.PI)*.8))))
    // Quarter rounds between the gate and the wings.
    for(const s of [-1,1]){const v0=s<0?-14.8:15.8,pts=Array.from({length:6},(_,i)=>{const a=i*18/57.2958;return L(-80.9+Math.sin(a)*2.6,v0+s*(1-Math.cos(a))*2.6)});pts.push(L(-75.8,v0+s*2.6))
      for(let i=1;i<pts.length;i++){const g=s<0?F(pts[i],pts[i-1]):F(pts[i-1],pts[i]);wall(g,28,[],{ink:STONE});loose(STONE,PLAIN,()=>{block(g,-.1,g.long+.1,19.6,21.7,.25);block(g,-.4,g.long+.4,21.7,22.5,.8);block(g,-.4,g.long+.4,26.6,27.5,1)});loose(PALE,PLAIN,()=>block(g,0,g.long,27.4,30,.05,-.8))}
      loose(SHADE,PLAIN,()=>{const [x,z]=L(-79.8,v0+s*1.3);for(let i=0;i<5;i++)k.cone(x,z,1.15-i*.08,.9,18.8-i*1.1,19.4-i*1.1,7)})}
  })

  // The dome of the palace chapel.
  item(['Dome of the palace chapel','Kuppel der Schlosskapelle'],['Friedrich August Stüler and Albert Dietrich Schadow set the chapel over the portal from 1845 to 1853 for Frederick William IV. The rebuilt dome carries a band of Bible verses again and a golden cross, 70 metres above the ground, both much disputed. The rooms below show exhibitions.','Friedrich August Stüler und Albert Dietrich Schadow setzten die Kapelle von 1845 bis 1853 für Friedrich Wilhelm IV. über das Portal. Die neue Kuppel trägt wieder ein Band mit Bibelversen und ein goldenes Kreuz, 70 Meter über dem Boden, beides viel umstritten. In den Räumen darunter sind Ausstellungen.'],()=>{
    const [X,Z]=L(-68.1,.5),oct=a=>{const R=a/Math.cos(Math.PI/8);return Array.from({length:8},(_,i)=>{const t=(22.5+45*i)/57.2958;return L(-68.1+Math.cos(t)*R,.5+Math.sin(t)*R)})},A=12.9
    u({ink:PALE,kind:PLASTER},()=>k.solid(box(-81.2,-55,-12.6,13.6),28.6,31.4));const wide=oct(13.3),ring=oct(A),out=oct(13.6)
    u({ink:PALE,kind:PLASTER},()=>k.solid(wide,29,33.6));loose(STONE,PLAIN,()=>k.solid(out,33.6,34))
    for(let i=0;i<8;i++){const f=F(ring[(i+1)%8],ring[i]),c=f.long/2,q=[-3,0,3]
      wall(f,41,q.flatMap(e=>lit(f,c+e,35.5,1.35,3.4)),{ink:PALE,y0:33.8});for(const e of q){rim(f,c+e,35.5,1.35,3.4);loose(SHADE,PLAIN,()=>block(f,c+e-.75,c+e+.75,34.2,35,.1))}
      for(const e of [-4.75,-1.5,1.5,4.75])loose(STONE,PLAIN,()=>{block(f,c+e-.42,c+e+.42,34,40.2,.2);block(f,c+e-.55,c+e+.55,39.5,40.2,.32);block(f,c+e-.52,c+e+.52,34,34.5,.3)})
      loose(STONE,PLAIN,()=>{block(f,-.15,f.long+.15,40.2,40.8,.34);block(f,-.4,f.long+.4,40.8,41.3,.95);for(let e=.4;e<f.long;e+=.8)block(f,e-.12,e+.12,40.5,40.85,.7)});loose(PALE,PLAIN,()=>block(f,0,f.long,41.3,41.8,.2,-.6));rail(f,1.2,f.long-1.2,41.8,.1,1.25);loose(PALE,PLAIN,()=>{block(f,-.2,1.2,41.8,43.1,.2,-.6);block(f,f.long-1.2,f.long+.2,41.8,43.1,.2,-.6)})
      const [x,z]=ring[i],n=[(x-X)/14,(z-Z)/14];loose(STONE,PLAIN,()=>k.cone(x-n[0]*.5,z-n[1]*.5,.7,.6,43,43.8,8));figure(x-n[0]*.5,43.8,z-n[1]*.5,3.2,{ink:STONE,turn:Math.atan2(n[0],-n[1])*57.2958,arm:i%2>0,n:7})}
    loose('#a8a294',PLAIN,()=>k.lid([...ring],41.5))
    // Half domes over the corners of the square below.
    for(const [a,b] of [[-79.6,-11],[-79.6,12],[-56.6,-11],[-56.6,12]]){const [x,z]=L(a,b);loose(COPPER,IRON,()=>{k.cone(x,z,3,2.5,31.3,32.7,16,bare);k.cone(x,z,2.5,1.3,32.7,33.6,16,bare);k.cone(x,z,1.3,.05,33.6,34,16,bare)});stand(P.W('w',b-1,b+1,a),1,1.2,32,2.6)}
    u({ink:PALE,kind:PLAIN},()=>k.cone(X,Z,12.2,12.2,41.4,43.6,48,bare));u({ink:'#f0ead8',kind:PLAIN},()=>k.cone(X,Z,12.1,12,43.6,45,48,bare));loose('#3c4fa0',PLAIN,()=>k.cone(X,Z,12.16,12.1,45,46.05,48,bare))
    // Golden letters run round the blue band.
    loose(GOLD,PLAIN,()=>{for(let i=0;i<150;i++){if(i%9===8)continue;const a=i/150*6.2832,r=12.2,x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r,t=[-Math.sin(a)*.12,Math.cos(a)*.12],h=.5+(i*7%3)*.03;k.beam([x-t[0],45.25,z-t[1]],[x-t[0],45.25+h,z-t[1]],.08,.06);if(i%3)k.beam([x-t[0],45.3+(i%2)*.4,z-t[1]],[x+t[0],45.3+(i%2)*.4,z+t[1]],.07,.06);if(i%4>1)k.beam([x+t[0],45.25,z+t[1]],[x+t[0],45.25+h,z+t[1]],.08,.06)}})
    const shell=[[12.5,46.05],[12.5,46.5],[11.7,46.6],[11.35,48.4],[10.6,50],[9.5,51.7],[8,53.3],[6.2,54.8],[4.4,55.9],[2.7,56.7]];u({ink:COPPER,kind:IRON},()=>{for(let i=1;i<shell.length;i++)k.cone(X,Z,shell[i-1][0],shell[i][0],shell[i-1][1],shell[i][1],48,bare)})
    loose('#49372f',IRON,()=>{for(let i=0;i<24;i++){const a=i*Math.PI/12,c=Math.cos(a),s=Math.sin(a);for(let j=3;j<shell.length;j++)k.beam([X+c*shell[j-1][0],shell[j-1][1]+.05,Z+s*shell[j-1][0]],[X+c*shell[j][0],shell[j][1]+.05,Z+s*shell[j][0]],.26,.16)
      const b=a+Math.PI/24,r=8.7,q=(e,h)=>[X+Math.cos(b)*(r+.2-h*.85)-Math.sin(b)*e,52.65+h,Z+Math.sin(b)*(r+.2-h*.85)+Math.cos(b)*e];for(let j=0;j<8;j++){const t=j*Math.PI/4,n=t+Math.PI/4;k.beam(q(Math.cos(t)*.42,Math.sin(t)*.42),q(Math.cos(n)*.42,Math.sin(n)*.42),.14,.14)}}})
    // The lantern: angels hold up a golden crown.
    u({ink:'#3f3a35',kind:IRON},()=>{k.cone(X,Z,2.9,2.9,56.5,57.1,16);k.cone(X,Z,1.1,1.1,57.1,61.4,12);k.cone(X,Z,2.1,2.3,61.2,61.7,16)});for(let i=0;i<8;i++){const a=i*Math.PI/4;figure(X+Math.cos(a)*1.9,57.1,Z+Math.sin(a)*1.9,3.9,{ink:'#4a4139',turn:90+a*57.2958,arm:true,n:7})}
    u({ink:GOLD,kind:IRON},()=>{k.cone(X,Z,2.4,2.5,61.7,62.3,20);k.cone(X,Z,2.5,2,62.3,63.6,20,bare);k.cone(X,Z,2,1.1,63.6,64.7,20,bare);k.cone(X,Z,1.1,.3,64.7,65.2,16,bare);for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);k.beam([X+c*2.55,62.3,Z+s*2.55],[X+c*2.1,63.6,Z+s*2.1],.3,.2);k.beam([X+c*2.1,63.6,Z+s*2.1],[X+c*1.1,64.75,Z+s*1.1],.3,.2);k.cone(X+c*2.4,Z+s*2.4,.28,.1,62.2,63.1,5)}k.cone(X,Z,.25,.7,65.1,65.6,10);k.cone(X,Z,.7,.2,65.6,66.2,10);k.beam([X,66.1,Z],[X,70,Z],.22,.22);const q=at(-68.1,-1,68.7),r=at(-68.1,2,68.7);k.beam(q,r,.2,.22)})
  })

  // Schlüter's court.
  const yard=['Schlüter’s court','Schlüterhof'],yardText=['The heart of the palace. Open galleries on two floors run round three sides, and giant columns before the stairs carry figures. Schlüter designed it by 1706. The fourth side is new and plain. Concerts and films are shown here in summer.','Das Herz des Schlosses. Offene Galerien auf zwei Geschossen laufen um drei Seiten, Riesensäulen vor den Treppenhäusern tragen Figuren. Schlüter entwarf ihn bis 1706. Die vierte Seite ist neu und schlicht. Im Sommer gibt es hier Konzerte und Filme.']
  /** Two open floors before a wall: g the front of the piers, deep metres before the wall. */
  const gallery=(g,n,deep)=>{const step=g.long/n,cs=Array.from({length:n},(_,i)=>step*(i+.5)),w=Math.min(3.1,step-1.5)
    wall(g,15.2,cs.flatMap(c=>[[g.at(c),1,'rect',w,5.9,deep-.3,'wall'],[g.at(c),9.1,'round',w,5,deep-.3,'wall']]),{ink:STONE,y0:0})
    for(const c of cs){for(const y of [1.6,9.9])loose('#39434a',GLASS,()=>block(g,c-.65,c+.65,y,y+(y<2?4.2:3.3),.34-deep,.2-deep));loose(PALE,PLAIN,()=>{for(const y of [1.6,9.9])block(g,c-.04,c+.04,y,y+3.3,.4-deep,.3-deep)});rail(g,c-w/2,c+w/2,9.1,-.1,.95);roundRim(g,c,9.1,w,4.95,STONE,.22);loose(SHADE,PLAIN,()=>block(g,c-.25,c+.25,13.9,14.9,.24))}
    for(let i=0;i<=n;i++){const c=Math.max(.45,Math.min(g.long-.45,step*i));column(g,c,.42,.36,.9,7,{plinth:.5});column(g,c,.36,.32,8.5,15,{plinth:.9})}
    loose(STONE,PLAIN,()=>{block(g,0,g.long,7,7.7,.7);block(g,-.1,g.long+.1,7.7,8.4,1.05);block(g,0,g.long,15,15.8,.65);block(g,-.2,g.long+.2,15.8,16.25,1.3)});loose('#8f8a80',PAVING,()=>k.lid([g.at(0,.6),g.at(g.long,.6),g.at(g.long,-deep),g.at(0,-deep)],16.27))}
  const upper=(f,cs)=>{wall(f,28,cs.flatMap(c=>bay(f,c,{ground:false,first:false})),{ink:YELLOW,y0:8});band(f,16.3,.3,.2);crown(f,cs.map(c=>[c,3.4]),{ends:[0,0],top:29.9})}
  /** A stair house: giant columns at q, windows at cs, the middle one arched; o: how far the columns stand out. */
  const stairs=(f,cs,q,mid)=>{const c=f.long/2
    wall(f,28,cs.flatMap(e=>e===mid?[[f.at(c+e),1,'round',2.9,6,1.5,'dark'],...lit(f,c+e,10,2.9,3.6),...lit(f,c+e,17.2,3,6.8,'round')]:[...lit(f,c+e,1.1,1.8,4.8),...lit(f,c+e,10,1.8,3.7),...lit(f,c+e,17.3,1.9,4.7),...lit(f,c+e,23.4,1.6,1.6)]),{ink:PALE,y0:-.5})
    for(const e of cs)if(e===mid){roundRim(f,c+e,1,2.9,6);rim(f,c+e,10,2.9,3.6);roundRim(f,c+e,17.2,3,6.8);loose(SHADE,PLAIN,()=>block(f,c+e-.5,c+e+.5,23.7,25,.4))}else{rim(f,c+e,1.1,1.8,4.8);hood(f,c+e,6.5,3);rim(f,c+e,10,1.8,3.7);rim(f,c+e,17.3,1.9,4.7);hood(f,c+e,22.3,2.9);rim(f,c+e,23.4,1.6,1.6,STONE,.18)}
    band(f,8,.5,.3);for(const e of q){column(f,c+e,1.15,.78,.7,14.6,{plinth:1.6});loose(STONE,PLAIN,()=>{block(f,c+e-1.05,c+e+1.05,14.6,16,2.05);block(f,c+e-1.3,c+e+1.3,16,16.6,2.4)});stand(f,c+e,1.25,17.3,3.2,PALE,e>0);pilaster(f,c+e,1,17,25.4,.2)}
    loose(STONE,PLAIN,()=>{block(f,0,f.long,14.6,15.9,.4);block(f,-.1,f.long+.1,15.9,16.5,.9)});crown(f,cs.map(e=>[c+e,2.6]),{ends:[1,1]})}
  item(yard,yardText,()=>{
    upper(W('s',25.5,43.7,-40.9),[2.9,8.1,13.6]);upper(W('s',61.2,78,-40.4),[3.4,8.6,14]);gallery(W('s',25.7,43.6,-37.7),3,3.1);gallery(W('s',61.2,75.1,-37.4),3,3)
    upper(W('n',25.4,42.7,43.4),[3.4,8.9,14.2]);upper(W('n',60.1,77.8,43.4),[3.2,8.6,14.4]);gallery(W('n',25.4,42.7,40.1),3,3.2);gallery(W('n',60.1,75,40.3),3,3)
    upper(W('w',-40.3,-19,78),[3,8.4,13.6,18.6]);upper(W('w',10.3,43.3,77.8),[2.7,7.9,13.1,18.4,23.6,29]);gallery(W('w',-37.4,-19,75.1),4,2.9);gallery(W('w',10.3,40.3,75),6,2.9)
    stairs(W('s',43.7,61.2,-34.6),[-5.6,0,5.6],[-7.9,-2.9,2.9,7.9],0);stairs(W('n',42.7,60.2,37),[-5.6,0,5.6],[-7.9,-2.9,2.9,7.9],0);stairs(W('w',-19,10.4,73.4),[-11.2,-5.8,0,5.8,11.2],[-13.8,-8.5,-3,3,8.5,13.8],0)
    for(const [a,b,v0,v1] of [[43.7,61.2,-41,-34.6],[42.7,60.2,37,43.4]])for(const d of ['w','e']){const g=W(d,v0,v1,d==='w'?a:b);wall(g,28,[],{ink:PALE,y0:-.5});crown(g,[[g.long/2,2.4]],{ends:[0,0]})}
    for(const d of ['n','s']){const g=W(d,73.4,78,d==='n'?-19:10.4);wall(g,28,[],{ink:PALE,y0:-.5});crown(g,[[g.long/2,2]],{ends:[0,0]})}
    loose('#8f8a80',PAVING,()=>{k.lid(box(43.9,61,-41,-34.8),28.8);k.lid(box(42.9,60,37.2,43.4),28.8);k.lid(box(73.6,78,-18.8,10.2),28.8)})
    // The new side.
    const f=W('e',-41,43.3,25.5),n=28,s=f.long/n,cs=Array.from({length:n},(_,i)=>s*(i+.5)),ops=cs.flatMap(c=>[[f.at(c),1,'rect',1.45,6,.5,'pane'],[f.at(c),9.1,'rect',1.45,4.8,.5,'pane'],[f.at(c),15.8,'rect',1.45,4.8,.5,'pane'],[f.at(c),22.4,'rect',1.4,4,.5,'pane']]);wall(f,29.9,ops,{ink:YELLOW,y0:-.5});loose('#5d625f',PLAIN,()=>{for(const c of cs)for(const [y,h] of [[1,6],[9.1,4.8],[15.8,4.8],[22.4,4]]){block(f,c-.03,c+.03,y,y+h,-.36,-.44);block(f,c-.72,c+.72,y+h*.55,y+h*.55+.07,-.36,-.44)}})
    loose('#d3cab4',PAVING,()=>{for(let i=0;i<9;i++)block(f,1,f.long-1,.93,.97,6+i*5.1,5.85+i*5.1)})
    // Deck chairs and tables.
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){const [x,z]=L(34+j*4.4,-14+i*5),y=ground(x,z);loose('#f3f1ea',PLAIN,()=>{k.cone(x,z,.06,.06,y,y+2.5,5);k.cone(x,z,1.7,.1,y+2.3,y+2.9,4)});loose('#7a5c40',PLAIN,()=>k.cone(x,z,.5,.5,y+.68,y+.74,8))}
  })

  // The passage and the east side of Franco Stella.
  item(['Passage','Passage'],['Franco Stella’s street between the squares runs through the whole palace, like the Uffizi in Florence. At both ends stand the inner faces of the baroque portals.','Franco Stellas Gasse zwischen den Plätzen führt durch das ganze Schloss, nach dem Vorbild der Uffizien in Florenz. An beiden Enden stehen die Innenseiten der barocken Portale.'],()=>{
    for(const f of [W('e',-38.1,39.4,-5.8),W('w',-38,39.5,10.7)]){const n=26,s=f.long/n,cs=Array.from({length:n},(_,i)=>s*(i+.5));wall(f,29.8,cs.flatMap(c=>[[f.at(c),.2,'rect',1.9,6.6,1.6,'glass'],[f.at(c),8.4,'rect',2.1,5,.4,'pane'],[f.at(c),15.2,'rect',2.1,5,.4,'pane'],[f.at(c),22.2,'rect',1.4,4.3,.6,'pane']]),{ink:'#e8e6de',y0:-1});loose('#e8e6de',PLAIN,()=>{for(const c of cs)for(const y of [8.4,15.2]){block(f,c-.06,c+.06,y,y+5,-.2,-.36);block(f,c-1.05,c+1.05,y+2.4,y+2.52,-.2,-.36)}})}
    for(const f of [W('s',-5.8,10.9,-38.1),W('n',-5.8,10.6,39.5)]){const c=f.long/2;wall(f,28,[[f.at(c),0,'rect',4.6,7.4,6,'dark'],...[-5.6,5.6].flatMap(q=>[...lit(f,c+q,10,1.6,3.7),...lit(f,c+q,17,1.6,4)]),...lit(f,c,10,3,4),...lit(f,c,17,3,5.5,'round')],{ink:YELLOW,y0:-1});for(const q of [-7.6,-3.2,3.2,7.6])pilaster(f,c+q,1.1,8.6,25.4);for(const q of [-5.6,5.6]){rim(f,c+q,10,1.6,3.7);hood(f,c+q,14.4,3,.34);rim(f,c+q,17,1.6,4);hood(f,c+q,21.5,3,.7)}rim(f,c,10,3,4);roundRim(f,c,17,3,5.5);loose(SHADE,PLAIN,()=>block(f,c-1.8,c+1.8,23,24.8,.5));band(f,8,.6,.4);band(f,15.4,.5,.3);crown(f,[[3,2.6],[8.2,3],[13.4,2.6]],{ends:[0,0],top:30.2})}
  })
  item(['East side by the Spree','Ostseite an der Spree'],['The oldest wing of the palace stood here. Nobody wanted to copy it, so Franco Stella set a plain grid of deep windows of pale concrete by the river. Terraces and steps lead down to the water.','Hier stand der älteste Flügel des Schlosses. Man wollte ihn nicht kopieren, und so setzte Franco Stella ein schlichtes Raster tiefer Fenster aus hellem Beton an den Fluss. Terrassen und Stufen führen zum Wasser.'],()=>{
    const f=W('e',-55.4,53.1,100.75),n=23,s=(f.long-1.2)/n,cs=Array.from({length:n},(_,i)=>.6+s*(i+.5)),rows=[[1.1,5.9],[8.6,5.3],[15.2,4.9]]
    wall(f,29.4,cs.flatMap(c=>[...rows.map(([y,h])=>[f.at(c),y,'rect',3.1,h,.85,'pane']),...[-1.02,1.02].map(q=>[f.at(c+q),21.6,'rect',1.4,4.4,.85,'pane'])]),{ink:CONCRETE});loose('#565c5a',PLAIN,()=>{for(const c of cs)for(const [y,h] of rows){for(const q of [-.5,.5])block(f,c+q-.04,c+q+.04,y,y+h,-.68,-.78);block(f,c-1.55,c+1.55,y+h*.62,y+h*.62+.08,-.68,-.78)}})
    loose('#8c8b84',PLAIN,()=>{for(const c of cs){const a=spot(f,c-1.6,.9,26.9);k.beam(spot(f,c-1.6,0,26.9),a,.08,.08)}})
    // The name in metal letters over the door.
    const G={H:[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],U:[[0,0,0,1],[1,0,1,1],[0,0,1,0]],M:[[0,0,0,1],[1,0,1,1],[0,1,.5,.4],[.5,.4,1,1]],B:[[0,0,0,1],[0,0,.9,0],[0,.5,.9,.5],[0,1,.9,1],[.9,0,.9,1]],O:[[0,0,0,1],[1,0,1,1],[0,0,1,0],[0,1,1,1]],L:[[0,0,0,1],[0,0,1,0]],D:[[0,0,0,1],[0,0,.7,0],[0,1,.7,1],[.7,0,1,.3],[.7,1,1,.7],[1,.3,1,.7]],T:[[.5,0,.5,1],[0,1,1,1]],F:[[0,0,0,1],[0,1,1,1],[0,.55,.8,.55]],R:[[0,0,0,1],[0,1,.9,1],[0,.5,.9,.5],[.9,.5,.9,1],[.4,.5,1,0]]};loose('#4a4b48',IRON,()=>[...'HUMBOLDT FORUM'].forEach((l,i)=>{for(const [a,b,c,d] of G[l]||[])k.beam(spot(f,46+i*1.35+a*.62,.1,7.45+b*.72),spot(f,46+i*1.35+c*.62,.1,7.45+d*.72),.1,.1)}))
    // The set-back slots at the corners with three narrow windows.
    const slot=(g,l,cs2)=>{wall(g,29.4,l?cs2.flatMap(c=>[[g.at(c),.8,'rect',.8,6.4,.5,'pane'],[g.at(c),8.6,'rect',.8,5.4,.5,'pane'],[g.at(c),15.4,'rect',.8,4.9,.5,'pane'],[g.at(c),21.8,'rect',.8,4.3,.5,'pane']]):[],{ink:CONCRETE})}
    slot(W('n',93,100.75,-55.4));slot(W('n',88.9,93,-53.8),1,[.9,2.05,3.2]);slot(W('s',94.6,100.75,53.1));slot(W('s',90,94.6,51.6),1,[1.1,2.4,3.7])
    u({ink:'#b9b2a0',kind:PAVING},()=>k.lid(box(88,100.6,-54,51.6),29.0));u({ink:'#b59f78',kind:PLASTER},()=>k.solid(box(83.6,93,-49,47),28.6,30.35));u({ink:'#5b5651',kind:PLASTER},()=>{for(let i=0;i<9;i++)k.solid(box(86+i%3*1.6,87.6+i%3*1.6,-42+i*10,-40.6+i*10),30.3,30.9)})
    for(let i=0;i<18;i++)loose(i%4===3?'#d9dcdc':'#4c7391',IRON,()=>k.solid(box(95,98.6,-44+i*4.8,-40.4+i*4.8),29,30.2+(i%3)*.12));loose('#eceae2',PLAIN,()=>{k.solid(box(99.6,100.7,-55.3,53),29,29.7);k.solid(box(93,99.6,-55.3,-54.4),29,29.7);k.solid(box(94.6,99.6,52.2,53),29,29.7)})
  })
  // The round corner tower in the southeast.
  item(['Round corner','Runderker'],['The round bay at the corner keeps a memory of the towers of the older castle.','Der runde Erker an der Ecke erinnert an die Türme des älteren Schlosses.'],()=>{
    const n=9,C=[86.6,55.4],pt=i=>{const a=(170-i*22)/57.2958;return L(C[0]+Math.cos(a)*3.55,C[1]+Math.sin(a)*3.55)}
    for(let i=0;i<n;i++){const f=F(pt(i),pt(i+1)),c=f.long/2,w=i%2===1;wall(f,28,w?[...lit(f,c,3.05,.95,3.45),...lit(f,c,10.1,.95,3.35),...lit(f,c,17.05,.95,3.55),...lit(f,c,22.95,.9,1.5)]:[],{ink:YELLOW});loose(STONE,PLAIN,()=>{block(f,-.05,f.long+.05,S.low(f),2,.14);for(const [y,h,o] of [[8.15,.5,.24],[15.7,.4,.2],[16.4,.24,.24],[7.05,.3,.3],[21,.35,.3],[25.5,1,.2],[26.5,.5,.8],[27,.7,1.2]])block(f,-o*.18,f.long+o*.18,y,y+h,o)});loose(PALE,PLAIN,()=>block(f,0,f.long,27.7,30.2,.05,-.5));if(!w)loose(STONE,PLAIN,()=>{block(f,c-.3,c+.3,8.7,25.5,.14)})}
    const [x,z]=L(...C);loose(ROOF,PLAIN,()=>{k.cone(x,z,3.2,2.2,29.4,30.4,20);k.cone(x,z,2.2,.2,30.4,31.2,20);k.cone(x,z,.4,.6,31.1,32,8)});wall(W('e',50.5,53,90),28,[],{ink:YELLOW})
  })

  // Roofs: low slopes of dark metal behind the balustrades, a deck, courts cut out of it.
  item(['Roof terrace','Dachterrasse'],['Visitors look over the middle of Berlin from the roof, thirty metres up. The glass covers the entrance hall.','Vom Dach in dreißig Metern Höhe blickt man über die Mitte Berlins. Das Glas deckt das Foyer.'],()=>{
    const D=31.3,slopes=([a,b,c,d],[e,f,g,h],y0,y1,ink=ROOF)=>{const o=[[a,c],[b,c],[b,d],[a,d]],i=[[e,g],[f,g],[f,h],[e,h]];roof([0,1,2,3].map(j=>{const n=(j+1)%4;return [at(...o[j],y0),at(...o[n],y0),at(...i[n],y1),at(...i[j],y1)]}),ink)}
    slopes([-75.2,90,-54.2,55],[-71,84,-50.4,51.2],28.9,D);roof([[at(-75.2,-57,28.9),at(-39.4,-57,28.9),at(-39.4,-50.4,D),at(-71,-50.4,D)]])
    const S1=[22,82,-44.4,46.8],P1=[-9,13.6,-41,42.4],G1=[-55.5,-21.8,-15,16];u({ink:ROOF,kind:SLATE},()=>k.lid(box(-71,84,-50.4,51.2),D,[box(...S1),box(...P1),box(...G1)]))
    slopes([25,78.4,-41.2,43.6],S1,28.6,D);slopes([-6,10.9,-38.4,39.8],P1,29.4,D)
    loose('#403a37',PLAIN,()=>{for(let i=0;i<54;i++){const a=-70+i*2.85;for(const [v0,v1] of [[-54.2,-50.4],[55,51.2]])k.beam(at(a,v0,28.95),at(a,v1,D+.03),.07,.06)}for(let i=0;i<35;i++){const v=-49+i*2.9;if(Math.abs(v)<15)continue;k.beam(at(-75.2,v,28.95),at(-71,v,D+.03),.07,.06)}for(let i=0;i<29;i++){const v=-39+i*2.9;for(const [q,r] of [[25,22],[-6,-9],[10.9,13.6]])k.beam(at(q,v,q===25?28.65:29.45),at(r,v,D+.03),.06,.05)}})
    // Glass over the foyer.
    loose('#2f6f74',GLASS,()=>k.lid(box(...G1),D-.25));loose('#39474a',IRON,()=>{for(let i=0;i<=8;i++){const a=-55.5+i*4.21;k.beam(at(a,-15,D-.05),at(a,16,D-.05),.42,.4)}for(let j=0;j<=16;j++){const b=-15+j*1.94;k.beam(at(-55.5,b,D-.08),at(-21.8,b,D-.08),j%2?.14:.4,.26)}})
    // Terrace, restaurant, grass roof and lift house.
    loose('#e4dfd1',PAVING,()=>{k.lid(box(-66,-55.8,-45,-14),D+.04);k.lid(box(-55.8,-15,-45,-40),D+.04);k.lid(box(-56,-15,-18.4,-15.4),D+.04);k.lid(box(-66,-55.8,15,46),D+.04);k.lid(box(-55.8,-15,16.4,46),D+.04);k.lid(box(-21.4,-15,-15.4,16.4),D+.04)})
    loose('#8e8a4a',LEAVES,()=>k.lid(box(-53,-26,18,38),D+.12));u({ink:'#edeae1',kind:PLASTER},()=>k.solid(box(-25,-17.5,17.5,38.5),D,35.3));loose('#a9a291',PAVING,()=>k.lid(box(-24.7,-17.8,17.8,38.2),35.33));loose('#8d9496',IRON,()=>{for(const v of [22,30])k.solid(box(-23,-20,v,v+4),35.3,36)})
    {const f=W('w',-39.7,-18.2,-54.8),g=W('s',-54.8,-19.2,-18.2),h=W('n',-54.8,-19.2,-39.7),e=W('e',-39.7,-18.2,-19.2);for(const q of [f,g,h,e]){const n=Math.round(q.long/2.4),s=q.long/n;wall(q,35.4,Array.from({length:n},(_,i)=>[q.at(s*(i+.5)),D+.1,'rect',s-.3,3.3,.5,'pane']),{ink:'#ebe8de',y0:D-.3})}
      roof([[at(-55.6,-40.5,35.4),at(-18.4,-40.5,35.4),at(-24,-29,36.5),at(-50,-29,36.5)],[at(-55.6,-17.4,35.4),at(-18.4,-17.4,35.4),at(-24,-29,36.5),at(-50,-29,36.5)],[at(-55.6,-40.5,35.4),at(-55.6,-17.4,35.4),at(-50,-29,36.5)],[at(-18.4,-40.5,35.4),at(-18.4,-17.4,35.4),at(-24,-29,36.5)]])}
    for(let i=0;i<7;i++){const [x,z]=L(-60.5+(i%2)*1.8,-41+i*3.6);loose('#f0ece0',PLAIN,()=>{k.cone(x,z,.05,.05,D,D+2.4,5);k.cone(x,z,1.3,.08,D+2.2,D+2.7,8)});loose(GREEN,LEAVES,()=>{const [a,b]=L(-54+i*5,-43.6);k.solid(arc(a,b,.8,45,405,4).reverse(),D,D+1)})}
    loose('#8f8b82',IRON,()=>{for(const [a,b,c,d] of [[-66,-45,-66,-14],[-66,-45,-15,-45],[-66,46,-15,46],[-66,15,-66,46]]){k.beam(at(a,b,D+1.1),at(c,d,D+1.1),.06,.06);const n=16;for(let i=0;i<=n;i++)k.beam(at(a+(c-a)*i/n,b+(d-b)*i/n,D),at(a+(c-a)*i/n,b+(d-b)*i/n,D+1.1),.05,.05)}})
    for(const [a,b] of [[0,-45.6],[16,-47],[17.5,20],[17.5,-8],[16.6,33],[86,-20],[-30,48],[30,48.6],[50,-47.6]])loose('#2f2c2b',DARK,()=>k.solid(box(a-1.2,a+1.2,b-.6,b+.6),D-.1,D+.12))
  })

  // Quays, water and bridges.
  item(['Spree and its canal','Spree und Spreekanal'],['The palace stands on an island between two arms of the Spree. Karl Friedrich Schinkel’s palace bridge with its figures leads to Unter den Linden.','Das Schloss steht auf einer Insel zwischen zwei Armen der Spree. Karl Friedrich Schinkels Schlossbrücke mit ihren Figuren führt zur Straße Unter den Linden.'],()=>{
    for(const q of RIVERS){const n=q.length;for(let i=0;i<n;i++){const a=q[i],b=q[(i+1)%n];if(Math.abs(a[1])>=249&&Math.abs(b[1])>=249)continue;const f=F(L(...b),L(...a)),y=Math.max(-.6,Math.min(.9,ground(...f.at(f.long/2,-3.5))+.25)),g=[f.at(-.2,.5),f.at(f.long+.2,.5),f.at(f.long+.2,-3.2),f.at(-.2,-3.2)];u({ink:'#a39c8b',kind:ASHLAR},()=>k.solid([...g],SPREE-2,y));loose('#5a5f5e',IRON,()=>{for(const h of [.55,1.05])k.beam(spot(f,0,.2,y+h),spot(f,f.long,.2,y+h),.06,.06);const s=Math.max(2,Math.round(f.long/3));for(let j=0;j<=s;j++)k.beam(spot(f,f.long*j/s,.2,y),spot(f,f.long*j/s,.2,y+1.05),.08,.08)})}}
    const bridge=(a,b,w,{ink='#a89f8c',arches=3,figures}={})=>{const A=L(...a),B=L(...b),f=F(A,B),y=.55,l=f.long;u({ink:'#97938a',kind:PAVING},()=>k.solid([f.at(0,w/2),f.at(l,w/2),f.at(l,-w/2),f.at(0,-w/2)],-1.3,y))
      u({ink,kind:ASHLAR},()=>{for(let i=1;i<arches;i++)k.solid([f.at(l*i/arches-1,w/2),f.at(l*i/arches+1,w/2),f.at(l*i/arches+1,-w/2),f.at(l*i/arches-1,-w/2)],SPREE-2,-1.2)})
      for(const s of [-1,1]){const g=s>0?F(f.at(0,w/2),f.at(l,w/2)):F(f.at(l,-w/2),f.at(0,-w/2));loose(ink,PLAIN,()=>{block(g,0,l,-1.5,y+.2,.25);block(g,0,l,y+1,y+1.2,.2,-.25);for(let c=.3;c<l;c+=1.5)block(g,c-.12,c+.12,y+.2,y+1,.08,-.14)});if(figures)for(let i=0;i<4;i++){const c=l*(.1+i*.267),[x,z]=g.at(c,.1);u({ink:'#8f5f52',kind:PLAIN},()=>k.solid([g.at(c-1.1,1),g.at(c+1.1,1),g.at(c+1.1,-.9),g.at(c-1.1,-.9)],-1.4,3.6));figure(x-g.d[0]*.4,3.6,z-g.d[1]*.4,3.4,{ink:'#eeece6',turn:g.turn,arm:true,n:7});figure(x+g.d[0]*.5,3.6,z+g.d[1]*.5,2.7,{ink:'#e6e3dc',turn:g.turn,n:7})}}}
    bridge([-163,-172],[-104,-146],30,{figures:true});bridge([134,-111],[172,-111],25);bridge([116,107],[158,107],18);bridge([-192,45],[-166,45],18,{arches:2})
    // An excursion boat.
    {const f=W('e',2,30,134),q=(a,o)=>f.at(a,o);loose('#efeee8',PLAIN,()=>k.solid([q(1,2.4),q(25,2.4),q(28,0),q(25,-2.4),q(1,-2.4),q(0,0)],SPREE-.3,SPREE+1));loose('#33434b',GLASS,()=>k.solid([q(4,2),q(21,2),q(21,-2),q(4,-2)],SPREE+1,SPREE+2.1));loose('#f4f3ee',PLAIN,()=>k.solid([q(3.6,2.2),q(21.4,2.2),q(21.4,-2.2),q(3.6,-2.2)],SPREE+2.1,SPREE+2.3))}
  })
  // Hedges and beds before the north front, trees on the square, the gate of Sanchi, the base of the monument.
  for(const [a,b,c,d] of HEDGES){const y=ground(...L((a+b)/2,(c+d)/2));u({ink:'#b8b0a0',kind:ASHLAR},()=>k.solid(box(a-.4,b+.4,c-.4,d+.4),y-.6,y+.45));for(let i=0;i<(b-a)/4;i++)for(let j=0;j<2;j++){const q=a+2+i*4,r=c+1.5+j*2.8,h=1.4+((i*5+j*3)%4)*.35;if(q<b-1)loose((i+j)%3?GREEN:'#5d7540',LEAVES,()=>k.solid(box(q-1.7,q+1.7,r-1.25,r+1.25),y+.4,y+h))}}
  for(const [a,b] of [[62,-92],[69,-94],[77,-90],[60,-82],[68,-83],[76,-80],[85,-86],[63,-73],[73,-71],[84,-75]]){const [x,z]=L(a,b);p.tree(x,z,{y:ground(x,z),h:8+((a*7)%3),ink:'#6f8f4a'})}
  item(['Gate of Sanchi','Tor von Sanchi'],['A copy in red sandstone of the east gate of the great stupa of Sanchi in India. It stands here for the Asian collections in the house.','Eine Kopie aus rotem Sandstein vom Osttor des großen Stupas von Sanchi in Indien. Sie steht hier für die asiatischen Sammlungen im Haus.'],()=>{const f=W('n',45,51,-86),y=ground(...f.at(3))-.2;loose('#a4604f',ASHLAR,()=>{for(const c of [1.2,4.8])block(f,c-.4,c+.4,y,y+9.2,.4,-.4);for(const h of [5.2,6.9,8.6]){block(f,-.4,6.4,y+h,y+h+.55,.35,-.35);for(const c of [-.4,6.4])k.cone(...f.at(c),.45,.45,y+h-.1,y+h+.65,8)}for(const c of [2.1,3,3.9])for(const h of [5.75,7.45])block(f,c-.13,c+.13,y+h,y+h+1.15,.2,-.2)});const [x,z]=f.at(3);figure(x,y+9.15,z,1.4,{ink:'#a4604f',turn:f.turn,n:6})})
  item(['Monument base','Denkmalsockel'],['The base once carried the rider monument of Emperor William I. A large rocking bowl for the peaceful revolution and German unity is planned on it.','Der Sockel trug einst das Reiterdenkmal Kaiser Wilhelms I. Auf ihm ist eine große, bewegliche Schale für Friedliche Revolution und Einheit geplant.'],()=>{u({ink:'#cfc8b6',kind:ASHLAR},()=>{k.solid([[-159,-20],[-152,-39],[-123,-39],[-123,38],[-152,38],[-159,30]].map(q=>L(...q)),SPREE-1,.6);k.solid([[-152,-14],[-147,-28],[-128,-28],[-128,27],[-147,27],[-152,13]].map(q=>L(...q)),.4,1.5)});const [x,z]=L(-139,-1);loose('#e8e1cf',PLAIN,()=>k.solid(Array.from({length:28},(_,i)=>{const a=-i/28*6.2832;return L(-139+Math.cos(a)*7,-1+Math.sin(a)*17)}).reverse(),1.4,1.75));k.using({ink:'#8f8b80',kind:PLAIN},()=>k.cone(x,z,3,3,1.7,1.85,20))})
  // Berlin Cathedral, simple: the survey gives its body, here are the domes.
  item(['Berlin Cathedral','Berliner Dom'],['Julius Raschdorff built it from 1894 to 1905 for the Hohenzollern family, in place of a smaller church. Here it is drawn only in outline.','Julius Raschdorff baute ihn von 1894 bis 1905 für die Hohenzollern an der Stelle einer kleineren Kirche. Hier ist er nur in Umrissen gezeichnet.'],()=>{
    const G2='#7fb3a2',dome=(a,b,r,y0,yd,rise,n=24)=>{const [x,z]=L(a,b);loose('#a8a08e',PLASTER,()=>k.cone(x,z,r,r,y0,yd,n));loose('#3c4448',DARK,()=>{for(let i=0;i<n/2;i++){const t=i*4*Math.PI/n,f=F([x+Math.cos(t)*r-Math.sin(t)*r*.13,z+Math.sin(t)*r+Math.cos(t)*r*.13],[x+Math.cos(t)*r+Math.sin(t)*r*.13,z+Math.sin(t)*r-Math.cos(t)*r*.13]);block(f,0,f.long,yd-(yd-y0)*.7,yd-(yd-y0)*.2,.12)}});loose('#bdb5a2',PLAIN,()=>k.cone(x,z,r*1.07,r*1.07,yd-.6,yd,n));loose(G2,IRON,()=>{for(let i=0;i<6;i++)k.cone(x,z,r*Math.cos(i*.24)*1.01,i===5?r*.14:r*Math.cos((i+1)*.24)*1.01,yd+rise*Math.sin(i*.24)/.99,yd+rise*Math.sin((i+1)*.24)/.99,n,bare);k.cone(x,z,r*.16,r*.14,yd+rise,yd+rise*1.3,10);k.cone(x,z,r*.17,.1,yd+rise*1.3,yd+rise*1.55,10)});loose(GOLD,IRON,()=>k.beam([x,yd+rise*1.5,z],[x,yd+rise*1.85,z],.3,.3))}
    dome(119,-200,16,27,49,19,32);for(const [a,b] of [[84,-169],[139,-171],[86,-236],[147,-232]])dome(a,b,5.4,27,41,6.5,16)
  })
  for(const [a,b] of [[-95,-6],[-92,4],[-90,14],[-99,30],[-96,-30],[-40,68],[-20,72],[4,66],[9,70],[30,75],[50,66],[54,69],[70,72],[3,-64],[-3,-78],[30,-84],[55,-66],[40,0],[48,-6],[55,12],[62,-12],[2,10],[4,-15],[1,26],[108,-20],[109,10],[110,30]])p.person?.(...L(a,b))
}
const inside=(x,z)=>{const [u,v]=P.own(x,z);return u>-86&&u<103&&v>-62&&v<63}
const HOUSE=['#d9d0bd',PLASTER]
export const castle=surveyed({
  id:'berlinschloss',name:['Berlin Palace','Berliner Schloss'],place:['Germany','Deutschland'],spot:[13.4015,52.51716],zero:35.7,survey:250,reach:250,park:200,office:'be',region:'berlin',more,sea:{y:SPREE,ink:WATERS},
  level:RIVERS.map(q=>[q.map(o=>L(...o)),SPREE-2.5]).concat([[box(-86,102,-62,62),(x,z,y)=>Math.max(-.6,Math.min(1,y))],[box(-92,-58,-106,-84),-.45],[box(-118,-103,-74,-44),-.3],[box(-160,-122,-40,39),-1.5]]),
  woods:[250,.05],clear:(x,z)=>{const [u,v]=P.own(x,z);return u>-100&&u<116&&v>-110&&v<90||wet(u,v)},sun:[232,40],soil:{uGrass:'#5f7541',uDry:'#7d8850',uSoil:'#8d877b',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#aaa69d'},
  look:{loose:true,wall:HOUSE,trim:'#c9c0ac',windows:{wide:1.5,high:2,every:4.4,story:3.9},openings:(k,ground,data)=>{for(const b of data){const q=b.foot[0]||b.points?.map(o=>[o[0],o[2]]);if(q&&inside(q.reduce((s,o)=>s+o[0]/q.length,0),q.reduce((s,o)=>s+o[1]/q.length,0)))b.skip=true}return []}},
  home:[at(-20,0,16),248,27,215],mini:{view:[at(2,2,18),250,30,250],foot:-6},table:[0,0,185,242],
  about:['Plan, heights, roofs and ground come from the official 3D survey of Berlin. The fronts, portals, the dome and the courts are drawn by hand after 40 aerial photographs: the cameras of four of them were solved with the survey, so that the walls could be turned upright and measured. Estimated are the lower floors of Schlüter’s court and of the passage, which no photograph shows whole. Statues, capitals, reliefs and the arms are simplified, and the golden verse on the dome is only hinted at with strokes. The cathedral, the bridges, the quays and the base of the unity monument are simple shapes, and the houses around have windows by rule. The city beyond is missing. The exhibitions inside are not drawn.','Grundriss, Höhen, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung Berlins. Fronten, Portale, Kuppel und Höfe sind von Hand nach 40 Luftbildern gezeichnet: Von vier wurde die Kamera mit der Vermessung berechnet, sodass sich die Wände aufrichten und messen ließen. Geschätzt sind die unteren Geschosse des Schlüterhofs und der Passage, die kein Foto ganz zeigt. Statuen, Kapitelle, Reliefs und das Wappen sind vereinfacht, der goldene Vers an der Kuppel ist nur mit Strichen angedeutet. Dom, Brücken, Kais und der Sockel des Einheitsdenkmals sind einfache Formen, die Häuser ringsum haben Fenster nach Regel. Die weitere Stadt fehlt. Die Ausstellungen im Inneren sind nicht gezeichnet.'],
  stages:[[2025,['Today','Heute'],['The rebuilt palace with three baroque sides, a new side to the Spree and the Humboldt Forum inside.','Das wieder errichtete Schloss mit drei barocken Seiten, einer neuen Seite zur Spree und dem Humboldt Forum darin.']]],
  sights:[
    [['Eosander’s portal and dome','Eosanderportal und Kuppel'],at(-80,0,26),238,14,95],
    [['Arms over the portal','Wappen über dem Portal'],at(-81,0,24),238,10,34],
    [['Dome with cross','Kuppel mit Kreuz'],at(-68,0,52),228,8,48],
    [['Portal I on the Schlossplatz','Portal I am Schlossplatz'],at(51,58,15),148,10,52,undefined,[180,42]],
    [['South front','Südfront'],at(0,56,12),160,14,130,undefined,[195,42]],
    [['Portal V on the Lustgarten','Portal V am Lustgarten'],at(52,-56,14),328,8,46,undefined,[335,40]],
    [['Schlüter’s court','Schlüterhof'],at(60,-2,10),236,38,80],
    [['Galleries and figures','Galerien und Figuren'],at(74,-5,11),246,6,36],
    [['Passage','Passage'],at(2.3,-8,7),143.6,3,44,undefined,[165,62]],
    [['East side by the Spree','Ostseite an der Spree'],at(100,0,12),66,14,130,undefined,[100,40]],
    [['Roof terrace','Dachterrasse'],at(-40,0,31),200,42,85]
  ],story:[
    ['On 31 July 1443 Elector Frederick II laid the foundation stone of a castle between Berlin and Cölln. The towns lost their freedoms, and five years later they rose against him in vain.','Am 31. Juli 1443 legte Kurfürst Friedrich II. den Grundstein einer Burg zwischen Berlin und Cölln. Die Städte verloren ihre Freiheiten, fünf Jahre später erhoben sie sich vergeblich gegen ihn.'],
    ['From 1698 Andreas Schlüter clad the old house in baroque fronts, and in 1701 its lord became the first king in Prussia. Eosander doubled it to the west and gave it the great portal of 1713. The dome over the portal came between 1845 and 1854.','Ab 1698 verkleidete Andreas Schlüter das alte Haus mit barocken Fronten, 1701 wurde sein Herr der erste König in Preußen. Eosander verdoppelte es nach Westen und gab ihm das große Portal von 1713. Die Kuppel über dem Portal kam zwischen 1845 und 1854.'],
    ['Bombs burned it out in February 1945. The walls and many statues still stood, but the East German leader Walter Ulbricht had them blown up between September and December 1950. The Palace of the Republic stood on part of the ground from 1976 until 2008.','Bomben ließen es im Februar 1945 ausbrennen. Mauern und viele Statuen standen noch, doch Walter Ulbricht ließ sie zwischen September und Dezember 1950 sprengen. Auf einem Teil des Platzes stand von 1976 bis 2008 der Palast der Republik.'],
    ['In 2002 the German parliament voted to rebuild three outer sides and Schlüter’s court. Franco Stella won the competition in 2008. The Humboldt Forum with museums of Asian art and world cultures opened in stages from December 2020, to visitors on 20 July 2021.','2002 beschloss der Bundestag, drei Außenseiten und den Schlüterhof wieder aufzubauen. Franco Stella gewann 2008 den Wettbewerb. Das Humboldt Forum mit Museen für asiatische Kunst und Kulturen der Welt öffnete ab Dezember 2020 in Etappen, für Besucher am 20. Juli 2021.']
  ],
  sources:[['Humboldt Forum: From the Berlin Palace to the Humboldt Forum, architecture (PDF)','https://www.humboldtforum.org/wp-content/uploads/2020/12/20201202_HF-Architectural-Backgrounder.pdf'],['Bundesamt für Bauwesen und Raumordnung: Berliner Schloss','https://www.bbr.bund.de/BBR/DE/Bauprojekte/berlin/kultur-und-bildung/humboldt-forum/projektinformation.html'],['taz: Liebknechts Ausrufung der Republik','https://taz.de/Liebknechts-Ausrufung-der-Republik/!5546733/']]
})
