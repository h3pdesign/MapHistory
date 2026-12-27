import {at,BRICK,CLOTH,frame,IRON,LEAVES,PAVING,PLAIN,rect,RUBBLE,TILES,WATER,within,WOOD} from './kit.js'
import {face,mason,side} from './facade.js'
import {lakes,nordic} from './nordic.js'
import {props} from './props.js'

// Egeskov. Outlines from OpenStreetMap in metres around 10.49007 E, 55.17606 N, heights and every window read from photographs of
// all fronts. Level 0 is the court before the stair tower; the lake lies 2.8 m lower.
const LAKE=-2.8,EAVES=14.4,RIDGE=21
const west=[[-7.6,-14.2],[-6.9,-22.9],[-12.3,-26.1],[-17,-32.5],[-18.8,-38],[-20.9,-57.3],[-15.5,-81.3],[-15.6,-88],[-17.2,-91],[-22.8,-96.3],[-32.4,-100],[-35.1,-99.9],[-36.8,-98.6],[-55.2,-72.5],[-99.4,-6.7],[-104.3,-2.1],[-105.3,.9],[-105,4.1],[-103.3,6.9],[-100.6,8.8],[-97.5,9.2],[-94.3,8.5],[-89.6,5],[-86.2,7.6],[-85.9,13.6],[-65.3,22],[-32,19],[-16.1,67.2]]
const lake=[...west,[-37.3,71.3],[-55.8,73.7],[-69.4,73.7],[-167.4,50.8],[-181.3,46.1],[-178.5,43.3],[-178.6,32.7],[-160.6,-9],[-155,-18.8],[-152.3,-20.8],[-140.9,-24.6],[-127.3,-21.6],[-110.8,-12.6],[-108.6,-12.5],[-107,-13.7],[-85.9,-47.3],[-67.4,-71.6],[-36.6,-107],[-18.9,-109.3],[-5,-103.1],[-1.4,-102.9],[1.1,-103.7],[4,-108.3],[24.8,-107.3],[49.1,-43],[49.5,-14.6],[45,14.3],[31.7,48.4],[25.8,56.7],[17,64.2],[-5.8,67.2],[-23.9,15.7],[-24.5,6.2],[-23.8,.9],[-19,-7.5],[-14.3,-12.2]]
const water=lakes([lake],{water:LAKE,deep:2.6,bank:2.4})
const soft=(x,a,b)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
export function land(x,z,natural){
  const d=Math.hypot(x+20,z),level=x>30?.6:x<-26&&z<-5?-.5*soft(-x,30,70):0,k=soft(d,130,330)
  return water(x,z,level+(natural-level)*k)
}
const RED='#c39a84',PALE='#dcd3c2',FRAME='#8d6d60',COPPER='#93b3a4',TILE='#b97961',DARK='#9c6a5a'

