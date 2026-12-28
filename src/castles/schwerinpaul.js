import {surveyed} from './survey.js'
import {town} from './schwerinTown.js'
import {brickwork} from './brickgothic.js'
import {PLAIN,SLATE,within} from './kit.js'

// St Paul's in Schwerin, neo-Gothic, drawn along its own axis: u to the choir, w to the south, metres from the crossing of the survey's
// frame; y 0 is the ground 55.8 m above the sea. Outlines and heights are measured, everything on them stands by scale from photographs.
const turn=-10,A=Math.cos(turn/57.29578),B=Math.sin(turn/57.29578),D=(u,w)=>[u*A-(w+.4)*B,u*B+(w+.4)*A]
const YELLOW='#dcbd72',ROOF='#6b6e71',COPPER='#6f9f90'

export function church(k,{fine=true}={}){
  const b=brickwork(k,{D,turn,fine,copper:COPPER,brick:'#9d7362',deep:'#7f5246'}),{c,P,at,side,sides,wall,gabled,window,niche,portal,ledge,frieze,buttress,roof,ridge,prism,spire,coping,clock,block,loose,strip,disc,ogive,fill}=b
  const item=(name,text,draw)=>k.using({item:{name,text}},draw),slate={ink:ROOF,kind:SLATE},dark={lattice:true,ink:'#7f8a78',h:1}
  const along=(u0,u1,w,s)=>{const f=s>0?side([u0,w],[u1,w]):side([u1,-w],[u0,-w]);f.on=u=>s>0?u-u0:u1-u;return f}
  /** A yellow pinnacle of terracotta. */
  const pinnacle=(u,w,r,y0,y1,tip,ink=YELLOW)=>{prism(u,w,[[r,y0],[r,y1],[r*1.35,y1+.1],[r*1.35,y1+.3],[r*.9,y1+.3],[.03,tip]],{n:4,ink,kind:PLAIN});if(fine){const [x,z]=D(u,w);loose(ink,()=>{for(const t of [.3,.55,.8])k.cone(x,z,r*(1.3-t),.03,y1+(tip-y1)*t,y1+(tip-y1)*t+.3,5);k.cone(x,z,.05,.2,tip-.1,tip+.25,5)})}}
  item(['Nave','Langhaus'],['A hall church with three aisles under one wide roof. Theodor Krüger built it from 1863 to 1869 for the growing quarter by the railway, in the forms of the 13th century.','Eine dreischiffige Hallenkirche unter einem einzigen breiten Dach. Theodor Krüger baute sie von 1863 bis 1869 für die wachsende Vorstadt, in den Formen des 13. Jahrhunderts.'],()=>{
    for(const s of [1,-1]){
      const f=along(-21.5,.8,9.9,s);wall(f,-3,17,[-18.4,-12.4,-6.9,-1.5].map(u=>window(f,f.on(u),4.6,2.5,9.6,{n:3,rose:true})));frieze(f,15.8,dark);ledge(f,2.6);ledge(f,4.1,{h:.18,out:.1})
      for(const u of [-20.9,-15.1,-9.7,-4.2])buttress(f,f.on(u),1.1,[[-3,4,1.7],[4,10,1.3],[10,14.6,.9]],{cap:u>-20?COPPER:c.glaze})
      roof([[-21.5,s*10.4,16.7],[6.3,s*10.4,16.7],[6.3,0,28.1],[-21.5,0,28.1]],slate)
      // The west end beside the tower, half a gable with yellow niches, and the round stairs before it.
      const g=s>0?side([-21.5,4.8],[-21.5,9.9]):side([-21.5,-9.9],[-21.5,-4.8]),r=s>0?[[0,-3],[5.1,-3],[5.1,17],[0,22.8]]:[[0,-3],[5.1,-3],[5.1,22.8],[0,17]];wall(g,0,0,[niche(g,s>0?1.4:3.7,15.6,.9,4,{ink:YELLOW}),niche(g,s>0?3:2.1,15.6,.9,2.4,{ink:YELLOW})],{ring:r});pinnacle(-21.2,s*9.7,.45,16.6,19,21.5,c.brick)
      prism(-23.9,s*6.4,[[2,-3],[2,11.6],[2.15,11.7],[2.15,12]]).forEach(F=>{const h=F(2);if(fine)for(const y of [4,8.4])fill(h,h.long/2,y,ogive(.5,1.8),.02,'#38424a')});prism(-23.9,s*6.4,[[2.25,12],[.05,15.2]],{ink:COPPER,kind:PLAIN,roof:true})
    }
    ridge([-21.5,0,28.1],[6.3,0,28.1],ROOF)
  })
  const arm=s=>{
    const E=14.1,f=along(.8,11.8,E,s),m=5.5;wall(f,0,0,[window(f,m,7.6,4,9.6,{n:4,rose:true,steps:fine?3:0}),portal(f,m,.1,2,4.6,{steps:4}),
      ...[-1.15,1.15].map(v=>niche(f,m+v,18.9,1.25,5.2,{n:2,ink:YELLOW})),...[-3.5,3.5].map(v=>niche(f,m+v,18.6,1,2.1,{n:2,ink:YELLOW}))],{ring:gabled(f,-3,17.2,27.4)});frieze(f,17.4,{h:.7,ink:YELLOW,a:.4,b:10.6});coping(f,17.3,27.5);ledge(f,7,{a:m-3,b:m+3});ledge(f,2.6)
    loose(YELLOW,()=>k.polygon(disc(.75).map(([a,q])=>P(f,m+a,24.6+q,.04))));if(fine)loose(c.deep,()=>{strip(f,disc(.75).concat([[0,0]]).map(([a,q])=>[m+a,24.6+q]),.2,.1);for(let i=0;i<5;i++){const t=i*1.2566;strip(f,disc(.22,8).concat([[0,0]]).map(([a,q])=>[m+a+Math.sin(t)*.42,25.13+q+Math.cos(t)*.42]),.1,.12)}})
    if(fine)loose(c.deep,()=>{for(const e of [-1,1])k.beam(P(f,m+e*2.6,3.4,.3),P(f,m,7.2,.3),.35,.4)})
    for(const e of [-1,1]){
      const u=6.3+e*5.5,h=e>0===s>0?side([u,s*E],[u,s*9.9]):side([u,s*9.9],[u,s*E]);wall(h,-3,17.2,[window(h,h.long/2,5,1.6,8.6,{n:2})]);frieze(h,15.9,dark)
      const x=f.on(u-e*.6),t=f.on(u);buttress(f,x,1.1,[[-3,6,1.5],[6,12,1.1],[12,16.4,.8]],{cap:COPPER});buttress(h,Math.abs(h.at(0)[0]-D(u,s*E)[0])+Math.abs(h.at(0)[1]-D(u,s*E)[1])<.1?.6:h.long-.6,1.1,[[-3,6,1.5],[6,14,1]],{cap:COPPER});void t
      if(fine)fill(f,x,13,ogive(.6,2.2),.86,YELLOW);pinnacle(u-e*.5,s*(E-.2),.55,16.8,19.4,23.2,s>0&&e<0?YELLOW:c.brick)
    }
    for(const e of [-1,1])roof([[6.3+e*6,s*E,16.7],[6.3+e*6,0,16.7],[6.3,0,27.3],[6.3,s*E,27.3]],slate);ridge([6.3,0,27.3],[6.3,s*E,27.3],ROOF)
  }
  item(['South transept','Südliches Querhaus'],['The gable over the great window is filled with yellow panels. They stand out against the dark glazed bricks and the red wall.','Den Giebel über dem großen Fenster füllen gelbe Blenden. Sie heben sich von den dunkel glasierten Ziegeln und der roten Wand ab.'],()=>arm(1))
  item(['North transept','Nördliches Querhaus'],['The north front repeats the southern one with small changes in its panels.','Die Nordfront wiederholt die südliche mit kleinen Abweichungen in den Blenden.'],()=>arm(-1))
  item(['Roof turret','Dachreiter'],['A slim open turret of copper stands where nave and transept cross.','Ein schlanker, offener Dachreiter aus Kupfer steht über der Vierung.'],()=>{prism(6.3,0,[[1.2,26.4],[1.2,29.4],[1.35,29.5],[1.35,29.8]],{ink:'#4e5a55',kind:PLAIN});for(let i=0;i<8;i++){const a=(i+.5)*.7854,[x,z]=D(6.3+Math.cos(a)*1.1,Math.sin(a)*1.1);loose('#4e5a55',()=>k.cone(x,z,.12,.12,29.8,32.3,5))}prism(6.3,0,[[.5,29.8],[.5,32.3]],{ink:'#33302d',kind:PLAIN});prism(6.3,0,[[1.3,32.2],[1.3,32.6]],{ink:'#4e5a55',kind:PLAIN,cap:true});spire(6.3,0,1.2,32.6,42.6)})

  item(['Choir','Chor'],['An open gallery on dark columns runs below the roof of the apse, a form of Rhenish churches. Two round-the-corner stair towers with green caps stand beside it.','Unter dem Dach der Apsis läuft eine offene Galerie auf dunklen Säulen, eine Form rheinischer Kirchen. Zwei achteckige Türme mit grünen Hauben stehen daneben.'],()=>{
    for(const s of [1,-1]){
      const f=along(11.8,18.6,9.9,s);wall(f,-3,17,[window(f,f.on(14.4),5,2.2,9,{n:3,rose:true})]);frieze(f,15.8,dark);buttress(f,f.on(17.2),1.1,[[-3,4,1.6],[4,14,1.1]],{cap:COPPER});roof([[6.3,s*10.4,16.7],[18.8,s*10.4,16.7],[18.8,0,28.1],[6.3,0,28.1]],slate)
      const e=s>0?side([18.6,9.9],[18.6,5]):side([18.6,-5],[18.6,-9.9]);wall(e,0,0,[],{ring:s>0?[[0,-3],[4.9,-3],[4.9,22.6],[0,17]]:[[0,-3],[4.9,-3],[4.9,17],[0,22.6]]})
      const T=prism(20.1,s*7.2,[[2.05,-5],[2.05,22.6],[2.2,22.7],[2.2,23],[2,23.1],[2,27],[2.15,27.1],[2.15,27.5],[2,27.6],[2,32.4],[2.2,32.6],[2.2,33]]);for(const F of T){const h=F(2.02),m=h.long/2;fill(h,m,28.4,ogive(.75,3),.03,YELLOW);if(fine){fill(h,m,18,ogive(.6,2.2),.05,'#38424a');for(const y of [22,26.2,31.9])frieze(h,y,{...dark,h:.6,every:.8})}};spire(20.1,s*7.2,2.1,33,46.6)
    }
    const ring=[[18.6,5.8],[25.2,5.8],[28.9,2.25],[28.9,-2.25],[25.2,-5.8],[18.6,-5.8]],apex=[23.6,0,31.6]
    for(let i=1;i<ring.length;i++){
      const [p,q]=[ring[i-1],ring[i]],f=side(p,q),m=i===1?f.long-1.9:i===5?1.9:f.long/2,wide=i===1||i===5;wall(f,-5,19.6,[window(f,m,6.6,wide?2:2.7,11.4,{n:wide?2:3,rose:!wide}),niche(f,m,2.4,wide?2:2.7,3.2,{n:3})]);frieze(f,18.4,{ink:c.white,h:.7});ledge(f,.6);ledge(f,6,{h:.2})
      // The gallery of the apse: columns before a dark wall.
      loose('#4a2f28',()=>k.quad(P(f,0,19.6,-.9),P(f,f.long,19.6,-.9),P(f,f.long,23.2,-.9),P(f,0,23.2,-.9)));loose(c.deep,()=>block(f,0,f.long,19.4,19.8,.15,-1));const n=Math.round((f.long-.9)/1.05),step=(f.long-.9)/n
      loose('#2f2b2a',()=>{for(let j=1;j<n;j++){const [x,z]=f.at(.45+j*step,-.15);k.cone(x,z,.11,.1,19.8,22.1,6);k.cone(x,z,.1,.2,22.1,22.4,6)}});b.paint(c.brick,()=>{block(f,-.02,.5,19.6,23.2,.02,-.9);block(f,f.long-.5,f.long+.02,19.6,23.2,.02,-.9)})
      wall(f,0,0,Array.from({length:n},(_,j)=>[f.at(.45+(j+.5)*step),22.25,'round',step-.2,(step-.2)/2+.12,.4,'open']),{ring:[[0,22.2],[f.long,22.2],[f.long,25],[0,25]]});frieze(f,23.7,dark)
      const o=([u,w])=>[23+(u-23)*1.06,w*1.08,24.8];roof(wide?[o(p),o(q),apex,[18.6,0,31]]:[o(p),o(q),apex],{ink:'#7d8180',kind:SLATE});if(!wide)loose(COPPER,()=>k.beam(at(o(p)),at(apex),.22,.16))
      if(i<5){const [u,w]=q,l=Math.hypot(u-23,w),x=(u-23)/l,y=w/l,g=side([u-y*.55,w+x*.55],[u+y*.55,w-x*.55]);buttress(g,.55,1.1,[[-5,6,1.7],[6,15,1.2],[15,21.6,.7]],{cap:COPPER});fill(g,.55,19.8,[[-.3,0],[.3,0],[.3,1.5],[-.3,1.5]],.72,c.white)}
    }
    ridge([6.3,0,28.1],[18.6,0,28.1],ROOF);roof([[18.6,5.8,24.8],[18.6,-5.8,24.8],[18.6,0,31]],{ink:c.brick});const w=side([18.61,-5.8],[18.61,5.8]);wall(w,0,0,[],{ring:[[0,16],[11.6,16],[11.6,24.8],[5.8,31],[0,24.8]]});spire(23.6,0,.1,31.5,32.4,{ball:.25,mast:1.6,gold:'#3d3a36'})
  })
  item(['West tower','Westturm'],['The tower rises to 67 metres. From its square body with a gallery an octagon grows up, with eight gables round the foot of the spire. The golden pinnacles are of terracotta.','Der Turm ragt 67 Meter auf. Aus dem quadratischen Unterbau mit Umgang wächst ein Achteck, um den Fuß der Spitze stehen acht Giebel. Die goldgelben Fialen sind aus Terrakotta.'],()=>{
    const X=-25.4,H=4.75,fs=sides([[X-H,H],[X+H,H],[X+H,-H],[X-H,-H]])
    fs.forEach((f,i)=>{
      const m=H;wall(f,-3,35,[...i===1?[]:i===3?[portal(f,m,.1,2.2,6.4,{steps:4}),niche(f,m,9,3,3.4,{n:3,ink:c.brick})]:[],...i===1?[]:[window(f,m,16.4,2.4,9.6,{n:3,rose:true})],...[-1.15,1.15].map(v=>window(f,m+v,29,1.2,3.2,{n:1,panel:'#2a2522'}))]);ledge(f,2.6);frieze(f,13.6,{h:.9,ink:'#c9b9a0'});ledge(f,27.6);frieze(f,33,{...dark,h:1.1})
      for(const u of [.75,8.75])if(i!==1||u>0)buttress(f,u,1.3,i===1?[[22,28,1],[28,32.6,.6]]:[[-3,6,1.9],[6,15,1.6],[15,28,1.1],[28,32.6,.6]])
      // The balustrade of the gallery.
      loose(c.brick,()=>{block(f,-.4,2*H+.4,34.8,35.2,.5,-.2);block(f,-.4,2*H+.4,36.2,36.45,.45,.15);if(fine)for(let u=-.1;u<2*H+.2;u+=.62)block(f,u,u+.26,35.2,36.2,.4,.2)});clock(f,m,38.6,1.05,-.72)
      loose(YELLOW,()=>{for(const u of [1.6,7.9])k.quad(P(f,u-.25,28.8,.04),P(f,u+.25,28.8,.04),P(f,u+.25,31.6,.04),P(f,u-.25,31.6,.04))})
    })
    b.paint(c.deep,()=>k.lid([[X-H,H],[X+H,H],[X+H,-H],[X-H,-H]].map(p=>D(...p)),35))
    for(const [e,z] of [[-1,1],[1,1],[1,-1],[-1,-1]]){pinnacle(X+e*4.6,z*4.6,.62,34.6,40.2,45.6);for(const [p,q] of [[1,0],[0,1]])pinnacle(X+e*(4.6-p*1),z*(4.6-q*1),.24,35,39,41.6)}
    const R=3.9;prism(X,0,[[R,35],[R,47.2]]).forEach(F=>{const h=F(R),m=h.long/2;wall(h,0,0,[],{ring:[[0,47.1],[h.long,47.1],[m,50.8]],o:.02});fill(h,m,40.4,ogive(1.5,7),.05,'#2f363b');if(fine)loose(c.brick,()=>{strip(h,[[m,40.4],[m,46.4]],.16,.09);strip(h,ogive(1.8,7.2).slice(2).map(([a,q])=>[m+a,40.3+q]),.22,.1)});loose(c.glaze,()=>{for(const [a,q] of [[0,m],[m,h.long]])k.beam(P(h,a,a?50.9:47.1,.05),P(h,q,a?47.1:50.9,.05),.35,.3)});loose(c.brick,()=>block(h,-.25,.25,36,48.6,.28,-.1));const [x,z]=h.at(m,.1);loose(YELLOW,()=>k.cone(x,z,.14,.03,50.8,52,5))})
    prism(X,0,[[3.7,47.4],[1.55,58.4]],{ink:ROOF,kind:SLATE,roof:true}).forEach(F=>{const h=F(1.5);loose(COPPER,()=>k.tri(P(h,h.long/2-.32,58.2,.12),P(h,h.long/2+.32,58.2,.12),P(h,h.long/2,59.8,-.1),[[0,0],[1,0],[0,1]]))});prism(X,0,[[1.6,58.3],[1.6,58.6],[1.45,58.7],[.05,66]],{ink:ROOF,kind:SLATE,roof:true});spire(X,0,.08,65.4,66,{ball:.35,mast:1.9,gold:'#d9b34a'})
  })
}
const RING=[[-33,-12],[-33,13],[-1,16.5],[14,16.5],[31,9],[31,-9],[14,-16.5],[-1,-16.5]].map(p=>D(...p)),mine=b=>b.foot.some(r=>within(RING,...[0,1].map(i=>r.reduce((s,p)=>s+p[i],0)/r.length)))
export const castle=surveyed({
  id:'schwerinpaul',region:'schwerindom',office:'mv',survey:190,spot:[11.40819,53.6316],zero:55.8,name:['St Paul’s, Schwerin','Paulskirche Schwerin'],place:['Schwerin, Germany','Schwerin, Deutschland'],
  stages:[[2026,['Today','Heute'],['The church of 1869 on its hill west of the Pfaffenteich, with the west tower of 67 metres and three towers at the east.','Die Kirche von 1869 auf ihrem Hügel westlich des Pfaffenteichs, mit dem 67 Meter hohen Westturm und drei Türmen im Osten.']]],
  home:[[-4,29,0],215,11,155],mini:{view:[[-4,22,0],205,20,150],foot:-3},table:[0,0,60,215],
  sights:[[['West tower','Westturm'],[-24,30,0],262,8,115],[['South side','Südseite'],[0,14,8],180,14,85],[['Choir and east towers','Chor und Osttürme'],[24,18,0],85,18,85],[['View to the cathedral','Blick zum Dom'],[60,20,20],300,18,260]],
  story:[
    ['Schwerin grew quickly in the 19th century, and the quarter west of the Pfaffenteich got a church of its own. Theodor Krüger built it from 1863 to 1869 in the forms of the Gothic brick churches of the north, with the advice of the theologian Theodor Kliefoth. At the same time he restored the cathedral.','Schwerin wuchs im 19. Jahrhundert schnell, und das Viertel westlich des Pfaffenteichs bekam eine eigene Kirche. Theodor Krüger baute sie von 1863 bis 1869 in den Formen der norddeutschen Backsteingotik, beraten vom Theologen Theodor Kliefoth. Zur selben Zeit restaurierte er den Dom.'],
    ['Its three aisles are of the same height, as in many old churches of the coast. Glazed bricks draw dark bands and friezes over the walls.','Ihre drei Schiffe sind gleich hoch wie in vielen alten Kirchen der Küste. Glasierte Ziegel ziehen dunkle Bänder und Friese über die Mauern.']],
  about:['The church is drawn by hand: outline and heights follow the official 3D survey and the surface model, windows, friezes and turrets follow photographs by scale. The houses around have their measured walls and roofs, but windows by rule. The inside is not shown.','Die Kirche ist von Hand gezeichnet: Grundriss und Höhen folgen der amtlichen 3D-Vermessung und dem Oberflächenmodell, Fenster, Friese und Türmchen maßstäblich Fotografien. Die Häuser ringsum haben ihre gemessenen Mauern und Dächer, Fenster aber nach Regeln. Das Innere wird nicht gezeigt.'],
  sources:[['Schwerin World Heritage: St Paul’s','https://www.schwerinwelterbe.de/welterbe-bewahren/das-residenzensemble/gebaeude/st-paulskirche-mit-herrschaftsstand/'],['Kirchbau.de: Paulskirche Schwerin','https://www.kirchbau.de/300_datenblatt.php?id=5005&name=keiner'],['Church in Mecklenburg-Vorpommern: Friedensgemeinde Schwerin','https://www.kirche-mv.de/schwerin-friedensgemeinde/unsere-kirchen']],
  look:{wall:['#e2d8c4',6],without:[[-900,-900],[-900,900],[900,900],[900,-900]]},
  more(k,ground,p,data){church(k);town(k,data,{timbered:()=>.03,skip:mine})}
})
