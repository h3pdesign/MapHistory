import {ASHLAR,CASING,EARTH,FACADE,FIELD,LEAVES,PLAIN,PLASTER,WOOD,frame,at,rect,area,middle} from './kit.js'
import {base,box,EDGE,FIRST,KHAFRE,KHUFU,MENKAURE,NOW,VALLEY,lower,off,HOLLOW} from './gizaLand.js'
import {HOUSES,ROADS,TOMBS} from './towns/giza.js'
import {TODAY,chance,story} from './gizaPyramids.js'

// The fields of tombs, the city of the pyramid builders, the valley of the Nile, and the town of today.
const numbers=s=>s.match(/../g).map(v=>parseInt(v,36))
/* What is drawn by hand. */
const DRAWN=[HOLLOW,box(434,486,60,168),box(160,218,260,318),box(-160,-34,-28,32),box(-456,-396,356,418),box(248,304,358,414),box(192,240,-385,-329),...[KHUFU,KHAFRE,MENKAURE].map(p=>box(p.x-p.half,p.x+p.half,p.z-p.half,p.z+p.half))]
const tombs=TOMBS.trim().split(' ').map(s=>{const v=numbers(s),r=[];for(let i=0;i<v.length;i+=2)r.push([v[i]*1.25-650,v[i+1]*1.25-650]);const q=r.filter((p,i)=>{const [x,z]=r[(i+1)%r.length];return x!==p[0]||z!==p[1]});return area(q)<0?q.reverse():q}).filter(r=>r.length>2&&DRAWN.every(b=>off(b,...middle(r))>0))

