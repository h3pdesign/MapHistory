import {caps} from './caps.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {fronts} from './fronts.js'
import {ASHLAR,EARTH,FIELD,GLASS,grow,IRON,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,within,WOOD} from './kit.js'
import {manor} from './manor.js'
import {surveyed} from './survey.js'

// Oberau in metres around 13.5544 E, 51.1849 N; level 0 is 128 m above the sea. The court lies at 4.6, the water at 2.95.
// Walls, roofs, tower and banks follow the Saxon building, surface and terrain models, windows, gables and bridges photographs.
const ROUGH='#c9c0ad',CREAM='#eee6cf',SMOOTH='#ddd6c6',STONE='#b3a78f',COPE='#bdb5a3',WALL='#a39a86',ROOF='#a9573f',LEAD='#56606a',WATER=2.95,COURT=4.6
const NORTH=[[9.2,.5],[-12.3,.5],[-10.9,13.2],[9.2,13.1]],SOUTH=[[1,16.2],[-10.5,16.2],[-9.5,25.4],[1.1,25.1]],TX=-.9,TZ=12.6
const MOAT=[[10.3,25],[10.3,13],[10.6,-.6],[-13.5,-.1],[-13.3,26.5],[-10.6,27],[-10.5,28.5],[-29,33.4],[-29,.3],[-20.5,-7.8],[-15.4,-8.9],[14.3,-11.4],[18.1,-14.2],[23.3,-21.3],[24.6,-18.9],[26.2,23.4]]
const BED=[[9.5,67.8],[9.1,69.4],[5.2,68.7],[5.5,66.9],[-.5,66.1],[-14.4,62],[-23.9,55],[-28,49.5],[-27.9,38.2],[-6.9,32.3],[-1.1,31.8],[.7,46.9],[16.1,44.8],[13.3,29.4],[26.8,27.5],[28.5,41.7],[25.4,58.8],[22.1,64]]
const YARD=[[10,13.4],[3.2,13.4],[1.2,16.4],[1.2,25.3],[-4,27.8],[-9.3,28.8],[-9.3,31.6],[12.6,31.6],[12.6,25.2],[10,24.8]]
const POND=[[-29.3,-12],[-29.3,58],[-20,63.5],[-10,66.5],[4,68.5],[11,68.5],[13,67],[24,64.5],[28.5,58],[30,44],[30,32],[28,28],[28,-9],[25,-19],[19,-19],[15,-12]]
const DRAWN=[[-14,-1],[-14,29.5],[10.8,29.5],[10.8,-1]]
const OPEN=[[-34,-16],[-30,30],[-34,40],[-30,62],[10,76],[36,70],[48,46],[52,10],[46,-16],[34,-30],[18,-32],[-8,-34]]
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const m=mason(k,{stone:ROUGH,trim:STONE,roof:ROOF,metal:'#4b5156'}),{block,loose}=m,{cap}=caps(k,m),F=fronts(k,m,cap,{rim:STONE,roof:ROOF}),{glass,plate,ccw}=F
  const {ranks,lay,strings}=manor(k,m,cap,F,{roof:ROOF,stone:COPE}),{roll}=k,paint=(ink,kind,draw)=>k.using({ink,kind},draw),V=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** A disc before a face, its middle at u, y. */
  const disc=(f,u,y,r,o,n=14)=>k.polygon(Array.from({length:n},(_,i)=>V(f,u+Math.cos(i/n*6.2832)*r,y+Math.sin(i/n*6.2832)*r,o)))
  /** A body between two rings of four corners. */
  const taper=(a,y0,b,y1)=>{a=ccw(a);b=ccw(b);a.forEach((q,i)=>{const j=(i+1)%a.length;k.quad([q[0],y0,q[1]],[a[j][0],y0,a[j][1]],[b[j][0],y1,b[j][1]],[b[i][0],y1,b[i][1]])});k.lid(b,y1)}
  /** An obelisk on a small block. */
  const obelisk=(f,u,y,h,r=.17)=>{const g=f.frame(u,-.24);k.box(g,r*2.4,r*2.4,y,y+.16);k.cone(...f.at(u,-.24),r,.04,y+.16,y+h,4)}
  /**
   * A gable of the Renaissance around c: two storeys [foot, half width, top of its plinth], then the crest [foot, half width, shoulder, top].
   * Scrolls lead from every plinth to the cornice above it. rows: windows as for ranks, eyes: [from the middle, height].
   */
  function gable(f,c,levels,[y2,h2,s2,top],rows,eyes,{ink=ROUGH,foot=true}={}){
    const half=[],curves=[]
    levels.forEach(([y,h,plinth],i)=>{
      const [up,inner]=levels[i+1]??[y2,h2],a=h-.5,w=a-inner,b=up-.12-plinth,line=[[a,plinth],[a+.04,plinth+.28],[a-.12,plinth+.55],[a-.36,plinth+.6]]
      for(let j=1;j<=7;j++){const t=j/7;line.push([inner+(w-.36)*(1-Math.sin(t*1.5708)),plinth+.6+(b-.6)*(1-Math.cos(t*1.5708))])}
      half.push([h,y],[h,plinth],...line,[inner,up]);curves.push(line)
    })
    const crest=Array.from({length:8},(_,i)=>{const t=i/7;return [.62+(h2-.42-.62)*Math.cos(t*1.5708),s2+(top-s2)*Math.sin(t*1.5708)]});half.push([h2,y2],[h2,s2],...crest);curves.push(crest)
    const edge=half.filter((q,i)=>!i||Math.hypot(q[0]-half[i-1][0],q[1]-half[i-1][1])>.01),way=[...edge,...[...edge].reverse().map(([a,b])=>[-a,b])]
    const open=rows.flatMap(([y,us,w,h])=>us.map(u=>[u-c,y,w,h]))
    paint(ink,PLASTER,()=>k.plate(f.frame(c,-.22),way,[...open.map(([u,y,w,h])=>[[u-w/2,y-h/2],[u+w/2,y-h/2],[u+w/2,y+h/2],[u-w/2,y+h/2]]),...eyes.map(([u,y])=>Array.from({length:10},(_,i)=>[u+Math.cos(i*.6283)*.15,y+Math.sin(i*.6283)*.15]))],.44))
    ranks(f,rows);loose('#39424a',GLASS,()=>open.forEach(([u,y,w,h])=>plate(f,c+u-w/2,c+u+w/2,y-h/2,y+h/2,-.24)));loose('#33322f',PLAIN,()=>eyes.forEach(([u,y])=>plate(f,c+u-.2,c+u+.2,y-.2,y+.2,-.3)))
    loose(STONE,PLAIN,()=>{[...levels.slice(foot?0:1),[y2,h2]].forEach(([y,h])=>{block(f,c-h-.14,c+h+.14,y-.1,y+.08,.1,-.5);block(f,c-h-.2,c+h+.2,y+.08,y+.2,.2,-.56)})})
    loose(COPE,PLAIN,()=>{
      for(const s of [-1,1]){
        curves.forEach((line,i)=>{for(let j=i<levels.length?3:0;j<line.length-1;j++)k.beam(V(f,c+s*line[j][0],line[j][1]+.03,-.2),V(f,c+s*line[j+1][0],line[j+1][1]+.03,-.2),.56,.15)
          if(i<levels.length){const [a,b]=line[0],[x,y]=line.at(-1);disc(f,c+s*(a-.3),b+.32,.36,.1);disc(f,c+s*(a-.3),b+.32,.13,.2);k.beam(V(f,c+s*(a-.3),b+.32,-.45),V(f,c+s*(a-.3),b+.32,.1),.5,.5);disc(f,c+s*(x+.06),y-.05,.2,.13);k.beam(V(f,c+s*(x+.06),y-.05,-.45),V(f,c+s*(x+.06),y-.05,.1),.28,.28)}})
        for(const [h,y] of [...levels.map(q=>[q[1],q[2]]),[h2,s2]]){block(f,c+s*(h-.2)-.26,c+s*(h-.2)+.26,y-.02,y+.12,.12,-.52);obelisk(f,c+s*(h-.2),y+.12,1.15)}
      }
      // The low pediment on the crest with its obelisk.
      block(f,c-.72,c+.72,top-.06,top+.1,.16,-.56);const a=V(f,c-.82,top+.1,.2),b=V(f,c+.82,top+.1,.2),d=V(f,c,top+.62,.2),e=V(f,c-.82,top+.1,-.6),g=V(f,c+.82,top+.1,-.6),h=V(f,c,top+.62,-.6);k.polygon([a,b,d]);k.polygon([g,e,h]);k.quad(b,g,h,d);k.quad(e,a,d,h);obelisk(f,c,top+.52,1.3,.19)
    })
    loose('#7f7767',PLAIN,()=>{for(const s of [-1,1])levels.forEach((q,i)=>{const u=c+s*(q[1]-.8);disc(f,u,q[2]+.32,.25,.13);const [x,y]=curves[i].at(-1);disc(f,c+s*(x+.06),y-.05,.1,.15)})})
    loose(ink,PLAIN,()=>{for(const s of [-1,1])levels.forEach((q,i)=>{const b=(levels[i+1]??[0,h2])[1]+.1;k.beam(V(f,c+s*b,q[2]+.08,.035),V(f,c+s*b,curves[i].at(-1)[1]-.35,.035),.05,.05)})})
  }
  /** A roof between two rows of eaves [x, z] and a ridge, a little flatter over the eaves. */
  function saddle([a,b],[c,d],[r,s],y,top,{yc=y,over=.4,base=Math.min(y,yc)}={}){
    const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],slope=(p,q,e,g,y0)=>{const t=.17,h=y0+(top-y0)*.13,u=[...mix(p,e,t),h],v=[...mix(q,g,t),h];return [[[...p,y0],[...q,y0],v,u],[u,v,[...g,top],[...e,top]]]}
    lay([...slope(a,b,r,s,y),...slope(c,d,s,r,yc)],base,{over,skirt:{ink:ROUGH,kind:PLASTER}});loose('#cf8b6f',PLAIN,()=>k.beam([r[0],top+.05,r[1]],[s[0],top+.05,s[1]],.26,.18))
  }
  /** A boulder with its foot at y. */
  const stone=(x,z,r,y)=>{const t=r*(.6+roll()*.9),n=6,dx=(roll()-.5)*r*.7,dz=(roll()-.5)*r*.7,at=Array.from({length:n},()=>.75+roll()*.5),lay=(w,h,s)=>at.map((v,i)=>[x+dx*s+Math.sin(-i*1.047)*r*w*v,y+h*(1+(at[(i+2)%n]-1)*s*.9),z+dz*s-Math.cos(-i*1.047)*r*w*v]),L=[lay(.85,-r*.5,0),lay(1,t*.35,.4),lay(.5,t,1)]
    loose(['#9f9684','#8d8473','#aaa18f','#7d7566'][Math.floor(roll()*4)],PLAIN,()=>{for(const q of [0,1])for(let i=0;i<n;i++){const j=(i+1)%n;k.quad(L[q][i],L[q][j],L[q+1][j],L[q+1][i])}k.polygon(L[2])})}
  const W=[.85,1.6,{bars:[2,3],e:.13}],pipe=(x,z,y0,y1)=>loose('#99a1a5',PLAIN,()=>{k.cone(x,z,.06,.06,y0,y1,7);k.cone(x,z,.1,.14,y1-.1,y1+.2,7)})
  const foot=(ring,y,openings=[])=>paint(WALL,FIELD,()=>k.solid(grow(ring,.1),.9,y,{openings,top:[COPE,PLAIN]}))

  /* ---- The north wing ---- */
  k.using(story(['North wing','Nordflügel'],['The older and longer wing stands with its feet in the moat. Ernst von Miltitz bought the estate in 1550 and had the medieval castle turned into a Renaissance house. The gables with scrolls and obelisks date from that rebuilding, which was largely finished by 1594.','Der längere Flügel steht mit den Füßen im Wassergraben. Ernst von Miltitz kaufte das Gut 1550 und ließ die mittelalterliche Burg zum Renaissanceschloss umbauen. Die Giebel mit Voluten und Obelisken stammen von diesem Umbau, der 1594 weitgehend fertig war.']),()=>{
    const [n,w,s,e]=facesOf(NORTH),body=[[9.2,.5],[-12.3,.5],[-10.95,12.7],[9.2,12.7]]
    foot(NORTH,4.15,[[facesOf(grow(NORTH,.1))[0].at(10),3,'round',.8,1,.5,'dark'],[facesOf(grow(NORTH,.1))[1].at(6),3.1,'round',.55,.85,.5,'dark']])
    paint(ROUGH,PLASTER,()=>k.solid(body,4.1,12.8,{openings:[
      ...ranks(n,[[10.6,[2.5,6.1,9.4,13.4,18.1],.85,1.75,W[2]],[6.2,[2.5,6.2,9.35,13.4,18.45],.85,1.55,W[2]]]),
      ...ranks(e,[[10.45,[2.35,4.75,9.9],1,1.6,W[2]],[6.15,[2.35,4.75,9.9],1,1.5,W[2]]]),
      ...ranks(w,[[10.6,[2.6,6.1,10.9],.9,1.8,W[2]],[6.1,[2.65,7.3,10.5],.85,1.5,W[2]]])]}))
    paint(CREAM,PLASTER,()=>k.solid([[9.2,12.7],[-8,12.7],[-8,13.1],[9.2,13.1]],4.1,12.8,{openings:ranks(s,[[10.5,[s.long-4.2,s.long-1.8],1.05,1.6,{bars:[2,1],e:.13}],[6.1,[s.long-4.2,s.long-1.8],1.05,1.5,W[2]]])}))
    loose('#ddd3ba',PLAIN,()=>{for(let i=0;i<14;i++){const l=i%2?.5:.75;block(s,s.long-l,s.long+.01,4.3+i*.6,4.82+i*.6,.03)}})
    strings(NORTH,[12.5],{ink:STONE,h:.3,out:.16,skip:[1,3]})
    saddle([[8.65,.5],[-11.8,.5]],[[-10.5,13.15],[8.65,13.1]],[[8.65,6.8],[-11.2,6.8]],12.8,20.9)
    gable(e,6.3,[[12.8,6.35,14.1],[16.05,4.28,17.1]],[19.3,2,19.95,21],[[14.55,[3.1,5.3,7.4,9.55],.8,1.1,{bars:[2,3],e:.11}],[17.75,[5.25,7.4],.5,.85,{bars:[2,2],e:.1}]],[[-.42,19.85],[.42,19.85]])
    gable(w,6.4,[[12.8,6.4,14.1],[16.05,4.28,17.1]],[19.3,2,19.95,21],[[14.55,[3.15,5.35,7.5,9.65],.8,1.1,{bars:[2,3],e:.11}],[17.75,[5.3,7.5],.5,.85,{bars:[2,2],e:.1}]],[[-.42,19.85],[.42,19.85]])
    // The cross gable over the moat.
    const g=n.part(7.75,14),x0=1.45,x1=-4.8,mid=(x0+x1)/2;paint(ROUGH,PLASTER,()=>k.solid([[x0,.5],[x1,.5],[x1,5],[x0,5]],12.75,16,{openings:ranks(g,[[14.25,[1.45,3.15,4.8],.8,1.15,{bars:[2,3],e:.11}]])}))
    saddle([[x0,6.6],[x0,1]],[[x1,1],[x1,6.6]],[[mid,6.6],[mid,1]],16,20.7,{over:.25})
    gable(g,3.12,[[16,3.12,16.75]],[19.1,1.62,19.7,20.9],[[17.55,[2.25,3.95],.55,.85,{bars:[2,2],e:.1}]],[[-.36,19.6],[.36,19.6]])
    pipe(9.0,13.25,4.6,12.5);pipe(1.6,.36,3.2,12.6)
  })
  k.using(story(['Knight on the gable wall','Ritter an der Giebelwand'],['A knight in armour, carved in stone and set into the wall, looks over the moat to the east.','Ein steinerner Ritter in Rüstung, in die Wand eingelassen, blickt über den Graben nach Osten.']),()=>{
    const e=facesOf(NORTH)[3],u=7.45,[x,z]=e.at(u,.1);loose('#b9b09c',PLAIN,()=>{k.polygon([[-.62,7.45],[.62,7.45],[.62,9.5],[.38,10.1],[0,10.3],[-.38,10.1],[-.62,9.5]].map(([a,y])=>V(e,u+a,y,.03)));block(e,u-.75,u+.75,7.2,7.42,.34)})
    m.figure(x,7.42,z,2.35,{ink:'#8f8674',turn:90});loose('#8f8674',PLAIN,()=>{k.beam(V(e,u-.5,7.5,.3),V(e,u-.42,9.3,.3),.07);k.beam(V(e,u-.62,8.25,.32),V(e,u-.34,8.25,.32),.06);k.cone(...e.at(u,.12),.05,.16,9.72,10.02,7);for(const s of [-1,1])k.beam(V(e,u+s*.17,7.45,.2),V(e,u+s*.13,8.5,.2),.18)})
    loose('#a2977f',PLAIN,()=>k.polygon([[.12,8.55],[.3,8.0],[.5,8.55],[.5,9.05],[.12,9.05]].map(([a,y])=>V(e,u+a,y,.42))))
  })

  /* ---- The south block and the part between ---- */
  k.using(story(['South house','Südhaus'],['The southern house is one storey higher. The oldest part of the castle, a tower house in the water, is first recorded in 1274.','Das südliche Haus ist ein Geschoss höher. Der älteste Kern des Schlosses, ein Turm im Wasser, wird 1274 zum ersten Mal genannt.']),()=>{
    const link=[[-2,12.8],[-10.9,12.8],[-10.5,16.5],[-2,16.5]],l=facesOf(link)[1];foot(link,4.15)
    paint(ROUGH,PLASTER,()=>k.solid(link,4.1,13.3,{openings:ranks(l,[[10.6,[.85,2.75],.9,1.8,W[2]],[6.1,[.95,2.8],.9,1.6,W[2]]])}));strings(link,[12.95],{ink:STONE,h:.3,out:.16,skip:[0,2,3]})
    lay([[[-10.85,10.5,13.3],[-10.5,16.3,13.3],[-5.1,16.3,20.55],[-5.7,7.5,20.55]],[[-1.6,16.3,16],[-1.6,7.5,16],[-5.7,7.5,20.55],[-5.1,16.3,20.55]]],13.3,{over:.35,skirt:{ink:ROUGH,kind:PLASTER}})
    lay([[[-8,16.2,16.5],[-7.6,20.5,16.5],[-4.8,20.5,20.6],[-5.1,16.2,20.55]],[[-1.6,20.5,16.5],[-1.9,16.2,16.5],[-5.1,16.2,20.55],[-4.8,20.5,20.6]]],16.4,{over:0})
    const [n,w,s,e]=facesOf(SOUTH);void n;foot(SOUTH,4.15)
    paint(ROUGH,PLASTER,()=>k.solid(SOUTH,4.1,16.35,{openings:[
      ...ranks(w,[[10.6,[2.25,5.2],1.05,2.1,W[2]],[15.1,[2.25,6.3],.85,1.2,{bars:[2,3],e:.13}],[6.9,[2.7],.16,.7,{bars:null,rim:null,back:'dark'}]]),
      ...ranks(e,[[14.85,[2.55,4.6,6.6],.8,1.2,{bars:[2,3],e:.13}],[10.55,[2.7,4.75,6.6],1,1.7,W[2]],[7.05,[2.8],.85,1.2,W[2]],[5.5,[4.95],1.35,2,{kind:'segment',back:'door',bars:null,e:.2}]]),
      ...ranks(s,[[14.7,[3.3],.85,1.1,{bars:[2,3],e:.11}],[10.15,[3.25],1,2.3,{bars:[1,4],e:.14}],[6.8,[3.6],.8,1,{bars:[2,2],e:.1}]])]}))
    strings(SOUTH,[16.05],{ink:STONE,h:.3,out:.16,skip:[0,1,3]})
    const mw=4.62,me=4.6,q=w.at(mw),r=e.at(me);saddle([[.5,16.2],[-9.95,16.2]],[[-9,25.4],[.5,25.1]],[[.5,r[1]],[-9.45,q[1]]],16.35,20.75)
    gable(w,mw,[[16.3,4.66,17.4]],[19.5,2.5,20.5,22],[[18.45,[mw-1.05,mw+1.05],.6,.95,{bars:[2,2],e:.11}]],[[-.45,20.45],[.45,20.45]])
    gable(e,me,[[16.3,4.55,17.4]],[19.5,2.45,20.5,22],[[18.45,[me-1.07,me+1.07],.55,.95,{bars:[2,2],e:.11}]],[[-.45,20.45],[.45,20.45]])
    const g=s.part(1.9,8.9),x=.5*(g.at(0)[0]+g.at(7)[0]);saddle([[x-3.3,20.4],[x-3.3,24.7]],[[x+3.3,24.7],[x+3.3,20.4]],[[x,20.4],[x,24.7]],16.4,20.65,{over:.15})
    gable(g,3.5,[[16.35,3.5,17.15]],[19.45,1.95,20.15,21.7],[[17.85,[2.65,4.35],.6,1,{bars:[2,2],e:.11}]],[[-.4,20],[.4,20]],{foot:false})
    pipe(-10.72,16.0,4.2,13.1);pipe(-9.3,25.55,9.1,16.1);loose('#99a1a5',PLAIN,()=>k.beam([-9.3,9.1,25.55],[-9.9,8.2,25.75],.12))
    // Lamp on the western wall and the patch on the southern one.
    loose('#f0eee6',PLAIN,()=>{block(w,7.0,7.35,8.1,8.35,.3);block(s,2.5,2.85,12.5,13,.04)})
    // Rough piers that hold the two southern corners.
    k.using({ink:WALL,kind:RUBBLE,loose:true},()=>{taper([[-12.1,23.5],[-11.7,27.2],[-9.2,26.9],[-9.5,23.3]],.9,[[-9.85,23.7],[-9.55,25.9],[-9.0,25.85],[-9.3,23.6]],9)})
    k.using({ink:'#8b8170',kind:RUBBLE,loose:true},()=>{taper([[2.5,23.1],[2.4,26.5],[.4,26.3],[.5,23.1]],COURT-1,[[1.25,23.6],[1.25,25.3],[.6,25.3],[.6,23.6]],9)})
  })

  /* ---- The stair tower ---- */
  k.using(story(['Stair tower','Treppenturm'],['The round tower with its pointed windows was added in the 19th century in the corner of the court. It holds the stairs of both houses. In 2013 a crane set the restored point back on top.','Der runde Turm mit den Spitzbogenfenstern kam im 19. Jahrhundert in die Ecke des Hofs. Er enthält die Treppe für beide Häuser. 2013 hob ein Kran die erneuerte Spitze wieder hinauf.']),()=>{
    const B=132,low=side(TX,TZ,4.1,B,1.9),c=low.long/2,g=(f,u,y0,w,h,kind,o)=>glass(f,u,y0+h/2,w,h,{kind,e:.14,...o})
    const ring=drum(TX,TZ,4.1,[[B,1.9]],40),open=[g(low,c,COURT+.1,1.15,1.75,'segment',{back:'door',bars:null}),g(low,c,6.9,1.4,2.9,'pointed',{bars:[3,4]}),g(low,c,11.7,1.35,2.1,'rect',{bars:[4,4]})]
    paint(SMOOTH,PLASTER,()=>k.solid(ring,1,15.7,{openings:open,top:[COPE,PLAIN]}))
    loose(COPE,PLAIN,()=>{k.cone(TX,TZ,4.12,4.3,15.35,15.55,40);k.cone(TX,TZ,4.3,2,15.55,15.95,40)})
    const bear=[122,212,302,32],up=drum(TX,TZ,2.05,bear.map(b=>[b,1.3]),28);paint(SMOOTH,PLASTER,()=>k.solid(up,15.5,22.25,{openings:bear.map(b=>{const f=side(TX,TZ,2.05,b,1.3);return g(f,f.long/2,17.1,1.05,3.1,'pointed',{bars:[3,5],e:.1})})}))
    loose(COPE,PLAIN,()=>{k.cone(TX,TZ,2.1,2.35,21.95,22.3,28)})
    k.using({ink:LEAD,kind:SLATE,loose:'roof'},()=>{k.cone(TX,TZ,2.48,1.95,22.28,23.1,28);k.cone(TX,TZ,1.95,.1,23.1,31.5,28)})
    loose(LEAD,PLAIN,()=>k.cone(TX,TZ,.13,.13,31,31.8,10));loose('#d8b04a',IRON,()=>{k.cone(TX,TZ,.06,.3,31.7,32,12);k.cone(TX,TZ,.3,.06,32,32.3,12);k.cone(TX,TZ,.035,.03,32.2,33.6,6);const a=[.9,.35],q=(t,y)=>[TX+a[0]*t,y,TZ+a[1]*t],flag=[q(-.45,32.95),q(.75,32.8),q(.55,33.08),q(.75,33.35),q(-.3,33.25)];k.polygon(flag);k.polygon([...flag].reverse())})
    // Tracery, the iron rail, the arms of Arnim and the plaque.
    loose(STONE,PLAIN,()=>{m.arch(low,c-.35,8.75,8.75,.3,.07,-.14,8);m.arch(low,c+.35,8.75,8.75,.3,.07,-.14,8);block(low,c-1,c+1,6.55,6.75,.22);block(low,c-.95,c+.95,11.35,11.55,.16);block(low,c-.34,c+.34,14,14.55,.05);block(low,c-.5,c+.5,10.3,11.2,.06)})
    loose('#3b3a38',IRON,()=>{for(let i=0;i<=10;i++)k.beam(V(low,c-.85+i*.17,6.75,.2),V(low,c-.85+i*.17,7.6,.2),.03);for(const y of [6.85,7.6])k.beam(V(low,c-.88,y,.2),V(low,c+.88,y,.2),.05)})
    loose('#9f3b34',PLAIN,()=>k.polygon([[-.3,10.62],[0,10.34],[.3,10.62],[.3,11.05],[-.3,11.05]].map(([a,y])=>V(low,c+a,y,.09))));loose('#f1ede2',PLAIN,()=>{for(const y of [10.68,10.92])plate(low,c-.28,c+.28,y-.05,y+.05,.1)});loose('#8d8470',PLAIN,()=>{for(const s of [-1,1]){k.beam(V(low,c+s*.1,11.1,.1),V(low,c+s*.3,11.28,.1),.07);k.beam(V(low,c+s*.3,11.28,.1),V(low,c+s*.24,11.5,.1),.06)}})
  })

  /* ---- The annexe with its flat roof and the portico ---- */
  k.using(story(['Annexe and balcony','Anbau und Altan'],['The smooth annexe with its pierced parapet was built before the southern front in the 19th century. Beside it a flat roof on a pier shelters the way in from the bridge.','Der glatte Anbau mit der durchbrochenen Brüstung kam im 19. Jahrhundert vor die Südseite. Daneben schützt ein flaches Dach auf einem Pfeiler den Zugang von der Brücke.']),()=>{
    const A=[[.55,24.9],[-4.4,24.9],[-4.4,27.6],[.55,27.5]],[,w,s,e]=facesOf(A),pair=(y,wide,h)=>[y,[2.45-wide/2-.13,2.45+wide/2+.13],wide,h,{bars:[2,3],e:.11}]
    paint(CREAM,PLASTER,()=>k.solid(A,COURT-1.5,15.2,{top:['#8e8b84',PLAIN],openings:[...ranks(s,[pair(14.3,.62,1.1),pair(10.05,.7,1.35),[10.4,[1],.3,.6,{bars:null,e:.07}],[6.15,[2.5],.95,2.8,{kind:'segment',back:'door',bars:[2,1],e:.18}]]),...ranks(w,[[14.2,[1.6],.55,1.2,{bars:[1,2],e:.1}],[9.9,[1.6],.75,2.4,{bars:null,back:'stone',deep:.1,e:.1}]]),...ranks(e,[[12.4,[1.2],.75,1,{bars:[2,2],e:.1}]])]}))
    loose('#8f8878',PLAIN,()=>{for(const f of [w,s,e]){block(f,-.12,f.long+.12,15.05,15.25,.2);block(f,-.1,f.long+.1,16,16.2,.16,-.3);block(f,0,f.long,15.25,15.4,.06,-.2);const n=Math.round(f.long/.62);for(let i=0;i<=n;i++){const u=Math.min(f.long-.16,Math.max(.16,f.long*i/n));block(f,u-.13,u+.13,15.4,16,.04,-.2)}}
      // The hood of the door on its brackets.
      block(s,1.65,3.35,7.95,8.15,.45);block(s,1.75,3.25,7.8,7.95,.3);for(const u of [1.85,3.15]){block(s,u-.12,u+.12,7.35,7.8,.3,-.05,.08)}})
    const S=[[-4.3,25.1],[-9.6,25.2],[-9.6,28.5],[-4.3,28.5]];paint(CREAM,PLASTER,()=>{k.solid(S,8,8.7);k.solid(ccw([[-9.6,27.85],[-9,27.85],[-9,28.5],[-9.6,28.5]]),COURT-1.4,8);k.solid(ccw([[-5,27.5],[-4.35,27.5],[-4.35,28.5],[-5,28.5]]),COURT-1.4,8);k.solid(ccw([[-9.6,26.9],[-9.2,26.9],[-9.2,27.9],[-9.6,27.9]]),COURT-1.4,8)})
    loose('#77736a',PLAIN,()=>k.solid(grow(S,.14),8.7,8.85))
    loose('#8a7358',WOOD,()=>{for(const [x,z,l,t] of [[-8.3,26.2,2.6,.5],[-8,26.2,2.3,.35],[-7.7,26.2,2.5,.6]])k.beam([x,COURT,z+.9],[x+t,COURT+l,z],.22,.06)})
  })

  /* ---- Court, moat and pond ---- */
  k.water(ccw(POND),WATER)
  loose(WALL,RUBBLE,()=>{
    k.solid(ccw([[10.5,12.9],[10.5,25.2],[10,25.2],[10,13.4],[9.1,13.4],[9.1,12.9]]),.9,COURT+.55,{top:[COPE,PLAIN]})
  })
  // Walls that hold the banks of the moat.
  loose(WALL,RUBBLE,()=>{
    for(const [a,b] of [[[-15.5,-8.9],[14.4,-11.2]],[[26.1,-9],[26.1,24.8]],[[9.5,25],[26.1,24.8]],[[-10.2,28.8],[-10.2,31.4]],[[-29.2,33.5],[-29.2,0]],[[13.4,29.3],[26.9,27.6]]]){const f=face(a,b),r=ccw([f.at(0,-.25),f.at(f.long,-.25),f.at(f.long,.25),f.at(0,.25)]);k.solid(r,.9,a[0]===-10.2?COURT+.3:a[0]===-29.2?4.25:a[1]>20?4.55:3.95,{top:[COPE,PLAIN]})}
  })
  k.using(story(['West bridge','Westbrücke'],['A bridge of sandstone with three arches leads from the west to the castle. It was repaired in 2020.','Eine Sandsteinbrücke mit drei Bögen führt von Westen zum Schloss. Sie wurde 2020 instand gesetzt.']),()=>{
    const a=[-28.6,35.6],b=[-9.4,30.2],f=face(a,b),w=1.75,y=4.95,r=ccw([f.at(0,-w),f.at(0,w),f.at(f.long,w),f.at(f.long,-w)]),fs=facesOf(r).filter(q=>q.long>10)
    paint('#b5a482',RUBBLE,()=>k.solid(r,.8,y,{top:['#b9ac91',PAVING],openings:fs.flatMap(q=>[4.6,10,15.4].map(u=>{const t=q.d[0]>0?u:q.long-u;return [q.at(t),1,'round',3.5,3.1,1.6,'dark']}))}))
    paint('#b5a482',RUBBLE,()=>{for(const q of fs)k.solid(ccw([q.at(0,-.36),q.at(q.long,-.36),q.at(q.long,.06),q.at(0,.06)]),y-.05,y+.9)});loose('#9c9078',PLAIN,()=>{for(const q of fs){block(q,-.05,q.long+.05,y+.9,y+1.06,.14,-.44);for(const u of [4.6,10,15.4])m.arch(q,q.d[0]>0?u:q.long-u,2.35,2.35,1.75,.26,.05,12)}for(const u of [7.3,12.7])k.beam(V(fs.find(q=>q.d[0]>0)??fs[0],u,.9,.25),V(fs.find(q=>q.d[0]>0)??fs[0],u,3.4,.1),.9,.5)})
    // The wall along the pond, which goes on from the bridge, with its pier.
    const g=face([-9.5,31.9],[1.2,31.9]);paint('#b5a482',RUBBLE,()=>{k.solid(ccw([g.at(0,-.22),g.at(g.long,-.22),g.at(g.long,.22),g.at(0,.22)]),.8,5.75);k.solid(ccw([g.at(6.4,0),g.at(7.3,0),g.at(7.3,.6),g.at(6.4,.6)]),.8,5.4)});loose('#9c9078',PLAIN,()=>block(g,-.1,g.long+.1,5.75,5.9,.32,-.32))
  })
  const rail=(list,h=1.05)=>loose('#8c7a60',WOOD,()=>{list.slice(1).forEach((q,i)=>{const f=face(list[i],q),n=Math.max(1,Math.round(f.long/2.4));for(let j=0;j<=n;j++){const [x,z]=f.at(f.long*j/n),y=ground(x,z);k.beam([x,y-.3,z],[x,y+h,z],.13);if(j<n){const [c,d]=f.at(f.long*(j+1)/n),e=ground(c,d);for(const t of [.96,.5])k.beam([x,y+h*t,z],[c,e+h*t,d],.09)}}})})
  rail([[11,25.6],[28.5,25.4]]);rail([[13.4,29.2],[28.5,28.9]]);rail([[-17,-10.3],[-3,-11.3]]);rail([[2,-11.9],[15,-12.6]]);rail([[-30,-3],[-30,14],[-30,31.5]])
  k.using(story(['Duck house','Entenhaus'],['A small house for ducks stands on an island of stones in the pond. The moat and pond were empty for years; water has been running in again since January 2024.','Auf einer Insel aus Steinen steht im Teich ein Häuschen für Enten. Graben und Teich lagen jahrelang trocken; seit Januar 2024 läuft wieder Wasser ein.']),()=>{
    const [x,z]=[-7,45.5],oct=(r,t=0)=>Array.from({length:8},(_,i)=>[x+Math.sin(t-i*.7854)*r,z-Math.cos(t-i*.7854)*r]);k.using({ink:'#7d7767',kind:EARTH,loose:true},()=>k.cone(x,z,2.9,1.9,.8,3.2,12))
    paint('#8f8b80',PLAIN,()=>k.solid(oct(.85),3.1,4.2,{openings:[2,6].map(i=>[facesOf(oct(.85))[i].at(.325),3.35,'rect',.42,.6,.3,'dark'])}));loose('#7e97a6',PLAIN,()=>{k.solid(oct(.88),4.2,5);k.cone(x,z,1.35,.12,4.98,5.75,8);k.cone(x,z,.06,.03,5.7,6.2,6)})
    loose('#c9d5da',PLAIN,()=>facesOf(oct(.9)).forEach(f=>{for(let i=0;i<4;i++){k.beam(V(f,i*.17,4.22,.01),V(f,Math.min(.68,i*.17+.34),4.98,.01),.025);k.beam(V(f,i*.17,4.98,.01),V(f,Math.min(.68,i*.17+.34),4.22,.01),.025)}}))
    for(let i=0;i<22;i++){const a=i*.2856+roll()*.1,r=2.2+roll()*.7;stone(x+Math.sin(a)*r,z-Math.cos(a)*r*.9,.55+roll()*.5,2.7+roll()*.15)}
  })
  // The rock garden in the pond.
  for(let i=0;i<46;i++){const a=i/46*6.2832,r=.82+roll()*.2;stone(7+Math.sin(a)*6.6*r,36.6-Math.cos(a)*5*r,.8+roll()*.9,2.7+roll()*1.1)}
  for(let i=0;i<14;i++)stone(3+roll()*8.5,33.5+roll()*5.5,.6+roll()*.6,4.3)

  /* ---- Plants and people ---- */
  for(const [x,z,h,kind,ink] of [[13.5,34,23,'cypress','#4f6f3a'],[33,44,18,'round','#4d6c35'],[30,18,15,'round','#5f7f40'],[-36,-14,20,'round','#5a7a3c'],[20,-28,19,'round','#47662f'],[-22,-20,17,'round','#55753a'],[-32,52,18,'round','#4d6c35'],[-14,74,15,'round','#5f7f40']])p.tree(x,z,{kind,h,ink})
  for(let i=0;i<20;i++){const a=roll()*6.2832;p.tree(7+Math.sin(a)*5*roll(),36.5-Math.cos(a)*3.6*roll(),{kind:'bush',h:.7+roll()*.9,ink:roll()<.5?'#5f7d3c':'#4f7038'})}
  for(const [x,z,turn,coat,y] of [[-20,33.3,110,'#8a4a44',4.97],[-12,31,70,'#4f6a86',4.97],[5,20,300,'#c0b49a'],[6.2,20.6,280,'#5b6b50'],[5.5,28,10,'#4f6a86'],[20,27.4,250,'#8a5a4a'],[-4,-13,180,'#c0b49a'],[31,2,270,'#5b6b50']])p.person(x,z,turn,{coat,...y?{y}:{}})
}

