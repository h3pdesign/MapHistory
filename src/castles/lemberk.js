import {caps} from './caps.js'
import {face,facesOf,mason,side} from './facade.js'
import {fronts} from './fronts.js'
import {arc,ASHLAR,EARTH,GLASS,grow,PAVING,PLAIN,PLASTER,RUBBLE,within,WOOD} from './kit.js'
import {manor} from './manor.js'
import {surveyed} from './survey.js'
import {wards} from './wards.js'

// Lemberk in metres around 14.78791 E, 50.77747 N; level 0 is 350 m above the sea, the court lies at 5.
// Walls and roofs follow the Czech surface model of half a metre, windows and stucco photographs.
const WHITE='#e2dac8',OCHRE='#c9a45c',SAND='#b99f74',OLD='#bfae95',GREEN='#7f9489',SHINGLE='#5d4e47',TILE='#94604f',TRIM='#8b7c64',GROUND='#9c9484'
// Three wings around the court, open to the south, against the clock; the old building at the keep; the wing with the gate.
const WINGS=[[-24.6,-28.3],[-23.6,19.6],[-11.2,19.4],[-11.4,-18.6],[3.9,-18.8],[7.2,14.2],[7.2,18],[23.2,17.8],[19.2,-28.4]],RIDGE=[[-17.8,19.5,23.6],[-19,-23.4,23.2],[12.4,-23.4,23.2],[15.3,17.9,24]]
const OLDER=[[-11.3,17.4],[-13.6,19.7],[-13.2,26.6],[-1.8,29.8],[6.6,27.2],[1.8,14.6],[-2,14.6]],ENTRY=[[1.9,14.4],[6.7,27],[9.2,31.1],[18.9,26.3],[16.9,17.9],[7.4,14.1]]
const COURT=[[-11.4,-18.6],[-11.2,17.4],[-2,14.6],[1.8,14.6],[7.2,14.2],[3.9,-18.8]]
const NORTH=[[-14,-28.3],[-14.3,-35],[-16.4,-37.4],[-5,-41.4],[4,-36.6],[3.2,-28.3]].reverse(),WEST=[[-24.4,-18],[-30,-17.6],[-32.4,-10],[-32.2,5.4],[-29.2,12.6],[-23.8,12.6]]
const TOWER=[[13.2,34.6],[17.4,42],[24.7,37.8],[20.5,30.3]],HOUSE=[[27,50.8],[29.6,57],[35,54.8],[32.4,48.4]]
const ZONE=[[-34,-20],[-34,14],[-26,34],[4,36],[14,46],[22,62],[24,98],[40,96],[54,90],[42,64],[40,50],[34,34],[32,-32],[6,-44],[-20,-42],[-28,-32]]
/** Rounds the profile of an onion roof, given as [radius, height]. */
const soft=q=>q.slice(0,-1).flatMap((b,i)=>{const a=q[i-1]??b,c=q[i+1],d=q[i+2]??c;return [0,1/3,2/3].map(t=>[0,1].map(j=>Math.max(.05,((2*b[j])+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3)/2)))}).concat([q.at(-1)])
const story=(name,text)=>({item:{name,text}})
const land=(x,z,natural)=>within(COURT,x,z)?4.9:within(WINGS,x,z)||within(OLDER,x,z)||within(ENTRY,x,z)?Math.min(natural,4.6):natural