export function fields(k,ground,own){
  const during=(span,draw)=>k.using({span},draw),{person,boat}=own,loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  const west=['Western Cemetery','Westfriedhof'],east=['Eastern Cemetery','Ostfriedhof'],rest=['Tombs of officials','Gräber der Beamten']
  const texts={west:['Rows of flat tombs for the officials of the king, laid out like the streets of a town. Outlines are measured, heights estimated.','Reihen flacher Gräber für die Beamten des Königs, angelegt wie die Straßen einer Stadt. Die Umrisse sind gemessen, die Höhen geschätzt.'],east:['Here lie the children of Khufu, close to their father. Outlines are measured, heights estimated.','Hier liegen die Kinder des Cheops, nah bei ihrem Vater. Die Umrisse sind gemessen, die Höhen geschätzt.'],rest:['Tombs of later generations filled the gaps and the old quarries. Outlines are measured, heights estimated.','Gräber späterer Generationen füllten die Lücken und die alten Steinbrüche. Die Umrisse sind gemessen, die Höhen geschätzt.']}
  tombs.forEach((r,i)=>{
    const [x,z]=middle(r),a=area(r),g=r.map(p=>base(...p)),low=Math.min(...g),top=Math.max(...g),big=a>230,h=Math.min(6.4,1.8+Math.sqrt(a)*.2),side=x<-60&&z<-140?'west':x>180&&z<-120?'east':'rest',name={west,east,rest}[side]
    k.using({item:{name,text:texts[side]}},()=>{
      during([big&&side!=='rest'?FIRST+1:-2471+(i%2?0:300),NOW],()=>k.using({ink:big?'#e2d2ac':['#d6c39c','#dccba5','#cbb68c'][i%3],kind:big?CASING:PLASTER},()=>k.solid(r,low-4,top+h,{out:Math.min(.7,h*.13)})))
      const w=.38+.5*chance(i);during(TODAY,()=>k.using({ink:['#cdb48c','#c4aa80','#d2bc96'][i%3],kind:ASHLAR,tone:.92+.14*chance(i+.4)},()=>k.solid(r,low-4,top+Math.max(.6,h*w),{out:Math.min(.6,h*.12)})))
    })
  })

  /* ---- The valley when the Nile still flooded it ---- */
  const old=[-1e4,NOW],E=2900
  during(old,()=>{
    const shore=EDGE.filter(p=>Math.abs(p[1])<3000),ring=[[-900,-3000],...shore,[1000,3000],[E,3000],[E,-3000]]
    story(k,['Fields of the Nile','Felder am Nil'],['Every summer the river spread over the valley. The land lay about four metres lower than today. Fields and villages are invented.','Jeden Sommer breitete sich der Fluss über das Tal aus. Das Land lag etwa vier Meter tiefer als heute. Felder und Dörfer sind erfunden.'],()=>{
      loose('#6f7a49',PLASTER,()=>k.lid(ring,VALLEY))
      // Plots of grain, flax, clover and fallow, with ditches between them.
      for(let i=0;i<24;i++)for(let j=0;j<64;j++){
        const n=i*64+j,x=-254+i*122+chance(j)*50,z=-2560+j*80,q=rect(frame(x,z,3+(chance(j+.1)-.5)*3),74,117);if(x>1290&&x<1690||q.some(p=>!lower(...p))||[[[495,20],[495,260],[1440,260],[1440,20]],[[560,440],[560,660],[870,660],[870,440]],[[890,-800],[890,-570],[1440,-570],[1440,-800]]].some(r=>off(r,x,z)<62))continue
        loose(['#8a9354','#a39a62','#74834c','#b3a670','#7f8b50','#968e5c','#6d7c47'][Math.floor(chance(n)*7)],PLASTER,()=>k.lid(q,VALLEY+.05))
      }
      for(let i=0;i<8;i++){const x=1000+chance(i+.21)*350,z=[-1100,-820,-420,-120,420,700,1000,1350][i];for(let j=0;j<9;j++)k.using({ink:['#a98a62','#b89a70','#9c7f59'][j%3],kind:PLASTER},()=>k.solid(rect(frame(x+(j%3)*15+chance(i*9+j)*4,z+Math.floor(j/3)*14+chance(j+i)*4,chance(j*3+i)*12),9+chance(j)*3,7),VALLEY-.4,VALLEY+2.6+chance(j+i*3)*1.4))}
    })
    story(k,['Harbour before the temples','Hafen vor den Tempeln'],['Ships brought granite from Aswan and limestone from Tura up to the foot of the plateau. Cores drilled in the ground show an arm of the Nile and basins here. Their outlines are theory, after Mark Lehner.','Schiffe brachten Granit aus Assuan und Kalkstein aus Tura bis an den Fuß des Plateaus. Bohrkerne zeigen hier einen Nilarm und Hafenbecken. Ihre Umrisse sind Theorie, nach Mark Lehner.'],()=>{
      k.water([[520,46],[520,236],[770,236],[800,170],[1420,160],[1420,118],[800,110],[770,46]],VALLEY+.3);k.water([[985,-770],[985,-600],[1420,-640],[1420,-690]],VALLEY+.3)
      k.water([[1340,-3000],[1380,-1400],[1420,-700],[1420,500],[1360,1500],[1400,3000],[1590,3000],[1560,1500],[1610,500],[1600,-700],[1560,-1400],[1530,-3000]],VALLEY+.26)
      k.using({ink:'#cbb68c',kind:ASHLAR},()=>{k.solid([[506,40],[506,242],[519.9,242],[519.9,40]],-46,-40.3);k.solid([[962,-776],[962,-596],[985.1,-596],[985.1,-776]],-46,-40.3)})
      for(const [x,z,t,l] of [[600,80,92,30],[655,200,85,26],[720,120,95,34],[1000,140,90,30],[1240,133,88,28],[1480,-200,8,32],[1510,350,-5,30],[1490,-900,4,30],[1080,-690,100,30]]){boat(x,z,VALLEY+.7,t,{long:l*.62,sail:chance(x)>.55?'#e6dcc0':undefined});k.using({ink:'#d9c8a0',kind:PLAIN},()=>{const f=frame(x,z,t);if(chance(x)<.56)k.solid(rect(frame(...at(f,-l*.08,0),t),l*.16,l*.06),VALLEY+1.2,VALLEY+3)})}
    })
  })
  during([-2519,-2300],()=>story(k,['City of the pyramid builders','Stadt der Pyramidenbauer'],['South of the Wall of the Crow, Mark Lehner and Zahi Hawass dug up barracks, bakeries, breweries and houses. The people who built the pyramids were paid workers, not slaves, and ate beef and fish; their own tombs stand on the slope above. The streets follow the excavation in outline.','Südlich der Mauer der Krähe gruben Mark Lehner und Zahi Hawass Unterkünfte, Bäckereien, Brauereien und Häuser aus. Die Erbauer der Pyramiden waren bezahlte Arbeiter und keine Sklaven, sie aßen Rind und Fisch. Ihre eigenen Gräber liegen am Hang darüber. Die Straßen folgen der Grabung im Umriss.'],()=>{
    const y=-41.4;loose('#c5aa7d',EARTH,()=>k.lid([[560,462],[640,556],[650,640],[850,640],[850,462]],y))
    for(let r=0;r<4;r++)for(let i=0;i<11;i++){const x=676+i*5.3,z=478+r*41;k.using({ink:['#b39469','#a88a60','#bd9f74'][(i+r)%3],kind:PLASTER},()=>k.solid(rect(frame(x+(r?0:3),z+17,0),34.5,5),-46,y+2.8+chance(i+r*11)*.5,{top:['#c2a67b',PLAIN]}))}
    for(let i=0;i<46;i++){const x=746+(i%6)*16+chance(i)*4,z=474+Math.floor(i/6)*20+chance(i+.5)*4;k.using({ink:['#b39469','#a88a60','#c1a47a'][i%3],kind:PLASTER},()=>k.solid(rect(frame(x,z,chance(i+.2)*4),8+chance(i+.7)*5,9+chance(i+.9)*4),-46,y+2.6+chance(i+.4)*1.8,{top:['#c2a67b',PLAIN]}))}
  }))

  /* ---- Today ---- */
  during(TODAY,()=>{
    const h=numbers(HOUSES),paint=['#b0896a','#c0a184','#a97f62','#cbb69a','#b99a7c','#d0c0a8']
    story(k,['Nazlet el-Samman','Nazlet el-Samman'],['The town of Giza has grown up to the paws of the Sphinx. Houses and streets are those of open map data; their heights are partly estimated.','Die Stadt Gizeh ist bis vor die Tatzen des Sphinx gewachsen. Häuser und Straßen stammen aus offenen Kartendaten, ihre Höhen sind teils geschätzt.'],()=>{
      for(let i=0,n=0;i<h.length;i+=6,n++){
        const [x,z,l,w,t,f]=[h[i]*2.5-1300,h[i+1]*2.5-1300,h[i+2]/4,h[i+3]/4,h[i+4],h[i+5]||2],y=ground(x,z,2026),r=rect(frame(x,z,t),l,w),e=Math.min(9,f)*3.05+.6
        loose(paint[n%6],FACADE,()=>{for(let j=0;j<4;j++){const a=r[j],b=r[(j+1)%4],d=Math.hypot(b[0]-a[0],b[1]-a[1]),u=Math.max(1,Math.round(d/3.4)),v=Math.min(9,f)+.2;k.quad([b[0],y-1,b[1]],[a[0],y-1,a[1]],[a[0],y+e,a[1]],[b[0],y+e,b[1]],[[n,-.3],[n+u,-.3],[n+u,v],[n,v]])}});loose('#b9a78c',PLAIN,()=>k.lid(r,y+e-.25))
      }
    })
    const wide=5.4;loose('#8b867c',PLAIN,()=>{for(const line of ROADS.trim().split(' ')){const v=numbers(line),p=[];for(let i=0;i<v.length;i+=2)p.push([v[i]*1.5-1000,v[i+1]*1.5-1000]);const fine=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/9));for(let j=1;j<=n;j++)fine.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}
      const side=fine.map((q,i)=>{const a=fine[Math.max(0,i-1)],b=fine[Math.min(fine.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,s=[-(b[1]-a[1])/l*wide/2,(b[0]-a[0])/l*wide/2];return [[q[0]+s[0],q[1]+s[1]],[q[0]-s[0],q[1]-s[1]]].map(c=>[c[0],Math.max(ground(...c,2026),ground(...q,2026))+.16,c[1]])})
      for(let i=1;i<fine.length;i++){if(off(HOLLOW,...fine[i])<8)continue;k.quad(side[i-1][0],side[i][0],side[i][1],side[i-1][1])}}})
  })
}