export function build(k,ground){
  const m=mason(k,{stone:RED,trim:RED,roof:COPPER,metal:'#3a3b3a'}),{rows,ledge,block,arch,loose}=m,n=nordic(k,m,{brick:'#b58a75',pale:PALE,copper:COPPER,tile:TILE}),{bowed,arches,panels,wall}=n,{person,tree,loose:free}=props(k,ground)
  const story=(name,text,draw,more)=>k.using({item:{name,text},...more},draw)
  const win={rim:0,frame:[FRAME,.1],bars:[2,4,FRAME],deep:.2,sill:true,ink:RED},big={...win,w:1.3,h:2.35,rise:.34},upper={...win,w:1.3,h:2.35,rise:.3},low={...win,w:1.1,h:1.3,rise:.3,bars:[2,3,FRAME]},attic={...win,w:.62,h:.72,rise:.16,bars:[2,2,FRAME],thick:.18},gun={n:1,w:.5,h:.62,kind:'round',over:false,sill:false,back:'dark',deep:.5},pair={n:2,w:.5,h:.72,gap:.62,kind:'round',over:false,sill:false,deep:.25,shaft:RED,frame:null}
  const SW=[-3.1,2.9],SE=[16.7,4.45],NE=[19.75,-34.35],NW=[.3,-35.8],S=face(SW,SE),E=face(SE,NE),N=face(NE,NW),W=face(NW,SW)
  const guns=(y,list)=>rows(E,[[y,list,gun]])

  k.using({ink:RED,kind:BRICK},()=>{
    /* ---- The two long houses ---- */
    story(['Double house','Doppelhaus'],['Two long houses stand side by side with one thick wall between them. If the enemy took the first, the defenders could go on fighting from the second. The wall also hides a well and a secret stair.','Zwei lange Häuser stehen nebeneinander mit einer dicken Mauer dazwischen. Fiel das erste, konnten die Verteidiger im zweiten weiterkämpfen. In der Mauer liegen auch ein Brunnen und eine geheime Treppe.'],()=>{
      const open=[
        // East front over the lake: 4.06 m of it lie behind the southern tower.
        ...bowed(E,2.75,[5.4,11.5,14.4,25.4,31.5],big),...bowed(E,7.8,[5.3,11.5,14.4,20,25.4,31.5],upper),...bowed(E,-1.45,[5.4,11.5,14.4],low),
        ...rows(E,[[8.45,[8.4,17.6,22.6,28.5],pair],[2.95,[9.1,27.8],{...pair,n:1,w:.55,h:.85}],[-1.1,[27,31.4],{...gun,w:.42,h:.8}],[2.2,[20],{n:1,w:2.1,h:3,over:false,kind:'round',back:'door',sill:false,deep:.7}]]),
        ...bowed(E,12.75,[5.4,7.5,9.7,12.4,14.6,17,19.4,21.4,23.1,24.7,26.7,28.8,30.9,32.7,34.1],attic),...guns(3.05,[7,10,16,29.8,33]),...guns(7.95,[6.9,10,13,16,27.1,30.1,33]),
        ...bowed(S,2.75,[2.6,8,13.4],big),...bowed(S,7.8,[2.6,8,13.4],upper),...bowed(S,-1.5,[2.6,8,13.4],low),...bowed(S,-1.35,[10],{...low,w:.62,h:.75,rise:.25,bars:[2,2,FRAME]}),...bowed(S,12.75,[2.1,4.7,7.6,9.7,12.4,13.9,15.4],attic),...rows(S,[[2.95,[10.4],pair],[8.1,[4],{...gun,h:.7}],[3.1,[4.6,12.1,15.2],gun],[7.9,[12.1,15.1],gun],[-1.2,[12],gun]]),
        ...bowed(N,2.75,[4.2,11.2,17],big),...bowed(N,7.8,[4.2,11.2,17],upper),...bowed(N,12.75,[3.1,5.5,8.4,10.9,14.6,17.4],attic),...bowed(N,-1.6,[7.2,17.2],{...low,w:.7,h:1,rise:.2}),...rows(N,[[-2.5,[11.6],{n:1,w:1,h:2.5,over:false,kind:'round',back:'door',sill:false}],[3,[6.6,13.2,15],gun],[7.9,[6.2,8.9,13.4,15.4],gun]]),
        ...bowed(W,2.75,[3.1,7.6,11.8,24.1,28.1,32,35.9],big),...bowed(W,7.8,[3.1,7.6,11.8,24.1,28.1,32,35.9],upper),...bowed(W,12.75,[2.6,5.5,8.6,11.5,23.2,25.7,28.1,30.6,33.1,35.6,37.8],attic),...bowed(W,-1.45,[24.1,28.1,32,35.9],low),...rows(W,[[8,[5.4,9.8,26,30,34],gun]])]
      wall([SW,SE,NE,NW],-6,EAVES,open,{under:false})
      for(const [f,a,b] of [[E,4.1,35.4],[S,0,15.9],[N,2,N.long],[W,0,13.4],[W,22.1,W.long]]){
        arches(f,a,b,6.45);arches(f,a,b,10.95);loose(DARK,TILES,()=>{block(f,a,b,2.12,2.24,.1);block(f,a,b,1.92,2,.06)});loose(RED,PLAIN,()=>ledge(f,a,b,EAVES-.36,.3,.16))
        k.using({ink:'#9b9484',kind:RUBBLE},()=>block(f,a,b,-6,-2.35,.14))
      }
      for(const [a0,a1,b0,b1,ra,rb] of [[S.at(0),S.at(9.93),N.at(N.long),N.at(N.long-9.93),S.at(4.95,-.3),N.at(N.long-4.95,-.3)],[S.at(9.93),S.at(S.long),N.at(N.long-9.93),N.at(0),S.at(14.9,-.3),N.at(4.95,-.3)]])m.saddle(a0,a1,b0,b1,ra,rb,EAVES,RIDGE,{ink:TILE,kind:TILES,over:.35})
      const slope=(RIDGE-EAVES)/4.96;for(const u of [8.2,14.4,19.6,25.6,30.6])n.peak(E,u,15.9,{y0:EAVES,slope});for(const u of [4.4,8.4,25.4,29.3,33.2])n.peak(W,u,15.9,{y0:EAVES,slope})
      // Pipes of the gutters and iron ties.
      loose('#5b4a42',IRON,()=>{for(const [f,u] of [[E,35.2],[W,22.4],[W,.3],[N,N.long-.4]])block(f,u-.06,u+.06,-2.4,14,.16,.04)})
      loose('#2f2c2a',IRON,()=>{for(const [f,u,y] of [[S,2.6,12],[N,15.8,12]]){block(f,u-.04,u+.04,y-.9,y+.9,.14,.1);block(f,u-.4,u+.4,y+.5,y+.58,.14,.1);block(f,u-.4,u+.4,y-.5,y-.42,.14,.1)}})
    })
    story(['Stepped gables','Treppengiebel'],['Upright panels with blind niches and a pinnacle on every step: the gables of Funen around 1550 stand between Gothic and Renaissance.','Aufrechte Felder mit Blendnischen und einem Türmchen auf jeder Stufe: Die Giebel Fünens um 1550 stehen zwischen Gotik und Renaissance.'],()=>{
      const niches=(i,c,w,top)=>i===2?[[19.9,.5,1.05,2],[18.1,.5,.95,2],[16.3,.5,.95,2],[14.75,.5,.95,2]]:i===1||i===3?[[17.9,.42,.85,2],[16.6,.7,.7]]:[[14.95,.62,1.5]]
      const bays=u=>[[u,u+1.4,17.3,0,0],[u+1.4,u+3.55,19.9,1,0],[u+3.55,u+6.35,22.6,1,1],[u+6.35,u+8.5,19.9,0,1],[u+8.5,u+9.88,17.3,0,0]],lights={...win,w:.95,h:1,rise:0,bars:[3,2,FRAME],n:1,over:false,kind:'rect'}
      for(const f of [S,N])for(const u of [0,f===S?9.96:9.95]){
        panels(f,EAVES,bays(u),{niches,real:rows(f,[[14.95,[u+2.5,u+7.4],lights]]),cope:DARK})
        loose(RED,PLAIN,()=>{for(const y of [14.42])ledge(f,u,u+9.88,y,.14,.12);for(const [v,y] of [[u+4.95,17.45],[u+2.47,17.35],[u+7.42,17.35]])arch(f,v,y,y,.24,.1,.12,8,0,360)})
      }
      // The slender chimneys with a small roof beside the towers, and those with a crown on the ridges.
      for(const [f,u] of [[E,4.6],[E,34.4]]){const g=f.frame(u,-1.2);k.box(g,1.05,1.05,14.6,21.4);loose(DARK,PLAIN,()=>{k.box(g,1.2,1.2,21.2,21.35);arch(f.part(0,f.long,-.66),u,21.4,22,.26,.14,.08,8)});k.box(g,1.05,1.05,21.4,22.5);loose('#241c18',PLAIN,()=>{const p=f.part(u-.24,u+.24,-.655);k.quad(n.at(p,0,21.5),n.at(p,p.long,21.5),n.at(p,p.long,22.2),n.at(p,0,22.2))});loose(COPPER,PLAIN,()=>k.roof({...g,...frame(g.x,g.z,f.turn+90)},1.3,1.2,22.5,.95,{over:.12,gable:{ink:RED,kind:BRICK}}))}
      const A=face(S.at(4.95),N.at(N.long-4.95)),B=face(S.at(14.9),N.at(4.95));for(const u of [6.4,17,33.8])n.stack(...A.at(u,.5),A.turn+90,19.5,22.6);for(const u of [9.6,23.6,27])n.stack(...B.at(u,-.6),B.turn+90,19.5,22.5)
    })

    /* ---- The two round towers ---- */
    const tower=(x,z,look,name,text)=>story(name,text,()=>{
      const r=4.5,t={...big,w:1.25,h:2.15,rise:.3};n.round(x,z,r,-6,15.6,look.map(b=>[b,[[3.05,t,1],[8.05,t,1],[13.15,{...win,w:1.15,h:1.35,rise:.18,bars:[2,3,FRAME],field:RED},1]]]).concat(look.slice(1).map((b,i)=>[(b+look[i])/2,[[3.2,gun],[8.4,gun],[-1.3,{...gun,w:.6,h:.6,kind:'rect'}]]])))
      n.ringArches(x,z,r,6.45,24);n.ringArches(x,z,r,11,24,{out:.2,rise:.5});loose(DARK,PLAIN,()=>{k.cone(x,z,r+.05,r+.12,1.95,2.2,40);k.cone(x,z,r+.03,r+.28,15.1,15.62,40)});k.using({ink:'#9b9484',kind:RUBBLE},()=>k.cone(x,z,r+.22,r+.1,-6,-2.3,40))
      n.turned(x,z,[[r+.55,15.55],[r+.5,15.7],[4.1,16.5],[3.45,17.7],[2.7,19.4],[1.85,21.5],[.95,23.7],[.42,25.1],[.16,26.1],[.1,26.6]],{n:36,seams:26});n.vane(x,z,26.6,3.4)
      for(const b of look){const a=b*Math.PI/180,q=3.05;m.dormer(x+Math.sin(a)*q,z-Math.cos(a)*q,b,17.7,{w:1.05,h:1.35,deep:1.9,ink:'#7d978c',kind:PLAIN});n.knob(x+Math.sin(a)*q,z-Math.cos(a)*q,19.6,1)}
    })
    tower(17.4,4.75,[212,138,84,30],['South-east tower','Südostturm'],['The round towers reach round the corners, so that guns could rake both walls. Until the 1880s they were lower and had flat shingled caps.','Die Rundtürme greifen um die Ecken, sodass Geschütze beide Mauern bestreichen konnten. Bis in die 1880er Jahre waren sie niedriger und trugen flache Schindeldächer.']);tower(22.45,-33.95,[322,30,82,140],['North-east tower','Nordostturm'],['A house of 1554 still had to be a fortress: after the civil war of 1534 to 1536 the nobles of Funen feared their peasants as much as an enemy.','Ein Haus von 1554 musste noch eine Festung sein: Nach dem Bürgerkrieg von 1534 bis 1536 fürchtete der Adel Fünens seine Bauern ebenso wie einen Feind.'])

    /* ---- The stair tower with the entrance ---- */
    const a=[-6.9,-22.9],b=[-7.6,-14.2],c=W.at(21.95),d=W.at(13.25),T=face(a,b),TS=face(b,c),TN=face(d,a)
    story(['Stair tower','Treppenturm'],['The only way in from land. Over the door are the arms of Frands Brockenhuus and Anne Tinhuus and the year 1554. Clock and spire came with the restoration of 1881 to 1884.','Der einzige Zugang vom Land. Über der Tür stehen die Wappen von Frands Brockenhuus und Anne Tinhuus und die Jahreszahl 1554. Uhr und Turmspitze kamen mit der Erneuerung von 1881 bis 1884 hinzu.'],()=>{
      const three={...win,w:1.05,h:1.1,rise:.16,bars:[3,2,FRAME]},small={...win,w:.75,h:1,rise:.25,bars:[2,2,FRAME],field:RED};wall([a,b,c,d],-6,15.3,[...bowed(T,12.7,[2.3,4.3,6.4],{...three,field:RED}),...bowed(T,9.75,[2.3,4.3,6.4],three),...rows(T,[[2.2,[4.4],{n:1,w:1.55,h:2.35,over:false,kind:'rect',back:'door',sill:false,deep:.6}],[5.6,[2.2],{...gun,w:.6,h:.95,back:'pane'}],[5.75,[3.8,5.3,6.7],{...gun,w:.62,h:.45}],[2.5,[2,6.7],{...gun,back:'pane',h:.85}]]),
        ...bowed(TS,12.7,[1.5,4.5],{...three,field:RED}),...bowed(TS,9.9,[1.5],three),...bowed(TS,8.6,[4.6],small),...bowed(TS,6.9,[1.6],small),...bowed(TS,3.6,[1.5,4.6],small),...rows(TS,[[-1.3,[1.6,4.4],{...gun,back:'pane',h:.8}],[4,[3.2],gun]]),...bowed(TN,12.7,[1.8,4.4],{...three,field:RED}),...bowed(TN,9.9,[4.4],three),...bowed(TN,3.6,[4.4],small)],{under:false})
      for(const f of [T,TS,TN]){arches(f,0,f.long,6.45,{every:1.09});arches(f,0,f.long,10.95,{every:1.09});loose(DARK,TILES,()=>block(f,0,f.long,2.1,2.22,.1));loose(RED,PLAIN,()=>ledge(f,0,f.long,15,.26,.14))}
      panels(T,15.3,[[0,1.25,17.4,0,0],[1.25,3.15,20.1,1,0],[3.15,5.6,22.9,1,1],[5.6,7.5,20.1,0,1],[7.5,T.long,17.4,0,0]],{thick:.6,cope:DARK,niches:i=>i===2?[[20.8,.42,.95,2]]:i%2?[[18.3,.4,.85,2],[16.2,.8,1.1]]:[[15.6,.62,1.2]]})
      m.saddle(a,b,d,c,T.at(T.long/2,-.3),[1.8,-17.6],15.3,19.6,{ink:TILE,kind:TILES,over:.35});for(const f of [TS,TN])n.peak(f,f===TS?2.4:3.5,16.1,{y0:15.3,slope:1})
      // Clock, bell, the coat of arms in its stone frame and the steps with their brick walls.
      const disc=(r,y,o)=>k.polygon(Array.from({length:24},(_,i)=>n.at(T,4.37+Math.cos(i/24*6.2832)*r,y+Math.sin(i/24*6.2832)*r,o)));loose('#c9a23c',PLAIN,()=>{disc(.86,18.7,.14)});loose('#22406e',PLAIN,()=>disc(.76,18.7,.17));loose('#e2c35c',PLAIN,()=>{for(let i=0;i<12;i++){const t=i/12*6.2832;k.beam(n.at(T,4.37+Math.cos(t)*.56,18.7+Math.sin(t)*.56,.2),n.at(T,4.37+Math.cos(t)*.7,18.7+Math.sin(t)*.7,.2),.06)}k.beam(n.at(T,4.37,18.7,.21),n.at(T,4.6,19.2,.21),.06);k.beam(n.at(T,4.37,18.7,.21),n.at(T,4.1,18.95,.21),.08)})
      loose('#241c18',PLAIN,()=>n.sheet(T,[[3.95,15.6],[4.8,15.6],[4.8,16.7],[4.37,17.1],[3.95,16.7]],.1));loose('#2f2c2a',IRON,()=>{const [x,z]=T.at(4.37,.2);k.cone(x,z,.34,.16,15.8,16.4,10)})
      loose('#b5a68e',PLAIN,()=>{for(const s of [-1,1])block(T,4.4+s*1.05-.22,4.4+s*1.05+.22,2.2,6.1,.22);block(T,3,5.8,4.55,4.85,.28);block(T,2.9,5.9,6.05,6.35,.36);block(T,3.55,5.25,4.85,6.05,.12)});loose('#e8e2d2',PLAIN,()=>{for(const s of [-.42,.42])block(T,4.4+s-.3,4.4+s+.3,5,5.9,.2)})
      const court=(u,o)=>T.at(u,o);loose('#a9a296',PAVING,()=>{for(let i=0;i<9;i++)k.solid([court(2.9,4.8-i*.38),court(2.9,0),court(5.9,0),court(5.9,4.8-i*.38)].reverse(),-.3,.24*(i+1))});for(const [p,q] of [[.8,2.9],[5.9,8]]){k.solid([court(p,0),court(p,4.9),court(q,4.9),court(q,0)],-1,2.1);for(const g of [face(court(p,4.9),court(q,4.9))]){loose(DARK,PLAIN,()=>block(g,0,g.long,1.05,1.2,.08))}k.parapet([court(p,0),court(p,4.9),court(q,4.9),court(q,0)],2.1,{closed:false,thick:.3,breast:.7,high:.01,merlon:3,gap:.01,loops:false,out:0})}
      loose('#2c4a44',IRON,()=>{for(const u of [2.6,6.2]){const [x,z]=court(u,4.6);k.cone(x,z,.06,.05,2.8,4.6,6);k.cone(x,z,.12,.24,4.6,5.1,6);k.cone(x,z,.26,.03,5.1,5.4,6)}})
    })
    story(['Spire','Dachreiter'],['A copper spire of the 1880s. In its loft lies the wooden man: by the legend the castle sinks into the lake on Christmas night if he is moved from his cushion.','Ein kupferner Dachreiter der 1880er Jahre. In seinem Dachraum liegt der Holzmann: Der Sage nach versinkt das Schloss in der Weihnachtsnacht im See, wenn man ihn von seinem Kissen nimmt.'],()=>{
      const [x,z]=[.9,-18.1];loose(COPPER,PLAIN,()=>{k.box(frame(x,z,W.turn),3,3,17,19.4);k.box(frame(x,z,W.turn),3.3,3.3,19.3,19.5)})
      n.turned(x,z,[[1.42,19.4],[1.42,22.5],[1.75,22.7],[1.75,22.85],[2,23.4],[1.85,24.1],[1.45,24.6],[1.3,25],[1.05,26.4],[.72,28.8],[.4,31],[.12,33]],{n:8,turn:22.5,seams:8});loose('#7b978b',PLAIN,()=>{for(let i=0;i<8;i++){const f=side(x,z,1.32,i*45+0,.9);for(const u of [.02,.5])block(f,u,u+.38,19.8,22.2,.03)}})
      for(let i=0;i<4;i++){const t=(i*90+4)*Math.PI/180,q=[x+Math.sin(t)*1.75,z-Math.cos(t)*1.75];m.dormer(...q,i*90+4,23.1,{w:.8,h:.8,deep:1.2,ink:COPPER,kind:PLAIN});n.vane(...q,24.4,1.7,false)}n.vane(x,z,33,3.6)
    })
  })

  /* ---- Terrace and chain bridge to the garden ---- */
  story(['Chain bridge','Kettenbrücke'],['A small terrace in the lake carries the iron posts of the bridge to the gardens. It was put up in 1895 in place of an older dam.','Eine kleine Terrasse im See trägt die eisernen Pfosten der Brücke zu den Gärten. Sie wurde 1895 anstelle eines älteren Dammes errichtet.'],()=>{
    const p=(u,o)=>E.at(u,o),ring=[p(16.6,-.2),p(16.6,4.6),p(23.6,4.6),p(23.6,-.2)],F=face(p(16.6,4.6),p(23.6,4.6)),G=face(p(16.6,0),p(16.6,4.6)),H=face(p(23.6,4.6),p(23.6,0))
    k.using({ink:RED,kind:BRICK},()=>{wall(ring,-6,1.9,[...bowed(G,-1.6,[2.3],{...low,w:.9,h:1,rise:.2}),...bowed(H,-1.6,[2.3],{...low,w:.9,h:1,rise:.2})]);for(const f of [F,G,H]){arches(f,0,f.long,-.1,{every:1.2});loose(DARK,TILES,()=>block(f,0,f.long,1.05,1.25,.16))}
      for(const [f,a,b] of [[G,0,4.6],[H,0,4.6],[F,0,1.9],[F,5.1,7]]){k.solid([f.at(a,0),f.at(b,0),f.at(b,-.4),f.at(a,-.4)],1.85,2.75);loose(DARK,TILES,()=>block(f,a,b,2.75,2.88,.05,-.45))}
      const Q=[47.2,-13.1];k.solid(rect(frame(...Q,E.turn),6.6,4.4),-6,1.9);const g=face(...[E.at(16.8,29),E.at(23.4,29)]);for(const s of [-2.4,2.4]){const o=at(frame(...Q,E.turn),s,0);k.box(frame(...o,E.turn),1.3,4.4,1.8,2.9);loose('#cfc8b8',PLAIN,()=>{k.box(frame(...o,E.turn),1.5,4.6,2.9,3.05);k.box(frame(...o,E.turn),.7,1.1,3,3.35);k.cone(...o,.3,.1,3.3,4,7)})}void g})
    const from=p(20.1,4.4),to=[47.2-.5,-13.1],B=face(from,to),l=B.long
    loose('#6d5a48',WOOD,()=>k.solid([B.at(-.3,-1.1),B.at(l,-1.1),B.at(l,1.1),B.at(-.3,1.1)],1.75,1.92))
    loose('#26282a',IRON,()=>{
      const top=[],post=(u,o)=>{const [x,z]=B.at(u,o);k.cone(x,z,.24,.2,1.8,3,8);k.cone(x,z,.15,.11,3,5.7,8);k.box(B.frame(u,o),.42,.42,5.7,5.95);k.cone(x,z,.16,.24,5.95,6.15,8);k.cone(x,z,.24,.05,6.15,6.45,8)}
      for(const u of [-.6,l+.1])for(const o of [-1.35,1.35])post(u,o)
      for(const u of [-.6,l+.1]){const c=(t,y)=>{const [x,z]=B.at(u,t);return [x,y,z]};for(let i=0;i<10;i++){const s=q=>[-1.35+2.7*q/10,5.7+Math.sin(q/10*Math.PI)*.75];k.beam(c(...s(i)),c(...s(i+1)),.06);if(i%2)k.beam(c(...s(i)),c(s(i)[0],5.6),.04)}k.beam(c(-1.35,5.6),c(1.35,5.6),.07)}
      for(const o of [-1.2,1.2]){const c=(u,y)=>{const [x,z]=B.at(u,o);return [x,y,z]},h=u=>2.75+2.9*((u-l/2)/(l/2))**2;for(let i=0;i<16;i++)k.beam(c(l*i/16,h(l*i/16)),c(l*(i+1)/16,h(l*(i+1)/16)),.06)
        k.beam(c(0,2.95),c(l,2.95),.07);k.beam(c(0,2.05),c(l,2.05),.05);const q=Math.round(l/.9);for(let i=0;i<q;i++){const u=l*i/q,v=l*(i+1)/q;k.beam(c(u,1.9),c(u,2.95),.045);k.beam(c(u,2.05),c(v,2.95),.03);k.beam(c(v,2.05),c(u,2.95),.03)}k.beam(c(-3.4,1.95),c(-.6,5.8),.06);k.beam(c(l+.1,5.8),c(l+3.6,2),.06)}
    })
    k.using({ink:'#8d8b84',kind:PAVING},()=>k.solid([p(16.9,.1),p(16.9,4.3),p(23.3,4.3),p(23.3,.1)],1.8,1.95))
    for(const [u,o] of [[17.6,3.7],[22.6,3.7],[17.6,1.2],[22.7,1.4]]){const [x,z]=p(u,o);loose('#b07a5a',PLAIN,()=>k.cone(x,z,.25,.36,1.9,2.4,8));free({ink:'#5b7040',kind:LEAVES},()=>k.cone(x,z,.45,.15,2.35,3.3,7))}
  })

  gatehouse(k,m,n)
  grounds(k,ground,n,{person,tree,free})
}