function more(k,ground,p,data){
  const m=mason(k,{stone:WHITE,trim:TRIM,roof:TILE,metal:'#3f4a46'}),{block,loose,quoins}=m,{cap}=caps(k,m),F=fronts(k,m,cap,{rim:TRIM,flue:'#e4dfd2',roof:GREEN}),{flue,plate}=F
  const H=manor(k,m,cap,F,{roof:GREEN,stone:TRIM,copper:'#6d8a7d'}),{ranks,house,lay,slopes,helmet,strings,clock,on}=H,{roll}=k,paint=(ink,kind,draw)=>k.using({ink,kind},draw)
  const {climb}=wards(k,ground,m,{wall:'#9d8c72',tile:'#8a6e58',roof:TILE,metal:'#3f4a46',body:WHITE}),V=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  F.town(data,ground,(ring,x,z)=>within(ZONE,x,z),[10,95,60],{walls:['#e3d9c4','#d9c79c','#cfc4ae'],roofs:['#a05f48','#8f5846']})
  const win=[1.1,1.75,{bars:[2,3],e:.18}],low=[.95,1.15,{bars:[2,2],e:.15}],pale={bars:[2,3],rim:'#eee9dc',e:.07}
  const hood=(f,at,y,w=1.1,h=1.75)=>loose(TRIM,PLAIN,()=>{for(const u of at)block(f,u-w/2-.32,u+w/2+.32,y+h/2+.2,y+h/2+.36,.22)})
  /** The golden stucco around a window of the court: ears at the sides, an apron, and a hood that is pointed, round or flat. */
  const golden=(f,u,y,w,h,{top='peak',apron=.7,ear=.3}={})=>loose(OCHRE,PLAIN,()=>{
    const a=w/2+.08,b=y-h/2-.08,c=y+h/2+.08,P=(s,v,o=.07)=>V(f,u+s,v,o)
    for(const s of [-1,1]){const e=[[a,b],[a+ear*.7,b],[a+ear,b+h*.18],[a+ear*.62,b+h*.38],[a+ear*.62,b+h*.62],[a+ear*1.1,b+h*.82],[a+ear*.8,c],[a,c]].map(([q,v])=>P(s*q,v));k.polygon(s>0?e:e.reverse())}
    block(f,u-a-ear,u+a+ear,c,c+.16,.2);block(f,u-a-ear*.8,u+a+ear*.8,b-.14,b,.16)
    if(apron)k.polygon([[-a-ear*.4,b-.14],[-a*.8,b-.14-apron*.55],[-a*.3,b-.14-apron*.75],[0,b-.14-apron],[a*.3,b-.14-apron*.75],[a*.8,b-.14-apron*.55],[a+ear*.4,b-.14]].map(([q,v])=>P(q,v)))
    if(top==='peak'){k.polygon([P(-a-ear*.9,c+.16),P(a+ear*.9,c+.16),P(0,c+.75)]);k.beam(P(-a-ear*1.3,c+.24,.12),P(0,c+.86,.12),.26,.12);k.beam(P(0,c+.86,.12),P(a+ear*1.3,c+.24,.12),.26,.12)}
    if(top==='round'){const r=a+ear,q=Array.from({length:8},(_,i)=>{const t=i/7*Math.PI;return [Math.cos(t)*r,c+.16+Math.sin(t)*.5]});k.polygon(q.map(([s,v])=>P(s,v)));for(let i=1;i<8;i++)k.beam(P(q[i][0],q[i][1]+.05,.12),P(q[i-1][0],q[i-1][1]+.05,.12),.26,.1)}
  })
  const even=(l,n)=>Array.from({length:n},(_,i)=>l*(i+.5)/n)

  /* ---- The baroque wings ---- */
  k.using(story(['Court and baroque wings','Hof und Barockflügel'],['The long court got its golden stucco windows in the second half of the 17th century, when the Breda family rebuilt the castle in the early Baroque style. In the Fable Hall 77 fields of the wooden ceiling tell fables and proverbs.','Seine goldgelben Stuckfenster erhielt der lange Hof in der zweiten Hälfte des 17. Jahrhunderts, als die Familie Breda das Schloss frühbarock umbaute. Im Fabelsaal erzählen 77 Felder der hölzernen Decke Fabeln und Sprichwörter.']),()=>{
    const f=facesOf(WINGS),open=[]
    const out=[[0,11,[1,4,8]],[8,11,[2,6]],[7,10,[3]]];for(const [i,n] of out){const us=even(f[i].long,n);open.push(...ranks(f[i],[[15.6,us,...low],[12,us,...win],[8,us,...win]]));hood(f[i],us,12);hood(f[i],us,8)}
    open.push(...ranks(f[7],[[3.4,[8,20,32],.8,.9,{bars:null}]]),...ranks(f[1],[[15.6,[3,9],...low],[12,[3,9],...win],[8,[3,9],...win]]),...ranks(f[6],[[12,[13],...win],[8,[13],...win]]))
    for(const [i,n,doors] of [[2,10,[2,5]],[3,5,[2]],[4,9,[3,6]]]){
      const g=f[i],us=even(g.long,n);us.forEach((u,j)=>{
        const d=doors.includes(j),top=j%2?'round':'peak'
        open.push(...ranks(g,[[15.3,[u],.95,1.25,pale],[11.4,[u],1.15,2,pale],d?[6.45,[u],1.45,2.7,{bars:null,rim:'#d9d2c0',e:.06,back:'stone',deep:.22}]:[7.3,[u],1.15,1.9,pale]]))
        golden(g,u,15.3,.95,1.25,{top:'flat',apron:i===3?0:.4,ear:.24});golden(g,u,11.4,1.15,2,{top,apron:.75});golden(g,u,d?6.45:7.3,d?1.45:1.15,d?2.7:1.9,{top:d?'round':top==='round'?'peak':'round',apron:d?0:.4})
        // Oval lights under the upper windows of the north side.
        if(i===3){loose('#363e45',GLASS,()=>{plate(g,u-.36,u+.36,13.72,14.02,.05);plate(g,u-.15,u+.15,13.5,14.24,.06)});loose(OCHRE,PLAIN,()=>{for(let a=0;a<10;a++){const q=t=>V(g,u+Math.cos(t*.6283)*.5,13.87+Math.sin(t*.6283)*.5,.06);k.beam(q(a),q(a+1),.12,.12)}})}
        // Pilasters with a knob between the windows of the ground floor.
        if(j<n-1){const v=(u+us[j+1])/2;loose(OCHRE,PLAIN,()=>{block(g,v-.38,v+.38,4.9,8.1,.12);block(g,v-.52,v+.52,8.1,8.35,.24);block(g,v-.3,v+.3,8.35,8.75,.14);const [x,z]=g.at(v,.12);k.cone(x,z,.1,.22,8.75,8.95,7);k.cone(x,z,.22,.03,8.95,9.3,7)})}
      })
      loose(OCHRE,PLAIN,()=>{block(g,0,g.long,4.8,5.5,.07);block(g,0,g.long,16.6,17,.35,-.05,.12);block(g,0,g.long,16.25,16.4,.09)})
      const fir=even(g.long,n).filter((_,j)=>j%2===0);for(const u of fir){const [x,z]=g.at(u+1.1,1);if(roll()<.7){loose('#9a5f45',PLAIN,()=>k.cone(x,z,.28,.36,4.95,5.45,8));p.tree(x,z,{kind:'cypress',h:1.7,y:5.3,ink:'#3f5a34'})}}
    }
    paint(WHITE,PLASTER,()=>k.solid(WINGS,-10,17,{openings:open}));lay(slopes(WINGS,17,RIDGE).filter((_,i)=>i!==1&&i!==6),17,{over:.5,skirt:{ink:WHITE,kind:PLASTER}})
    loose('#cfc6b2',PLAIN,()=>{for(const i of [0,7,8])block(f[i],-.05,f[i].long+.05,16.5,16.9,.3,-.05,.1)})
    paint('#a3967f',RUBBLE,()=>{block(f[7],0,f[7].long,-12,1.6,.3,-.1,1.2);block(f[8],0,f[8].long,-12,3.4,.25,-.1,.9);block(f[0],0,f[0].long,-6,3.4,.2,-.1,.7)})
    for(const [i,u] of [[1,6.2],[6,8]])loose('#3a4146',GLASS,()=>{plate(f[i],u-.5,u+.5,18.6,19.9,.04)});for(const [i,u] of [[1,6.2],[6,8]])loose(TRIM,PLAIN,()=>{block(f[i],u-.7,u+.7,18.4,18.6,.12);block(f[i],u-.7,u+.7,19.9,20.05,.1);block(f[i],0,f[i].long,16.7,16.95,.14)})
    for(const [x,z] of [[-15.4,-9.6],[-16.6,6],[-20,-2],[9.6,-6],[11,9.4],[16.4,-10],[-6,-22],[17.6,6]])flue(x,z,19,25.6,1,x>0?6:2)
    // The round turret on the west side.
    const [x,z]=[-24.8,6.6];paint(WHITE,PLASTER,()=>k.solid(arc(x,z,1.9,0,360,20),-6,18.4));loose('#cfc6b2',PLAIN,()=>k.cone(x,z,1.95,2.15,18,18.4,20));helmet(x,z,[[[2.4,18.3],[2,19.2],[1.9,20.2],[1.1,21.2],[.35,21.9],[.1,22.8]]],{n:16,tip:1.8})
  })
  k.using({ink:'#a3967f',kind:RUBBLE},()=>{k.solid(NORTH,-12,4.9,{out:.5,top:['#7d8a55',EARTH]});k.solid(WEST,-14,4.3,{out:.5,top:['#7d8a55',EARTH]})})
  loose('#a3967f',RUBBLE,()=>{for(const [r,y] of [[NORTH,4.8],[WEST,4.2]])for(const g of facesOf(r.reduce((s,q,i)=>{const n=r[(i+1)%r.length];return s+q[0]*n[1]-n[0]*q[1]},0)>0?[...r].reverse():r))if(![0,g.long].some(u=>Math.abs(g.at(u)[1]+28.3)<.1&&g.long>16||Math.abs(g.at(u)[0]+24)<.5&&g.long>30))block(g,0,g.long,y,y+.95,.05,-.4)})

  /* ---- The old building and the keep ---- */
  k.using(story(['Old palace','Alter Palas'],['The front with several sides below the keep goes back to the castle of the Middle Ages. In the 13th century Havel of the Markvartic family built it with his wife Zdislava, who cared for the sick and was made a saint in 1995.','Die mehrseitige Front unter dem Bergfried geht auf die mittelalterliche Burg zurück. Im 13. Jahrhundert baute sie Havel aus der Familie der Markwartinger mit seiner Frau Zdislava, die Kranke pflegte und 1995 heiliggesprochen wurde.']),()=>{
    const f=facesOf(OLDER),sets=[[1,[1.8,5]],[2,[1.8,5.6,9.6]],[3,[1.8,6]]],open=[];for(const [i,us] of sets){open.push(...ranks(f[i],[[16.2,us,...low],[12.6,us,...win],[8.6,us,...win],[5,[us[0]],.4,.6,{bars:null,rim:null,back:'dark'}]]));hood(f[i],us,12.6);hood(f[i],us,8.6)}
    paint(WHITE,PLASTER,()=>k.solid(OLDER,-8,18,{openings:open}));lay(slopes(OLDER,18,[[-6.4,20.6,23.2],[.4,20.8,23.2]]),18,{over:.55});loose('#cfc6b2',PLAIN,()=>[1,2,3].forEach(i=>block(f[i],-.05,f[i].long+.05,17.4,17.85,.32,-.05,.1)))
    flue(-6.4,24.4,19,24.6,1,20);flue(4,23.2,19,25.4,1.1,20)
  })
  k.using(story(['Keep','Bergfried'],['The round keep was built in the 13th century. A gallery with stone balusters and a copper roof with two onions were added when the castle became a palace.','Der runde Bergfried entstand im 13. Jahrhundert. Die Galerie mit steinernen Balustern und das Kupferdach mit zwei Zwiebeln kamen hinzu, als die Burg zum Schloss wurde.']),()=>{
    const [x,z]=[-2.6,17.2],R=4.6;paint(OLD,PLASTER,()=>k.solid(arc(x,z,R,0,360,32),2,31.6,{openings:[[84.4,27],[219.4,25],[320.6,22],[28.1,19]].map(([b,y])=>[side(x,z,R,b,1).at(.5),y,'rect',.5,1.1,.6,'dark'])}))
    loose('#8c7a60',PLAIN,()=>{k.cone(x,z,R+.05,R+.45,31.1,31.65,32);k.cone(x,z,R+.45,R+.45,31.65,31.9,32);k.cone(x,z,R+.42,R+.42,32.85,33,32);for(let i=0;i<48;i++){const a=i*.1309;k.beam([x+Math.sin(a)*(R+.32),31.9,z-Math.cos(a)*(R+.32)],[x+Math.sin(a)*(R+.32),32.85,z-Math.cos(a)*(R+.32)],i%6?.13:.4,i%6?.13:.3)}})
    paint(WHITE,PLASTER,()=>k.solid(arc(x,z,3.9,0,360,24),31.7,34.4,{openings:[0,1,2,3,4,5].map(i=>[side(x,z,3.9,i*60+7.5,1).at(.5),32.5,'rect',.6,.9,.4,'dark'])}))
    helmet(x,z,[soft([[5.1,34.1],[3.9,35],[2.9,36]]),soft([[2.9,36],[3.5,36.8],[3.5,37.9],[2.7,39],[1.5,39.6]]),{r:1.3,y0:39.6,y1:41.8},soft([[1.6,41.8],[1.25,42.1],[1.75,42.8],[1.65,43.7],[.8,44.4],[.12,44.9]])],{n:24,tip:3})
    for(const b of [160,262,64])clock(side(x,z,R+.02,b,2),1,28.4,1)
  })
  k.using(story(['Portal wing','Flügel mit dem Portal'],['The way into the court leads through a great portal of sandstone, with the arms of the family of Breda above it.','In den Hof führt ein großes Portal aus Sandstein, darüber das Wappen der Familie Breda.']),()=>{
    const f=facesOf(ENTRY),g=f[2],c=g.long/2;paint(WHITE,PLASTER,()=>k.solid(ENTRY,-8,17.4,{openings:[...ranks(g,[[7,[c],2.7,4.1,{kind:'round',back:'door',bars:null,rim:null,deep:.6}],[15.6,[c-2,c+2],1.7,1.1,{kind:'round',bars:[4,2]}]]),...ranks(f[3],[[15,[2.6,6],...low],[11.4,[2.6,6],...win],[7.6,[2.6,6],...win]])]}))
    const a=[5.2,15.6,24],b=[...g.at(c-1),24];lay(slopes(ENTRY,17.4,[a,b]).filter((_,i)=>i!==2),17.4,{over:.5,skirt:{ink:WHITE,kind:PLASTER}});loose(TRIM,PLAIN,()=>block(g,-.05,g.long+.05,17,17.3,.22));F.glass(g,c-2.4,19.2,1,1,{blind:true,rim:TRIM});F.glass(g,c+1.2,19.2,1,1,{blind:true,rim:TRIM})
    loose('#3f4a46',PLAIN,()=>{const [x,z]=g.at(c-1);k.beam([x,24,z],[x,26.2,z],.09);for(const [y,w] of [[25.2,.45],[25.7,.3]])k.beam(V(g,c-1-w,y),V(g,c-1+w,y),.08)})
    // The portal: piers of rough blocks, an entablature and a pediment with balls.
    loose(SAND,ASHLAR,()=>{for(const s of [-1,1])for(let i=0;i<7;i++){const w=i%2?1.15:1.35;block(g,c+s*2.35-w/2,c+s*2.35+w/2,4.7+i*.72,5.36+i*.72,.5+(i%2?0:.08))}block(g,c-3.2,c+3.2,9.8,10.3,.7);block(g,c-1.7,c+1.7,9.1,9.8,.4);block(g,c-3.4,c+3.4,10.3,10.75,.95)})
    loose(SAND,PLAIN,()=>{m.arch(g,c,7.6,7.7,1.4,.42,.36,14);block(g,c-1.78,c-1.36,4.8,7.7,.36);block(g,c+1.36,c+1.78,4.8,7.7,.36);k.polygon([V(g,c-3.1,10.75,.6),V(g,c+3.1,10.75,.6),V(g,c,12.2,.6)]);for(const s of [-1,1])k.beam(V(g,c+s*3.6,10.85,.5),V(g,c,12.45,.5),1,.24);for(const s of [-1,1]){const [x,z]=g.at(c+s*2.2,.5);k.cone(x,z,.2,.36,11.7,12,8);k.cone(x,z,.36,.1,12,12.4,8)}block(g,c-.55,c+.55,10.9,11.8,.75)})
    // The bridge to the gate tower.
    const p0=g.at(c-1.8,-.2),p1=g.at(c+1.8,-.2),q1=g.at(c+1.8,4.8),q0=g.at(c-1.8,4.8);paint('#8f826e',RUBBLE,()=>k.solid([p0,q0,q1,p1],-10,4.9,{top:[GROUND,PAVING],openings:[[[(p1[0]+q1[0])/2,(p1[1]+q1[1])/2],-6,'round',3,8,1.2,'dark'],[[(p0[0]+q0[0])/2,(p0[1]+q0[1])/2],-6,'round',3,8,1.2,'dark']]}))
    loose('#a3967f',ASHLAR,()=>{for(const [r,s] of [[p0,q0],[q1,p1]]){const w=face(r,s);block(w,0,w.long,4.8,5.8,.02,-.35)}})
  })

  /* ---- Gate tower, outer gate and the walls of the way ---- */
  k.using(story(['Gate tower','Torturm'],['The square gate tower stands before the castle on the far side of the ditch. Its bulbous roof is covered with wooden shingles.','Der quadratische Torturm steht vor dem Schloss jenseits des Grabens. Seine Zwiebelhaube ist mit Holzschindeln gedeckt.']),()=>{
    const f=facesOf(TOWER),g=f[1],c=g.long/2,gate={kind:'round',back:'dark',deep:2.4,bars:null,rim:'#a3967f',e:.3};paint('#b3a48e',PLASTER,()=>k.solid(TOWER,-10,16,{out:.7,openings:[...ranks(g,[[7,[c],2.7,4,gate],[14.6,[c-2.5,c,c+2.5],.85,1.1,{bars:[2,2]}],[11.6,[c-2.4,c+2.4],1.15,1.8,{bars:[2,4]}]]),...ranks(f[3],[[7,[c],2.7,4,gate],[14.6,[c-2.4,c+2.4],.85,1.1,{bars:[2,2]}],[11.6,[c-2.4,c+2.4],1.15,1.8,{bars:[2,4]}]]),...[0,2].flatMap(i=>ranks(f[i],[[14.6,[2.4,6],.85,1.1,{bars:[2,2]}],[11.6,[4.2],1.15,1.8,{bars:[2,4]}]]))]}))
    hood(g,[c-2.4,c+2.4],11.6,1.15,1.8);loose('#8f826e',ASHLAR,()=>{for(const s of [-1,1])for(let i=0;i<6;i++)block(g,c+s*2.1-(i%2?.45:.6),c+s*2.1+(i%2?.45:.6),4.8+i*.7,5.44+i*.7,.55);for(let i=-3;i<=3;i++)block(g,c+i*.72-.33,c+i*.72+.33,9.05,10.1,.5);block(g,c-2.9,c+2.9,10.1,10.35,.6)})
    const [x,z]=TOWER.reduce((s,q)=>[s[0]+q[0]/4,s[1]+q[1]/4],[0,0]),i2=grow(TOWER,-1.7),turn=f[0].turn;lay([...TOWER.map((q,i)=>{const j=(i+1)%4;return [on(q,16),on(TOWER[j],16),on(i2[j],17.6),on(i2[i],17.6)]}),...slopes(i2,17.6,[[x,z,18.8]])],16,{ink:SHINGLE,over:.7})
    helmet(x,z,[[[2.6,17.4],[2.3,18.3]],soft([[2.3,18.3],[3.3,19.2],[3.4,20.2],[2.7,21.2],[1.6,21.8],[1.3,22]]),{r:1.15,y0:22,y1:24.2},soft([[1.6,24.2],[1.1,24.5],[1.5,25.1],[1.5,25.9],[.9,26.6],[.14,27.1]])],{ink:SHINGLE,dark:'#3f3733',n:8,turn,tip:3.2})
  })
  k.using(story(['Outer gate','Äußeres Tor'],['A gate of red sandstone with a round pediment and stone pine cones leads to the castle. The small house beside it was the gatekeeper’s.','Ein Tor aus rötlichem Sandstein mit rundem Giebel und steinernen Pinienzapfen führt zum Schloss. Das kleine Haus daneben gehörte dem Torwächter.']),()=>{
    const y=ground(26,59.5),f=face([21.8,59.4],[29.8,57.2]),l=f.long,c=5,half=(r,s)=>Array.from({length:11},(_,i)=>{const t=i/10*Math.PI;return [Math.cos(t)*r+c-l/2,s+Math.sin(t)*r]})
    paint('#a47f60',ASHLAR,()=>k.plate(f.frame(l/2,-.5),[[-l/2,y-2],[l/2,y-2],[l/2,y+5.4],[c-2.6-l/2,y+5.4],[-l/2,y+3.2]],[[[c-1.6-l/2,y],[c+1.6-l/2,y],...half(1.6,y+2.7)],[[.8-l/2,y],[1.9-l/2,y],[1.9-l/2,y+2.2],[.8-l/2,y+2.2]]],1))
    loose('#94735a',PLAIN,()=>{block(f,c-3,l+.4,y+5.4,y+5.8,.5,-1.5);m.arch(f,c+.1,y+5.8,y+5.8,1.9,.35,.45,12);k.polygon(Array.from({length:12},(_,i)=>V(f,c+.1+Math.cos(i/11*Math.PI)*1.95,y+5.8+Math.sin(i/11*Math.PI)*1.95,-.2)));m.arch(f,c,y+2.7,y+2.7,1.6,.35,.12,12);for(const u of [c-1.8,c+1.8])block(f,u-.2,u+.2,y,y+2.7,.12)
      for(const [u,b,r] of [[c-2.5,y+5.8,.42],[c+2.7,y+5.8,.42],[c+.1,y+8,.46]]){const [x,z]=f.at(u,-.4);block(f,u-.3,u+.3,b,b+.5,-.1,-.7);k.cone(x,z,.15,r,b+.5,b+.9,9);k.cone(x,z,r,r*.8,b+.9,b+1.3,9);k.cone(x,z,r*.8,.05,b+1.3,b+1.9,9)}block(f,c-.4,c+.6,y+6,y+7.3,.2)})
    loose('#3b2a24',WOOD,()=>{for(let i=0;i<9;i++){const u=c-1.45+i*.36;block(f,u,u+.1,y+2.8,y+2.7+Math.sqrt(Math.max(.1,2.4-(u-c)**2)),-.45,-.55)}block(f,c-1.6,c+1.6,y+2.66,y+2.8,-.42,-.58)})
    const b=ground(31,53),h=house(HOUSE,b-2,b+6.6,{1:[[b+4.6,[2,4.4],.9,1,{bars:[2,2],rim:'#e9e4d8',e:.08}],[b+1.6,[2.6],.9,1,{bars:[2,2],rim:'#e9e4d8',e:.08}]],0:[[b+4.6,[1.8,4.8],.9,1,{bars:[2,2],rim:'#e9e4d8',e:.08}],[b+1.4,[3],1.1,2.2,{back:'door',bars:null}]],2:[[b+4.6,[3.4],.9,1]]},{ink:'#cdbb95'});strings(HOUSE,[b+3],{ink:'#b8a784'})
    H.mansard(HOUSE,b+6.6,1.1,b+9.2,[...h[1].at(2.9,-2.4),b+10.8],[...h[1].at(2.9,-4.4),b+10.8],{ink:TILE,over:.4});F.glass(h[1].part(0,h[1].long,-.45),2.9,b+7.9,.9,1.1,{blind:true,rim:TRIM})
    for(const [r,o] of [[[[17.8,41.8],[22.4,58.8]],{}],[[[28.8,49.4],[24.9,38.2]],{}]])climb(r.map(q=>[...q,ground(...q)+1.1]),{thick:.6,merlons:false,...o})
    k.using({loose:true},()=>{climb([[21.8,59.4],[24.6,66],[26,80],[25,96]].map(q=>[...q,ground(...q)+1.2]),{thick:.6,merlons:false});climb([[45,93],[51,89],[40.6,65.6],[33,58]].map(q=>[...q,ground(...q)+1.2]),{thick:.6,merlons:false})})
  })

  k.using({ink:GROUND,kind:PAVING},()=>k.lid([...COURT].reverse(),4.98))
  for(const [x,z,h,ink] of [[-32,30,15,'#3f5a34'],[-20,34,16,'#4d6a36'],[34,72,14,'#53703a'],[40,82,15,'#6b3f45'],[36,88,13,'#5d7a3e'],[-22,-46,15,'#6b3f45']])p.tree(x,z,{kind:x===-32?'fir':'round',h,ink})
  for(const [x,z] of [[-10,32],[-4,34],[4,32],[-16,30],[20,48],[31,59],[36,62],[-12,-38],[0,-37],[-29,-6],[-29,2]])p.tree(x,z,{kind:'bush',h:1.2+roll(),ink:'#55703a'})
  for(const [x,z] of [[-6,4],[-3,-6],[1,2],[-8,-12],[2,9],[-5,10],[27,68],[25,54],[23,48]])p.person(x,z,roll()*360,{coat:['#8a5a4a','#4f6a86','#c0b49a','#5b6b50'][Math.floor(roll()*4)]})
}

