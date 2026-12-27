import {PAVED,surveyed} from './survey.js'
import {face,facesOf,mason} from './facade.js'
import {arc,ASHLAR,BRICK,CLOTH,frame,GLASS,PLAIN,PLASTER,RUBBLE,within,WOOD} from './kit.js'

// Drawn by hand: the plan, the ridges and the eaves after the official survey, the façades after photographs from all sides.
const STONE='#dddad1',TRIM='#d6d1c3',SAND='#ddd2b2',ROOF='#565c61',RED='#c98d74',BASE='#b7b4aa'
const story=(name,text)=>({item:{name,text}})
/** Everything but the neighbours, which the survey draws. */
// The two courts and the drive are paved, also where trees hide it from above.
const YARDS=[[[-34,4],[5,-13],[15.5,-14.5],[14.2,-1],[15.8,8.4],[8,6],[-1,9],[-27,19],[-29,17]],[[15,-17],[30,-26],[42,2],[40,8],[20,13],[16.6,8],[14.8,-1],[17.2,-8]]]
function build(k,ground,p,data){
  const {paved}=data.around||{};if(paved)for(let row=440;row<540;row++)for(let i=430;i<590;i++){const x=(i+.5)/2-250,z=(row+.5)/2-250;if(YARDS.some(r=>within(r,x,z)))paved[row*PAVED+i]=1}
  k.using({ink:STONE,kind:ASHLAR},()=>draw(k,ground))
}
function draw(k,ground){
  const m=mason(k,{stone:STONE,trim:TRIM,roof:ROOF}),{rows,lights,frieze,ledge,block,loose}=m
  const gold='#bd9048',wall=(ring,y0,y1,openings=[],o)=>k.solid(ring,y0,y1,{openings,...o})
  /** Bronze figures: a knight with a lance, a lion. */
  const knight=(x,y,z)=>loose('#4f5a56',PLAIN,()=>{k.solid(arc(x,z,.75,45,405,4),y-1.2,y,{});k.cone(x,z,.5,.34,y,y+1.3,9);k.cone(x,z,.34,.46,y+1.3,y+2.1,9);k.cone(x,z,.46,.12,y+2.1,y+2.35,9);k.cone(x,z,.2,.24,y+2.35,y+2.7,8);k.cone(x,z,.24,.02,y+2.7,y+3.05,8);k.beam([x-.62,y,z+.2],[x-.62,y+3.6,z+.2],.07);k.beam([x-.62,y+1.7,z+.2],[x-.2,y+1.95,z],.16);k.beam([x+.55,y+.3,z+.1],[x+.55,y+1.3,z+.1],.5,.12)})
  const lion=(x,y,z,a)=>loose('#5d655f',PLAIN,()=>{const f=frame(x,z,a);k.box(f,1.5,1.1,y-1,y);k.box(frame(...[x-f.ux*.2,z-f.uz*.2],a),1,.5,y,y+.85);k.cone(x+f.ux*.3,z+f.uz*.3,.36,.42,y,y+1.35,9);k.cone(x+f.ux*.45,z+f.uz*.45,.42,.18,y+1.2,y+1.9,9);k.beam([x-f.ux*.6,y+.5,z-f.uz*.6],[x-f.ux*.95,y+1.1,z-f.uz*.95],.1)})
  /** Iron anchors on a wall, like a lily. */
  const anchor=(f,u,y,s=1)=>loose('#35383a',PLAIN,()=>{const p=(a,b)=>{const [x,z]=f.at(u+a*s,.06);return [x,y+b*s,z]};k.beam(p(0,-.9),p(0,.7),.09);k.beam(p(-.5,.25),p(0,-.1),.08);k.beam(p(.5,.25),p(0,-.1),.08);k.beam(p(-.5,.25),p(-.4,.55),.08);k.beam(p(.5,.25),p(.4,.55),.08);k.beam(p(-.35,-.45),p(.35,-.45),.08)})
  /** Drain pipes. */
  const pipe=(f,u,y0,y1)=>loose('#474b4d',PLAIN,()=>block(f,u-.07,u+.07,y0,y1,.16))
  /** A balustrade in front of a wall or at the edge of a terrace. */
  const rail=(f,u0,u1,y,out,ink=TRIM)=>loose(ink,PLAIN,()=>{block(f,u0,u1,y+.92,y+1.1,out+.06,out-.24);block(f,u0,u1,y,y+.14,out+.03,out-.21);const n=Math.max(2,Math.round((u1-u0)/.36));for(let i=0;i<=n;i++){const [x,z]=f.at(u0+.1+(u1-u0-.2)*i/n,out-.09);i%6?k.cone(x,z,.08,.08,y+.14,y+.92,5):k.box(f.frame(u0+.12+(u1-u0-.24)*i/n,out-.09),.24,.26,y,y+1.02)}})
  /** Steps of blind arches that climb in a gable: u from its middle, y, wide, high. */
  const blind=(f,mid,list,ink=TRIM)=>loose(ink,PLAIN,()=>{for(const [u,y,w,h] of list)for(const s of u?[-1,1]:[1]){m.arch(f,mid+s*u,y,y+h-w/2,w/2,.13,.07,7)}})

  /* ---- The Palas ---- */
  const NW=[-87.5,26.1],SW=[-75.2,44.6],S1=[-57.4,32.9],S2=[-54.3,27.9],SE=[-28.6,17],NE=[-34.6,2.9],N1=[-61,12.2],N2=[-65.7,11]
  const west=face(NW,SW),southW=face(SW,S1),southE=face(S2,SE),east=face(SE,NE),north=face(NE,N1),northW=face(N2,NW)
  k.using(story(['Palas','Palas'],['The main building, topped out on 29 January 1880. The Throne Hall lies in the west behind the two-storey loggia, the Singers’ Hall above it takes the whole fourth floor of the east part.','Das Hauptgebäude, Richtfest am 29. Januar 1880. Der Thronsaal liegt im Westen hinter der zweistöckigen Loggia, der Sängersaal darüber nimmt das ganze vierte Obergeschoss des Ostteils ein.']),()=>{
    const three={n:3,w:.56,h:2.2,gap:.28},two={n:2,w:.62,h:2.1,gap:.3},one={n:1,w:.72,h:1.9,over:false}
    const openW=[
      ...rows(west,[[25.3,[4.6,11.1,17.6],{...three,h:2,over:false}],[19.8,[2.5,19.7],two],[14.2,[2.5,19.7],two],[9.3,[2.4,19.8],{...one,w:.8}],[9.2,[5.8,8.4,11,13.6,16.2],{...one,w:.7,h:1.7}],[4.6,[2.4,7,11.2],{...two,h:1.9}],[3,[14.6],{n:1,w:1.5,h:3.6}]]),
      ...rows(southW,[[25.3,[4.8,9.5],{...three,over:false}],[25.3,[15.2],{...two,over:false}],[25.3,[18.4],{...three,over:false}],[19.8,[4.8,9.5],three],[19.8,[15.2],two],[19.8,[18.4],{...three,over:'bare'}],[14.2,[4.8],three],[14.2,[15.2],two],[14.2,[18.4],three],[9.2,[4.8],three],[9.2,[15.2],two],[9.2,[18.4],three],[4.4,[11.2],{n:1,w:.95,h:2.3}],[4.6,[15.2],{...two,h:1.9}],[4.8,[18.5],{n:4,w:.5,h:1.8,gap:.12,kind:'rect',over:false}]]),
      ...rows(northW,[[25.3,[12],{...one,w:.9,h:2.2,over:true}],[25.3,[16],two],[25.3,[23],two],[19.8,[12],{...one,w:.9,h:2.2,over:true}],[19.8,[16],two],[19.8,[23],two],[14.2,[14.6,22],three],[9.2,[12.6,16.4,22.2],two],[4.4,[12.4,16.2],{...two,over:false}],[3.8,[21.8],one]])]
    loose(TRIM,PLAIN,()=>{for(const u of [11.2])for(const y of [14.2,9.2]){block(southW,u-.95,u+.95,y,y+2,.05);m.arch(southW,u,y,y+1.6,1,.18,.1)}})
    wall([NW,SW,S1,S2,N1,N2],-13,30.2,openW,{under:false})
    const openE=[
      ...rows(southE,[[25.6,[5.4,10.4,15.6,20.7],{...three,over:false,h:2.3}],[20.4,[4.2,7.5,10.9],two],[15.2,[2.4],three],[15.2,[7.5,10.9],two],[10.6,[4.2,7.5,10.9],one],[5.8,[4.2,10.9],{n:1,w:1.05,h:2.3}],[4.4,[7.5],{n:1,w:1.35,h:3.1,back:'door'}]]),
      ...rows(north,[[25.5,[21.6,15.4],{...three,n:4}],[20.4,[23.6,16.9],two],[20.4,[20.2],{n:1,w:1.05,h:2.7,back:'door'}],[15.2,[23.5,20.3,17],two],[10.4,[23.5,20.3,17],two],[5.8,[23.5,20.3,17],{...two,over:false}]]),
      ...rows(east,[[28.4,[6.3,9],{...two,h:1.9,w:.6}],[23.9,[7.65],{...three,w:.68,h:2.3}],[18.8,[4.1,11.2],{...three,w:.66}],[18.8,[7.65],{...two,w:.66}],[13.8,[4.1,11.2],{...three,w:.66}],[13.8,[7.65],{...two,w:.66}],[9.6,[3.2,4.8,10.4],{...one,h:1.7}],[9.6,[7.4],{...two,over:false,h:1.7}],[9.4,[13],{n:1,w:1.55,h:2.9,back:'door'}],[5,[3.3,8.6],{...two,h:1.7,over:false}],[3.9,[6],{n:1,w:1,h:2.2,over:false,back:'door'}]])]
    wall([S2,SE,NE,N1],-13,30.2,openE,{under:false})
    // Lines of stone around the floors, the frieze below the roof.
    loose(TRIM,PLAIN,()=>{
      for(const [f,a,b] of [[west,0,west.long],[southW,0,18],[northW,9.8,northW.long]]){ledge(f,a,b,19.4,.24,.14);ledge(f,a,b,8.1,.3,.2)}
      for(const [f,a,b] of [[southE,1.4,12.3],[north,14.8,25.6]]){ledge(f,a,b,20,.24,.14);ledge(f,a,b,9.5,.24,.14)}
      ledge(east,1.6,13.8,22.7,.3,.2);ledge(east,0,15.3,9,.24,.12);ledge(east,0,15.3,17.9,.16,.08);ledge(east,0,15.3,4.6,.3,.14)
    })
    for(const [f,a,b] of [[west,1.8,20.4],[southW,1.6,17.8],[northW,10,25],[southE,1.6,23.4],[north,2,8.6],[north,14.8,26]])frieze(f,a,b,29.7,{ink:SAND})
    for(const u of [13.3,17.1])pipe(southW,u,2,29.6)
    for(const [f,u] of [[southE,12.3],[southE,3.1],[north,14.9],[northW,10.6]])pipe(f,u,4.5,29.6)
    for(const u of [2.5,8.6])anchor(southW,u,18.4);for(const u of [2.4,19.8])anchor(west,u,18.4);for(const u of [18.6,24.6])anchor(northW,u,18.4)
    // Supports.
    for(const [f,u,w,top,low] of [[southW,8.9,1.1,13.4,2],[southW,.7,1.4,7.6,2.6],[west,.7,1.4,7.6,2.4],[west,21.5,1.4,7.6,2.4],[west,3.9,.9,5.4,1.5],[west,17.6,.9,5.6,1.5],[northW,14.4,1,5.6,1.8],[northW,18.8,1,11.6,2.3],[northW,25.8,1.4,19,3.2],[north,18.7,1.1,7.4,1.8],[north,22,1,4.6,1.6],[southE,5.9,.8,14.6,1],[southE,9.4,.7,8,.8]])m.buttress(f,u,w,-12,top,{out:.35,low})
    /* The west gable */
    const top=43.9,g=[-81.35,35.35]
    m.gable(west,30.2,top+.5,{openings:[],cope:TRIM});blind(west,11.1,[[0,38.3,2.6,3.2],[2.6,36,1.7,2.7],[4.9,33.8,1.6,2.4],[7.1,31.2,1.4,1.5]])
    lights(west,11.1,32.6,{n:3,w:.56,h:1.7,gap:.24,ink:SAND});loose('#4a5055',GLASS,()=>{for(const u of [-.8,0,.8])block(west,11.1+u-.27,11.1+u+.27,32.6,34,.03)})
    loose(SAND,PLAIN,()=>ledge(west,0,west.long,30.2,.4,.35))
    knight(g[0]+.4,top+2.1,g[1]-.3)
    const end=[-58.2,20]
    m.saddle(SW,NW,S1,[-64.5,10.2],g,end,30.3,top);k.polygon([[S1[0],30.3,S1[1]],[-63,30.3,11.3],[end[0],top,end[1]]])
    /* The east gable towards the court */
    m.gable(east,30.2,43,{cope:TRIM});blind(east,7.65,[[0,37.4,2.2,2.6],[2,35.6,1,2],[3.2,34.2,1,1.8],[4.4,32.9,1,1.6],[5.5,31.6,.9,1.4]])
    loose(TRIM,PLAIN,()=>m.arch(east,7.65,34.2,34.2,.46,.24,.1,16,0,360));loose('#3f464b',GLASS,()=>{const c=[];for(let i=0;i<14;i++){const a=i/14*6.2832,[x,z]=east.at(7.65+Math.cos(a)*.45,.03);c.push([x,34.2+Math.sin(a)*.45,z])}k.polygon(c)})
    lights(east,7.65,24,{n:3,w:.68,h:2.3,gap:.28,over:'high'})
    lion(-31.9,44.1,10.1,113)
    m.saddle(NE,SE,[-65,13.7],[-60,30.3],[-31.6,9.95],[-62,21.7],30.3,42.3)
    // Balcony on the court side.
    loose(TRIM,PLAIN,()=>{block(east,4.6,10.7,22.5,22.9,1.5);for(let i=0;i<5;i++){const u=5.1+i*1.27;block(east,u-.17,u+.17,21.2,22.5,1.25,-.1,.15)}});rail(east,4.6,10.7,22.9,1.45)
    /* The frescoes: Saint George with the dragon, the Virgin as patroness of Bavaria */
    const paint=(u,y,list)=>{for(const [ink,pts] of list)loose(ink,PLASTER,()=>{const o=.02+list.findIndex(l=>l[1]===pts)*.006;k.polygon(pts.map(([a,b])=>{const [x,z]=east.at(u+a,o);return [x,y+b,z]}))})}
    const oval=(x,y,a,b,n=9)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*a,y+Math.sin(i/n*6.2832)*b])
    paint(4.1,27,[['#b59a80',[[-1.1,-2.6],[.9,-2.7],[1.35,-1.4],[1,.1],[1.3,1.3],[.6,2.6],[-.4,2.5],[-1.3,1.2],[-1,-.5]]],['#7f8f78',[[-1,-2.4],[.2,-2.5],[1,-2],[.5,-1.4],[-.6,-1.5]]],['#d9d0bf',[[-.9,-1.3],[-.3,-1.1],[.5,-1.4],[.8,-.2],[1.05,.5],[.6,.8],[-.6,.3]]],['#a5766a',[[-1,.1],[-.2,.5],[-.3,1.7],[-.9,1.3]]],['#8e9298',[[-.3,.2],[.4,.4],[.35,1.4],[-.25,1.4]]],['#cdb27e',oval(.05,1.75,.36,.36)],['#c9a99a',oval(.05,1.7,.2,.24)],['#6f5648',[[-.85,-2.1],[-.72,-2.1],[1,1.5],[.88,1.55]]]])
    paint(11.3,27,[['#b59a80',[[-.9,-2.7],[.9,-2.7],[1.2,-1],[.9,1.2],[.4,2.7],[-.4,2.7],[-.9,1.2],[-1.2,-1]]],['#7486a3',[[-.75,-2.2],[.75,-2.2],[.85,-.4],[.42,1.2],[-.42,1.2],[-.85,-.4]]],['#b17a70',[[-.35,-2.1],[.35,-2.1],[.3,.6],[-.3,.6]]],['#cdb27e',oval(0,1.45,.42,.42)],['#d3b5a4',oval(0,1.4,.2,.26)],['#c9a45e',[[-.24,1.72],[.24,1.72],[.32,2.1],[0,1.95],[-.32,2.1]]],['#d3b5a4',oval(.3,.35,.16,.26,7)]])
    /* The loggia of the Throne Hall */
    k.using({ink:SAND,...story(['Loggia of the Throne Hall','Loggia des Thronsaals'],['Two storeys of round arches in yellow sandstone on heavy corbels, looking to the Alpsee.','Zwei Geschosse mit Rundbogen aus gelbem Sandstein auf schweren Konsolen, mit Blick zum Alpsee.'])},()=>{
      const a=4.7,b=17.5,o=2.3,L=face(west.at(a,o),west.at(b,o)),n=5,e=(b-a-1)/n
      loose(SAND,PLAIN,()=>{
        for(const [y0,y1,x] of [[14.9,15.3,.25],[13.6,14.9,0],[19.6,20,.2],[25.6,26,.25]])block(west,a-x,b+x,y0,y1,o+x)
        for(let i=0;i<=n;i++){const u=a+.5+i*e;for(let j=0;j<4;j++)block(west,u-.32,u+.32,9.7+j*.98,10.7+j*.98,.3+j*.62,-.1,.15+j*.6);if(i<n)m.arch(face(west.at(a,1.9),west.at(b,1.9)),i*e+.5+e/2,12.2,12.4,e/2-.36,.34,.12)}
        ledge(L,0,L.long,24.9,.18,.08);frieze(L,.3,L.long-.3,25.3,{ink:SAND,every:.55,drop:.4,out:.06,top:.2})
      })
      for(const [y0,y1,pair] of [[15.3,19.6,true],[20,25.6,false]]){
        const h=y0+1.05,s=y0+2.75,r=e/2-.22,hole=c=>{const q=[[c-r,h],[c+r,h]];for(let i=0;i<=8;i++){const t=i/8*Math.PI;q.push([c+Math.cos(t)*r,s+Math.sin(t)*r])}return q}
        k.plate(L.frame(L.long/2,-.2),[[-L.long/2,y0],[L.long/2,y0],[L.long/2,y1],[-L.long/2,y1]],Array.from({length:n},(_,i)=>hole(.5+e*(i+.5)-L.long/2)),.36)
        for(const [p,q] of [[west.at(a,-.05),west.at(a,o)],[west.at(b,o),west.at(b,-.05)]]){const f=face(p,q);k.plate(f.frame(f.long/2,-.18),[[-f.long/2,y0],[f.long/2,y0],[f.long/2,y1],[-f.long/2,y1]],[hole(0).map(([x,y])=>[x*.62,y])],.36)}
        loose('#e6dcc0',PLAIN,()=>{for(let i=0;i<=n;i++)for(const d of pair&&i&&i<n?[-.17,.17]:[0])k.column(...L.at(.5+i*e+d,-.02),.11,h,s,{n:7});block(L,.2,L.long-.2,h-.12,h,.1)})
        loose('#8d7a5a',PLASTER,()=>block(west,a+.2,b-.2,y0,y1,.03));loose('#3b4146',GLASS,()=>{for(let i=0;i<n;i++)block(west,a+.5+e*(i+.5)-.6,a+.5+e*(i+.5)+.6,y0+.1,y0+3,.06)})
      }
    })
    k.using({ink:ROOF,kind:PLAIN},()=>{const p=(u,o,y)=>{const [x,z]=west.at(u,o);return [x,y,z]};k.quad(p(4.4,2.7,25.95),p(17.8,2.7,25.95),p(16.4,0,27.35),p(5.8,0,27.35));k.tri(p(4.4,0,25.95),p(4.4,2.7,25.95),p(5.8,0,27.35),[[0,0],[2.7,0],[0,2]]);k.tri(p(17.8,2.7,25.95),p(17.8,0,25.95),p(16.4,0,27.35),[[0,0],[2.7,0],[2.7,2]])})
    /* The shallow bay with a balcony in the south */
    {
      const o=1,q=[southE.at(12.4,-.5),southE.at(12.4,o),southE.at(24.7,o),southE.at(24.7,-.5)],f=face(q[1],q[2]),u=c=>c-12.4
      wall(q,-4,24.2,rows(f,[[20.4,[u(15.8)],{n:2,w:.78,h:2.8}],[20.4,[u(22.9)],two],[15.2,[u(17.4)],{n:4,w:.62,h:2.2,gap:.14,kind:'rect',over:false}],[15.2,[u(22.9)],two],[10.6,[u(15.8),u(19.3),u(22.9)],two],[5.8,[u(15.8),u(19.3),u(22.9)],{n:1,w:1,h:2.3}]]))
      loose(TRIM,PLAIN,()=>{ledge(f,0,f.long,20,.24,.14);ledge(f,0,f.long,9.5,.24,.14)});ledge(f,0,f.long,24,.3,.3)
      k.using({ink:ROOF,kind:PLAIN},()=>{const p=(a,b,y)=>{const [x,z]=southE.at(a,b);return [x,y,z]};k.quad(p(12,1.5,24.3),p(25,1.5,24.3),p(24.4,0,25.4),p(12.8,0,25.4));k.tri(p(12,0,24.3),p(12,1.5,24.3),p(12.8,0,25.4),[[0,0],[1,0],[1,1]]);k.tri(p(25,1.5,24.3),p(25,0,24.3),p(24.4,0,25.4),[[0,0],[1,0],[1,1]])})
      loose(SAND,PLAIN,()=>{block(f,u(14),u(18),19.7,20,1.3);for(const c of [14.4,15.3,16.3,17.4])block(f,u(c)-.16,u(c)+.16,18.6,19.7,1.1,-.1,.1)});rail(f,u(14),u(18),20,1.25,SAND)
      const [ox,oz]=f.at(u(19.6),.25),ring=arc(ox,oz,1.5,southE.turn+90+22.5,southE.turn+450+22.5,8)
      k.using({ink:SAND},()=>{k.cone(ox,oz,.3,1.5,18.3,20,8);wall(ring,20,24,[[f.at(u(19.6),2),20.9,'round',.6,2.2,.3,'pane'],[f.at(u(18.4),1.4),20.9,'round',.6,2.2,.3,'pane'],[f.at(u(20.8),1.4),20.9,'round',.6,2.2,.3,'pane']])});m.spire(ox,oz,1.55,24,26,{n:8,turn:southE.turn+90+22.5})
    }
    /* Terrace below the south side */
    loose(TRIM,PLAIN,()=>{const f=face([-53.2,30.6],[-30.4,21.1]);k.using({ink:STONE,kind:ASHLAR},()=>wall([[-53.8,28],f.at(0),f.at(f.long),[-29.6,18.6]],1.2,4.4));block(f,0,f.long,3.9,4.4,.4);for(let i=0;i<9;i++)block(f,13.6+i*1.2,14+i*1.2,2.5,3.9,.35,-.1,.05);rail(f,0,f.long,4.4,.35)})
    /* Dormers and chimneys */
    const up=(f,u,y,ridge,half,more)=>{const back=(y-30.2)/(ridge-30.2)*half;m.dormer(...f.at(u,-back+.35),f.turn+90,y,{ink:gold,...more})}
    for(const [f,list] of [[southW,[4.8,9.7,14.6]],[northW,[14.4,19,23.4]]])for(const u of list)up(f,u,33.6,43.9,11,{w:.85,h:1});for(const [f,list] of [[southW,[2.6,6.4,15.6]],[northW,[16.6,20.8]]])for(const u of list)up(f,u,37.3,43.9,11,{w:.62,h:.6})
    for(const [f,list] of [[southE,[6.9,12.2,16.6,21.4]],[north,[5,12.4,17,21.9]]])for(const u of list)up(f,u,33.6,42.3,7.6,{w:.8,h:.95})
    for(const [f,u,flues] of [[southW,7.3,4],[southE,7.8,3],[southE,12.6,2],[southE,21.6,3],[northW,18.6,4],[north,2.7,3],[north,9,3],[north,14.2,3],[north,18.8,3],[north,23.7,2]]){const [x,z]=f.at(u,-1);m.chimney(x,z,f.turn,30.2,37.8,{l:1.9,w:1.35,flues,ink:SAND,box:.6});loose(SAND,PLAIN,()=>{for(let j=0;j<3;j++)block(f,u-.3-j*.32,u+.3+j*.32,28.6+j*.5,29.1+j*.5,.1+j*.1)})}
    /* Turrets at the corners */
    for(const [x,z] of [NW,SW]){const f=facesOf(arc(x,z,1.3,west.turn+45,west.turn-315,4));m.turret(x,z,1.45,[27,29.6,33.6,38.4],{n:4,ink:SAND,turn:west.turn+45,crenel:false,rings:[30.4],openings:f.map(q=>[q.at(q.long/2),31,'round',.6,1.6,.3,'dark'])});loose(SAND,PLAIN,()=>k.solid(arc(x,z,1.85,west.turn+45,west.turn+405,4),29.3,29.7))}
    for(const [x,z] of [SE,NE]){const f=[60,105,150,15,-30].map(a=>a+east.turn-105+45);m.turret(x,z,1.62,[15.6,18.8,31,39],{n:8,ink:SAND,turn:22.5+east.turn,rings:[23.2,25],openings:[19.6,25.8].flatMap(y=>f.map(a=>[a,y,'round',.66,2.3,.3,'pane']))})}
    /* The bay with a stair in the north, the glazed link beside it */
    {
      const q=[[-49.4,9.6],[-43.3,7.2],[-46.1,.2],[-52.2,2.6]],n=face(q[2],q[3]),e=face(q[1],q[2]),w=face(q[3],q[0])
      wall(q,-13,30.6,[...rows(n,[[24.4,[3.2],{n:1,w:1.15,h:2.4}],[18.8,[3.2],two],[13.2,[3.2],{...one,h:1.6}],[7,[3.2],one],[2.4,[3.2],one]]),...rows(w,[[12.6,[3.6],one],[5,[3.6],one]]),...rows(e,[[25.6,[4.6],one]])]);loose(TRIM,PLAIN,()=>{for(const f of [n,e,w])for(const [y,h] of [[18,.24],[9.5,.24],[23.6,.2]])ledge(f,0,f.long,y,h,.14);block(n,1.7,4.7,27.2,27.7,.4)});for(const f of [n,e,w])frieze(f,0,f.long,30.2,{ink:SAND})
      for(const u of [.6,5.9])m.buttress(n,u,1.1,-13,8.6,{out:.3,low:2})
      const c=[-47.75,4.9],b=[...q].map(p=>[p[0]+(p[0]-c[0])*.08,p[1]+(p[1]-c[1])*.08]),t=[-47,6.6],i=b.map(p=>[t[0]+(p[0]-t[0])*.5,t[1]+(p[1]-t[1])*.5])
      k.using({ink:ROOF,kind:PLAIN},()=>{for(let j=0;j<4;j++){const h=(j+1)%4,P=([x,z],y)=>[x,y,z];k.quad(P(b[j],30.7),P(b[h],30.7),P(i[h],33.9),P(i[j],33.9));k.tri(P(i[j],33.9),P(i[h],33.9),P(t,37.8),[[0,0],[2,0],[1,4]])}});m.finial(t[0],37.7,t[1],1.4)
      const l=[[-45.4,2],[-43.3,7.2],[-34.8,3.6],[-37.6,-3.2],[-43,-1]],nf=face(l[3],l[4]);wall(l,-10,18.4,rows(nf,[[13.4,[1.5,4.2],two],[8.8,[1.5,4.2],two],[4,[1.5,4.2],{...two,over:false}]]))
      loose('#6d7d86',GLASS,()=>wall(l,18.4,21.6));loose(TRIM,PLAIN,()=>{for(const f of facesOf(l).filter(f=>f.long>3))for(let u=0;u<=f.long;u+=1.1)block(f,u-.09,u+.09,18.4,21.7,.08);ledge(nf,0,nf.long,18.2,.3,.16)})
      k.using({ink:ROOF,kind:PLAIN},()=>wall([[-45.6,1.8],[-43.3,7.4],[-34.4,3.8],[-37.4,-3.7],[-43.2,-1.4]],21.6,21.9));m.saddle([-37.4,-3.7],[-34.4,3.8],[-43.4,-1.3],[-41,6.4],[-36.4,-1],[-42.4,1.6],21.8,24)
    }
    // The small stair tower beside the main one, the balcony of the north side.
    wall([[-60.4,13.6],[-59.9,10.8],[-62.6,8],[-66.4,9.6],[-65,13]],-13,29.6,[[[-61.2,9.4],24,'round',.7,1.9,.4,'pane'],[[-61.2,9.4],18.6,'round',.7,1.9,.4,'pane'],[[-61.2,9.4],13,'round',.7,1.7,.4,'pane'],[[-61.2,9.4],7,'round',.7,1.7,.4,'pane'],[[-64.4,8.7],21.5,'round',.7,1.7,.4,'pane'],[[-64.4,8.7],10,'round',.7,1.7,.4,'pane']]);k.using({ink:ROOF,kind:PLAIN},()=>wall([[-60,14],[-59.4,10.6],[-62.4,7.5],[-66.8,9.4],[-65,13.4]],29.6,29.9))
    loose(TRIM,PLAIN,()=>{block(north,18.4,22,19.9,20.3,1.3);for(const u of [18.8,20.2,21.6])block(north,u-.17,u+.17,18.6,19.9,1.1,-.1,.1)});rail(north,18.4,22,20.3,1.25)
    /* The round stair tower in the south */
    {
      const x=-56,z=30.6,r=3.2,hole=y=>[[205,y,'round',.66,1.7,.4,'pane']]
      wall(arc(x,z,r,0,360,32),-13,34.4,[...hole(30.6),...hole(26.8),[205,20.7,'round',1,2,.4,'pane'],...hole(15.4),...hole(10.4),...hole(5.4),[115,27.6,'round',.66,1.7,.4,'pane']],{under:false});loose(TRIM,PLAIN,()=>{for(const y of [19.9,8.1])k.band(arc(x,z,r,0,360,32),0,99,-.05,.16,y,y+.3)})
      k.corbels(arc(x,z,r,0,360,32),33,{out:.7,every:.85,high:1.2,wide:.3});k.solid(arc(x,z,r+.85,0,360,32),34.2,34.5);const f=facesOf(arc(x,z,r+.8,360,0,16));for(const q of f)rail(q,0,q.long,34.5,0)
      wall(arc(x,z,2.75,0,360,32),34.4,41.6,Array.from({length:8},(_,i)=>[i*45+25,35.4,'round',.72,1.9,.35,i%2?'stone':'pane']));loose(TRIM,PLAIN,()=>{for(let i=0;i<8;i++){const a=(i*45+25)*Math.PI/180,c=[x+Math.sin(a)*2.72,z-Math.cos(a)*2.72],d=[-Math.cos(a),-Math.sin(a)],q=face([c[0]-d[0],c[1]-d[1]],[c[0]+d[0],c[1]+d[1]]);m.arch(q,1,35.4,37.3,.78,.22,.16)}k.band(arc(x,z,2.75,0,360,32),0,99,-.05,.14,38.6,38.85)})
      m.crown(x,z,2.75,42.2,{out:.45,drop:1.3,breast:.35,high:.7,merlon:.8,gap:.45});m.spire(x,z,2.75,42.5,53,{lip:.02});for(const a of [25,115,205,295]){const b=a*Math.PI/180;m.dormer(x+Math.sin(b)*2.15,z-Math.cos(b)*2.15,a,45.5,{w:.62,h:.9,deep:1.5,ink:ROOF,kind:PLAIN})}
    }
  })
  /* ---- The main tower ---- */
  k.using(story(['Main tower','Hauptturm'],['The stair tower on the north side, the highest of the castle.','Der Treppenturm an der Nordseite, der höchste des Schlosses.']),()=>{
    const x=-70.4,z=12.8,oct=(r)=>arc(x,z,r,-7.5+22.5-15,-7.5+382.5-15,8),a0=oct(4.55),a1=oct(4.3),fs=facesOf([...a0].reverse()).filter(f=>f.n[1]<.4),front=fs.sort((p,q)=>p.n[1]-q.n[1]),two={n:2,w:.62,h:2,gap:.3},open=[]
    for(const f of front.slice(0,3))open.push(...rows(f,[[8,[f.long/2],{n:1,w:.7,h:1.8,over:false}],[14.6,[f.long/2],{n:1,w:.7,h:1.8,over:false}]]))
    open.push(...rows(front[0],[[24,[front[0].long/2],two]]),...rows(front[1],[[20.8,[front[1].long/2],{n:1,w:.7,h:1.8,over:false}]]))
    wall(a0,-14,36,open,{under:false});loose(TRIM,PLAIN,()=>{for(const [y,h] of [[19.4,.3],[8.1,.3]])k.band(a0,0,99,-.05,.18,y,y+h)});for(const f of front)frieze(f,0,f.long,35.7,{ink:TRIM,every:.6})
    for(const f of front.slice(0,3)){m.buttress(f,.3,.9,-14,8.4,{out:.4,low:2});}
    wall(a1,36,44.4,front.map(f=>[Math.atan2(f.n[0],-f.n[1])*57.2958,39.2,'round',.75,1.8,.45,'dark']))
    k.corbels(a1,42.2,{out:.85,high:2,wide:.42,every:.86});const big=oct(5.35);k.solid(big,44.1,44.6);k.band(big,0,99,-.36,0,44.6,45.8);loose(TRIM,PLAIN,()=>{k.band(big,0,99,-.42,.1,45.7,45.95);k.band(big,0,99,-.02,.09,44.5,44.75)})
    for(const f of facesOf([...big].reverse()))loose(TRIM,PLAIN,()=>{const n=7,p=(u,y)=>{const [a,b]=f.at(u,.05);return [a,y,b]};for(let i=0;i<n;i++){const c=(i+.5)*f.long/n;k.beam(p(c-.25,44.8),p(c,45.6),.08);k.beam(p(c+.25,44.8),p(c,45.6),.08)}})
    wall(arc(x,z,3.3,0,360,32),44.4,55,[...[20,110,200,290].map(a=>[a,45.1,'round',1,2.1,.5,'dark']),...[65,155,245,335].map(a=>[a,49.2,'round',1,1,.4,'dark'])]);loose(TRIM,PLAIN,()=>{for(const b of [65,155,245,335]){const a=b*Math.PI/180,c=[x+Math.sin(a)*3.28,z-Math.cos(a)*3.28],d=[-Math.cos(a),-Math.sin(a)];m.arch(face([c[0]-d[0],c[1]-d[1]],[c[0]+d[0],c[1]+d[1]]),1,49.7,49.7,.5,.24,.12,16,0,360)}})
    m.crown(x,z,3.3,55.4,{out:.95,drop:2.4,breast:.5,high:.75,merlon:.9,gap:.42});loose(TRIM,PLAIN,()=>k.band(arc(x,z,4.25,0,360,32),0,99,-.02,.1,56,56.15))
    wall(arc(x,z,3.15,0,360,32),55.5,60,Array.from({length:9},(_,i)=>[i*40+10,57,'round',.66,1.5,.4,'dark']));m.spire(x,z,3.3,60,72.5,{lip:.3});for(const a of [20,110,200,290]){const b=a*Math.PI/180;m.dormer(x+Math.sin(b)*2.5,z-Math.cos(b)*2.5,a,63,{w:.8,h:.95,deep:1.7,ink:'#b0703a'})}
    // The small turret and the chimney at its top.
    const [tx,tz]=[x+2.6,z+2.3];wall(arc(tx,tz,1.05,0,360,16),55.5,63.5,[[60,60.8,'round',.5,1.3,.3,'dark'],[240,60.8,'round',.5,1.3,.3,'dark']]);m.spire(tx,tz,1.05,63.5,68,{n:16,seams:false});loose(TRIM,PLAIN,()=>k.cone(x+.6,z+3.1,.3,.26,58,66,8))
    // Saint George on the tower wall.
    const f=front[1],[sx,sz]=f.at(f.long/2,.25);loose('#e8e6df',PLAIN,()=>{const g=(u,y,o)=>{const [a,b]=f.at(f.long/2+u,o);return [a,y,b]};k.beam(g(-.9,24.8,.3),g(.8,25.3,.3),.5,.8);k.beam(g(.8,25.4,.35),g(1.2,26.3,.35),.36,.4);k.cone(sx,sz,.3,.16,25.4,26.6,8);k.cone(sx,sz,.17,.05,26.6,27,8);for(const u of [-.8,-.3,.5,.9])k.beam(g(u,24.7,.3),g(u+.15,23.4,.3),.16);k.beam(g(.6,26.2,.6),g(-.6,23.2,.5),.07);block(f,f.long/2-1.3,f.long/2+1.3,22.9,23.3,.55)})
  })
  // A statue at the north-west corner, over the line of stone.
  loose('#e4e1d8',PLAIN,()=>{const [x,z]=[-88,26];k.cone(x,z,.15,.6,18.6,19.7,8);k.cone(x,z,.36,.26,19.7,21.4,8);k.cone(x,z,.16,.14,21.4,21.8,7);k.cone(x,z,.55,.05,22.3,23.1,8)})

  /* ---- The Knights' House in the north of the court ---- */
  k.using(story(['Knights’ House','Ritterhaus'],['Its long arcade joins the Square Tower to the Palas. The rooms were meant for the men of the court.','Sein langer Bogengang verbindet den Viereckturm mit dem Palas. Die Räume waren für die Herren des Hofes gedacht.']),()=>{
    const court=face([-31.5,1.6],[5.4,-13.3]),P=(u,o)=>court.at(u,o),two={n:2,w:.62,h:1.95,gap:.26,over:'high'},bays=17,e=court.long/bays,ring=(u0,u1,o0,o1)=>[P(u0,o0),P(u1,o0),P(u1,o1),P(u0,o1)]
    const main=ring(7.02,23.4,0,-14),parts=[[0,7.02,-9.8,14.9],[7.02,23.4,-14,18.2],[23.4,28.1,-10,17.8],[28.1,41,-4.4,14.2]],arcade=[]
    for(let i=0;i<bays;i++){const u=(i+.5)*e;arcade.push([u,lights(court,u,10.2,{...two,over:'high'})]);if(i>5)arcade.push([u,i===7?lights(court,u,4.2,{n:1,w:1.15,h:2.7,back:'door'}):lights(court,u,5.7,{n:1,w:.8,h:2.1})])}
    const upper=[...[11.2,15.2,19.2].map(u=>[u,lights(court,u,15.3,{n:2,w:.62,h:2.1,gap:.26,over:'high'})]),[25.7,lights(court,25.7,14.9,{n:1,w:.95,h:2,over:true})]]
    parts.forEach(([u0,u1,o,y],i)=>{
      const mine=[...arcade,...upper].filter(([u])=>u>u0&&u<u1).flatMap(([,a])=>a),n=face(P(u1,o),P(u0,o)),L=n.long
      const back=i===1?[[14.4,[3.4,7.8,12.2],{n:2,w:.6,h:1.7,gap:.25}],[9.4,[3.4,12.2],{n:1,w:.7,h:1.8}],[9.2,[7.8],{n:3,w:.7,h:2.3}],[3.8,[2,4.6,11,13.6],{n:1,w:.6,h:1.6,over:false}],[-1.2,[3.4,7.8,12.2],{n:1,w:.6,h:1.4,over:false}]]:i===0?[[9.8,[2,5.2],{n:2,w:.6,h:1.7,gap:.25}],[4.6,[2,5.2],{n:2,w:.55,h:1.5,gap:.25}],[-.6,[3.6],{n:1,w:.6,h:1.3,over:false}]]:i===3?[[10,[3,8.6],{n:1,w:.7,h:1.8}],[4.4,[5.8],{n:1,w:.6,h:1.6,over:false}]]:[]
      wall(ring(u0,u1,0,o),-13,y,[...mine,...rows(n,back)],{under:false})
      loose(TRIM,PLAIN,()=>{if(i!==2){ledge(n,0,L,13.6,.24,.14);ledge(n,0,L,8.2,.24,.14)}ledge(court,u0,u1,13.7,.42,.2);ledge(court,u0,u1,9.1,.26,.18);ledge(court,u0,u1,4.7,.2,.1)})
    })
    loose(TRIM,PLAIN,()=>{for(let i=0;i<=bays;i++){const u=Math.max(.2,Math.min(39.6,i*e));block(court,u-.17,u+.17,9.4,13.7,.12);block(court,u-.13,u+.13,8.3,9.1,.16,-.1,.04);if(i>5)m.buttress(court,u,.55,3.8,6.9,{out:.3,low:.75,cap:.3});if(i%2)block(court,u-.35,u+.35,14.1,14.5,.2,-.2)}for(const u of [9.2,13.2,17.2,21.2])block(court,u-.17,u+.17,14.1,18,.12)})
    // Gables to both sides, the ridge between them.
    const g0=court.part(7.02,23.4),g1=face(P(23.4,-14),P(7.02,-14))
    for(const g of [g0,g1]){m.gable(g,18.2,24.9);blind(g,8.2,[[0,20.6,1.4,2.7],[1.3,20,.9,2.2],[2.5,19.6,.9,1.8],[3.7,19.1,.9,1.5],[4.9,18.6,.9,1.2]]);loose(TRIM,PLAIN,()=>ledge(g,0,g.long,17.9,.34,.2))}
    loose('#3f464b',GLASS,()=>block(g0,7.9,8.5,19.9,21.4,.04))
    m.saddle(P(23.4,0),P(7.02,0),P(23.4,-14),P(7.02,-14),P(15.2,0),P(15.2,-14),18.2,24.4)
    m.saddle(P(41,0),P(41,-4.4),P(28.1,0),P(28.1,-4.4),P(41,-2.6),P(28.1,-2.6),14.2,15.4)
    m.saddle(P(7.02,0),P(7.02,-9.8),P(0,0),P(0,-9.8),P(7.02,-4.8),P(1.5,-4.8),14.9,17.6)
    k.parapet(ring(23.4,28.1,0,-10),17.8,{thick:.3,breast:.35,high:.4,merlon:.55,gap:.35,loops:false});k.parapet(ring(0,7.02,0,-9.8),14.8,{thick:.3,breast:.35,high:.4,merlon:.6,gap:.4,loops:false,gaps:[[17,24.3]]})
    k.using({ink:ROOF,kind:PLAIN},()=>k.solid(ring(23.8,27.7,-.4,-9.6),17.8,18.05))
    loose(TRIM,PLAIN,()=>{for(const u of [7.02,23.4,28.1])for(const o of [0]){const [x,z]=P(u,o-.1);k.solid(arc(x,z,.55,45,405,4),17.6,18.9);const f=court.part(u-.5,u+.5,.15);m.arch(f,.5,18.9,18.9,.12,.38,.1)}})
    for(const u of [11,18.5])m.chimney(...P(u,-5),court.turn,20,26,{l:1.9,w:1.1,flues:3,hat:false,box:.66});m.chimney(...P(25,-6),court.turn,17.8,21.6,{l:1.6,w:1,hat:false,box:.66})
    for(const u of [6.6,23.4])m.buttress(face(P(39.8,-14),P(0,-14)),39.8-u,1.2,-13,13,{out:.3,low:1.6})
    // Its round tower.
    const x=-15.5,z=-16;wall(arc(x,z,2.35,0,360,28),-13,26.4,[[340,22,'round',.55,1.3,.4,'dark'],[160,22.4,'round',.55,1.3,.4,'dark'],[340,12,'slit',.3,1.2,.4],[340,4,'slit',.3,1.2,.4]],{under:false});m.crown(x,z,2.35,27.3,{out:.72,drop:3,breast:.5,high:1,merlon:.72,gap:.4});m.spire(x,z,3.05,29.1,32.4,{lip:.25});loose('#4b5a58',PLAIN,()=>k.cone(x,z,.02,.26,32.9,33.2,8))
    // Low house at the foot of the wall.
    wall([P(28.8,-4),P(33.6,-4),P(33.6,-9.4),P(28.8,-9.4)],-13,3.2,[[P(31,-9.4),-1,'rect',.6,1,.3,'pane']]);m.saddle(P(33.8,-9.6),P(33.8,-4),P(28.2,-9.6),P(28.2,-4),P(33,-4.3),P(29,-4.3),3.2,6.2)
    /* Great stair to the Palas */
    const [a,b]=[P(13.6,2),P(2,2)];k.using({ink:'#cfcabd'},()=>{k.stairs([...a,4.1],[...b,9.4],2.7,{solidTo:2.5});wall([P(-1.6,.3),P(2.1,.3),P(2.1,3.5),P(-1.6,3.5)],2.5,9.4)})
    loose(TRIM,PLAIN,()=>{const q=(u,y)=>{const [x,z]=P(u,3.5);return [x,y,z]};k.beam(q(13.8,5),q(2,10.4),.34,.3);k.beam(q(13.8,4.4),q(2,9.8),.26,.9);k.beam(q(2,10.4),q(-1.4,10.4),.34,.3);k.beam(q(2,9.8),q(-1.4,9.8),.26,.9);for(const u of [13.8,2])k.solid(arc(...P(u,3.5),.45,45,405,4),3.6,u>5?5.9:11.2)})
  })
  /* ---- The Square Tower ---- */
  k.using(story(['Square Tower','Viereckturm'],['45 metres high, finished in 1892 in a simpler form.','45 Meter hoch, 1892 in vereinfachter Form vollendet.']),()=>{
    const c=[8.9,-19.4],t=face([-31.5,1.6],[5.4,-13.3]).turn,f0=frame(...c,t),sq=s=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[c[0]+a*s*f0.ux-b*s*f0.uz,c[1]+a*s*f0.uz+b*s*f0.ux]),inner=sq(4.4),outer=sq(5.25),fi=facesOf([...inner].reverse()),fo=facesOf([...outer].reverse()),pair={n:2,w:.42,h:1.3,gap:.2,over:false,kind:'rect',sill:false},open=[]
    for(const f of fi){const mid=f.long/2,yard=f.n[1]>.5||f.n[0]>.5;open.push(...rows(f,[[21.6,[mid],pair],[17.6,[mid+1.8],pair],[13.4,[mid-1.6],pair],yard?[7.4,[mid-1.2],{n:2,w:.7,h:2,gap:.28}]:[7.2,[mid],pair]]))}
    wall(inner,-13,30,open,{under:false});k.solid(sq(4.55),-13,4,{under:false});loose(TRIM,PLAIN,()=>{for(const f of fi)ledge(f,0,f.long,11.4,.26,.1)})
    wall(outer,29,30.6);k.band(outer,0,99,-.4,0,30.6,31.6);loose(TRIM,PLAIN,()=>{k.band(outer,0,99,-.46,.14,31.5,31.8);k.band(outer,0,99,-.02,.12,29.2,29.4)})
    // Three pointed niches on each side carry the platform.
    for(let i=0;i<4;i++){
      const f=fo[i],L=f.long,e=L/3,w=e-.75,edge=[[-L/2,29.05]],spring=26.2
      for(let j=0;j<3;j++){const m0=-L/2+e*(j+.5);edge.push([m0-w/2-.375,spring-1.2]);edge.push([m0-w/2,spring-1.2]);for(let q=0;q<=5;q++){const a=q/5*Math.PI/3;edge.push([m0+w/2-w*Math.cos(a),spring+w*Math.sin(a)])}for(let q=4;q>=0;q--){const a=q/5*Math.PI/3;edge.push([m0-w/2+w*Math.cos(a),spring+w*Math.sin(a)])}edge.push([m0+w/2,spring-1.2])}
      edge.push([L/2,spring-1.2],[L/2,29.05]);k.plate(f.frame(L/2,-.2),edge,[],.4)
      for(let j=0;j<=3;j++){const u=Math.max(.38,Math.min(L-.38,j*e)),p=(a,y,o)=>{const [x,z]=f.at(a,o);return [x,y,z]},a=u-.38,b=u+.38;k.quad(p(a,21.6,-.86),p(b,21.6,-.86),p(b,25,0),p(a,25,0));k.quad(p(a,25,0),p(a,29,0),p(a,29,-.9),p(a,21.6,-.9));k.quad(p(b,21.6,-.9),p(b,29,-.9),p(b,29,0),p(b,25,0))}
    }
    wall(arc(...c,3.75,0,360,32),30.6,37.4,[0,60,120,180,240,300].flatMap(a=>[[a+8,31.4,'round',.62,1.5,.4,'dark'],[a+36,34.4,'rect',.7,.5,.4,'dark']]));m.crown(...c,3.75,37.8,{out:.8,drop:1.5,breast:.9,high:1.3,merlon:.95,gap:.55});loose('#41403c',PLAIN,()=>k.cone(...c,4.1,4.1,38.6,40.2,24));k.solid(arc(...c,4.6,0,360,32),40.1,40.6);m.spire(...c,4.55,40.6,46,{lip:.45});loose('#6a6f6c',PLAIN,()=>k.cone(...c,.3,.3,46.6,47.1,8));loose(TRIM,PLAIN,()=>{k.cone(c[0]-2,c[1]-1.6,.4,.36,42.2,46.4,10);k.cone(c[0]-2,c[1]-1.6,.55,.5,46.3,46.7,10)})
  })
  /* ---- The connecting wing ---- */
  k.using(story(['Connecting building','Verbindungsbau'],['The wing between the gatehouse and the Square Tower, on the north side of the lower court.','Der Flügel zwischen Torbau und Viereckturm an der Nordseite des unteren Hofes.']),()=>{
    const q=[[31.4,-33.9],[11.2,-25.3],[13.4,-20.1],[29.4,-26.6]],n=face(q[0],q[1]),s=face(q[2],q[3]),e=s.long/6
    wall(q,-13,7.4,[...rows(n,[[3,[2.6,5,9,11.4,15.4,17.8],{n:1,w:.5,h:1.5,over:false}]]),...rows(s,[[2.2,Array.from({length:6},(_,i)=>(i+.5)*e),{n:2,w:.62,h:1.9,gap:.28,over:'high'}],[-2,[1.3,4,6.6,9.3,12,14.6],{n:1,w:.7,h:1.7,over:true}]])],{under:false})
    frieze(n,0,n.long,6.8,{every:.7});frieze(s,0,s.long,6.8,{every:.7});for(const u of [7,13.4])m.buttress(n,u,1,-13,1.6,{out:.4,low:1.4});loose(TRIM,PLAIN,()=>ledge(s,0,s.long,1.1,.24,.14));m.saddle(q[0],q[3],q[1],q[2],[30.4,-30.2],[12.2,-22.7],7.4,9)
  })

  /* ---- The Bower in the south of the court ---- */
  k.using(story(['Bower','Kemenate'],['Built after the king’s death until 1892. It was planned for ladies, but never fitted out.','Nach dem Tod des Königs bis 1892 gebaut. Für Damen geplant, aber nie ausgestattet.']),()=>{
    const A=[-26.1,19.2],B=[-5.2,10.5],C=[-.3,19.2],D=[-21.8,27.8],nf=face(B,A),ef=face(C,B),sf=face(D,C),two={n:2,w:.62,h:1.8,gap:.26},one={n:1,w:.66,h:1.8,over:false},level=[12.7,8.5,4.6]
    const all=(f,list,own)=>rows(f,level.map(y=>[y,list,own]));wall([B,A,D,C],3.4,17.2,[...rows(nf,[[12.7,[2.2,5],two],[8.5,[2.2,5],two],[4.8,[2.2,5],{...one,over:true}],[12.7,[17.4,20.6],one],[8.5,[20.6],one],[4.8,[17.4,20.6],one]]),...all(ef,[1.4,8.7],one),...all(sf,[3.4,6],one),...all(sf,[17.8,21],two)])
    k.using({ink:BASE,kind:RUBBLE},()=>k.solid([B,A,D,C],-22,3.5,{out:1.1,under:false}))
    const near=[[nf,0,nf.long],[ef,0,ef.long],[sf,0,sf.long]];loose(TRIM,PLAIN,()=>{for(const [f,a,b] of near){for(const y of [7.7,11.8])ledge(f,a,b,y,.24,.13);ledge(f,a,b,16.9,.36,.25);for(const u of [.3,f.long-.3])block(f,u-.3,u+.3,3.6,17,.14)}block(nf,7,7.5,3.6,17,.14);block(sf,11,11.4,3.6,17,.14)})
    for(const [f] of near)k.band([f.at(0),f.at(f.long)],0,f.long,-.3,0,17.2,17.75,{closed:false})
    const crest=(f,u,y)=>loose(TRIM,PLAIN,()=>{block(f,u-.4,u+.4,y-.5,y+.1,.2,-.4);m.arch(face(f.at(u-.5,.16),f.at(u+.5,.16)),.5,y,y,.1,.36,.1)});for(const u of [.3,7.2,15.4,22.3])crest(nf,u,18);for(const u of [.3,ef.long-.3])crest(ef,u,18);for(const u of [11.2,sf.long-.3])crest(sf,u,18)
    m.saddle(C,B,D,A,[-2.8,14.9],[-23.6,23.4],17.4,20.8,{over:0})
    // Gabled bays to the court and to the east.
    for(const [f,u0,u1,out,top,fit] of [[nf,8.2,14,1.3,21.2,two],[ef,2.6,7.4,.7,20.9,two]]){
      const g=f.part(u0,u1,out),L=g.long;wall([f.at(u0,-1),g.at(0),g.at(L),f.at(u1,-1)],-6,17.2,rows(g,[[12.7,[L/2],fit],[8.5,[L/2],fit],[4.6,[L/2],fit]]));m.gable(g,17.2,top,{thick:.5,copeWide:.36});blind(g,L/2,[[0,18.1,.8,1.6],[1,17.8,.7,1.2]]);loose(TRIM,PLAIN,()=>{ledge(g,0,L,16.9,.3,.18);for(const y of [7.7,11.8])ledge(g,0,L,y,.24,.13);for(const u of [.25,L-.25])block(g,u-.25,u+.25,3.6,17,.12)});m.saddle(g.at(0),g.at(L),f.at(u0,-3),f.at(u1,-3),g.at(L/2),f.at((u0+u1)/2,-4.6),17.2,top-.3)
    }
    // The covered balcony on columns.
    {const g=nf.part(15,18.8),o=1.6;loose(TRIM,PLAIN,()=>{block(g,0,3.8,7.9,8.4,o);for(const u of [.3,3.5])for(let j=0;j<3;j++)block(g,u-.2,u+.2,6.4+j*.5,6.9+j*.5,.5+j*.5);for(const u of [.2,1.4,2.4,3.6])k.column(...g.at(u,o-.2),.12,9.4,11.3,{n:8});block(g,0,3.8,11.3,11.8,o,o-.35);for(const u of [0,3.5])block(g,u,u+.3,11.3,11.8,o)});rail(g,0,3.8,8.4,o);k.using({ink:ROOF,kind:PLAIN},()=>{const p=(u,b,y)=>{const [x,z]=g.at(u,b);return [x,y,z]};k.quad(p(-.3,o+.35,11.8),p(4.1,o+.35,11.8),p(4.1,-.1,12.7),p(-.3,-.1,12.7))})}
    // The choir-like bay in the south, on its high foot.
    {const c=[-11.9,23.4],r=arc(...c,3.5,22.5+158,382.5+158,8),f=facesOf([...r].reverse()).filter(q=>q.n[1]>.2);wall(r,3.4,17.2,f.flatMap((q,i)=>i%2?rows(q,[[12.7,[q.long/2],{...two,w:.5}],[8.5,[q.long/2],{...two,w:.5}],[4.6,[q.long/2],{...two,w:.5}]]):rows(q,[[12.7,[q.long/2],two],[8.5,[q.long/2],{...one,over:true}],[4.6,[q.long/2],{...one,over:true}]])));k.using({ink:BASE,kind:RUBBLE},()=>k.solid(r,-24,3.5,{out:1.3,under:false}));loose(TRIM,PLAIN,()=>{for(const q of f){for(const y of [7.7,11.8])ledge(q,0,q.long,y,.24,.13);ledge(q,0,q.long,16.9,.36,.25);block(q,-.2,.2,3.6,17,.1)}});m.spire(...c,3.75,17.3,21.6,{n:8,turn:22.5+158,lip:.3})}
    // The square tower and the low link to the Palas.
    {const q=[[-25.9,23.7],[-25.1,28.4],[-19.7,27.4],[-20.4,22.8]],fs=facesOf(q);wall(q,3.4,21,[...rows(fs[1],[[15.6,[fs[1].long/2],one],[10.8,[fs[1].long/2],one],[6,[fs[1].long/2],one]]),...rows(fs[0],[[17,[2.4],one],[10.8,[2.4],one]]),...rows(fs[2],[[17,[2.4],one],[10.8,[1.6],one]])]);k.using({ink:BASE,kind:RUBBLE},()=>k.solid(q,-24,3.5,{out:1.2,under:false}));loose(TRIM,PLAIN,()=>{for(const f of fs)for(const [y,h] of [[20.8,.36],[14.4,.24],[7.7,.24]])ledge(f,0,f.long,y,h,.18)})
      const c=[-22.8,25.6],P=([x,z],s,y)=>[c[0]+(x-c[0])*s,y,c[1]+(z-c[1])*s];k.using({ink:ROOF,kind:PLAIN},()=>{for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];k.quad(P(a,1.12,21.1),P(b,1.12,21.1),P(b,.55,22.6),P(a,.55,22.6));k.tri(P(a,.55,22.6),P(b,.55,22.6),P(a,0,24.9),[[0,0],[2,0],[1,2]])}});m.finial(c[0],24.8,c[1],1.1)
      const l=[[-31.6,20.6],[-31.9,24.6],[-29.6,26.4],[-25.4,25.4],[-26,19.4]],g=facesOf(l);wall(l,3.4,14,[...rows(g[2],[[10.3,[2.1],{...two,n:3,w:.45,h:1.6}],[5.6,[2.1],{...two,n:3,w:.45,h:1.6}]]),...rows(g[1],[[10.3,[1.4],one]])]);k.using({ink:BASE,kind:RUBBLE},()=>k.solid(l,-18,3.5,{out:.8,under:false}));loose(TRIM,PLAIN,()=>{for(const f of g.slice(0,3)){ledge(f,0,f.long,13.7,.34,.2);ledge(f,0,f.long,8.4,.24,.13)}});k.using({ink:ROOF,kind:PLAIN},()=>{const t=[-27.4,22.4];for(let i=0;i<5;i++){const a=l[i],b=l[(i+1)%5];k.tri([a[0]*1.01,14.05,a[1]],[b[0]*1.01,14.05,b[1]],[t[0],16,t[1]],[[0,0],[3,0],[1.5,3]])}})}
  })

  /* ---- The gatehouse ---- */
  k.using(story(['Gatehouse','Torbau'],['Ready at the end of 1873. The king had rooms on its upper floor and watched the building of the Palas from there.','Ende 1873 fertig. Der König hatte Räume im Obergeschoss und verfolgte von dort den Bau des Palas.']),()=>{
    const E=face([47,1],[33.5,-34]),P=(u,o)=>E.at(u,o),box=(u0,u1,o0,o1)=>[P(u0,o0),P(u1,o0),P(u1,o1),P(u0,o1)],red={ink:RED,kind:BRICK},ochre={ink:'#d8bd83',kind:PLASTER},two={n:2,w:.78,h:1.9,gap:.24,ink:SAND},one={n:1,w:.82,h:1.7,ink:SAND},rect={n:1,w:.8,h:1.6,kind:'rect',ink:SAND}
    const back=(u0,u1,o)=>face(P(u1,o),P(u0,o))
    // The two low wings.
    for(const [u0,u1,o,ws] of [[3.6,13,-7,[6.7,10.6]],[27,34.6,-7.4,[29.1,32.4]]]){
      const b=back(u0,u1,o);k.using(red,()=>wall(box(u0,u1,0,o),-3.4,7.4,[...rows(E,[[2.2,ws,two],[-1.6,ws,one]]),...rows(b,[[2.2,ws.map(u=>u1-u),two],[-2,ws.map(u=>u1-u),one]])]));k.using({ink:BASE},()=>k.solid(box(u0,u1,0,o),-13,-3.3,{out:.3,under:false}))
      for(const f of [E.part(u0,u1),b])frieze(f,0,u1-u0,6.6,{ink:SAND,every:.8});for(const u of ws)for(const d of [-.9,.9])anchor(E,u+d,1,.55);k.using({ink:SAND},()=>{k.parapet([P(u0,.25),P(u1,.25)],7.2,{closed:false,thick:.4,breast:.6,high:.75,merlon:1.1,gap:.6,loops:false});k.parapet([P(u1,o-.2),P(u0,o-.2)],7.2,{closed:false,thick:.4,breast:.6,high:.75,merlon:1.1,gap:.6,loops:false})});k.using({ink:ROOF,kind:PLAIN},()=>k.solid(box(u0,u1,-.4,o+.4),7.4,7.8))
    }
    // The middle.
    const b=back(13,27,-8.6),ends=[1.2,12.8],sides=[[8.4,ends,rect],[3.2,ends,rect],[-1.4,ends,rect]];k.using(red,()=>wall(box(13,27,0,-4.3),-3.4,12.2,rows(E.part(13,27),sides)));k.using(ochre,()=>wall(box(13,27,-4.2,-8.6),-3.4,12.2,[...rows(b,[[8,[5.6,8.4],{...one,w:1,h:2.1}],[3,[5.2,8.8],two],[8.4,ends,rect],[3.2,ends,rect],[-1.4,ends,rect]]),[P(20,-8.6),-2.9,'round',3.4,4.6,1,'door']]));k.using({ink:BASE},()=>k.solid(box(13,27,0,-8.6),-13,-3.3,{out:.3,under:false}))
    k.using({ink:SAND},()=>{for(const [a,c] of [[13,15.4],[24.6,27]])for(const [p,q] of [[P(a,.2),P(c,.2)],[P(c,-8.8),P(a,-8.8)]])k.parapet([p,q],12,{closed:false,thick:.4,breast:.6,high:.7,merlon:.8,gap:.45,loops:false})});k.using({ink:ROOF,kind:PLAIN},()=>k.solid(box(13.3,26.7,-.4,-8.2),12.2,12.5))
    for(const [f,ink] of [[E.part(13,27),SAND],[b,'#e8ddbf']]){for(const u of [0,14])m.quoins(f,u,-3,12,{ink,w:.8,h:.55});loose(ink,PLAIN,()=>ledge(f,0,14,12,.24,.16))}
    // Stepped gables with panels that climb the same way.
    const steps=(f,ink,panel)=>{
      const w=[[5.3,12.2,13.2],[4.3,13.2,14.4],[3.3,14.4,15.6],[2.2,15.6,16.8],[1,16.8,18]];k.using({ink:SAND,kind:ASHLAR},()=>{for(const [h,y0,y1] of w)k.solid([f.at(7-h,.12),f.at(7+h,.12),f.at(7+h,-.55),f.at(7-h,-.55)],y0-.02,y1)});loose(TRIM,PLAIN,()=>w.forEach(([h,,y1],i)=>{const n=w[i+1]?.[0]??0;for(const s of n?[-1,1]:[1]){const c=n?7+s*(h+n)/2:7,l=n?h-n+.16:2.2;block(f,c-l/2,c+l/2,y1,y1+.16,.24,-.68)}}))
      loose(ink,panel,()=>{for(const [u,y0,y1] of [[0,8,15.6],[.95,8,14.3],[1.9,8,13.3],[2.85,8,12.2]])for(const s of u?[-1,1]:[1]){const n=8,r=.42,q=[[-r-.06,y0],[r+.06,y0]];for(let i=0;i<=n;i++){const a=i/n*Math.PI;q.push([Math.cos(a)*(r+(i===0||i===n?.06:0)),y1-r+Math.sin(a)*r])}k.polygon(q.map(([a,y])=>{const [x,z]=f.at(7+s*u+a,.135);return [x,y,z]}))}})
    }
    const front=E.part(13,27);loose(SAND,ASHLAR,()=>{for(const f of [front,b])block(f,1.7,12.3,7.7,12.25,.12)});steps(front,RED,BRICK);steps(b,'#c98a5a',PLASTER)
    for(const f of [front,b]){lights(f,5.75,8.2,{...one,w:1.05,h:2.2});lights(f,8.25,8.2,{...one,w:1.05,h:2.2});loose('#444b50',GLASS,()=>{for(const u of [5.75,8.25]){const q=[[-.52,8.2],[.52,8.2]];for(let i=0;i<=8;i++)q.push([Math.cos(i/8*Math.PI)*.52,9.88+Math.sin(i/8*Math.PI)*.52]);k.polygon(q.map(([a,y])=>{const [x,z]=f.at(u+a,.16);return [x,y,z]}))}})}
    loose('#f2efe6',PLAIN,()=>m.arch(b,7,14,14,.01,.62,.2,18,0,360));loose('#2c3a55',PLAIN,()=>m.arch(b,7,14,14,.55,.12,.24,18,0,360));lights(front,7,12.7,{...rect,w:.7,h:1.1});loose('#444b50',GLASS,()=>block(front,6.65,7.35,12.7,13.8,.15));anchor(front,7,11.8,.9)
    m.saddle(P(15,-.5),P(25,-.5),P(15,-8.1),P(25,-8.1),P(20,-.5),P(20,-8.1),12.3,17.2)
    // The porch with its round gate, bartizans and coat of arms.
    k.using({ink:'#cfc7b2'},()=>{
      wall(box(15.6,24.4,1.7,-.2),-13,7,[[P(20,1.7),-3.3,'round',3.7,4.6,1.4,'door'],[P(17,1.7),3.6,'rect',.4,.9,.3,'dark'],[P(23,1.7),3.6,'rect',.4,.9,.3,'dark']]);for(const u of [15.9,24.1])m.block(E,u-.75,u+.75,-13,1.3,2.2,0,3.9)
      loose(TRIM,PLAIN,()=>{const f=E.part(15.6,24.4,1.7);m.arch(f,4.4,-3.3,-.55,1.9,.4,.16,14);ledge(f,0,8.8,1.6,.24,.14);block(f,3.4,5.4,1.9,4.3,.12);block(f,3.5,3.8,5,7,.7,-.1,.2);block(f,5,5.3,5,7,.7,-.1,.2);ledge(f,0,8.8,6.8,.26,.16)})
      k.parapet([P(15.6,1.75),P(24.4,1.75)],6.9,{closed:false,thick:.4,breast:.55,high:.7,merlon:.8,gap:.45,loops:false});for(const u of [15.7,24.3]){const [x,z]=P(u,1.9);k.cone(x,z,.15,1.15,3.6,5.6,12);k.solid(arc(x,z,1.15,0,360,14),5.6,7.4);m.crown(x,z,1.15,7.6,{out:.28,drop:.9,breast:.3,high:.55,merlon:.5,gap:.34,thick:.22,ink:'#cfc7b2'})}
    })
    loose('#cdb277',PLAIN,()=>{const f=E.part(15.6,24.4,1.7);block(f,3.9,4.9,2.3,3.7,.2);block(f,3.55,3.85,2.2,3.4,.18);block(f,4.95,5.25,2.2,3.4,.18);block(f,4.1,4.7,3.7,4.1,.2)});loose('#5b87b8',CLOTH,()=>block(E.part(15.6,24.4,1.7),4.1,4.7,2.5,3.4,.23))
    loose('#5b3f26',WOOD,()=>{const f=E.part(15.6,24.4,.36);for(let i=1;i<6;i++)block(f,2.55+i*.617-.04,2.55+i*.617+.04,-3.3,.6,.06);for(const y of [-2.2,-.9,.3])block(f,2.6,6.2,y,y+.1,.07)})
    // The round towers.
    for(const [x,z,r,low] of [[33,-33.5,2.75,-3.4],[46,-1.8,2.6,-4.6]]){const holes=[];for(const a of [68,20,115])for(const y of [-1.5,4.2,9.8])holes.push([a+(y>5?14:y>0?-10:0),y,'rect',.5,1.3,.4,'dark']);k.using({ink:'#dfd8c2'},()=>wall(arc(x,z,r,0,360,32),low,14,holes));k.using({ink:BASE},()=>k.solid(arc(x,z,r+.12,0,360,32),low-12,low+.1,{out:.5,under:false}));m.crown(x,z,r,14.2,{out:.5,drop:1.4,breast:.5,high:.8,merlon:1,gap:.55,ink:'#dfd8c2'});loose(TRIM,PLAIN,()=>k.band(arc(x,z,r,0,360,32),0,99,-.02,.12,low,low+.3));k.cone(x,z,2,2,14.3,15,20);m.spire(x,z,2.05,15,17.8,{lip:.12})}
  })

  /* ---- Walls of the courts and the drive ---- */
  k.using({ink:'#bdb9ad',...story(['Upper and lower court','Oberer und unterer Hof'],['A wall seven metres high parts the two courts. A keep with a chapel was to stand on the upper one, but was never begun.','Eine sieben Meter hohe Mauer trennt die beiden Höfe. Auf dem oberen sollte ein Bergfried mit Kapelle stehen, er wurde nie begonnen.'])},()=>{
    const line=[[15.2,-14.8],[17,-8.6],[14.4,-1],[16.2,8.4],[12,15.6]],top=4.9
    for(let i=0;i<4;i++){const a=line[i],b=line[i+1],f=face(b,a);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.8),f.at(0,-.8)],-6,top);frieze(f,.5,f.long-.5,3.9,{every:.9});loose(TRIM,PLAIN,()=>block(f,0,f.long,top,top+.16,.14,-.95))}
    for(const [x,z] of line)k.solid(arc(x,z,1,20,380,4),-6,5.8,{out:.7});const f=face(line[2],line[1]);loose(TRIM,PLAIN,()=>m.arch(f,f.long/2,-3.2,-.8,1.3,.4,.2));loose('#6b5a44',WOOD,()=>block(f,f.long/2-1.25,f.long/2+1.25,-3.4,.2,.05))
    k.using({ink:'#cfcabd'},()=>k.stairs([37,8.6,-3],[17.6,12.4,3.9],3.2,{solidTo:-7}));for(const d of [-1.8,1.8])k.beam([37+d*.19,-2.2,8.6+d],[17.6+d*.19,4.7,12.4+d],.4,1.1)
    // The bent wall that carries the drive.
    const way=[[43.4,-14.4],[47.8,-16],[50.9,-20],[52.4,-25.4],[51.8,-31],[49,-36.4],[44.6,-40.2],[39,-42.4],[32,-42.8],[25,-42]],levels=[-3.3,-3.4,-3.7,-4.2,-4.6,-5,-5.4,-5.8,-6.1,-6.5]
    for(let i=0;i<way.length-1;i++){const f=face(way[i],way[i+1]),g=f.n[0]*(f.at(0)[0]-44)+f.n[1]*(f.at(0)[1]+27)>0?f:face(way[i+1],way[i]),y=(levels[i]+levels[i+1])/2;k.using({ink:BASE},()=>k.solid([g.at(0),g.at(g.long),g.at(g.long,-.8),g.at(0,-.8)],-24,y+.9));loose(TRIM,PLAIN,()=>{block(g,-.05,g.long+.05,y+.9,y+1.1,.12,-.92);ledge(g,0,g.long,y-.5,.3,.12)});m.buttress(g,g.long/2,1.1,-24,y-1.2,{out:.4,low:1.6});k.using({ink:'#aaa497',kind:PLASTER},()=>k.solid([g.at(-.4,-.7),g.at(g.long+.4,-.7),g.at(g.long+.4,-6.5),g.at(-.4,-6.5)],-20,y-.05-i*.004,{under:false}))}
  })
}
export const castle=surveyed({
  id:'neuschwanstein',name:['Neuschwanstein Castle','Schloss Neuschwanstein'],place:['Germany','Deutschland'],spot:[10.74985,47.55756],zero:965,survey:125,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#dcd8cc',ASHLAR],trim:'#cfc9b9',windows:{kind:'rect',wide:1,high:1.5,every:3.4,story:3},parts:[[-60,22,{skip:true}]]},
  more:build,clear:(x,z)=>YARDS.some(r=>within(r,x,z)),
  about:['Plan, ridges and eaves come from the official 3D survey of today. The façades are drawn by hand after photographs from all sides: windows, arches, loggia, turrets, gables, statues and frescoes stand in their real places, to about a metre. Some windows of the north side and the lower court are estimated, small ornament is simplified, and the inside is not shown.','Grundriss, Firste und Traufen stammen aus der amtlichen 3D-Vermessung von heute. Die Fassaden sind von Hand nach Fotografien von allen Seiten gezeichnet: Fenster, Bogen, Loggia, Türmchen, Giebel, Statuen und Fresken stehen an ihrem wirklichen Platz, auf etwa einen Meter genau. Einige Fenster der Nordseite und des unteren Hofes sind geschätzt, kleiner Schmuck ist vereinfacht, das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The castle as it was left in 1892, simpler than planned: a keep with a chapel was never built.','Das Schloss, wie es 1892 blieb, einfacher als geplant: Ein Bergfried mit Kapelle wurde nie gebaut.']]],
  table:[-22,14,100,165],
  sun:[128,40],home:[[-50,24,2],65,12,250],
  sights:[[['South side','Südseite'],[-18,14,6],165,17,190],[['From the Marienbrücke','Von der Marienbrücke'],[-30,16,8],190,12,190],[['Gatehouse','Torbau'],[32,6,-14],70,16,80],[['Palas','Palas'],[-66,28,20],250,14,130],[['Upper courtyard','Oberer Hof'],[-20,4,2],70,48,95],[['From above','Von oben'],[-20,0,5],20,55,230]],
  story:[['Ludwig II of Bavaria wanted a castle in the style of the old German knights, with rooms full of the legends that Wagner had set to music. Up to 8 metres of rock were cleared, and the foundation stone was laid on 5 September 1869. The gatehouse was ready at the end of 1873; the king lived there while the Palas rose.','Ludwig II. von Bayern wünschte sich eine Burg im Stil der alten deutschen Ritter, mit Räumen voller Sagen, die Wagner vertont hatte. Bis zu 8 Meter Fels wurden abgetragen, am 5. September 1869 wurde der Grundstein gelegt. Der Torbau war Ende 1873 fertig, der König wohnte dort, während der Palas wuchs.'],
    ['The Middle Ages are a surface here. The foundations are of cement, the Throne Hall hangs in an iron frame. The Palas was topped out on 29 January 1880. The king died in June 1886; the Bower and the Square Tower were finished in a simpler form by 1892.','Das Mittelalter ist hier nur Oberfläche. Die Fundamente sind aus Zement, der Thronsaal hängt in einem Eisengerüst. Am 29. Januar 1880 war Richtfest für den Palas. Der König starb im Juni 1886, Kemenate und Viereckturm wurden bis 1892 vereinfacht fertiggestellt.']],
  sources:[['Bavarian Palace Administration: building history','https://www.neuschwanstein.de/deutsch/schloss/bauges.htm']]
})
