import {surveyed} from './survey.js'
import {face} from './facade.js'
import {every,isles,wards} from './isles.js'
import {arc,ASHLAR,at,frame,IRON,PAVING,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// Windsor Castle, drawn over the Environment Agency's laser scan, which gives the tops of walls, towers and roofs and the ground, on
// outlines from OpenStreetMap. Level 0 lies 50 m above the sea; the Upper Ward lies 2 m above it, the Lower Ward 7 to 11 m below.
const STONE='#b9b5a9',TRIM='#dccfb0',RAG='#aba392',CHAPEL='#d3c6a6',BRICK='#a0674f',LEAD='#8f989c'
const story=(name,text)=>({item:{name,text}})
const within=([x,z],r)=>{let hit=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if(r[i][1]>z!==r[j][1]>z&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])hit=!hit;return hit}

function more(k,ground,p){
  const {m,sash,small,house,stack,cap,battle,flag}=isles(k,ground,{stone:STONE,trim:TRIM,roof:'#5d6268'}),{rows,loose,block,ledge,spire,finial}=m,u=k.using
  const {facing}=wards(k,{trim:TRIM,middle:[60,0]}),{rampart}=isles(k,ground,{stone:RAG,trim:RAG})
  const crest={breast:.7,high:.8,merlon:2.4,gap:.8,thick:.45},top=[LEAD,PLAIN]
  // Windows of the 1820s: two pointed lights with a stone cross on the main floor, low ones above and below.
  const hall={n:2,w:.82,h:3.7,gap:.16,kind:'pointed',back:'glass',deep:.35,over:false,sill:false,frame:[TRIM,.24],bars:[1,3,TRIM]},low={n:2,w:.62,h:1.7,gap:.14,kind:'rect',back:'glass',deep:.3,over:false,frame:[TRIM,.18]},pair={...low,kind:'pointed',h:1.9,frame:0},single={...pair,n:1,w:.78,h:2,frame:undefined,over:true},loop={n:1,w:.24,h:1.5,kind:'slit',back:'dark',deep:.4,over:false,sill:false}
  const gate=(w,h,back='dark')=>({n:1,w,h,kind:'pointed',back,deep:1.2,over:true,sill:false})
  const palace=[[3.1,5.2,low],[8,5.2,hall],[14.6,5.2,low]],tall=[...palace,[19.6,5.2,pair]],short=[[3.1,5.2,low],[7.6,5.2,hall]]
  /**
   * The masses of the castle: [outline, foot, walk, rows of windows [sill, metres between two, window], openings set by hand]. Windows
   * and battlements stay away where a neighbour covers the wall.
   */
  const masses=[]
  const draw=list=>{
    for(const [ring,y0,y1,wins=[],extra=[]] of list){
      const free=(q,y)=>!masses.some(([r,,t])=>r!==ring&&t>y&&within(q,r)),sides=facing(ring)
      const open=sides.filter(e=>e.l>2).flatMap(e=>rows(e.f,wins.map(([y,step,w])=>{const n=Math.max(1,Math.round(e.l/step)),all=w.n*w.w+(w.n-1)*(w.gap||0)+.7;return [y,all>e.l?[]:Array.from({length:n},(_,i)=>e.l*(i+.5)/n).filter(v=>free(e.f.at(v,1.3),y)&&!extra.some(o=>Math.hypot(o[0][0]-e.f.at(v,0)[0],o[0][1]-e.f.at(v,0)[1])<o[3]/2+all/2&&o[1]<y+w.h&&o[1]+o[4]>y)),w]})))
      k.solid(ring,y0,y1,{openings:[...open,...extra],top})
      let run=[];const flush=()=>{if(run.length>1)k.parapet(run,y1,{loops:false,cope:TRIM,...crest,closed:false});run=[]}
      for(const e of sides){if(free(e.f.at(e.l/2,.8),y1+1)&&e.l>.3){if(!run.length)run=[e.p];run.push(e.q)}else flush()}
      flush();loose(TRIM,PLAIN,()=>{for(const e of sides)if(e.l>1.2&&free(e.f.at(e.l/2,.8),y1-.5))ledge(e.f,0,e.l,y1-.35,.2,.14)})
    }
  }
  const hole=(a,b,y,w,o=.02)=>{const f=face(a,b);return [f.at(f.long/2,o),y,w.kind,w.w,w.h,w.deep,w.back]}
  const octo=(x,z,r)=>arc(x,z,r,22.5,382.5,8)

  const north=[
    [[[43.2,-66.3],[42.7,-74.8],[47.6,-75.1],[59,-75.8],[63,-80],[99,-77],[98.6,-61.1],[97.4,-46],[95.4,-30.6],[68.8,-32.7],[69,-42],[69.7,-62.3],[57.8,-63.2],[58.1,-67.4]],-3,19,palace],
    [octo(60.4,-78.3,2.6),-3,26,[[20,3,loop]]],
    [[[98.6,-72.8],[99.4,-72.8],[98.9,-67.0],[97.0,-67.2],[96.5,-61.3],[109.2,-60.2],[110.1,-69.9],[111.2,-69.8],[111.7,-75.9],[109.0,-76.2],[107.2,-78.3],[103.7,-78.6],[101.6,-76.7],[99.0,-77.0]],-3,23.6,tall],
    [[[96.5,-61.3],[109.2,-60.2],[107.6,-45.1],[97.4,-46]],0,23],
    [[[96.2,-32.5],[94.5,-30.5],[93.5,-19.4],[106.4,-18.3],[107.4,-29.4],[106.2,-29.5],[107.6,-45.1],[97.4,-46.0]],0,22.8,[[15.6,4.2,pair],[8,4.2,hall]],[hole([93.5,-19.4],[106.4,-18.3],1.7,gate(4,5.6)),hole([94.5,-30.5],[93.5,-19.4],1.7,gate(3.4,5)),hole([106.4,-18.3],[107.4,-29.4],1.7,gate(3.4,5))]],
    [[[108.6,-60.2],[141,-58.6],[140.5,-34],[107,-37]],0,23.2,[[20.4,5,low]]],
    [[[106.2,-29.5],[166.4,-24.1],[168.6,-38],[140.5,-36],[107,-38]],0,20,palace],
    [[[134.5,-72.2],[133,-59],[143,-58],[144,-68.5],[138.7,-68.4]],-3,24,tall],
    [[[111.2,-69.8],[134.7,-68.4],[134.4,-58],[110,-59.6]],-3,15,[[3.1,5.2,low],[8,5.2,hall]]],
    [[[143,-68.6],[152.4,-67.9],[179,-63],[178.4,-58.2],[181.9,-53.5],[181,-45],[183,-41],[168,-34],[140,-36],[142,-58]],-3,16,short],
    [[[183.3,-66.2],[179.0,-63.0],[178.4,-58.2],[181.9,-53.5],[181.7,-51.7],[186.4,-51.0],[186.7,-53.1],[191.3,-56.2],[192.0,-60.9],[188.5,-65.4]],-3,32.2,[...tall,[26.6,4.4,pair]]],
    [[[182.3,-40.8],[199.0,-37.9],[199.8,-41.5],[200.8,-41.3],[202.3,-47.9],[201.3,-48.1],[202.2,-51.9],[188.9,-54.6],[186.7,-53.1],[186.4,-51.0],[181.7,-51.7],[180.8,-45.5],[182.9,-45.2]],-2,27,tall],[octo(182.6,-46.5,2.4),20,32.6,[[29,3,loop]]],
    [[[182.3,-40.8],[192.1,-39.4],[191.5,-33.5],[192.8,-31.9],[192.2,-25.5],[190.1,-23.9],[189.2,-14],[179,-15.9],[177.2,-6.6],[171.3,-10.4],[168.7,-15.5],[166.2,-19.5],[166.4,-24.1],[168.2,-39]],0,18,palace],
    [octo(163.6,-21.8,2.8),0,24.8,[[20,3,loop],[14,3,loop],[8,3,loop]]],[octo(169,-13,2.9),0,24,[[20,3,loop],[14,3,loop],[8,3,loop]]],[octo(171,-4.4,2.9),0,25.6,[[20,3,loop],[14,3,loop],[8,3,loop]]],
    [[[177.2,-6.6],[190.7,-4.0],[191.1,-6.2],[192.2,-7.0],[192.9,-10.6],[192.2,-11.8],[192.5,-13.3],[179.0,-15.9]],0,25,tall],
    [[[177.2,-6.6],[186.1,-4.9],[184.8,1.1],[186,2.6],[185.3,6.5],[183.3,7.9],[180.1,22.6],[171.3,20.1],[169.8,20],[172,-3]],0,18,palace],
    [[[172.4,-3],[168.4,-3],[165.5,18.6],[163,27],[169,27.4],[171,20]],0,13,short],
    [[[177.6,30.0],[177.4,30.6],[179.2,31.1],[179.4,32.0],[180.6,32.4],[181.3,31.6],[182.9,32.1],[183.4,30.4],[184.7,29.9],[185.6,27.4],[184.8,26.2],[185.5,24.2],[171.3,20.1],[168.9,27.4]],0,24.4,tall]
  ],south=[
    [[[177.6,30],[168.9,27.4],[163,27],[160,45],[162.4,48.4],[165.1,52.7],[178.6,55.4],[179,52.5],[171.2,50.7]],0,18,palace],
    [[[161.6,31.6],[158.8,31.1],[151.8,31.2],[145.1,35.8],[142.4,42.4],[142.2,47],[162,48]],0,17,short],
    [[[179.2,55.6],[165.1,52.7],[162.4,48.4],[157.3,51.5],[159.6,55.2],[158.1,67.9],[176.0,70.0]],-1,26.2,tall],[octo(160,52.6,2.7),20,32.4,[[28.6,3,loop]]],
    [[[107.2,49],[108.4,57],[130.6,59.3],[130.2,63.7],[137.8,64.5],[138.1,60.6],[158.9,60.6],[159.6,55.2],[157.3,51.5],[156,49]],-3,19.6,palace],
    [[[69.2,39.1],[142.6,44.7],[158,47],[157,51],[107,50],[69,47]],0,13,short],
    [[[62.1,37],[69.4,39.1],[88,43],[88,46],[80.4,45],[79.7,52.8],[77.9,54],[72.4,53.5],[60.1,47.1],[61.4,44.6],[58,43]],-3,16,short],
    [[[78.0,52.6],[77.2,61.0],[87.2,61.9],[88.8,45.8],[80.4,45.0],[79.7,52.8]],-3,26.6,tall],[octo(79.6,52.4,1.9),20,31,[[28,3,loop]]],[[[98.7,46.8],[97.1,62.9],[107.7,63.9],[108.5,56.1],[106.4,55.9],[107.2,47.6]],-3,26.6,tall],[octo(98.6,49.4,1.9),20,31,[[28,3,loop]]],
    [[[88.6,43.4],[98.9,44.2],[97.6,58.5],[87.6,57.6]],-3,21,[[9.6,5,hall],[16,5,pair]],[hole([87.6,57.6],[97.6,58.5],-1.2,gate(4.6,7)),hole([98.9,44.2],[88.6,43.4],1.4,gate(4.4,6.4))]],
    [[[56.2,49.5],[57.6,46.8],[59.7,47.9],[61.4,44.6],[58.0,42.9],[62.1,35.0],[52.7,30.2],[47.3,40.8],[44.6,39.3],[44.4,38.3],[42.1,36.7],[39.3,37.2],[37.7,39.6],[38.3,42.4],[40.6,43.9],[43.4,43.4],[44.2,43.9],[44.5,47.1],[45.3,48.6],[48.3,51.1],[50.2,51.6],[54.1,51.3]],-3,24,[[1.2,6,low],[7.4,4.6,{...hall,h:4.4}],[14.4,4.6,single],[19.2,4.6,single]]],[octo(40.4,40.2,3.3),-3,28,[[7.6,2.5,single],[12.8,2.5,single],[18,2.5,single],[23.4,2.5,loop]]]
  ],middle=[
    [[[23.1,-72],[25.6,-73],[29.1,-75.1],[42.7,-74.8],[43.2,-66.3],[25.1,-64.9],[25.2,-60.1],[34.5,-57.4],[38.2,-54.9],[26,-35],[22.9,-37.1],[25.8,-41.9],[19.9,-45.1],[21.3,-51.9],[20.8,-55.6],[20.6,-60.5],[20.6,-64.6],[23,-66]],-6,14.6,[[3,4.6,pair],[8.6,4.6,pair]]],
    [arc(17.4,-68.4,4,0,360,20),-6,19.4,[]],[arc(17.8,-57,3.9,0,360,20),-6,19.4,[]],
    [[[15.2,-66],[15.2,-59.4],[22,-59.4],[22,-66]],-6,16.4,[[8.4,6,pair]],[[[15.2,-62.7],2,'pointed',3.2,5,1.2,'dark']]],
    [[[27.3,-34.2],[26.9,-33.7],[31.5,-31.1],[37.0,-38.9],[32.0,-41.6],[31.3,-40.4],[29.8,-41.2],[26.0,-35.0]],2,21.4,[[9,4.4,pair],[15,4.4,pair]]],[[[18.7,-21.6],[27.3,-34.2],[21.9,-37.7],[18.4,-32.2],[19.6,-31.4],[15.1,-24.1]],6,20.2,[[14.6,4.4,pair]]],
    [[[-38.6,-60.1],[-36.0,-52.9],[-30.0,-55.1],[-27.9,-56.6],[-28.7,-58.9],[-30.6,-58.5],[-31.4,-60.6],[-35.5,-59.1],[-36.2,-60.9]],-3,10.4,[[5,4,loop]]]
  ],lower=[
    [[[-77.5,-48.1],[-78.6,-55.2],[-81.1,-54.8],[-81.9,-55.6],[-84.5,-55.1],[-85.0,-54.1],[-87.2,-53.7],[-86.6,-49.8],[-88.8,-49.4],[-88.3,-45.3],[-85.7,-45.6],[-85.6,-42.4],[-73.7,-44.3],[-74.3,-48.6]],-7,18,[[-1.4,5,pair],[4,5,hall],[11,5,pair]]],[octo(-79,-49.6,2.2),14,22.6,[]],
    [[[-59.5,35.6],[-57.8,34.7],[-59.0,33.4],[-55.9,31.7],[-55.7,29.8],[-56.9,28.3],[-58.8,28.0],[-59.7,28.7],[-62.6,25.0],[-70.6,31.2],[-71.8,34.7],[-70.3,38.4],[-68.0,41.2],[-66.2,42.3],[-64.0,42.5],[-60.3,40.4],[-59.5,38.7]],-6,18,[[.6,5.4,pair],[6.2,5.4,pair],[12,5.4,pair]]],[[[-110.4,69.6],[-102.8,64.1],[-108.9,56.4],[-108.0,55.6],[-108.5,55.0],[-109.2,55.6],[-110.1,54.6],[-110.9,55.2],[-109.9,56.4],[-116.1,61.3],[-117.1,60.1],[-117.8,60.7],[-117.0,61.8],[-118.0,62.5],[-117.5,63.1],[-116.3,62.2]],-9,12.4,[[-3.4,5,pair],[1.8,5,pair],[7,5,pair]]],
    [[[-33.0,45.4],[-44.9,32.6],[-50.3,37.0],[-46.2,42.1],[-49.5,44.2],[-43.6,50.9],[-38.7,46.1],[-36.2,48.6]],-5,8.2,[[-.4,5,pair],[4,5,pair]]],[[[-59.0,33.4],[-43.6,50.9],[-38.7,46.1],[-36.2,48.6],[-33.0,45.4],[-54.6,21.9],[-62.6,25.0],[-59.7,28.7],[-58.8,28.0],[-56.9,28.3],[-55.7,29.8],[-55.9,31.7]],-5,7,[[-.4,5,pair],[3.6,5,pair]]],
    [[[-224.2,12.2],[-221.4,17.7],[-211.9,15.2],[-213.4,9.4]],-9,4,[[-1.6,3.6,pair]]],[[[-108.9,56.4],[-103.0,63.9],[-74.0,41.3],[-74.7,38.0],[-79.1,32.6]],-7,5.2,[[-2.4,5,pair],[1.4,5,pair]]],[[[-110.4,69.6],[-116.3,62.2],[-156.8,86.0],[-153.4,95.1],[-144.6,91.0],[-127.0,81.5],[-119.8,76.9],[-121.5,73.6],[-113.4,69.0],[-112.3,71.1]],-11,-.6,[[-7.6,5.4,pair],[-4,5.4,pair]]],
    [[[-70.1,-37.9],[-84.5,-36.8],[-84.2,-31.6],[-69.8,-32.2]],-4,10,[[1,4.4,pair],[5,4.4,pair]]],
    [arc(-198.4,105.6,6.7,0,360,24),-17,2.4,[]],[arc(-233.4,66,6.5,0,360,24),-20,.4,[]],
    [[[-200.1,99.9],[-196.9,97.4],[-221.1,67.5],[-221.5,67.8],[-222.5,66.2],[-229.5,70.8],[-203.8,102.5],[-202.2,101.5],[-201.5,99.4]],-19,-4,[[-10.4,6,pair]]],[[[-229.9,20.8],[-221.4,17.7],[-224.2,12.2],[-233.3,0.9],[-234.3,1.7],[-237.4,-1.8],[-243.3,3.7]],-13,1,[[-9,5,pair],[-4.4,5,pair]]]
  ]
  masses.push(...north,...south,...middle,...lower)

  /* ---- Upper Ward ---- */
  u({ink:STONE,kind:ASHLAR},()=>{
    u(story(['State Apartments','Staatsgemächer'],['Charles II had the royal rooms on the north side rebuilt from 1675 to 1684, George IV had them given their Gothic look by Jeffry Wyatville in the 1820s. A fire in 1992 burned out St George’s Hall and 114 other rooms; five years later all stood again.','Karl II. ließ die königlichen Räume auf der Nordseite von 1675 bis 1684 neu bauen, Georg IV. gab ihnen in den 1820er Jahren durch Jeffry Wyatville ihr gotisches Aussehen. 1992 brannten die St.-Georgs-Halle und 114 weitere Räume aus; fünf Jahre später stand alles wieder.']),()=>{
      draw(north);u({ink:LEAD,kind:PLAIN},()=>k.roof(frame(123.8,-47.6,93.6),31,20,23.3,4.4,{over:0,hip:6}))
      const f=face([93.5,-19.4],[106.4,-18.3]);loose(TRIM,PLAIN,()=>{ledge(f,0,f.long,7.6,.3,.2);ledge(f,0,f.long,14.8,.3,.2)})
    })
    u(story(['Private and visitors’ apartments','Private Räume und Gästeräume'],['Around the south and east of the quadrangle live the royal family and their guests. The monarch’s own rooms lie in the east towards the garden. Between York and Lancaster Tower the George IV Gateway opens to the Long Walk, an avenue of 4 km.','Rund um Süden und Osten des Hofes wohnen die königliche Familie und ihre Gäste. Die eigenen Räume des Monarchen liegen im Osten zum Garten hin. Zwischen York- und Lancaster-Turm öffnet sich das Tor Georgs IV. zum Long Walk, einer 4 km langen Allee.']),()=>draw(south))
  })
  // Chimneys along the ranges.
  for(const [x,z,t] of [[78,-36,90],[88,-38,90],[74,-70,90],[86,-69,90],[78,-54,0],[118,-32,95],[132,-31,95],[148,-30,95],[158,-46,90],[160,-58,90],[172,-30,0],[178,-24,0],[179,2,10],[176,14,15],[173,38,20],[166,40,20],[152,40,0],[120,55,95],[142,56,90],[150,56,90],[114,54,95]])stack(x,z,t,2.4,15,x>140&&z<-40?20:23)

  /* ---- Round Tower and Middle Ward ---- */
  u({ink:STONE,kind:RUBBLE},()=>{
    u(story(['Round Tower','Runder Turm'],['It stands on the mound of William the Conqueror. Henry II replaced the timber keep by stone about 1170. In 1830 the tower was raised by 9 m to be seen from afar. The royal archives are inside; the royal standard flies here when the monarch is at home.','Er steht auf dem Erdhügel Wilhelms des Eroberers. Heinrich II. ersetzte den hölzernen Wohnturm um 1170 durch Stein. 1830 wurde der Turm um 9 m erhöht, damit man ihn weithin sieht. Innen liegt das königliche Archiv; weht die königliche Standarte, ist der Monarch zu Hause.']),()=>{
      k.solid([[-6.8,-21.7],[-9.1,-18.8],[-11.0,-12.2],[-9.4,-2.0],[-6.3,4.3],[-4.1,6.1],[3.3,9.4],[8.6,9.8],[16.7,8.2],[15.0,4.1],[17.2,3.4],[18.8,7.2],[21.4,5.6],[25.7,-0.5],[26.8,-3.8],[27.0,-7.7],[26.7,-10.6],[25.3,-13.8],[22.1,-19.2],[20.6,-20.5],[20.9,-22.0],[19.9,-23.3],[18.7,-21.6],[15.1,-24.1],[16.3,-26.0],[13.1,-27.7],[12.1,-25.9],[4.6,-26.6],[-0.4,-25.6]],10,17.2,{out:.4,top:['#9c9789',PAVING]});battle([[-6.8,-21.7],[-9.1,-18.8],[-11.0,-12.2],[-9.4,-2.0],[-6.3,4.3],[-4.1,6.1],[3.3,9.4],[8.6,9.8],[16.7,8.2],[15.0,4.1],[17.2,3.4],[18.8,7.2],[21.4,5.6],[25.7,-0.5],[26.8,-3.8],[27.0,-7.7],[26.7,-10.6],[25.3,-13.8],[22.1,-19.2],[20.6,-20.5],[20.9,-22.0],[19.9,-23.3],[18.7,-21.6],[15.1,-24.1],[16.3,-26.0],[13.1,-27.7],[12.1,-25.9],[4.6,-26.6],[-0.4,-25.6]],17.2,crest)
      const x=7.4,z=-8.6,r=15.3,slots=every(0,337.5,16);k.solid(arc(x,z,r,3.75,363.75,48),12,34.2,{out:.2,top,openings:slots.flatMap(b=>[[b,24.6,'pointed',1.4,4.6,.6,'pane'],...(b%45?[]:[[b,19.4,'pointed',.9,2,.5,'pane']])])})
      for(const b of slots){const a=(b+11.25)*Math.PI/180;k.solid(rect(frame(x+Math.sin(a)*(r+.1),z-Math.cos(a)*(r+.1),b+11.25),1.1,1.5),12,32)}
      loose(TRIM,PLAIN,()=>{for(let i=0;i<72;i++){const a=i*5*Math.PI/180,q=d=>[x+Math.sin(a)*d,z-Math.cos(a)*d];k.beam([q(r)[0],32.6,q(r)[1]],[q(r+.7)[0],33.2,q(r+.7)[1]],.34,.9)}});k.solid(arc(x,z,r+.75,0,360,48),33.3,34.4,{top});battle(arc(x,z,r+.75,0,360,48),34.4,{...crest,merlon:1.7,gap:1})
      k.solid(arc(15,-17.4,3.1,0,360,20),30,42.6,{openings:[0,90,180,270].map(b=>[b,37.6,'pointed',.7,1.8,.4,'dark'])});battle(arc(15,-17.4,3.1,0,360,20),42.6,{...crest,merlon:1,gap:.6});flag(15,-17.4,42.6,13)
      loose('#b3202a',WOOD,()=>{const q=[[15.1,53,-17.4],[19.6,53.2,-16.6],[19.6,55.4,-16.6],[15.1,55.2,-17.4]];k.quad(...q);k.quad(...[...q].reverse())})
    })
    u(story(['Norman Gate and Middle Ward','Normannisches Tor und Mittlerer Hof'],['In spite of its name the gate was built for Edward III in 1359. It guarded the way to the royal lodgings and later served as a prison.','Trotz seines Namens wurde das Tor 1359 für Eduard III. gebaut. Es sicherte den Weg zu den Wohnräumen des Königs und diente später als Gefängnis.']),()=>draw(middle))
  })

  /* ---- Lower Ward ---- */
  u({ink:RAG,kind:RUBBLE,...story(['Walls of the Lower Ward','Mauern des Unteren Hofes'],['Henry II began the stone walls, Henry III closed them in the west by three great round towers about 1230. The Military Knights, retired officers who pray for the monarch, have lived along the south wall since the time of Edward III.','Heinrich II. begann die Steinmauern, Heinrich III. schloss sie um 1230 im Westen mit drei großen Rundtürmen. An der Südmauer wohnen seit der Zeit Eduards III. die Militärritter, Offiziere im Ruhestand, die für den Monarchen beten.'])},()=>{
    draw(lower)
    for(const q of [
      [[-238,62,-22,-3.4],[-256.4,28.7,-23,-3.4]],[[-259,13,-25,-3],[-243,-3,-24,-2],[-228.5,-13,-23,-3],[-204.3,-22.7,-20,0],[-182.8,-29.8,-18,1.5],[-155.7,-37.6,-15,3],[-130,-44.6,-12,4],[-88.6,-47.4,-9,4.4]],
      [[-74,-51,-5,7],[-38,-57.6,-4,7]],[[-28,-58.6,-4,6],[14,-65,-4,6]],[[44,38,-4,9],[30,27,-3,9],[18,6,8,16]],[[-153,97.4,-14,-1],[-120,79,-13,-1]],[[-203,111,-16,-3],[-203.8,102.5,-19,-3]],[[-180,106,-15,-3],[-194,109,-16,-3]]
    ]){rampart(q,{thick:1.4,batter:.7});for(let i=0;i<q.length-1;i++){const [a,b]=[q[i],q[i+1]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.1));for(let j=0;j<n;j++){const s=v=>a.map((c,w)=>c+(b[w]-c)*v),[c,d]=[s((j+.1)/n),s((j+.72)/n)];k.beam([c[0],c[3]+.5,c[1]],[d[0],d[3]+.5,d[1]],.45,.9)}}}
    u(story(['Curfew Tower','Curfew Tower'],['Built about 1227; its walls are up to 4 m thick. The bells of the chapel hang in its top, under a steep roof given to it in 1863.','Um 1227 gebaut; seine Mauern sind bis zu 4 m dick. Oben hängen die Glocken der Kapelle unter einem steilen Dach, das er 1863 erhielt.']),()=>{const r=arc(-258,20.8,7.9,0,360,28);k.solid(r,-25,1.6,{out:.9,openings:[225,270,315].flatMap(b=>[[b,-14,'slit',.3,1.6,.6],[b,-5,'pointed',.8,1.9,.5,'dark']])});battle(r,1.6,crest);k.solid(octo(-258,20.8,6.3),1.6,4.6,{openings:every(0,315,8).map(b=>[b,2.4,'pointed',1,1.7,.4,'dark'])});spire(-258,20.8,6.7,4.6,13,{n:8,ink:'#5d6268'})})
    u(story(['King Henry VIII Gate','Tor Heinrichs VIII.'],['The main entrance of the castle, built in 1511. Over the arch stand the Tudor rose and the pomegranate of Catherine of Aragon.','Der Haupteingang der Burg, 1511 gebaut. Über dem Bogen stehen die Tudor-Rose und der Granatapfel der Katharina von Aragon.']),()=>{
      const body=[[-177,103],[-156,100],[-157,89],[-174,92.6]],S=face(body[0],body[1]),N=face(body[2],body[3]);k.solid(body,-14,1,{openings:[...rows(S,[[-12.2,[10.6],gate(4,5.6)],[-5,[10.6],{...pair,n:4,h:2.6}]]),...rows(N,[[-11.6,[9],gate(4,5.2)],[-4.6,[4,9,14],pair]])],top});battle(body,1,crest)
      for(const [x,z] of [[-174.6,102],[-158,98.6]]){const r=octo(x,z,5);k.solid(r,-15,1.6,{out:.4,openings:[135,180,225].flatMap(b=>[[b,-9.4,'pointed',.8,1.8,.4,'pane'],[b,-4,'pointed',.8,1.8,.4,'pane']])});battle(r,1.6,crest)}
      loose(TRIM,PLAIN,()=>{ledge(S,5.4,16,-5.8,.3,.2);block(S,9.4,11.8,-1.8,.2,.2)})
    })
  })
  for(const [x,z] of [[-80,38],[-86,43],[-93,49],[-99,54],[-124,74],[-131,78],[-138,83],[-146,87]])stack(x,z,150,1.6,z>66?-1:5,z>66?2.6:8.6)

  /* ---- Saint George's Chapel ---- */
  u({ink:CHAPEL,kind:ASHLAR,...story(['Saint George’s Chapel','St.-Georgs-Kapelle'],['Edward IV began the chapel of the Order of the Garter in 1475, Henry VIII saw it finished in 1528. It is one of the great works of English late Gothic. Henry VIII, Charles I, Victoria’s son Edward VII, George VI and Elizabeth II lie buried here. The king’s beasts stand on the pinnacles.','Eduard IV. begann die Kapelle des Hosenbandordens 1475, unter Heinrich VIII. war sie 1528 fertig. Sie ist eines der großen Werke der englischen Spätgotik. Heinrich VIII., Karl I., Eduard VII., Georg VI. und Elisabeth II. sind hier begraben. Auf den Fialen stehen die Wappentiere des Königs.'])},()=>{
    const f=frame(-159.2,20,76.2),aisle=rect(frame(...at(f,.7,0),76.2),69.6,21.6),nave=rect(f,71,12.4),side=r=>[face(r[1],r[0]),face(r[3],r[2])],bays=every(2.9,66.7,19).filter((_,i)=>i<7||i>10)
    const light={n:4,w:.52,h:5,gap:.13,kind:'pointed',back:'pane',deep:.35,over:true,bars:[1,3,TRIM]},upper={...light,h:4.6}
    k.solid(aisle,-11,4,{top,openings:side(aisle).flatMap(e=>rows(e,[[-5.4,bays,light]]))});for(const e of side(aisle)){battle([e.at(e.long,0),e.at(0,0)],4,{closed:false,breast:.7,high:.4,merlon:.7,gap:.5,thick:.3})}
    const W=face(nave[0],nave[3]),great={n:7,w:1.12,h:12.8,gap:.16,kind:'pointed',back:'pane',deep:.6,over:false,frame:[TRIM,.2],bars:[1,6,TRIM]}
    k.solid(nave,-11,11,{top,openings:[...side(nave).flatMap(e=>rows(e,[[5.2,bays.map(v=>v+.7),upper]])),...rows(W,[[-3.6,[6.2],great],[-8.4,[6.2],{n:1,w:2,h:3.2,kind:'pointed',back:'door',deep:.7,over:true,sill:false}]])]});battle(nave,11,{breast:.7,high:.4,merlon:1.2,gap:.8,thick:.3});u({ink:LEAD,kind:PLAIN},()=>k.roof(f,70,11.4,11.05,1.2,{over:0}))
    const beast=(x,z,y)=>{k.solid(rect(frame(x,z,76.2),.62,.62),y,y+1.7);loose('#c9b78c',PLAIN,()=>{k.cone(x,z,.2,.26,y+1.7,y+2.5,6);k.cone(x,z,.2,.12,y+2.5,y+2.9,6)})}
    // Buttresses at every bay, with flying arches to the nave.
    for(const s of [0,1]){const e=side(aisle)[s],n=side(nave)[s];for(const v of every(1.75,69.25,20).filter((_,i)=>i<8||i>10)){block(e,v-.38,v+.38,-11,3.2,1,-.2,1.3);const a=e.at(v,.6);beast(a[0],a[1],3.2);const b=n.at(v,.05);k.beam([a[0],4.4,a[1]],[b[0],8.6,b[1]],.34,.6);beast(b[0],b[1],11)}}
    // Transepts with many-sided ends, corner chapels, turrets of the west front.
    for(const s of [-1,1]){const r=octo(...at(f,-2,s*11.8),6.3);k.solid(r,-11,11.2,{top,openings:every(0,315,8).filter(b=>Math.cos((b-76.2-s*90)*Math.PI/180)>.3).flatMap(b=>[[b,-5.6,'pointed',2.6,5.4,.4,'pane'],[b,3.6,'pointed',2.6,5.6,.4,'pane']])});battle(r,11.2,{breast:.7,high:.4,merlon:1.2,gap:.8,thick:.3});const q=rect(frame(...at(f,-2,0),76.2),12,23);k.solid(q,-11,11.1,{top})}
    for(const [a,b,r,y] of [[-33,12.4,3.8,3.8],[-34,-12.4,3.8,3.8],[34,12.2,3.8,10]]){const o=octo(...at(f,a,b),r);const w={n:2,w:.72,h:4.4,gap:.14,kind:'pointed',back:'pane',deep:.35,over:true,sill:false,bars:[1,3,TRIM]},E=facing(o).filter(e=>{const [x,z]=e.f.at(e.l/2,1),[u0,v0]=[f.ux,f.uz];return Math.sign(b)*((z-f.z)*u0-(x-f.x)*v0)>Math.abs(b)+.5});k.solid(o,-11,y,{top,openings:E.flatMap(e=>rows(e.f,[[-6.4,[e.l/2],w],...(y>9?[[.4,[e.l/2],{...w,h:3.4}],[6.2,[e.l/2],{...w,h:2.2,kind:'rect',over:false}]]:[])]))});if(y>9)loose(TRIM,PLAIN,()=>{for(const e of E)for(const v of [-.9,5.2])ledge(e.f,0,e.l,v,.24,.14)});battle(o,y,{breast:.7,high:.4,merlon:1.2,gap:.8,thick:.3})}
    for(const b of [-7,7]){const [x,z]=at(f,-35.6,b);k.solid(octo(x,z,1.7),-11,13.4,{openings:every(0,315,8).map(d=>[d,10.6,'slit',.3,1.6,.3])});cap(x,z,1.7,13.4,3)}
  })
  u({ink:CHAPEL,kind:ASHLAR,...story(['Albert Memorial Chapel','Albert-Gedächtniskapelle'],['Built by Henry VII, turned by Victoria into a memorial to Prince Albert, who died in the castle in 1861.','Von Heinrich VII. gebaut, von Victoria zum Gedächtnis an Prinz Albert umgestaltet, der 1861 in der Burg starb.'])},()=>{
    const r=[[-121,5.6],[-118.8,16],[-98.4,10.7],[-96.3,7.5],[-97,3.4],[-99.9,1.1]],S=face(r[1],r[2]),N=face(r[5],r[0]),w={n:3,w:.7,h:7,gap:.14,kind:'pointed',back:'pane',deep:.4,over:true,bars:[1,4,TRIM]},b=every(2.2,S.long-2.2,5);k.solid(r,-8,8,{top,openings:[...rows(S,[[-1.4,b,w]]),...rows(N,[[-1.4,b,w]]),...[2,3,4].flatMap(i=>{const e=face(r[i],r[i+1]);return rows(e,[[-1.4,[e.long/2],{...w,n:2}]])})]});battle(r,8,{breast:.6,high:.4,merlon:.7,gap:.5,thick:.3});u({ink:LEAD,kind:PLAIN},()=>k.roof(frame(-110,8.6,75.6),20,10.4,8,1.7,{over:0,hip:2}));for(const e of [S,N])for(const v of every(.2,S.long-.2,6)){block(e,v-.35,v+.35,-8,7,.9,-.2,1.2);finial(...[e.at(v,.5)].flatMap(([x,z])=>[x,7,z]),1.8)}
  })

  /* ---- Cloisters and houses of the canons ---- */
  u({ink:RAG,kind:RUBBLE,...story(['Cloisters and canons’ houses','Kreuzgänge und Häuser der Kanoniker'],['The clergy of Saint George’s have lived here since 1352. The timber-framed houses of the Canons’ Cloister are among the oldest in England still lived in.','Die Geistlichen von St. Georg wohnen hier seit 1352. Die Fachwerkhäuser des Canons’ Cloister gehören zu den ältesten noch bewohnten in England.'])},()=>{
    const h=(x,z,t,l,w,y0,y1,top,n=5)=>{const c=every(l/n/2,l-l/n/2,n);return house(x,z,t,l,w,y0,y1,top,{crow:'',over:.3,ink:'#7d5647',R:[[y1-6.6,c,sash],[y1-3,c,sash]],L:[[y1-6.6,c,sash],[y1-3,c,sash]],E:[[y1-3,[w/2],small]],S:[[y1-3,[w/2],small]]})}
    h(-76.2,-21,-3,29,11,-3,5.4,9.4,6);h(-147.6,-25,170,28,9,-9,4.6,8,6);h(-107,-43,84,38,7,-9,3.4,6.6,8);h(-134,-39,82,14,12,-9,3.2,7,3);h(-121,-31.6,82,40,6,-7,1.6,4,8);h(-120,-20,82,44,6.4,-7,2,4.4,9);h(-104.6,-30,172,18,6.4,-7,2.4,5.4,4);h(-103.6,-12,172,20,7,-6,3.4,6.6,4);h(-131.4,-7,172,15,7,-8,3,6.2,3);h(-90,-12,172,9,8,-6,2,5,2);h(-114,-1,76,22,4.4,-7,-.4,1.4,4);h(-175,-28.4,75,20,8,-10,.8,5,5);h(-203,-17.6,70,24,7,-11,-.6,3.4,6);h(-189,-18,72,14,8,-10,-2,2,3);h(-224,-9,64,13,6,-11,-4.4,-.8,3)
    for(const [x,z] of [[-77,-14],[-76,-28],[-147,-16],[-146,-32],[-120,-42],[-96,-45],[-134,-40],[-112,-20],[-130,-19],[-104,-30],[-104,-10],[-176,-28],[-205,-17],[-190,-18]])stack(x,z,80,1.6,1,z<-36?9:8)
  })
  u({ink:BRICK,kind:ASHLAR,...story(['Horseshoe Cloister','Hufeisen-Kreuzgang'],['Timber-framed houses in a bow before the west front of the chapel, built about 1480 for the priests and singers and renewed in 1871.','Fachwerkhäuser im Bogen vor der Westfront der Kapelle, um 1480 für Priester und Sänger gebaut und 1871 erneuert.'])},()=>{
    const q=[[-197,49.6],[-212,55],[-226,57.6],[-238,51.6],[-244,41],[-244.6,30],[-239,20.6]],half={n:3,w:.55,h:1.1,gap:.1,kind:'rect',back:'pane',deep:.15,over:false,sill:true}
    for(let i=0;i<q.length-1;i++){
      const [a,b]=[q[i],q[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])+1.4,n=Math.max(2,Math.round(l/3.4)),c=every(l/n/2,l-l/n/2,n),h=house((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI,l,7.6,-13,-6.4,-3,{crow:'',over:.4,ink:'#8a5a45',R:[[-10,c,half],[-7.9,c,half]]})
      loose('#4b3a2f',WOOD,()=>{for(const y of [-10.6,-8.5,-6.6])block(h.R,0,l,y,y+.2,.06);for(let v=.1;v<l;v+=.85)if(!c.some(w=>Math.abs(w-v)<1.05))block(h.R,v-.08,v+.08,-10.6,-6.5,.05)});stack((a[0]+b[0])/2,(a[1]+b[1])/2,60,1.4,-5,-1.2)
    }
  })

  // Terrace walls, the statue of Charles II, people and guards.
  u({ink:RAG,kind:RUBBLE},()=>{for(const q of [[[-78,-66],[-20,-76],[48,-88],[52.4,-93.6],[120,-92],[123.2,-80],[174,-73.5],[182,-78.6],[193.6,-77],[198.4,-70.2],[215.8,-68]]])rampart(q.map(([x,z])=>[x,z,Math.min(ground(x,z),ground(x,z-5))-2,Math.max(-1.4,ground(x,z+3))+1]),{thick:.7,batter:.3})})
  loose('#c9c2b2',PLAIN,()=>k.solid(rect(frame(47.4,0,90),3.4,2),1,4.4));loose('#54503f',IRON,()=>{k.beam([46.2,6.3,0],[48.4,6.4,0],.8,.9);k.beam([48.3,6.6,0],[49,7.8,0],.5);k.beam([48.9,7.8,0],[49.7,7.5,0],.34);for(const [x,z] of [[46.3,-.25],[46.5,.25],[48.2,-.25],[48.3,.25]])k.beam([x,4.4,z],[x,6,z],.2);k.beam([47.2,6.7,0],[47.2,8,0],.5);k.cone(47.2,0,.2,.16,8,8.45,8)})
  const coat=['#39506b','#7d2f2a','#4c5a49','#b0a48f','#2f3138','#8c6f8b'];for(let i=0;i<40;i++){const [x,z,a,b]=[[-150,55,34,9],[-90,20,10,12],[-40,-46,24,4],[100,-6,30,4],[60,-10,8,18],[-190,75,14,10],[-168,112,10,3],[80,-86,30,3]][i%8];p.person(x+(k.roll()*2-1)*a,z+(k.roll()*2-1)*b,k.roll()*360,{coat:coat[(i*5+(i>>3))%6]})}
  // The guard in red coats and bearskins.
  for(const [x,z,t] of [[-166,107,180],[90,40,0],[99,-15,180],[104,-15,180],...every(-100,-86,8).map(x=>[x,32,0])]){p.person(x,z,t,{coat:'#b3222b'});loose('#17171a',PLAIN,()=>k.cone(x,z,.17,.15,ground(x,z)+1.72,ground(x,z)+2.08,8))}
}