export const castle=surveyed({
  id:'lemberk',office:'cz',survey:230,name:['Lemberk Castle','Schloss Lämberg'],place:['Jablonné v Podještědí, Czechia','Jablonné v Podještědí (Deutsch Gabel), Tschechien'],spot:[14.78791,50.77747],zero:350,seed:41,reach:110,farthest:1100,
  field:[0,10,260,260],shade:[0,10,115],fields:0,soil:{uGrass:'#64803f',uDry:'#83904f',uSoil:'#85785f',uRock:'#918b80',uTree:'#3f5a31'},sun:[200,44],air:['#7ea9d3','#dde6ea'],
  stages:[[2025,['Today','Heute'],['The castle has belonged to the Czech state since 1945 and is shown to visitors, with old kitchens, the Fable Hall and memories of Saint Zdislava.','Das Schloss gehört seit 1945 dem tschechischen Staat und wird Besuchern gezeigt, mit alter Küche, Fabelsaal und Erinnerungen an die heilige Zdislava.']]],
  home:[[4,13,14],158,24,135],mini:{view:[[2,12,10],158,26,210],foot:-8},
  sights:[
    [['Way to the castle','Weg zum Schloss'],[17,14,40],162,9,58],[['Court','Hof'],[-4,10.5,-18],177,5,29],[['Keep','Bergfried'],[-3,34,17],195,8,48],[['Golden windows','Goldgelbe Fenster'],[-11,10.5,-5],96,3,13.5],
    [['Portal and bridge','Portal und Brücke'],[14.5,9,31],206,9,27],[['From the south-west','Von Südwesten'],[-4,13,18],222,12,85],[['From the north','Von Norden'],[-3,8,-26],352,18,85],[['From above','Von oben'],[-2,10,2],182,58,130]],
  story:[
    ['Havel of the Markvartic family founded the castle in the 1240s. His wife Zdislava looked after the poor and the sick here and founded a hospital in nearby Jablonné. She was made a saint in 1995.','Havel aus der Familie der Markwartinger gründete die Burg in den 1240er Jahren. Seine Frau Zdislava sorgte hier für Arme und Kranke und stiftete im nahen Jablonné ein Spital. 1995 wurde sie heiliggesprochen.'],
    ['In the 16th century the castle was rebuilt in the Renaissance style. In the second half of the 17th century the Breda family gave it its early Baroque look, with stucco in the halls and around the windows of the court.','Im 16. Jahrhundert wurde die Burg im Stil der Renaissance umgebaut. In der zweiten Hälfte des 17. Jahrhunderts gab ihr die Familie Breda das frühbarocke Aussehen mit Stuck in den Sälen und um die Fenster des Hofes.'],
    ['Later the castle belonged to the Gallas and Clam-Gallas families. After the battle of Hochkirch in October 1758 wounded soldiers of both armies were brought here; a plaque at the gate remembers those who died.','Später gehörte das Schloss den Familien Gallas und Clam-Gallas. Nach der Schlacht bei Hochkirch im Oktober 1758 wurden Verwundete beider Heere hierher gebracht; eine Tafel am Tor erinnert an die Gestorbenen.']],
  themes:[['A',['Czechia','Tschechien']]],
  about:['Roofs, walls and the ground follow the official Czech surface and terrain models of half a metre. The windows of the court, the gate and the towers were placed after photographs; their sizes are estimated and the stucco is simplified. The outer fronts to the west, north and east stand in the woods and are known least. The model does not show the rooms.','Dächer, Mauern und Gelände folgen den amtlichen tschechischen Oberflächen- und Geländemodellen von einem halben Meter. Die Fenster des Hofes, Tor und Türme wurden nach Fotos gesetzt, ihre Maße sind geschätzt, der Stuck ist vereinfacht. Die Außenseiten nach Westen, Norden und Osten liegen im Wald und sind am wenigsten bekannt. Räume zeigt das Modell nicht.'],
  sources:[['National Heritage Institute: Lemberk Castle (in Czech)','https://www.zamek-lemberk.cz/cs/o-zamku']],
  look:{wall:['#d9cdb4',PLASTER],roof:['#93563f']},woods:[3000,.85],clear:(x,z)=>within(ZONE,x,z),land,more
})