/** The gatehouse of the 19th century on the causeway: its north front follows the south front, which photographs show best. */
function gatehouse(k,m,n){
  const {rows,ledge,block,arch,loose}=m,{bowed,arches,panels,wall}=n,ink='#bd8c7a',win={frame:['#e6e0d2',.07],bars:[3,3,'#e6e0d2'],deep:.2,ink,field:ink,sill:true}
  const a=[-50,18.6],b=[-24.1,15.3],c=[-25.2,6.4],d=[-51.1,9.7],S=face(a,b),N=face(c,d),E=face(b,c),W=face(d,a),y0=-3.4,eaves=6.8,top=12.6,L=S.long
  k.using({ink,kind:BRICK,item:{name:['Gatehouse','Torhaus'],text:['The castle has two ways in over the water. The gatehouse stands where a drawbridge once closed the causeway; Helgo Zettervall built it in the 1880s in the style of the old house.','Zwei Wege führen über das Wasser zum Schloss. Das Torhaus steht dort, wo einst eine Zugbrücke den Damm schloss; Helgo Zettervall baute es in den 1880er Jahren im Stil des alten Hauses.']}},()=>{
    const long=f=>{const q=f===S?u=>u:u=>L-u;return [...bowed(f,1.05,[2.2,5.6,9,12.2,15.4,18.1].map(q),{...win,w:1.35,h:1.6,rise:.16}),...bowed(f,4.55,[2.2,5.6,9,12.2,15.4,18.1].map(q),{...win,w:1.15,h:1.2,rise:.14,bars:[3,2,'#e6e0d2']}),...bowed(f,7.6,[21.3,22.9,24.4].map(q),{...win,w:.95,h:1.15,rise:.14,bars:[3,2,'#e6e0d2']})]},all=[...long(S),...long(N)]
    // The passage goes right through: walls of the ground floor beside it, the upper floor above.
    const p=19.55,q=25.6,ring=[S.at(0),S.at(20.9),N.at(L-20.9),N.at(L)];wall(ring,y0,eaves,all.filter(o=>o[1]<7),{under:false});wall([S.at(24.95),b,c,N.at(L-24.95)],y0,4.9,rows(E,[]),{under:false});wall([S.at(20.9),b,c,N.at(L-20.9)],4.85,9.1,[...all.filter(o=>o[1]>7),...rows(E,[[7.4,[2.6,4.5,6.4],{...win,w:.5,h:1.3,n:1,over:false,kind:'round'}]])])
    void [p,q]
    for(const f of [S,N]){
      const u=f===S?x=>x:x=>L-x,mid=u(22.92),r=2.02,hole=[[mid-L/2-r,-.2],[mid-L/2+r,-.2]];for(let i=0;i<=14;i++){const t=i/14*Math.PI;hole.push([mid-L/2+Math.cos(t)*r,2.75+Math.sin(t)*r])}
      k.plate(f.frame(L/2,-.3),[[Math.min(u(20.85),u(25.0))-L/2,-3.4],[Math.max(u(20.85),u(25))-L/2,-3.4],[Math.max(u(20.85),u(25))-L/2,4.95],[Math.min(u(20.85),u(25))-L/2,4.95]],[hole],.6)
      loose('#d8cfbd',PLAIN,()=>{arch(f,mid,-.1,2.75,r,.42,.1,16);block(f,mid-.35,mid+.35,4.75,5.6,.24);for(const s of [-1,1])arch(f,mid+s*2.65,5.35,5.35,.24,.3,.08,10,0,360)})
      const lo=Math.min(u(19.4),u(26.02)),hi=Math.max(u(19.4),u(26.02)),bays=[[19.4,20.7,9.3,0,0],[20.7,21.75,11.1,1,0],[21.75,23.95,13.1,1,1],[23.95,25,11.1,0,1],[25,26.05,9.3,0,0]].map(([s,e,h,g,j])=>f===S?[s,e,h,g,j]:[u(e),u(s),h,j,g]);if(f===N)bays.reverse()
      panels(f,9.1,f===N?bays.reverse():bays,{thick:.55,cope:'#7a5a50',pin:[.4,.8],niches:i=>i===2?[[11.2,.36,.85,2],[9.4,.42,1.1,2]]:i%2?[[9.4,.6,1.1]]:[]})
      arches(f,0,L,3.3,{every:1.05});arches(f,lo,hi,6.75,{every:1.05});loose('#7a4438',PLAIN,()=>ledge(f,Math.min(u(0),u(19.4)),Math.max(u(0),u(19.4)),eaves-.26,.24,.14));k.using({ink:'#a29a8a',kind:RUBBLE},()=>{block(f,Math.min(u(0),u(20.8)),Math.max(u(0),u(20.8)),y0,.45,.08);block(f,Math.min(u(25.05),u(L)),Math.max(u(25.05),u(L)),y0,.45,.08)})
      // Dormers of brick with steps.
      for(const x of [5.5,10.4,15.1]){const g=f.part(u(x)-1.15,u(x)+1.15,.02),s=bowed(g,7.75,[1.15],{...win,w:.95,h:1.25,rise:.12});wall([g.at(0),g.at(g.long),g.at(g.long,-2.2),g.at(0,-2.2)],eaves-.3,9.4,s,{under:false});m.steps(g,9.4,11,{n:3,half:1.2,ink:'#7a5a50',thick:.4,out:.05});k.using({ink:'#a0685a',kind:TILES},()=>k.roof(frame(...g.at(1.15,-1.7),f.turn+90),3.2,2.2,9.4,1.3,{over:.1}))}
      loose('#4d423c',IRON,()=>{for(const x of [7.4,13.7,19.2])block(f,u(x)-.05,u(x)+.05,.3,eaves,.16,.05)})
    }
    // End gables: steps with windows.
    m.steps(W,eaves,13.4,{n:6,ink:'#7a5a50'});m.dress(W.part(0,W.long,.13),[[7.6,[3.4,5.8],{n:1,w:.85,h:1.3,over:false,kind:'rect',ink}],[4.4,[2.2,4.6,7],{n:1,w:.85,h:1.3,over:false,kind:'rect',ink}]]);m.steps(E,9.1,13.4,{n:5,ink:'#7a5a50'});arches(E,0,E.long,6.75,{every:1})
    k.using({ink:'#a0685a',kind:TILES},()=>{const g=S.frame(12.9,-4.6);k.roof(g,25.2,8.6,eaves,top-eaves,{over:.35});k.roof(frame(...S.at(22.7,-4.5),S.turn),8.6,6.2,9.1,3.3,{over:.1})});for(const u of [7.6,12.9])n.stack(...S.at(u,-4.6),S.turn+90,11.6,14.4,{l:1,w:.8,ink:'#7a4a3c'})
    // The round corner tower and the low annex.
    const [x,z,r]=[-51.6,11.2,2.35];n.round(x,z,r,y0,9.2,[270,320,10].map(b=>[b,[[1.2,{n:1,w:.55,h:1.6,kind:'round',over:false,sill:false,back:'pane',deep:.25}],[4.7,{n:1,w:.55,h:1.6,kind:'round',over:false,sill:false,back:'pane',deep:.25}],[7.2,{n:2,w:.4,h:.85,gap:.35,kind:'rect',over:false,sill:false,shaft:ink}]]]),{n:28});n.ringArches(x,z,r,6.1,13);n.ringArches(x,z,r,8.35,13);n.turned(x,z,[[r+.45,9.15],[2.3,9.8],[1.7,11.2],[.95,13.4],[.35,15.2],[.08,16.2]],{n:24,seams:16,ink:'#86a698'});n.vane(x,z,16.1,2,false);for(const b of [270,0,180]){const a=b*Math.PI/180;m.dormer(x+Math.sin(a)*1.75,z-Math.cos(a)*1.75,b,10.6,{w:.7,h:.8,deep:1.1,ink:'#86a698',kind:PLAIN})}
    const A=[-54.4,13.1],B=[-53.7,19.1],w=face(A,B);wall([A,B,[-49.9,18.6],[-50.6,12.7]],y0,3.4,rows(w,[[.1,[1.2,4.9],{n:1,w:1,h:2.2,over:false,kind:'rect',back:'door',sill:false}],[1,[2.6,3.6],{...win,n:1,w:.45,h:1.4,over:false,kind:'round',frame:null}]]),{under:false});const roof=(y,o)=>[...[A,B].map(q=>[q[0]-o,y,q[1]]),[-49.9,4.9,18.6],[-50.6,4.9,12.7]];k.using({ink:'#a0685a',kind:TILES},()=>k.polygon(roof(3.35,.25)));m.steps(face(B,[-49.9,18.6]),3.3,4.9,{n:3,mid:3.8,half:3.8,ink:'#7a5a50',thick:.4})
  })
}
function grounds(k,ground,n,{person,tree,free}){
  const {roll}=k,u=k.using
  // The retaining wall of the court, the stone banks and the causeway with its chained stones.
  const wall=[[-7.6,-14.2],[-10.9,-13.3],[-14.3,-12],[-17,-9.8],[-19,-7.4],[-21.7,-3.6],[-23.7,.9],[-24.5,6.2]]
  u({ink:'#c09a86',kind:BRICK},()=>{k.band(wall,0,k.lengthOf(wall,false),-.45,.05,-5,.75,{closed:false})});u({ink:'#9c6a5a',kind:TILES,loose:true},()=>{k.band(wall,0,k.lengthOf(wall,false),-.55,.15,.75,.9,{closed:false});k.band(wall,0,k.lengthOf(wall,false),-.4,.12,-.7,-.55,{closed:false})})
  const bank=[[-6.9,-22.9],[-12.3,-26.1],[-17,-32.5],[-18.8,-38],[-20.9,-57.3],[-15.5,-81.3]],south=[[-103.3,6.9],[-97.5,9.2],[-89.6,5],[-86.2,7.6],[-85.9,13.6],[-65.3,22],[-32,19],[-16.1,67.2]],east=[[-24.1,15.6],[-5.8,67.2]];for(const b of [bank,south,east])n.shore(b,LAKE-.6,.1)
  u({ink:'#a59c8c',kind:RUBBLE},()=>k.solid([[-32.2,18.6],[-15.9,68],[-5.6,68],[-23.6,15]],-5,-.02));u({ink:'#a8a08f',loose:true},()=>k.lid([[-30.6,15.9],[-14.3,68],[-7.4,68],[-24.9,15]],.02))
  const stones=[];for(const [a,b] of [[[-30.9,22],[-15.6,66.5]],[[-22.6,21],[-6.8,66]]])for(let i=0;i<=12;i++){const t=i/12,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];stones.push([p,i,a]);u({ink:'#a7a296',kind:RUBBLE,loose:true},()=>k.cone(...p,.3,.16,-.2,i%4?1:1.9,6))}
  u({ink:'#2d2e30',kind:IRON,loose:true},()=>{for(let i=1;i<stones.length;i++)if(stones[i][1]){const [a,b]=[stones[i-1][0],stones[i][0]],c=[(a[0]+b[0])/2,.45,(a[1]+b[1])/2];k.beam([a[0],.85,a[1]],c,.05);k.beam(c,[b[0],.85,b[1]],.05)}})
  // Court of gravel, the rose garden with its basin and the ways.
  const flat=(ring,ink,y=.03)=>u({ink,loose:true},()=>k.lid(ring,y))
  flat([[-7.4,-14],[-7,-21.5],[-12.2,-25],[-20,-29],[-27,-31],[-28,-27],[-23,-23],[-23.6,-14],[-24.6,-4],[-27.5,4],[-30.5,6.5],[-30,16.6],[-24.6,15.6],[-24.8,6.2],[-23.9,1],[-21.8,-3.5],[-19.2,-7.2],[-17,-9.6],[-14.3,-11.8]],'#b3ab9b');flat([[-23.5,-27.6],[-27,-31],[-36,-52],[-42,-70],[-38.6,-71],[-32.5,-53]],'#b3ab9b')
  const c=[-46,-9];u({ink:'#a59c8c',loose:true},()=>k.band(arcs(...c,4.2),0,1e3,-.4,.1,0,.4));u({ink:'#5a6f6c',kind:WATER,loose:true},()=>k.lid(arcs(...c,4),.25));for(const [r,s] of [[8,.5],[11.5,.75],[15,.6]])for(let i=0;i<4;i++){const a=i*90+(r>12?20:0),p=[];for(let j=0;j<=6;j++){const t=(a+j*11)*Math.PI/180;p.push([c[0]+Math.sin(t)*r,c[1]-Math.cos(t)*r])}n.hedge(p,0,{h:s,w:.5});for(const q of p)free({ink:roll()<.5?'#b8413c':'#d98a90',kind:LEAVES},()=>k.cone(q[0]+.8,q[1]+.4,.35,.1,0,.9,6))}
  n.hedge([[-29,-20],[-25,-24.5],[-15,-23.5]],0,{h:1.6,w:1});n.hedge([[-62,-34],[-40,-34],[-30,-28]],-.1,{h:1.8,w:1.1})
  // The Renaissance garden beyond the bridge, laid out in 1962 after old patterns.
  const G=(a,b)=>[63+a*.997+b*.08,-14-a*.08+b*.997];flat([G(-12,-3),G(-12,3),G(30,3),G(30,-3)],'#b9a98d',.66);for(const s of [-1,1])for(const e of [0,1]){const x0=-6+e*17,p=[G(x0,s*5),G(x0+13,s*5),G(x0+13,s*17),G(x0,s*17),G(x0,s*5)];n.hedge(p,.6,{h:.7,w:.6});n.hedge([G(x0+3,s*8),G(x0+10,s*8),G(x0+10,s*14),G(x0+3,s*14),G(x0+3,s*8)],.6,{h:.6,w:.5});for(const q of [[x0,5],[x0+13,5],[x0,17],[x0+13,17]]){const [x,z]=G(q[0],s*q[1]);free({ink:'#476034',kind:LEAVES},()=>{k.cone(x,z,.8,.9,.6,1.4,8);k.cone(x,z,.9,.1,1.4,2.5,8)})}}
  {const [x,z]=G(9,0);u({ink:'#b5ae9f',loose:true},()=>k.band(arcs(x,z,4.4),0,1e3,-.5,.1,.5,1.1));u({ink:'#5a6f6c',kind:WATER,loose:true},()=>k.lid(arcs(x,z,4.1),.95))}
  n.hedge([[56,-62],[60,-40],[59,-24]],.6,{h:2.6,w:1.6});n.hedge([[59,-4],[56,14],[46,40]],.6,{h:2.6,w:1.6});n.hedge([[64,-68],[98,-70],[100,34],[62,34]],.6,{h:3,w:1.6})
  // Farm buildings.
  n.house([-83.1,-64.3],[-109.2,-15.9],12,-1.2,4,9.6,{ink:'#e6e0d0',roof:'#6b5a48'});n.house([-38.5,83.6],[-39,93.2],24,-1,4,8.4,{ink:'#d8c9ae',roof:'#8a4a34'});n.house([-71.7,-117.6],[-78.4,-104.8],14,-1.2,5.6,10,{ink:'#e2d9c2',roof:'#7d4636'})
  const pond=lake.map(p=>p);k.water(pond.map(([x,z])=>[x,z]),LAKE);
  u({ink:'#6f8448',kind:LEAVES,loose:true},()=>{for(let i=0;i<240;i++){const q=[[-60,45],[-35,55],[-100,30],[36,-60],[-90,-30]][i%5],x=q[0]+(roll()+roll()-1)*24,z=q[1]+(roll()+roll()-1)*20;if(within(lake,x,z))k.lid(arcs(x,z,.25+roll()*.4,7),LAKE+.03+roll()*.02)}})
  const clear=(x,z)=>water.near(x,z)<3||within(lake,x,z)||x>-80&&x<56&&z>-62&&z<24||x>40&&x<102&&z>-72&&z<38||Math.hypot(x+70,z-95)<48||Math.hypot(x+95,z+40)<34||x>-60&&x<20&&z>60&&z<125||Math.hypot(x+75,z+112)<20
  for(let i=0;i<900;i++){const a=roll()*6.2832,d=60+roll()**.8*460,x=-15+Math.cos(a)*d,z=Math.sin(a)*d;if(clear(x,z)||Math.sin(x*.012+2)*Math.cos(z*.014)<-.1&&d>170)continue;tree(x,z,{h:9+roll()*10,ink:['#4c6234','#5a6f3a','#435a30','#667a40'][i%4],kind:d>200?'crown':'round'})}
  for(const [x,z,h] of [[-74,-14,13],[-78,8,11],[-56,-38,10],[-22,-46,12],[-33,-60,14],[-66,3,5],[-10,-33,3]])tree(x,z,{h})
  for(const [x,z,t] of [[-20,-14,100],[-19,-16,280],[-14,-18,90],[-25,30,160],[-21,41,345],[-20.4,42,345],[-27,2,30],[-38,-2,60],[62,-13,90],[70,-15,260]])person(x,z,t,{coat:['#7d2f2a','#39506b','#6d6a3e','#8a7a66'][Math.floor(roll()*4)]})
  void CLOTH
}
const arcs=(x,z,r,n=28)=>Array.from({length:n},(_,i)=>[x+Math.sin(i/n*6.2832)*r,z-Math.cos(i/n*6.2832)*r])