export const castle=surveyed({
  id:'windsor',name:['Windsor Castle','Schloss Windsor'],place:['England','England'],spot:[-.6045,51.48385],zero:50,survey:300,reach:250,office:'eng',seed:9,woods:[1e3,.02],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-270,24],[-266,10],[-246,-10],[-206,-30],[-156,-44],[-110,-54],[-80,-60],[-36,-64],[10,-78],[48,-94],[60,-100],[124,-96],[128,-84],[182,-80],[200,-78],[250,-72],[264,-64],[322,-18],[316,40],[268,92],[180,84],[110,76],[70,70],[36,50],[18,30],[-30,54],[-66,46],[-150,100],[-168,114],[-204,114],[-242,72]],"ledges":[[[-266,24],[-262,11],[-245,-4],[-205,-24],[-156,-39],[-130,-46],[-86,-52]],[[-264,27],[-240,68],[-206,108]],[[-78,-66],[48,-88],[52,-93],[120,-92],[123,-80],[174,-73],[182,-78],[194,-77],[198,-70],[246,-62]]],"paving":[[[44,-28],[94,-28],[94,-17],[107,-16],[108,-27],[166,-22],[168,-12],[163,18],[158,29],[142,34],[140,42],[62,36],[52,28],[42,10],[44,-12]],[[-196,96],[-150,82],[-76,34],[-64,24],[-52,-10],[-34,-48],[10,-62],[10,-54],[-28,-40],[-44,-10],[-52,18],[-60,24],[-72,20],[-92,12],[-120,22],[-150,38],[-190,46],[-218,58],[-226,66],[-198,92]],[[-72,-46],[-58,-50],[-40,-54],[-44,-40],[-66,-6],[-70,18],[-92,8],[-70,-6]],[[-270,30],[-246,68],[-208,112],[-170,116],[-150,106],[-140,120],[-206,130],[-262,72],[-290,24],[-262,-10],[-250,-20],[-246,-14],[-272,10]],[[-76,-64],[14,-80],[62,-90],[118,-88],[120,-80],[60,-84],[12,-76],[-76,-58]]],"lawns":[[[54,-16],[90,-12],[110,-12],[156,-16],[158,-4],[152,20],[138,30],[70,28],[56,18],[52,0]],[[-186,54],[-150,44],[-118,30],[-88,20],[-82,26],[-112,50],[-150,72],[-184,84],[-190,70]]],"keep":[[38,-32,22],[-198,0,20],[-104,22,8],[-48,6,9],[-68,18,6]]},
  soil:{uGrass:'#5f8038',uDry:'#7f9048',uSoil:'#6f6757',uRock:'#77716a',uTree:'#4b6236',uPath:'#c2b79f'},air:['#83a5c4','#dde3e5'],sun:[205,42],
  look:{wall:['#b58a72',ASHLAR],roof:['#7a5648',SLATE],trim:'#e4ddcc',eaves:.25,windows:{wide:1,high:1.6,every:6,story:3.2}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['The oldest and largest castle in the world still lived in: about 1,000 rooms around two wards.','Die älteste und größte noch bewohnte Burg der Welt: etwa 1000 Räume um zwei Höfe.']]],
  home:[[-24,6,0],214,26,400],cover:[[-20,8,4],206,18,330],mini:{view:[[-30,0,0],204,38,520],foot:-14},
  sights:[
    [['Round Tower','Runder Turm'],[8,18,-6],225,12,110],[['Upper Ward','Oberer Hof'],[112,6,-10],208,24,130],[['South front','Südfront'],[110,8,50],186,8,130],[['State Entrance','Staatseingang'],[100,9,-28],170,6,66],
    [['East terrace','Ostterrasse'],[186,8,4],96,12,150],[['Saint George’s Chapel','St.-Georgs-Kapelle'],[-158,1,26],168,14,84],[['West front of the chapel','Westfront der Kapelle'],[-190,-1,28],262,10,52],[['King Henry VIII Gate','Tor Heinrichs VIII.'],[-166,-6,98],186,8,56],
    [['Curfew Tower','Curfew Tower'],[-252,-8,24],268,10,88],[['Norman Gate','Normannisches Tor'],[14,5,-62],258,12,60],[['From the river','Von der Themse'],[-20,6,-40],342,14,330],[['From above','Von oben'],[-30,0,0],186,64,480]
  ],
  story:[
    ['William the Conqueror chose a chalk cliff above the Thames, a day’s march from London, about 1070. His layout still stands: a mound in the middle with a ward on either side. Henry II built in stone, Edward III made the castle a palace and the seat of his Order of the Garter, founded in 1348.','Wilhelm der Eroberer wählte um 1070 einen Kreidefelsen über der Themse, einen Tagesmarsch von London entfernt. Seine Anlage steht bis heute: ein Erdhügel in der Mitte mit je einem Hof auf beiden Seiten. Heinrich II. baute in Stein, Eduard III. machte die Burg zum Palast und zum Sitz seines 1348 gegründeten Hosenbandordens.'],
    ['George IV gave the castle its present look: from 1824 Jeffry Wyatville raised the Round Tower, added turrets and battlements and rebuilt the south and east fronts. Forty monarchs have lived here. During the war Princess Elizabeth slept in the castle, and as queen she spent most weekends here; in 2022 she was buried in Saint George’s Chapel.','Georg IV. gab der Burg ihr heutiges Gesicht: Ab 1824 erhöhte Jeffry Wyatville den Runden Turm, setzte Türmchen und Zinnen auf und baute die Süd- und die Ostfront um. Vierzig Monarchen haben hier gewohnt. Im Krieg schlief Prinzessin Elisabeth in der Burg, als Königin verbrachte sie hier die meisten Wochenenden; 2022 wurde sie in der St.-Georgs-Kapelle beigesetzt.']
  ],
  about:['Outlines come from OpenStreetMap, the heights of walls, towers and roofs from a laser scan with a height every metre. The Edward III Tower and one corner of Saint George’s Chapel were compared with photographs. All other windows and doors and the statues are estimated and still need comparing. The houses of the town are simple bodies with windows added by rule.','Die Umrisse stammen aus OpenStreetMap, die Höhen von Mauern, Türmen und Dächern aus einem Laserscan mit einer Höhe je Meter. Der Turm Eduards III. und eine Ecke der St.-Georgs-Kapelle wurden mit Fotografien verglichen. Alle übrigen Fenster und Türen und die Figuren sind geschätzt und noch zu vergleichen. Die Häuser der Stadt sind einfache Körper mit Fenstern nach Regeln.'],
  sources:[['Royal Collection Trust, Windsor Castle','https://www.rct.uk/visit/windsor-castle'],['College of St George','https://www.stgeorges-windsor.org/about-st-georges/history/']]
})