export const castle=surveyed({
  id:'oberau',office:'sn',survey:250,name:['Oberau Moated Castle','Wasserschloss Oberau'],place:['Niederau near Meissen, Saxony','Niederau bei Meißen, Sachsen'],spot:[13.5544,51.1849],zero:128,seed:37,reach:120,farthest:1100,
  field:[0,10,260,260],shade:[0,15,75],fields:0,soil:{uGrass:'#6c8743',uDry:'#8a9450',uSoil:'#9b8f76',uRock:'#918b80',uTree:'#3f5a31'},sun:[170,42],air:['#7ea9d3','#dde6ea'],
  stages:[[2025,['Today','Heute'],['The Renaissance castle after the repair of its walls and roofs, with water in the moat again.','Das Renaissanceschloss nach der Erneuerung von Mauern und Dächern, mit Wasser im Graben.']]],
  table:[-1,18,31,152],home:[[1,14.5,17],177,8,60],mini:{view:[[-3,9,14],150,24,70],foot:-2},
  sights:[
    [['Castle and pond','Schloss und Teich'],[-2,9,18],176,6,47],[['Court and stair tower','Hof und Treppenturm'],[0,13,12],112,10,35],[['Gable and knight','Giebel und Ritter'],[9,11,7],82,6,34],[['North front over the moat','Nordseite am Graben'],[-2,10.5,1],12,8,40],
    [['West gables','Westgiebel'],[-10,11,14],246,2,21],[['West bridge','Westbrücke'],[-16,6,31],190,8,31],[['From above','Von oben'],[0,5,18],150,42,110]],
  story:[
    ['A castle in the water at Oberau is first recorded in 1274. Ernst von Miltitz bought it in 1550 and had it turned into a Renaissance house with scrolled gables, largely finished by 1594.','Eine Burg im Wasser bei Oberau wird 1274 zum ersten Mal genannt. Ernst von Miltitz kaufte sie 1550 und ließ sie zum Renaissanceschloss mit Volutengiebeln umbauen, das 1594 weitgehend fertig war.'],
    ['King Charles XII of Sweden stayed here in 1706 and 1707, when his army held Saxony in the Great Northern War. In the 19th century the stair tower with its pointed windows was added; from 1865 the house belonged to the von Arnim family.','König Karl XII. von Schweden wohnte hier 1706 und 1707, als sein Heer im Großen Nordischen Krieg Sachsen besetzt hielt. Im 19. Jahrhundert kam der Treppenturm mit Spitzbogenfenstern hinzu; ab 1865 gehörte das Haus der Familie von Arnim.'],
    ['After 1945 the castle was plundered and was to be pulled down; instead it was divided into flats until 1992. It belongs to the municipality of Niederau. Since 2012 an association has worked for it, walls and roofs have been repaired, and in January 2024 water ran into the moat again.','Nach 1945 wurde das Schloss geplündert und sollte abgerissen werden; stattdessen gab es hier bis 1992 Wohnungen. Es gehört der Gemeinde Niederau. Seit 2012 setzt sich ein Förderverein dafür ein, Mauern und Dächer sind erneuert, und im Januar 2024 lief wieder Wasser in den Graben.']],
  about:['Walls, roofs, tower and the ground follow the official building, surface and terrain models of Saxony. Windows, scrolled gables, the knight, the arms and the bridge were drawn after photographs; their sizes are partly estimated. The survey shows the moat still dry; the level of the water follows photographs of 2024. The model does not show the rooms.','Mauern, Dächer, Turm und Gelände folgen den amtlichen Gebäude-, Oberflächen- und Geländemodellen Sachsens. Fenster, Volutengiebel, Ritter, Wappen und Brücke wurden nach Fotos gezeichnet, ihre Maße sind zum Teil geschätzt. Die Vermessung zeigt den Graben noch trocken; der Wasserstand folgt Fotos von 2024. Räume zeigt das Modell nicht.'],
  sources:[['Ancient History Sites: Schloss Oberau','https://www.ancient-history-sites.com/sites/schloss-oberau/']],
  look:{wall:['#ddd0b4',PLASTER],roof:['#9a5a45'],without:DRAWN},woods:[1600,.25],clear:(x,z)=>within(OPEN,x,z),
  land:(x,z,natural)=>within(YARD,x,z)?COURT:within(MOAT,x,z)||within(BED,x,z)?Math.min(natural,1.8):natural,more
})