export const castle={
  id:'egeskov',name:['Egeskov Castle','Schloss Egeskov'],place:['Denmark','Dänemark'],spot:[10.49007,55.17606],zero:64.4,dem:'egeskov',usual:2025,seed:15,reach:120,
  soil:{uGrass:'#5d7a3a',uDry:'#7d8c4e',uSoil:'#74694a',uRock:'#7d7a5c',uTree:'#3d5228'},sun:[218,38],air:['#86acd2','#dbe4e6'],haze:.00016,
  stages:[[2025,['Today','Heute'],['The house of 1554 in its lake, with the spire, gatehouse and chain bridge of the 19th century.','Das Haus von 1554 in seinem See, mit Turmspitze, Torhaus und Kettenbrücke des 19. Jahrhunderts.']]],
  home:[[4,7,-14],150,12,92],cover:[[4,8,-14],152,9,74],mini:{view:[[8,0,-15],150,24,150],foot:LAKE},
  sights:[
    [['South gables','Südgiebel'],[6,9,3],196,3,46],[['Garden front','Gartenfront'],[18,9,-15],86,7,58],[['Stair tower','Treppenturm'],[-6,9,-18],282,6,40],
    [['Chain bridge','Kettenbrücke'],[24,4,-14],38,9,40],[['Gatehouse','Torhaus'],[-38,5,12],196,7,52],[['Towers from the north-east','Türme von Nordosten'],[14,8,-22],38,5,58],[['From above','Von oben'],[2,0,-8],205,48,150]
  ],
  cuts:[],
  story:[
    ['Frands Brockenhuus finished Egeskov in 1554, less than twenty years after a civil war in which peasants had burnt the houses of many nobles. He built it in a lake, on piles. By tradition a whole oak forest went into the ground, and the name means oak wood.','Frands Brockenhuus vollendete Egeskov 1554, keine zwanzig Jahre nach einem Bürgerkrieg, in dem Bauern die Häuser vieler Adliger verbrannt hatten. Er baute es in einen See auf Pfähle. Der Überlieferung nach ging ein ganzer Eichenwald in den Grund, und der Name bedeutet Eichenwald.'],
    ['It is one of the best preserved moated castles of the Renaissance in Europe. Since 1784 it has belonged to the Bille family and their heirs, the counts Ahlefeldt-Laurvig-Bille, who still live here. The Swedish architect Helgo Zettervall restored it from 1881 to 1884. He raised the round towers and gave them their copper spires, and added the gatehouse.','Es ist eines der besterhaltenen Wasserschlösser der Renaissance in Europa. Seit 1784 gehört es der Familie Bille und ihren Erben, den Grafen Ahlefeldt-Laurvig-Bille, die bis heute hier wohnen. Der schwedische Architekt Helgo Zettervall erneuerte es von 1881 bis 1884. Er erhöhte die Rundtürme, gab ihnen ihre kupfernen Spitzen und fügte das Torhaus hinzu.']
  ],
  themes:[],
  about:['The outlines come from the map data of OpenStreetMap. Heights, windows, friezes and gables are drawn by hand after photographs of all fronts, to about half a metre on the house and about a metre on the gatehouse. The north side of the gatehouse follows its south side. Hedges, trees and people are made up in their number and place. The inside is not shown.','Die Umrisse stammen aus den Kartendaten von OpenStreetMap. Höhen, Fenster, Friese und Giebel sind von Hand nach Fotografien aller Fronten gezeichnet, am Haus auf etwa einen halben, am Torhaus auf etwa einen Meter genau. Die Nordseite des Torhauses folgt seiner Südseite. Hecken, Bäume und Menschen sind in Zahl und Ort erfunden. Das Innere fehlt.'],
  sources:[['Egeskov Slot, lex.dk','https://lex.dk/Egeskov'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
