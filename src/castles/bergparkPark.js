import {arc,area,ASHLAR,at,frame,GLASS,grow,IRON,PAVING,PLAIN,PLASTER,rect,ROCK,RUBBLE,SLATE,WATER} from './kit.js'
import {face,facesOf,mason,side} from './facade.js'
import {parts} from './palace.js'

// The buildings of the Bergpark Wilhelmshöhe between the Hercules and the palace, drawn by hand on outlines and heights of the official
// survey, after photographs. Metres from the middle of the park, x to the east, z to the south; heights above 286 m over the sea.
const TUFF='#a59d8d',DARK='#8d8678',PALE='#b9b0a0',ROOF='#565b61',WHITE='#ebe6da',CREAM='#e6dcc6',ROCKS='#827d73',FOAM='#e3ecec'
const ccw=r=>area(r)>0?[...r].reverse():r,ring=text=>ccw(text.split(' ').map(q=>q.split(',').map(Number)))
/** Name, text and the year from which a building stands. */
const story=(name,text,from)=>({item:{name,text},span:[from,1e4]})
const near=(x,z,r,a)=>[x+Math.sin(a/57.2958)*r,z-Math.cos(a/57.2958)*r]

export function park(k,ground){
  const m=mason(k,{stone:TUFF,trim:PALE,roof:ROOF}),{block,loose,arch,rows,balustrade,figure}=m,{column}=parts(k,m,{stone:WHITE,pale:WHITE})
  const wall=(r,y0,y1,ink=TUFF,openings=[],kind=ASHLAR,o)=>k.using({ink,kind},()=>k.solid(r,y0,y1,{openings,...o}))
  const round=(x,z,r,y0,y1,ink,n=24,r1=r,kind=PLAIN,o)=>k.using({ink,kind,loose:true},()=>k.cone(x,z,r,r1,y0,y1,n,{under:false,...o}))
  /** Merlons along the edge of a wall. */
  const teeth=(r,y,{h=1,step=2,ink=TUFF,deep=.45,out=.2}={})=>loose(ink,ASHLAR,()=>{for(const f of facesOf(r)){if(f.long<.9)continue;block(f,0,f.long,y-.7,y+.25,out,-deep,out*.3);const n=Math.max(1,Math.round(f.long/step));for(let i=0;i<n;i++)block(f,(i+.22)*f.long/n,(i+.78)*f.long/n,y+.25,y+.25+h,out,-deep)}})
  /** Water that falls before a face: strands of white, w wide, thrown out by `far` metres. */
  const fall=(f,u,w,y0,y1,far,{n=5,seed=1}={})=>k.using({ink:FOAM,kind:WATER,loose:true},()=>{
    const m_=Math.max(4,Math.round(w/.55)),p=(j,t,o=0)=>{const s=j/m_-.5,wave=Math.sin(j*2.3+t*5+seed)*.16,[x,z]=f.at(u+s*w*(1+t*.22),.1+far*Math.sqrt(t)+wave+o);return [x,y1+(y0-y1)*t,z]}
    for(let i=0;i<n;i++)for(let j=0;j<m_;j++)k.quad(p(j,(i+1)/n),p(j+1,(i+1)/n),p(j+1,i/n),p(j,i/n))
  })
  /** Boulders, larger ones below. */
  const rocks=(list,ink=ROCKS)=>k.using({ink,kind:ROCK,loose:true},()=>{for(const [x,z,r,y0,y1] of list){const n=7,edge=t=>Array.from({length:n},(_,i)=>{const a=i*51.43+x*17+z*31,q=r*t*(.82+.32*Math.abs(Math.sin(i*2.7+x+z*2)));return near(x,z,q,a)});k.sweep([[1.08,y0],[1,y0+(y1-y0)*.55],[.72,y1]].map(([t,y])=>edge(t).map(([a,b])=>[a,y,b])))}})
  aqueduct();devilsBridge();grotto();fountain();lionCastle();temples();pagoda();steinhoefer()

  // ------------------------------------------------------------------ Aqueduct
  function aqueduct(){
    k.using(story(['Aqueduct','Aquädukt'],['A Roman aqueduct that never carried water to any town: Heinrich Christoph Jussow built it from 1788 to 1792 as a ruin. An hour after the start at the Hercules the water arrives here and falls some 30 metres from the broken end.','Ein römisches Aquädukt, das nie eine Stadt versorgte: Heinrich Christoph Jussow baute es von 1788 bis 1792 gleich als Ruine. Eine Stunde nach dem Beginn am Herkules kommt das Wasser hier an und stürzt vom abgebrochenen Ende rund 30 Meter in die Tiefe.'],1792),()=>{
      const TOP=47.7,line=[[206,-160],[222,-168.5],[238,-177],[252,-184],[264,-191]],W=3.4
      /** A stretch of arches between two places, with piers of big blocks. n arches; ends: how far the wall runs on. */
      const stretch=(a,b,n,{top=TOP,w=W,ruin=0}={})=>{
        const f=face(a,b),l=f.long,e=l/n,pier=Math.min(2.6,e*.38),spring=top-2.1-(e-pier)/2,box=(u0,u1,o0,o1)=>ccw([f.at(u0,o0),f.at(u1,o0),f.at(u1,o1),f.at(u0,o1)])
        for(let i=0;i<=n;i++){const u=i*e,low=Math.min(ground(...f.at(u,-w)),ground(...f.at(u,0)))-1.5;if(low>top-3)continue
          wall(box(u-pier/2,u+pier/2,0,-w),low,spring,TUFF);loose(PALE,ASHLAR,()=>{k.solid(box(u-pier/2-.25,u+pier/2+.25,.25,-w-.25),spring-.6,spring);k.solid(box(u-pier/2-.35,u+pier/2+.35,.35,-w-.35),low,low+3.2)})}
        // The spandrels over the arches are one wall whose lower edge follows them.
        const edge=[];for(let i=0;i<n;i++){const c=(i+.5)*e,r=(e-pier)/2;for(let j=0;j<=10;j++){const t=Math.PI*(1-j/10);edge.push([c+Math.cos(t)*r,spring+Math.sin(t)*r])}}
        const all=[[-pier/2,spring],...edge,[l+pier/2,spring]],hi=u=>top-(ruin?Math.max(0,Math.sin(u*1.7)*.5+.2)*ruin:0)
        k.using({ink:TUFF,kind:ASHLAR,loose:true},()=>{const p=([u,y],o)=>{const [x,z]=f.at(u,o);return [x,y,z]};for(let i=0;i<all.length-1;i++){const s=all[i],t=all[i+1];if(t[0]-s[0]<.001)continue
          k.quad(p(s,0),p(t,0),p([t[0],hi(t[0])],0),p([s[0],hi(s[0])],0));k.quad(p(t,-w),p(s,-w),p([s[0],hi(s[0])],-w),p([t[0],hi(t[0])],-w));k.quad(p(s,-w),p(t,-w),p(t,0),p(s,0));k.quad(p([s[0],hi(s[0])],0),p([t[0],hi(t[0])],0),p([t[0],hi(t[0])],-w),p([s[0],hi(s[0])],-w))}
          for(const [u,s] of [[-pier/2,-1],[l+pier/2,1]]){const q=[p([u,spring],s<0?-w:0),p([u,spring],s<0?0:-w),p([u,hi(u)],s<0?0:-w),p([u,hi(u)],s<0?-w:0)];k.quad(...q)}})
        // Wedge stones round the arches and the ledge under the channel.
        loose(PALE,ASHLAR,()=>{for(let i=0;i<n;i++)arch(f,(i+.5)*e,spring,spring,(e-pier)/2,.7,.1,10);block(f,-pier/2,l+pier/2,top-1.35,top-1,.3);const g=face(f.at(l,-w),f.at(0,-w));for(let i=0;i<n;i++)arch(g,(i+.5)*e,spring,spring,(e-pier)/2,.7,.1,10);block(g,-pier/2,l+pier/2,top-1.35,top-1,.3)})
        return f
      }
      // The long approach rises out of the slope as a wall, then stands on arches.
      for(let i=0;i<2;i++){const f=face(line[i],line[i+1]);wall(ccw([f.at(0,0),f.at(f.long,0),f.at(f.long,-3),f.at(0,-3)]),30,TOP-1.6+i*.6)}
      stretch(line[2],line[3],2);stretch(line[3],line[4],2)
      // The bend: a square tower whose broken upper floor shows an arch to each side.
      const c=[270,-196.5],T=r=>rect(frame(...c,28),r,r),low=ground(...c)-4,open=facesOf(ccw(T(9.4))).map(f=>[f.at(f.long/2),low+5,'round',3.2,5.2,1.2,'dark'])
      wall(ccw(T(9.4)),low,TOP+1,TUFF,open);loose(PALE,ASHLAR,()=>{k.solid(grow(ccw(T(9.4)),.35),TOP-.3,TOP+.3);k.solid(grow(ccw(T(9.4)),.4),low,low+4.4)})
      for(const [i,f] of facesOf(ccw(T(8.8))).entries()){const h=[4.6,3.1,5.4,3.6][i];loose(TUFF,ASHLAR,()=>{for(const [a,b,y] of [[0,2.3,h],[2.3,3,h-1],[f.long-2.6,f.long,h-.9]])block(f,a,b,TOP+1,TOP+1+y,0,-1.6);if(h>4)block(f,2.2,f.long-2.2,TOP+h-.4,TOP+h+.7,0,-1.6)})}
      // The ruined arm to the north, and the last arches to the edge of the rock.
      stretch([275.5,-201.5],[285.5,-207],1,{top:TOP-3.5,w:2.8,ruin:3})
      const last=stretch([273.5,-191.8],[281.6,-184.2],1,{w:4.4}),end=stretch([281.6,-184.2],[291,-183.4],1,{w:4.4});void last
      k.using({ink:'#a9c3c4',kind:WATER},()=>{for(const f of [face(line[2],line[3]),face(line[3],line[4]),face([273.5,-191.8],[281.6,-184.2]),end])k.lid(ccw([f.at(0,-.8),f.at(f.long+1,-.8),f.at(f.long+1,-3),f.at(0,-3)]),TOP+.03)})
      // The rock below the end, over which the water spreads.
      const e=[292.6,-185.6],foot=ground(303,-186)
      rocks([[288,-190,5.4,foot-2,35],[288.5,-179,5,foot-2,33],[294,-181,4.6,foot-2,27.5],[294.5,-191,4.8,foot-2,28.5],[291,-196.5,5,foot,30],[293.5,-186,4,foot-2,25.5],[298.5,-189.5,3.2,foot-2,foot+3],[299,-181,3,foot-2,foot+2.4],[290,-173,4.6,foot-1,29],[296,-175,3.6,foot-2,24.6]])
      const lip=face([292.3,-183.2],[292.3,-187.8]);fall(lip,2.3,4.4,26,TOP,3.4,{n:9});fall(face([296.4,-180.5],[296.4,-190.5]),5,8.4,foot-.2,27,3.6,{n:6,seed:4});for(const [z,y] of [[-194.5,28],[-177.5,26]])fall(face([296.5,z+1],[296.5,z-1]),1,1.6,foot,y,3,{n:5,seed:z});void e
      k.using({ink:'#6f8b87',kind:WATER},()=>k.lid(ccw(arc(306,-186,7.5,0,360,20)),foot+.12))
    })
  }

  // ------------------------------------------------------------------ Devil's Bridge
  function devilsBridge(){
    k.using(story(['Devil\'s Bridge','Teufelsbrücke'],['The path crosses a dark ravine that Heinrich Christoph Jussow had piled up from basalt in 1792 and 1793. During the water games a stream falls ten metres below the bridge into Hell\'s Pond. The first bridge was of wood; the iron one was built in 1826 by Johann Conrad Bromeis.','Der Weg führt über eine dunkle Schlucht, die Heinrich Christoph Jussow 1792 und 1793 aus Basalt auftürmen ließ. Bei den Wasserspielen stürzt ein Bach zehn Meter unter der Brücke hindurch in den Höllenteich. Die erste Brücke war aus Holz, die eiserne baute 1826 Johann Conrad Bromeis.'],1793),()=>{
      const a=[33.5,-7.5],b=[46.5,2.5],f=face(a,b),l=f.long,y=71.2,q=(u,o,h)=>{const [x,z]=f.at(u,o);return [x,h,z]},rise=u=>Math.sin(u/l*Math.PI)*.75
      loose('#2f3634',IRON,()=>{for(const o of [.95,-.95]){for(let i=0;i<14;i++){const u=i*l/14,v=(i+1)*l/14,low=t=>y-2.1+Math.sin(t/l*Math.PI)*2.5;k.beam(q(u,o,low(u)),q(v,o,low(v)),.24,.16);k.beam(q(u,o,y+rise(u)),q(v,o,y+rise(v)),.22,.16);k.beam(q(u,o,y+1.05+rise(u)),q(v,o,y+1.05+rise(v)),.08);k.beam(q(u,o,low(u)),q(u,o,y+rise(u)),.09);k.beam(q(u,o,y+rise(u)),q(v,o,y+1.05+rise(v)),.05);k.beam(q(u,o,y+1.05+rise(u)),q(v,o,y+rise(v)),.05)}}})
      loose('#7b6a52',PAVING,()=>{for(let i=0;i<14;i++){const u=i*l/14,v=(i+1)*l/14;k.quad(q(u,-1,y+.12+rise(u)),q(v,-1,y+.12+rise(v)),q(v,1,y+.12+rise(v)),q(u,1,y+.12+rise(u)))}})
      const h=(x,z)=>ground(x,z);rocks([[31,-10,4.4,58,70.6],[27.5,-14,4,60,69.6],[48.5,5,4.4,60,70.8],[53,1,4.2,58,68.4],[36,-15,4,57,66.5],[57,-3.5,3.8,58,65.5],[33,-20,3.4,57,64],[60,-9,3,57,62.4],[37.5,1.5,4.4,60,69.9],[42.5,4.5,4,60,69.6],[36.5,-4,3.4,60,69.7],[44.5,-.5,3.4,60,69.7],[34,-13,3,59,67.4],[52,-1.5,3,59,66.6],[38,-10.5,2.2,57,62.6],[49.5,-6.5,2.2,57,62.2],[44,-7.5,2.6,56,61.4],[40,-24,2.4,56,60.4],[57,-15,2.2,56,59.8],[41,-18,1.8,56,60],[55,-20,1.6,56,59.6]])
      // The fall comes out behind the bridge, breaks on a step and runs to the pond.
      fall(face([43.4,.2],[38.4,-3.8]),3.2,4,61.8,69.8,2.6,{n:7,seed:2});fall(face([45.6,-2.2],[40.6,-6.2]),3.2,4.6,h(47.5,-12)+.2,h(43,-4.4)+1.2,9,{n:7,seed:5});k.using({ink:'#7d9895',kind:WATER},()=>k.lid(ccw(arc(48,-16,6.6,0,360,20)),Math.max(58.4,h(48,-16)+.15)))
      for(const [u,o] of [[2.2,.2],[5.4,-.3],[9.8,.25],[10.6,.2]])figure(...f.at(u,o).flatMap((v,i)=>i?[y+.15+rise(u),v]:[v]),1.72,{ink:['#6a5146','#44586b','#8a4a3e','#5a6a48'][Math.floor(u)%4],turn:220})
    })
  }

  // ------------------------------------------------------------------ Pluto's Grotto
  function grotto(){
    k.using(story(['Pluto\'s Grotto','Plutogrotte'],['Landgrave Frederick II had the entrance to the underworld built across the axis of the park, between 1766 and 1785. The statues of the god and his court are gone; the three gates of rough tuff and the stairs around them are left. The front is drawn freely here.','Landgraf Friedrich II. ließ den Eingang zur Unterwelt quer in die Achse des Parks bauen, zwischen 1766 und 1785. Die Figuren des Gottes und seines Hofstaats sind verschwunden, geblieben sind die drei Tore aus rohem Tuff und die Treppen daneben. Die Front ist hier frei gezeichnet.'],1785),()=>{
      const body=ring('13,-36 15,-73 18,-74 26,-73 26,-66 21,-67 21,-60 25,-60 27,-55 26,-52 24,-48 20,-49 20,-42 24,-42 25,-35'),y=61.6,top=69.1,open=[]
      for(const f of facesOf(body)){const [x]=f.at(f.long/2);if(x>23&&f.long>3.5)open.push([f.at(f.long/2),y+.3,'round',Math.min(2.6,f.long-1.6),4.4,1.4,'dark'])}
      wall(body,56,top,'#8b8475',open,ROCK,{top:['#8f8a72',PAVING]});loose(PALE,ROCK,()=>{for(const f of facesOf(body)){block(f,0,f.long,top-.5,top,.3);const n=Math.round(f.long/1.6);for(let i=0;i<n;i++)block(f,(i+.2)*f.long/n,(i+.75)*f.long/n,top,top+.55+.4*Math.abs(Math.sin(i*3+f.long)),.15,-.5)}})
      for(const s of [-1,1]){const z=s<0?-63.5:-45.5;k.using({ink:'#8d8778',kind:PAVING},()=>k.stairs([27.4,z,y],[20.8,z,top],3.4,{solidTo:57}))}
    })
  }

  // ------------------------------------------------------------------ Great Fountain
  function fountain(){
    k.using(story(['Great Fountain','Große Fontäne'],['The end of the water games: a jet of some 50 metres, driven by nothing but the fall of the water from a reservoir 80 metres higher up the hill. When it began to leap in the 18th century, it was among the highest in the world. The jet stands here all day; in the park it lasts a few minutes.','Der Schluss der Wasserspiele: ein Strahl von rund 50 Metern, getrieben allein vom Gefälle aus einem Becken, das 80 Meter höher am Hang liegt. Als er im 18. Jahrhundert zu springen begann, gehörte er zu den höchsten der Welt. Hier steht der Strahl den ganzen Tag, im Park dauert er wenige Minuten.'],1767),()=>{
      const x=474,z=-20,y=2.1
      rocks([[x-1.6,z,1.5,0,3],[x+1.4,z+1,1.3,0,2.8],[x,z-1.6,1.3,0,2.9]])
      k.using({ink:FOAM,kind:PLAIN,loose:true},()=>{
        // The jet: a rough column that thins and leans a little with the wind, and thinner ones that fall short.
        const jet=(dx,dz,h,w)=>k.sweep(Array.from({length:12},(_,i)=>{const t=i/11,c=[x+dx*t*t,z+dz*t*t],q=w*(1-.55*t)*(1+.22*Math.sin(i*2.1+dx*9));return arc(...c,Math.max(.05,q),0,360,7).map(([a,b],j)=>[a+Math.sin(j*2+i)*q*.18,y+h*t,b+Math.cos(j*3+i)*q*.18])}))
        jet(.5,.1,50,.85);for(let i=0;i<9;i++){const a=i*.698;jet(.5+Math.sin(a)*(.8+(i%3)*.4),Math.cos(a)*(.8+(i%3)*.4),46-(i%5)*5.5,.38)}
        // The water falls back in a veil to the lee side.
        for(let i=0;i<110;i++){const a=i*2.399,r=.5+(i%9)*.32,t=(i*.618)%1,h=8+t*38,o=[x+1.6+Math.sin(a)*r+(1-t)*2.6,z+Math.cos(a)*r];k.beam([o[0],y+h,o[1]],[o[0]+.35,y+Math.max(0,h-2.2-(1-t)*2.4),o[1]+.05],.07+.05*(i%3))}
      })
      k.using({ink:'#cddbdb',kind:PLAIN},()=>k.lid(ccw(arc(x+3,z,6.6,0,360,24)),y+.12))
    })
    k.using(story(['Jussow Temple','Jussow-Tempel'],['A round temple above the Fountain Pond by Heinrich Christoph Jussow, the architect of the palace. From the water it looks like a picture by Claude Lorrain, as it was meant to.','Ein Rundtempel über dem Fontänenteich von Heinrich Christoph Jussow, dem Architekten des Schlosses. Vom Wasser aus wirkt er wie ein Bild von Claude Lorrain, und so war es gedacht.'],1817),()=>{
      const x=470.8,z=-63.1,y=7.5,c=r=>ccw(arc(x,z,r,0,360,40)),open=[];k.using({ink:PALE,kind:PLAIN},()=>{for(let i=0;i<3;i++)k.solid(c(5.3-i*.3),y-3,y+i*.17,{under:false})})
      for(const a of [150,240,60]){const s=side(x,z,3,a,1.6);open.push([s.at(.8),y+.4,'rect',1.25,2.9,.2,'pane']);loose(WHITE,PLAIN,()=>{for(const u of [.45,.8,1.15])block(s,u-.03,u+.03,y+.4,y+3.3,-.05,-.2);for(const h of [1.1,1.9,2.6])block(s,.18,1.42,y+h,y+h+.05,-.05,-.2);for(const [u,v] of [[.02,.16],[1.44,1.58]])block(s,u,v,y+.4,y+3.4,.06)})}
      wall(c(3.05),y+.3,y+5.2,'#e3ddcf',open,PLASTER);for(let i=0;i<10;i++){const a=i*36+15;column(...near(x,z,4.35,a),.25,y+.35,y+4.6,{ink:WHITE,turn:a})}
      k.using({ink:WHITE,kind:PLAIN},()=>{k.solid(c(4.75),y+4.6,y+5.2);k.solid(c(5.05),y+5.2,y+5.45)});for(let i=0;i<48;i++){const s=side(x,z,4.75,i*7.5,.3);loose(WHITE,PLAIN,()=>block(s,0,.3,y+4.95,y+5.2,.2))}
      round(x,z,5,y+5.45,y+5.9,'#77695c',36,3.2,SLATE);wall(c(3.1),y+5.5,y+7.5,CREAM,[],PLASTER);round(x,z,3.35,y+7.4,y+7.65,WHITE,36)
      const dome=[[3.2,7.65],[3.1,8.4],[2.65,9.3],[1.8,10],[.9,10.35],[0,10.45]];for(let i=0;i<5;i++)round(x,z,dome[i][0],y+dome[i][1],y+dome[i+1][1],'#7b6a5c',28,Math.max(.02,dome[i+1][0]),SLATE)
    })
  }

  // ------------------------------------------------------------------ Löwenburg
  function lionCastle(){
    const put=(r,y0,y1,{list=[],w=1.05,h=2.2,step=3.4,ink=TUFF,skip,back='pane',kind='pointed'}={})=>{
      const open=[];for(const f of facesOf(r)){if(f.long<2.4||skip?.(f))continue;const n=Math.max(1,Math.floor(f.long/step));for(const y of list)for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;open.push([f.at(u),y,kind,w,h,.4,back]);loose(PALE,PLAIN,()=>{block(f,u-w/2-.2,u+w/2+.2,y-.22,y,.14);for(const s of [-1,1])block(f,u+s*(w/2+.1)-.1,u+s*(w/2+.1)+.1,y,y+h*.75,.07);block(f,u-.05,u+.05,y,y+h*.9,-.12,-.3)})}}
      wall(r,y0,y1,ink,open)
    }
    const gabled=(x,z,turn,l,w,y0,eaves,rise,list,{steps=true,skip}={})=>{const f=frame(x,z,turn),r=ccw(rect(f,l,w));put(r,y0,eaves,{list,skip});k.using({ink:ROOF,kind:SLATE},()=>k.roof(f,l,w,eaves,rise,{over:.15}))
      // Stepped gables at both ends.
      if(steps)for(const g of facesOf(r))if(Math.abs(g.long-w)<.05)loose(TUFF,ASHLAR,()=>{const n=4;for(let i=0;i<n;i++){const a=i*w/2/n;block(g,a,w-a,eaves+(i?rise*i/n+.5:-.2),eaves+rise*(i+1)/n+.6,.12,-.5)}});return r}
    const turret=(x,z,r,y0,y1,{cone=0,ink=TUFF,out=.35,slits=3,h=.9,crown=true}={})=>{
      const c=q=>ccw(arc(x,z,q,0,360,20)),open=[];for(let i=0;i<slits;i++)for(const a of [20,140,260]){const s=side(x,z,r-.03,a+i*47,.8);open.push([s.at(.4),y0+(y1-y0)*(i+1)/(slits+1),'pointed',.5,1.5,.4,'dark'])}
      wall(c(r),y0,y1,ink,open);if(crown){loose(ink,PLAIN,()=>{const n=Math.round(r*5);for(let i=0;i<n;i++){const s=side(x,z,r,i*360/n,.36);block(s,0,.36,y1-1,y1-.2,out,-.1,.05)}});const e=c(r+out);wall(e,y1-.2,y1+.5,ink,[],ASHLAR);const n=Math.max(6,Math.round(r*3.4));loose(ink,ASHLAR,()=>{for(let i=0;i<n;i++){const w=(r+out)*6.283/n*.56,s=side(x,z,(r+out)*.985,i*360/n,w);block(s,0,w,y1+.5,y1+.5+h,.02,-.4)}})}
      if(cone)round(x,z,crown?r*.96:r+.25,y1+(crown?.5:0),y1+cone,ROOF,20,.03,SLATE)}
    k.using(story(['Löwenburg','Löwenburg'],['A knight\'s castle that never saw a knight: Landgrave William IX had Heinrich Christoph Jussow build it from 1793 to 1801 as the old family seat his house did not have, with broken walls from the start. He lies buried in the vault under its chapel. The courts and lower fronts are simplified here.','Eine Ritterburg, die nie einen Ritter sah: Landgraf Wilhelm IX. ließ sie von 1793 bis 1801 von Heinrich Christoph Jussow bauen, als alten Stammsitz, den seine Familie nicht hatte, mit zerbrochenen Mauern von Anfang an. In der Gruft unter der Kapelle liegt er begraben. Höfe und niedrige Fronten sind hier vereinfacht.'],1801),()=>{
      const B=67,W=69
      // West range, seen from the road: a house with a pointed roof, gables, the chapel and the southern houses.
      const hip=(x,z,turn,l,w,y0,e,rise,list)=>{const f=frame(x,z,turn),r=ccw(rect(f,l,w));put(r,y0,e,{list});teeth(r,e,{h:.7,step:1.5});k.using({ink:ROOF,kind:SLATE},()=>k.roof(f,l-.8,w-.8,e+.2,rise,{hip:(l-.8)/2,over:0}))}
      hip(227,383.1,69,8.5,7.4,W,78.8,4.6,[73])
      gabled(237,389.7,71,7.4,9.2,W,81.3,3.4,[72.4,76.8]);gabled(242.5,387.8,163,10.5,4.8,W,81.3,3.2,[72.4,76.8],{steps:false})
      gabled(243.4,396.1,69,9.4,6.1,W,84.1,3.2,[72.4,76.4,80.2]);gabled(246.7,400.5,148,6.9,8,W,81.1,3.2,[72.4,76.8],{steps:false})
      gabled(255.4,416.6,147,7.4,10.2,W,81.3,3.2,[72.4,76.8],{steps:false});gabled(260.1,419.8,60,6.2,3.6,W,84.2,3,[72.4,77,80.6]);gabled(262.4,423.5,65,6.7,3.7,W,84.2,3,[73,78.6])
      wall(ring('227,395 228,397 226,398 225,396'),W,77.6);teeth(ring('227,395 228,397 226,398 225,396'),77.6,{step:1})
      turret(232.1,378.1,1.25,W,77.4,{cone:2.4,slits:2,crown:false});turret(240.6,412.4,2.4,W,77.4,{slits:2});turret(237.2,394.3,2.2,W,80.8,{slits:2})
      // The broken round tower beside the gables, one of the ruins built as such.
      const broken=(x,z,r,y0,y1)=>loose(TUFF,ASHLAR,()=>{for(let i=0;i<18;i++){const s=side(x,z,r,i*20,r*.36),h=y1-Math.abs(Math.sin(i*.9+1))*(y1-y0)*.42-(i>5&&i<10?(y1-y0)*.25:0);block(s,0,s.long,y0,h,0,-.9)}})
      broken(234.4,401.5,2.7,W,85);broken(250.5,424,2.3,W,83.6);broken(270.4,432.2,2.5,W,85.4)
      // The chapel: buttresses with pinnacles, pointed windows, a round end and a thin spire.
      const nave=frame(248.8,411.6,59),N=ccw(rect(nave,11.6,9.4)),tall=[];for(const f of facesOf(N)){const n=f.long>10?3:1;for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;tall.push([f.at(u),73.6,'pointed',1.7,7.4,.5,'pane']);loose(PALE,PLAIN,()=>{block(f,u-.06,u+.06,73.6,80,-.15,-.35);block(f,u-.85,u+.85,76.6,76.72,-.15,-.35);for(const s of [-1,1])block(f,u+s*.98-.12,u+s*.98+.12,73.4,79.4,.1)})}
        for(let i=0;i<=n;i++){const u=.3+(f.long-.6)*i/n;loose(TUFF,ASHLAR,()=>{block(f,u-.42,u+.42,W,82,.95,-.1,1.2)});const [x,z]=f.at(u,.45);round(x,z,.42,82,85.6,PALE,6,.03)}}
      wall(N,W,83.2,TUFF,tall);teeth(N,83.2,{h:.7,step:1.4});k.using({ink:ROOF,kind:SLATE},()=>k.roof(nave,11,8.8,83.6,5,{over:0}))
      {const [x,z]=at(nave,-2.5,0),o=r=>ccw(arc(x,z,r,22.5,382.5,8));wall(o(1),87,91.6,'#8a8f92',facesOf(o(1)).map(f=>[f.at(f.long/2),88.6,'pointed',.4,1.9,.2,'dark']),PLAIN);round(x,z,1.25,91.6,99.4,ROOF,8,.03,SLATE);round(x,z,.05,99.2,100.6,'#c79a35',5)}
      // The two gates, and the wall between them and the hall.
      const north=ring('246,377 247,381 243,382 241,382 244,380 244,378');put(north,W,83.5,{list:[],w:1});teeth(north,83.5,{step:1.4});turret(241.5,378.7,2.5,W,87,{slits:3,h:1})
      const high=ring('250,375 256,372 264,373 260,374 261,375 258,376 259,378 251,379');put(high,W,83.5,{list:[78.6],step:3});teeth(high,83.5,{step:1.6});wall(ring('250,375 249,373 251,372 249,368 250,368 251,369 252,369 252,370 255,369 256,372'),W,76.6);turret(249.4,370.6,1.9,W,78.4,{cone:3,slits:2,crown:false})
      const south=ring('255,419 259,424 266,424 273,420 270,419 264,420');put(south,W,84.2,{list:[78],step:4});teeth(south,84.2,{step:1.5})
      const g=frame(274.6,421,-31),G=ccw(rect(g,6.6,6.6)),door=facesOf(G).map(f=>[f.at(f.long/2),73.6,'round',2.9,4.4,1.2,'dark']);wall(G,W,88.6,TUFF,[...door,...facesOf(G).map(f=>[f.at(f.long/2),84.4,'pointed',.9,2,.4,'dark'])]);teeth(G,88.6,{h:.9,step:1.6,out:.45});k.using({ink:ROOF,kind:SLATE},()=>k.roof(g,5.6,5.6,89,4.8,{hip:2.8,over:0}))
      for(const q of G)turret(...q,.7,86.4,90.6,{cone:2.2,slits:0,crown:false})
      loose('#a4553e',PLAIN,()=>{for(const f of facesOf(G))block(f,2.6,4,80.4,82,.08)})
      const east=ring('280,423 277,417 275,418 279,422');wall(ring('280,423 277,417 278,417 279,420 280,420 282,421'),B,84.7);void east;turret(279.8,421.8,1.9,W,84.4,{slits:3})
      put(ring('263,425 268,423 273,428 272,430 267,430 264,427'),W,80.6,{list:[74]});teeth(ring('263,425 268,423 273,428 272,430 267,430 264,427'),80.6)
      // The hall of the lords, high above the valley.
      const lords=ring('261,374 265,372 264,369 266,368 267,369 270,368 275,366 278,374 273,376 274,379 271,382 264,384');put(lords,B-6,85.4,{list:[72,76.4,81.4],step:2.9});teeth(lords,85.6,{h:1.1,step:1.5,out:.35});loose(PALE,PLAIN,()=>{for(const f of facesOf(lords)){block(f,0,f.long,80.1,80.4,.2);const n=Math.round(f.long/.9);for(let i=0;i<n;i++)block(f,(i+.25)*f.long/n,(i+.75)*f.long/n,79.5,80.1,.25,-.1,.05)}})
      k.using({ink:ROOF,kind:SLATE},()=>k.roof(frame(269,375.4,68),11,10,85.4,2.4,{hip:4,over:0}));{const T=frame(271,375.9,68),r=ccw(rect(T,5,5));put(r,85,89.6,{list:[86.6],w:.8,h:1.6,step:2.2});teeth(r,89.6,{h:.9,step:1.4});k.using({ink:ROOF,kind:SLATE},()=>k.roof(T,4.4,4.4,89.8,2.6,{hip:2.2,over:0}))}
      {const [x,z]=[260.2,376.9];turret(x,z,1.5,78,87.4,{slits:1,crown:false});round(x,z,1.75,87.4,95,ROOF,8,.03,SLATE)}
      for(const q of [lords.find(p=>p[0]===275),lords.find(p=>p[0]===278)])turret(...q,.75,79.6,89.6,{cone:2.4,slits:0,crown:false})
      // East range over the valley.
      const over=ring('273,396 276,397 279,395 282,395 284,401 282,403 286,412 282,412 278,414 275,407');put(over,B-4,82.4,{list:[73.2,77.6],step:2.7,kind:'round'});teeth(over,82.4,{step:1.5});const last=ring('284,412 288,411 292,412 292,415 289,418 284,419 281,416');put(last,B-4,83.4,{list:[73.2,78],step:3});teeth(last,83.4,{step:1.4})
      const join=ring('268,383 271,382 274,389 271,391');put(join,B-2,82.3,{list:[73,77.6]});teeth(join,82.3,{step:1.4})
    })
    k.using(story(['The keep','Der Bergfried'],['A bomb destroyed the keep in the Second World War. For more than sixty years only a stump stood here; the new one of artificial tuff was finished in 2022.','Im Zweiten Weltkrieg zerstörte eine Bombe den Bergfried. Mehr als sechzig Jahre stand hier nur ein Stumpf, 2022 war der neue aus künstlichem Tuff fertig.'],1801),()=>{
      const x=282,z=387.4,c=r=>ccw(arc(x,z,r,0,360,32)),windows=(r,y,w,h,n,o=0)=>Array.from({length:n},(_,i)=>{const s=side(x,z,r-.03,i*360/n+o,w+.4);loose(PALE,PLAIN,()=>arch(s,s.long/2,y,y+h-w/2,w/2+.02,.16,.08,7));return [s.at(s.long/2),y,'round',w,h,.45,'pane']})
      wall(c(6.6),58,68,DARK,[],RUBBLE);wall(c(5.7),66,78.6,TUFF,[...windows(5.7,69.4,1.1,2.2,9),...windows(5.7,74,1.1,2.2,9)])
      // The balcony on its red brackets, and the wider upper floors.
      loose('#93513f',PLAIN,()=>{for(let i=0;i<22;i++){const s=side(x,z,5.7,i*16.36,.5);block(s,0,.5,77.5,78.6,1.15,-.1,.15)}});k.using({ink:PALE,kind:PLAIN},()=>k.solid(c(6.9),78.6,78.9));loose('#3c3f3d',IRON,()=>{for(let i=0;i<48;i++){const a=near(x,z,6.75,i*7.5),b=near(x,z,6.75,i*7.5+7.5);k.beam([a[0],79.9,a[1]],[b[0],79.9,b[1]],.06);k.beam([a[0],78.9,a[1]],[a[0],79.9,a[1]],.04)}})
      wall(c(5.75),78.9,91.4,TUFF,[...windows(5.75,79.6,1.5,3.2,9,10),...windows(5.75,87.6,.9,1.6,12)]);turret(x,z,5.75,91.2,92.2,{slits:0,out:.6,h:1.1})
      const s=[276.6,391.3];turret(...s,1.9,62,95.6,{slits:6,cone:3.2,h:.8});figure(x+2,92.3,z-3,1.7,{ink:'#54606a',turn:90})
    })
    k.using({span:[1801,1e4]},()=>{const [x,z]=[288.6,414.5];turret(x,z,3,62,83.4,{slits:4,out:.55,h:.9});turret(x,z,2.75,83.4,87.4,{slits:0,crown:false,cone:4.6})})
  }

  // ------------------------------------------------------------------ Small buildings on the paths
  function temples(){
    k.using(story(['Temple of Mercury','Merkurtempel'],['White columns around a statue of the messenger of the gods, on a hilltop with a view over the park and the city.','Weiße Säulen um eine Statue des Götterboten, auf einer Kuppe mit Blick über Park und Stadt.'],1783),()=>{
      const x=185.7,z=-299.5,y=62.4,c=r=>ccw(arc(x,z,r,0,360,36));k.using({ink:PALE,kind:PLAIN},()=>{for(let i=0;i<3;i++)k.solid(c(4.1-i*.3),y-2,y+i*.17,{under:false})});for(let i=0;i<8;i++)column(...near(x,z,3,i*45+22),.24,y+.35,y+4,{ink:WHITE,turn:i*45+22})
      k.using({ink:WHITE,kind:PLAIN},()=>{k.solid(c(3.4),y+4,y+4.5,{holes:[c(2.5)]});k.solid(c(3.65),y+4.5,y+4.7)});for(const [a,h,b,t] of [[3.5,4.7,3.1,5.4],[3.1,5.4,2,6.1],[2,6.1,.1,6.5]])round(x,z,a,y+h,y+t,'#7d8a88',28,b)
      loose(PALE,PLAIN,()=>k.box(frame(x,z),.8,.8,y+.3,y+1.4));figure(x,y+1.4,z,1.8,{ink:WHITE,turn:110,arm:true,n:8})
    })
    k.using(story(['Hermitage of Socrates','Eremitage des Sokrates'],['A hut of stone and bark for a hermit who was never there. In the 18th century many such huts of wise men stood in the park, each with a doll of its philosopher.','Eine Hütte aus Stein und Rinde für einen Einsiedler, den es nie gab. Im 18. Jahrhundert standen viele solcher Hütten weiser Männer im Park, jede mit einer Puppe ihres Philosophen.'],1785),()=>{
      const f=frame(125,127,90),r=ccw(rect(f,6,4)),y=60,F=facesOf(r);wall(r,y-1.5,y+2.4,'#8d8576',F.filter(q=>q.long>5).map(q=>[q.at(3),y,'pointed',1.1,2,.3,'dark']),RUBBLE);loose('#5f4c3a',PLAIN,()=>{const q=F.find(s=>s.long>5&&s.at(0,1)[1]>129)||F[0];for(let i=0;i<9;i++)if(i!==4)block(q,.3+i*.65,.6+i*.65,y,y+2.4,.14)});k.using({ink:'#5b5a50',kind:SLATE},()=>k.roof(f,6,4,y+2.4,1.5,{over:.5}))
    })
    k.using(story(['Pyramid of Cestius','Cestius-Pyramide'],['Simon Louis du Ry copied the tomb of the Roman Cestius here about 1775, much smaller than the original by the city wall of Rome. Inside, an opening at the top shows the sky.','Simon Louis du Ry ahmte hier um 1775 das Grab des Römers Cestius nach, viel kleiner als das Vorbild an der Stadtmauer Roms. Innen zeigt eine Öffnung in der Spitze den Himmel.'],1775),()=>{
      const x=290.6,z=26,y=36.2,f=frame(x,z,95),sq=r=>rect(f,r*2,r*2);wall(ccw(sq(2.9)),y-2,y+1,'#87806f',facesOf(ccw(sq(2.9))).slice(0,1).map(q=>[q.at(q.long/2),y,'rect',1,.95,.3,'dark']),ASHLAR);k.using({ink:'#87806f',kind:ASHLAR},()=>k.sweep([sq(2.75).map(([a,b])=>[a,y+1,b]),sq(.05).map(([a,b])=>[a,y+7,b])]))
    })
    k.using(story(['Virgil\'s Tomb','Grabmal des Vergil'],['A round Roman tomb as travellers sketched it near Naples, copied in the 18th century for the walk through the park.','Ein römisches Grab, wie Reisende es bei Neapel zeichneten, im 18. Jahrhundert für den Spaziergang durch den Park nachgebaut.'],1785),()=>{
      const x=296.5,z=-81,y=28.6,r=ccw(rect(frame(x,z,8),5,5.4));wall(r,y-2,y+3.2,'#8c8474',facesOf(r).map(q=>[q.at(q.long/2),y+.1,'round',1.3,2.2,.5,'dark']),RUBBLE);wall(ccw(arc(x,z,2.1,0,360,20)),y+3.2,y+5.6,'#8c8474',[],RUBBLE);round(x,z,2.1,y+5.6,y+6.6,'#7e8068',16,.5,ROCK)
    })
  }

  // ------------------------------------------------------------------ Pagoda of Mulang
  function pagoda(){
    k.using(story(['Pagoda of Mulang','Pagode von Mulang'],['In the 1780s Landgrave Frederick II had a Chinese village laid out below the palace. Its name still marks the quarter; of the houses the small round pagoda has come through nearly unchanged. Its front is estimated here.','In den 1780er Jahren ließ Landgraf Friedrich II. unterhalb des Schlosses ein chinesisches Dorf anlegen. Sein Name lebt im Stadtteil fort, von den Häusern ist die kleine runde Pagode fast unverändert geblieben. Die Front ist hier geschätzt.'],1785),()=>{
      const x=823.7,z=371.4,y=4.3,c=r=>ccw(arc(x,z,r,0,360,32)),open=[0,90,180,270].map(a=>{const s=side(x,z,2.6,a+20,1.4);return [s.at(.7),y+.3,'round',1,2.3,.2,'pane']})
      k.using({ink:PALE,kind:PLAIN},()=>k.solid(c(3.8),y-2,y+.25));wall(c(2.65),y,y+3.4,'#d8c08a',open,PLASTER);for(let i=0;i<8;i++){const [a,b]=near(x,z,3.35,i*45);round(a,b,.12,y+.2,y+3.1,'#a5483a',8)}
      for(const [a,h,b,t] of [[4.1,3,2.9,3.7],[2.9,3.7,1.5,4.9],[1.5,4.9,.4,5.8]])round(x,z,a,y+h,y+t,'#5e7f76',32,b);round(x,z,.35,y+5.8,y+6.3,'#c79a35',10);round(x,z,.08,y+6.2,y+7.4,'#c79a35',6,.02)
    })
  }

  // ------------------------------------------------------------------ Steinhöfer's waterfall
  function steinhoefer(){
    k.using(story(['Steinhöfer Waterfall','Steinhöfer Wasserfall'],['In 1793 the water inspector Karl Steinhöfer let a stream lose its way in a field of basalt columns, so that hundreds of small falls run down the slope. The blocks are placed freely here.','1793 ließ der Wasserinspektor Karl Steinhöfer einen Bach sich in einem Feld aus Basaltsäulen verlaufen, sodass Hunderte kleine Fälle den Hang hinabrinnen. Die Blöcke sind hier frei gesetzt.'],1793),()=>{
      const list=[];for(let j=0;j<9;j++)for(let i=0;i<13;i++){
        const x=-216+i*3.4+(j%2)*1.7+Math.sin(i*3+j)*1.1,z=325+j*3.6+Math.cos(i*2+j*3)*1.2,y=ground(x,z),q=y+.5+Math.abs(Math.sin(i*5+j*2))*1.3,r=1.3+Math.abs(Math.sin(i+j*4))*.9
        list.push([x,z,r,y-2.2,q]);if((i*2+j)%3===0){const f=face([x+.9,z-r*.7],[x-.9,z-r*.7]);fall(f,.9,.75+(i%3)*.3,ground(x,z-3.4)+.1,q+.05,r*.75,{n:4,seed:i+j})}
      }
      rocks(list,'#77736b')
    })
  }
}
