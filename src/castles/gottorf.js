import {inValley} from './valley.js'
import text from './towns/gottorf.js'
import {townOf} from './town.js'
import {lakes} from './nordic.js'
import {askew,axes,wings} from './wings.js'
import {carpenter,F,spot} from './timber.js'
import {arc,ASHLAR,GLASS,PAVING,PLAIN,PLASTER,SLATE,TILES,TURF,WOOD} from './kit.js'

// Drawn by hand after photographs from the ground and the air; plan after OpenStreetMap. Heights come from a camera solved on an aerial photograph
// with that plan. Axes of the palace: u along the south front to the east, v outwards to the south. Heights are metres over the island.
const WALL='#f1efe9',BASE='#d2bd9f',TRIM='#a3937c',SASH='#c6beae',ROOF='#4e5157',COPPER='#6a9d8a',DARK_COPPER='#4b6660',PORTAL='#94826a',YELLOW='#d8bb7c',ORANGE='#b5603a',GREEN='#6b8f44',GRAVEL='#a69b88',WATERS=-3.4
const L=askew(.9953,.0965),{W,box}=axes(L)
/** The west side runs at an angle, a from its north end to the south corner; the east side likewise, a from the south to the gable. */
const WEST=axes(L,[-11.7,-35],[-.991,-.135]),EAST=axes(L,[66.3,3.4],[.998,-.066]),FARM=axes((x,z)=>[x,z],[150,-42],[.239,.971]),HALL=axes((x,z)=>[x,z],[-52.7,-10.3],[.09,.996])
const ring=(a,b,c,d,n=36)=>Array.from({length:n},(_,i)=>L(a+Math.cos(i/n*6.2832)*c,b+Math.sin(i/n*6.2832)*d))

function more(k,ground,p){
  const m=carpenter(k,{stone:WALL,trim:TRIM,roof:ROOF,bar:SASH}),{loose,block,arch,vase,figure}=m
  const {item,solid,wall,plane,tube,ridge,bell,vane,band,win}=wings(k,m,L,{wall:WALL,trim:TRIM,tile:ROOF,slate:ROOF,copper:DARK_COPPER,casement:SASH,door:'#5b4534',chimney:'#6a665f',kind:PLASTER})
  const slate=(list,P=L)=>plane(list,ROOF,SLATE,P),light=(f,c,y,h,o)=>win(f,c,y,h,{n:1,w:1.3,cross:true,lead:false,deep:.24,...o}),row=(f,list,y,h,o)=>list.flatMap(c=>light(f,c,y,h,o))
  const disc=(f,c,y,rx,ry,o,ink,kind=GLASS,n=18)=>loose(ink,kind,()=>k.polygon(Array.from({length:n},(_,i)=>spot(f,c+Math.cos(i/n*6.2832)*rx,o,y+Math.sin(i/n*6.2832)*ry))))
  /** An oval window in a stone frame, with a cross of wood. */
  const eye=(f,c,y,rx=.68,ry=.92)=>{disc(f,c,y,rx+.24,ry+.24,.05,TRIM,PLAIN);disc(f,c,y,rx,ry,.065,'#3a434b');loose(SASH,PLAIN,()=>{block(f,c-.045,c+.045,y-ry,y+ry,.1);for(const t of [-.32,.32])block(f,c-rx*.93,c+rx*.93,y+ry*t-.03,y+ry*t+.03,.1)})}
  /** The round pediment over a window of the main storey. */
  const crown=(f,c,y)=>loose(TRIM,PLAIN,()=>{block(f,c-.86,c+.86,y,y+.2,.12);block(f,c-1.1,c+1.1,y+.2,y+.36,.3);const q=t=>[c+(t-.5)*2.2,y+.36+.52*(1-(2*t-1)**2)];k.polygon([...Array.from({length:9},(_,i)=>{const [a,b]=q(i/8);return spot(f,a,.1,b)})].reverse());for(let i=0;i<8;i++){const [a,b]=[q(i/8),q((i+1)/8)];k.beam(spot(f,a[0],.17,a[1]),spot(f,b[0],.17,b[1]),.32,.13)}})
  const pipe=(f,c,y0,y1)=>loose('#4c4b48',PLAIN,()=>block(f,c-.07,c+.07,y0,y1,.2,.06)),line=(f,y,a=0,b=f.long)=>loose('#bdb9b0',PLAIN,()=>block(f,a,b,y,y+.09,.05))
  const eaves=(f,y,o=.5)=>{band(f,y-.62,{h:.22,o:.12});band(f,y-.4,{h:.2,o:o*.55});band(f,y-.2,{h:.22,o})}
  const joints=(f,a,b,y0,y1)=>loose('#c9c6be',PLAIN,()=>{for(let y=y0,i=0;y<y1;y+=.62,i++){block(f,a,b,y,y+.05,.02);const c=a+(b-a)*(i%2?.33:.67);block(f,c-.02,c+.02,y,y+.62,.02)}})
  /** The baroque front: cellar, tall windows, ovals, the main storey under round pediments, the upper storey. */
  const grand=(f,list,{y=21.4,pipes=[],skip=[],door=[],below=true}={})=>{
    const on=list.filter(c=>!skip.includes(c));wall(f,3.4,y,[...row(f,on,3.95,3.2),...row(f,list.filter(c=>!skip.includes(c)),11.4,3.5),...row(f,list,16.9,3.2)])
    wall(f,0,3.4,below?list.filter(c=>!skip.includes(c)).map(c=>[f.at(c),door.includes(c)?.1:.9,'rect',1,door.includes(c)?2.4:1.5,.35,'dark']):[],BASE,ASHLAR);band(f,3.3,{h:.16,o:.1,ink:BASE})
    for(const c of on){eye(f,c,9.25);crown(f,c,15.15)}line(f,10.65);line(f,16.35);eaves(f,y);for(const c of pipes)pipe(f,c,.1,y-.5)}
  /** A small dormer with a white window and a curved head. o: how far its front lies behind the face. */
  const lucarne=(f,c,y,o,slope,w=1.25,h=1.5)=>{const g=f.part(c-w/2,c+w/2,-o),q=(a,d,t)=>spot(g,w/2+a,d,y+t),far=t=>-t/slope-.2,pts=[[-w/2-.12,h*.7],[-w*.3,h*1.02],[0,h*1.15],[w*.3,h*1.02],[w/2+.12,h*.7]]
    loose('#efece4',WOOD,()=>{block(g,0,w,y-.5,y+h*.72,0,-h/slope);k.polygon([...pts].reverse().map(([a,t])=>q(a,0,t)))});loose('#3a434b',GLASS,()=>k.quad(q(-w*.32,.03,.12),q(w*.32,.03,.12),q(w*.32,.03,h*.85),q(-w*.32,.03,h*.85)));loose('#efece4',PLAIN,()=>{block(g,w/2-.04,w/2+.04,y+.1,y+h*.9,.07);block(g,w*.18,w*.82,y+h*.45,y+h*.5,.07)})
    loose(ROOF,PLAIN,()=>{for(let i=0;i<4;i++){const [a,b]=[pts[i],pts[i+1]];k.quad(q(a[0],.16,a[1]),q(b[0],.16,b[1]),q(b[0],far(b[1]),b[1]),q(a[0],far(a[1]),a[1]))}})}
  const stack=(u,v,y0,y1,a=.7,b=.7,ink='#6a5f52')=>{solid(ink,PLASTER,box(u-a,u+a,v-b,v+b),y0,y1);loose('#3f4145',PLAIN,()=>k.solid(box(u-a-.12,u+a+.12,v-b-.12,v+b+.12),y1,y1+.16))}

  item(['South wing','Südflügel'],['The long baroque front was built from 1698 to 1703. Its lower storey has tall windows with ovals above them, the main storey carries round pediments.','Die lange barocke Front entstand von 1698 bis 1703. Über den hohen Fenstern unten sitzen Ovale, die Fenster des Hauptgeschosses tragen runde Giebel.'],south)
  item(['Tower and portal','Turm und Portal'],['A square tower marks the middle of the front. Above its curved hood of copper stands an open lantern. The portal of sandstone leads through to the court.','Ein viereckiger Turm betont die Mitte der Front. Über der geschweiften Kupferhaube steht eine offene Laterne. Das Sandsteinportal führt in den Hof.'],tower)
  item(['West wing','Westflügel'],['The oldest wing standing, from about 1530. A row of slanting buttresses holds its outer wall.','Der älteste erhaltene Flügel, um 1530. Eine Reihe schräger Strebepfeiler stützt die Außenwand.'],west)
  item(['Round tower','Rundturm'],['A round tower guards the north-west corner.','Ein runder Turm sichert die Nordwestecke.'],round)
  item(['North wing','Nordflügel'],['Rows of small gables line both slopes of its roof. The palace chapel of 1590 lies in this wing.','Reihen kleiner Giebel säumen beide Dachseiten. In diesem Flügel liegt die Schlosskapelle von 1590.'],north)
  item(['East wing','Ostflügel'],['White walls with windows of many sizes, a bay on brackets, and the broad gable of the north wing beside it.','Weiße Mauern mit Fenstern in vielen Größen, ein Erker auf Konsolen und daneben der breite Giebel des Nordflügels.'],east)
  item(['Inner court','Innenhof'],['Four wings close the court. Stair towers stand in front of the walls.','Vier Flügel umschließen den Hof. Vor den Mauern stehen Treppentürme.'],court)
  item(['Stables','Stallungen'],['Barracks and stables from the time when the palace housed soldiers. They now hold museum collections.','Kasernenbauten und Ställe aus der Zeit, als das Schloss Soldaten beherbergte. Heute nutzt sie das Museum.'],farm)
  item(['Houses on the island','Häuser auf der Insel'],['The small white house by the water, the guard house and the hall in the west, where the oak ship from the Nydam bog is shown.','Das kleine weiße Haus am Wasser, das Wachhaus und die Halle im Westen, in der das Eichenschiff aus dem Nydam-Moor steht.'],houses)
  item(['Island','Insel'],['The palace stands on an island in the Burgsee, a bay cut off from the Schlei.','Das Schloss steht auf einer Insel im Burgsee, einer abgetrennten Bucht der Schlei.'],island)

  function south(){
    const step=4.38
    for(const [a,b] of [[-19.2,34],[52,104.2]]){const f=W('s',a,b,19.9),first=(f.long-11*step)/2,list=Array.from({length:12},(_,i)=>first+i*step);grand(f,list,{pipes:[2.5,5.5,8.5].map(i=>first+i*step).concat(a<0?[1.1]:[f.long-1.1]),door:a<0?[list[1],list[6]]:[list[9]]})
      joints(f,a<0?.05:f.long-1,a<0?1:f.long-.05,3.6,20.5)
      for(const i of [1,4,7,10])lucarne(f,first+i*step+.6,22.5,1.05,1.03)}
    // The end to the east and the back beside the court.
    const e=W('e',3.4,19.9,104.2);grand(e,[2.2,6.2,10.3,14.3],{pipes:[]});joints(e,.05,1,3.6,20.5)
    const n=W('n',66.3,104.2,3.4),q=Array.from({length:8},(_,i)=>2.8+i*4.6);grand(n,q,{pipes:[q[2]-2.3,q[5]-2.3]});for(const i of [1,3,5])lucarne(n,q[i],22.5,1.05,1.03)
    // The hipped roof in two halves beside the tower.
    const y=21.35,t=29.7,o=.55;for(const [a,b,c,d] of [[-19.2-o,35,-8.2,35],[51,104.2+o,51,95.6]]){slate([[a,19.9+o,y],[b,19.9+o,y],[d,11.65,t],[c,11.65,t]]);slate([[a,3.4-o,y],[b,3.4-o,y],[d,11.65,t],[c,11.65,t]]);ridge([c,11.65],[d,11.65],t,L,'#3f4247')}
    slate([[-19.2-o,19.9+o,y],[-19.2-o+1.9,3.4-o,y],[-8.2,11.65,t]]);slate([[104.2+o,19.9+o,y],[104.2+o,3.4-o,y],[95.6,11.65,t]])
    stack(-9.5,5.4,22,31,1.6,1.1,ROOF);stack(1.6,11,28.5,30.6,.5,.5);stack(80,11,28.5,30.4,.5,.5)
  }

  function tower(){
    const [a,b,c,d]=[34,52,-.4,20.25],y=31.6
    const f=W('s',a,b,d),h=9,side=[h-5.4,h+5.4]
    wall(f,3.4,y,[...row(f,side,3.95,3.2),...row(f,[...side,h],11.4,3.5),...row(f,[...side,h],16.9,3.2),...row(f,[...side,h],22.7,2.7),...row(f,side,27.1,2.8),[f.at(h),3.4,'rect',2.9,3.6,.9,'dark']]);wall(f,0,3.4,[...side.map(c=>[f.at(c),.9,'rect',1,1.5,.35,'dark']),[f.at(h),.02,'rect',2.9,3.5,.9,'dark']],BASE,ASHLAR)
    for(const c of side){eye(f,c,9.25);crown(f,c,15.15)}line(f,10.65);line(f,16.35);line(f,21.2);line(f,26.1);eaves(f,y,.75);pipe(f,.5,.1,y-.6);pipe(f,17.5,.1,y-.6)
    // The clock.
    disc(f,h,28.6,1.25,1.25,.06,TRIM,PLAIN,24);disc(f,h,28.6,1.02,1.02,.08,'#4d4a45',PLAIN,24);loose('#dcc06a',PLAIN,()=>{for(let i=0;i<12;i++){const s=i*.5236;k.beam(spot(f,h+Math.cos(s)*.74,.11,28.6+Math.sin(s)*.74),spot(f,h+Math.cos(s)*.93,.11,28.6+Math.sin(s)*.93),.07,.03)}k.beam(spot(f,h,.12,28.6),spot(f,h+.4,.12,28.85),.08,.03);k.beam(spot(f,h,.12,28.6),spot(f,h-.2,.12,29.3),.06,.03)})
    for(const [s,p0,p1,q] of [['e',c,d,b],['w',c,d,a],['n',a,b,c]]){const g=W(s,p0,p1,q);wall(g,s==='n'?0:20,y,s==='n'?[...row(g,[3.6,9,14.4],5,2),...row(g,[3.6,9,14.4],11.4,2.4),...row(g,[3.6,9,14.4],16.9,2.4),...row(g,[3.6,14.4],25.5,2.4)]:row(g,[g.long/2],26.8,2.6));eaves(g,y,.75)}
    // The hood: a square bell of copper, drawn in rings.
    const mid=[43,9.93],hood=[[9.85,31.6],[9.4,31.95],[8.95,32.6],[8.4,33.6],[7.6,34.7],[6.4,35.8],[4.8,36.75],[3.1,37.35],[2.7,37.6]],at=([r,y],i)=>{const e=Math.max(0,(r-2.7)/7.15),q=r+(i%2?1.1*e:0),z=r+(i%2?1.1*e:0);const [s,t]=[[1,1],[-1,1],[-1,-1],[1,-1]][i];const [X,Z]=L(mid[0]+s*(r-.0*q),mid[1]+t*(r+1.25*e-.0*z));return [X,y,Z]}
    k.using({ink:COPPER,kind:PLAIN,loose:'roof'},()=>{for(let j=1;j<hood.length;j++)for(let i=0;i<4;i++){const n=(i+1)%4,[A,B,C,D]=[at(hood[j-1],i),at(hood[j-1],n),at(hood[j],n),at(hood[j],i)];k.quad(A,B,C,D);k.quad(B,A,D,C)}})
    loose('#8dbfab',PLAIN,()=>{for(let i=0;i<4;i++){for(let j=1;j<hood.length;j++)k.beam(at(hood[j-1],i),at(hood[j],i),.2,.16);for(let s=1;s<9;s++)for(let j=1;j<hood.length;j++){const g=(o)=>{const A=at(hood[o],i),B=at(hood[o],(i+1)%4);return A.map((v,e)=>v+(B[e]-v)*s/9+(e===1?.03:0))};k.beam(g(j-1),g(j),.05,.05)}}})
    const q=L(...mid),r=(s,o=0)=>arc(...q,s,17+o,377+o,8)
    loose(COPPER,PLAIN,()=>{k.solid(r(2.75),37.4,37.75);k.solid(r(2.3),37.75,38.1);k.solid(r(2.35),41.7,42.1);k.solid(r(2.75),42.1,42.4)});loose(DARK_COPPER,PLAIN,()=>{const o=r(1.95);for(let i=0;i<8;i++){const [A,B]=[o[i],o[(i+1)%8]];k.column(...A,.2,38,41.8,{n:8});k.beam([A[0],39,A[1]],[B[0],39,B[1]],.09,.14);for(let j=1;j<4;j++){const X=A[0]+(B[0]-A[0])*j/4,Z=A[1]+(B[1]-A[1])*j/4;k.cone(X,Z,.05,.05,38.1,39,5)}for(let j=0;j<6;j++){const g=t=>[A[0]+(B[0]-A[0])*t/6,41+Math.sin(t/6*Math.PI)*.6,A[1]+(B[1]-A[1])*t/6];k.beam(g(j),g(j+1),.12,.14)}}k.cone(...q,.55,.75,39.6,40.3,10);k.cone(...q,.2,.55,40.3,40.8,10)})
    bell(q,[[2.75,42.4],[2.3,42.9],[2.15,43.6],[1.9,44.4],[1.35,45.3],[.65,46],[.3,46.5],[.16,47.4]],COPPER,16);loose('#d2ad55',PLAIN,()=>{k.cone(...q,.08,.36,47.2,47.6,8);k.cone(...q,.36,.08,47.6,48,8)});vane(q,48,4.6)
    // The portal: two pairs of columns, a broken cornice with figures, the arms of the duke.
    const g=f.part(0,18,.02);loose(PORTAL,ASHLAR,()=>{for(const e of [-1,1]){block(g,h+e*3.1-1.5,h+e*3.1+1.5,0,1.7,1.5);block(g,h+e*3.1-1.35,h+e*3.1+1.35,1.7,8.6,.55);block(g,h+e*3.1-1.55,h+e*3.1+1.55,8.6,9.3,1.35);block(g,h+e*3.1-1.75,h+e*3.1+1.75,9.3,9.75,1.75)}block(g,h-1.6,h+1.6,7.4,9.3,.7);block(g,h-1.7,h+1.7,9.3,9.65,1.1)})
    loose('#8a7861',PLAIN,()=>{for(const e of [-1,1])for(const o of [2.25,3.95]){const [x,z]=g.at(h+e*o,.98);k.solid(arc(x,z,.52,40,400,4),1.7,1.95);k.column(x,z,.4,1.9,8.65,{n:14})}arch(g,h,.05,5.4,1.5,.5,.62,14);block(g,h-.3,h+.3,6.6,7.6,.85);block(g,h-1.6,h-1.45,0,5.4,.6);block(g,h+1.45,h+1.6,0,5.4,.6)})
    loose('#3f2c20',WOOD,()=>{for(const e of [-1,1]){block(g,h+Math.min(0,e*1.4),h+Math.max(0,e*1.4),0,4.6,.12,.02);block(g,h+e*.7-.45,h+e*.7+.45,.5,2,.2);block(g,h+e*.7-.45,h+e*.7+.45,2.4,4.2,.2)}});disc(g,h,5.3,1.38,1.3,.1,'#363d42');loose(SASH,PLAIN,()=>{block(g,h-1.45,h+1.45,4.6,4.8,.24);for(const e of [-.7,0,.7])block(g,h+e-.04,h+e+.04,4.8,6.5-Math.abs(e)*.5,.16)})
    for(const e of [-3.95,3.95]){const [x,z]=g.at(h+e,1.05);vase(x,9.75,z,1.4,{ink:PORTAL})}
    loose(PORTAL,PLAIN,()=>{for(const e of [-1,1]){block(g,h+e*1.15-.2,h+e*1.15+.2,10.4,15.2,.24);for(let i=0;i<7;i++){const q=t=>[h+e*(1.35+1.05*(1-t/7)**2),10+t/7*3.6];k.beam(spot(g,...((v)=>[v[0],.2,v[1]])(q(i))),spot(g,...((v)=>[v[0],.2,v[1]])(q(i+1))),.36,.3)}k.beam(spot(g,h+e*1.75,.25,15.2),spot(g,h,.25,16.35),.4,.26)}block(g,h-1.8,h+1.8,15,15.3,.4)});disc(g,h,15.6,.4,.42,.32,'#c9a74e',PLAIN)
    loose('#b9ac97',PAVING,()=>{for(let i=0;i<3;i++)k.solid(box(43-5.2+i*.4,43+5.2-i*.4,20.2,23.6-i*.45),i*.14-.3,.14+i*.14)})
  }

  /** A slanting buttress in two steps; its caps are of slate. */
  function pillar(a,y=9.8,w=1.05){
    const f=WEST.W('s',a-w/2,a+w/2,0),list=[[3.7,-.4],[3.7,4.3],[2.6,5.7],[2.6,6.5],[0,y]],P=(c,[o,t])=>spot(f,c,o,t)
    k.using({ink:WALL,kind:PLASTER},()=>{k.polygon([[0,-.4],...list].map(q=>P(w,q)).reverse());k.polygon([[0,-.4],...list].map(q=>P(0,q)));for(const i of [1,3])k.quad(P(0,list[i-1]),P(w,list[i-1]),P(w,list[i]),P(0,list[i]))})
    loose(ROOF,PLAIN,()=>{for(const i of [2,4])for(const c of [w/2])k.beam(P(c,[list[i-1][0]+.12,list[i-1][1]+.02]),P(c,[list[i][0],list[i][1]+.08]),w+.24,.14)})}
  function west(){
    const Q=WEST.W,plan=WEST.P
    // The end of the south wing, then the lower wall with a skirt of slate, then the part beside the round tower.
    const s=Q('s',39,55.4,0),c=[14.2,10.9,7.7,4.6,1.5].map(q=>q);wall(s,0,21.4,[...row(s,c,16.9,3.2),...row(s,c,11.4,3.2),...row(s,c.slice(0,2),3.95,3.2),...row(s,c.slice(3),7.6,2.2)]);for(const q of c.slice(0,3))eye(s,q,9.25);eaves(s,21.4);joints(s,s.long-1,s.long-.05,3.6,20.5);pipe(s,9.3,5.5,20.8);line(s,16.35)
    const f=Q('s',0,39,0),q=[4.2,9.6,14,18.4,22.9,27.3,31.6,36.1];wall(f,0,16.6,[...row(f,q,12.9,2.3,{w:1.15}),...row(f,q,9.2,2.2,{w:1.15}),...row(f,[11.8,20.6,29.4],5.6,1.6,{w:.9})]);eaves(f,16.6,.4);for(const c of [7,16.2,25.1,38.6])pipe(f,c,8,16)
    wall(W('n',-17.4,-13,3.4),16,21.3);const up=Q('s',17.5,39,-2.8);wall(up,16.5,21.4,row(up,[2.6,7.6,12.6,17.6],18,2.3,{w:1.15}));eaves(up,21.4,.4);slate([[17,.55,16.55],[39,.55,16.55],[39,-2.8,18],[17,-2.8,18]],plan)
    for(const a of [8,12.4,16.8,21.2,25.6,30,34.4,38.8])pillar(a,a<11?11:9.8)
    // Sheds of slate between the last buttresses and at the corner.
    solid(WALL,PLASTER,WEST.box(34.9,38.4,0,3.4),0,7.6);slate([[33.6,3.9,7.5],[39.6,3.9,7.5],[39.6,0,10.2],[33.6,0,10.2]],plan);solid(BASE,ASHLAR,WEST.box(50,55.3,0,2.7),-.3,3.3);slate([[49.7,3.1,3.2],[55.6,3.1,3.2],[55.6,0,5.1],[49.7,0,5.1]],plan);slate([[5.6,3.2,9.4],[9.4,3.2,9.4],[9.4,0,11.4],[5.6,0,11.4]],plan)
    // Roofs: the high one behind the skirt, the lower one to the north.
    const y=21.35;slate([[42.5,-2.4,y],[17.3,-2.4,y],[22,-8,28.2],[42.5,-8,28.2]],plan);slate([[0.5,2.9,y],[.5,-17.3,y],[-6.1,-12.6,28.2],[-7.6,7,28.2]]);slate([[-12.1,-17.7,y],[.5,-17.6,y],[-6.1,-12.6,28.2]]);wall(W('n',-11.3,0,-17.2),16,21.3)
    slate([[-14.8,-17,16.55],[-12.1,-35.2,16.55],[-5.4,-30.5,25.4],[-6.6,-17,25.4]]);slate([[.5,-17,17],[.5,-30,17],[-5.4,-30.5,25.4],[-6.6,-17,25.4]])
    stack(-4.2,-20,22,27.2,.5,.8,'#b79a5f')
  }
  function round(){
    const q=L(-14,-41.7);k.using({ink:WALL,kind:PLASTER},()=>tube(q,6.9,32,-.5,16.5,{openings:[[185,6.2,'round'],[185,11.6,'round'],[262,3.6,'round'],[262,8.4,'round'],[262,12.8,'round'],[320,6,'round'],[320,11.6,'round'],[20,9,'round'],[205,0,'door']].map(([a,y,t])=>t==='door'?[a,y+.5,'rect',1.1,2.2,.3,'door']:[a,y,'round',1.2,2.4,.35,'pane'])}))
    for(const [a,y] of [[185,6.7],[185,12.1],[262,4.1],[262,8.9],[262,13.3],[320,6.5],[320,12.1],[20,9.5]]){const e=(Math.round(a/11.25-.5)+.5)*.19635,o=6.86,X=q[0]+Math.sin(e)*o,Z=q[1]-Math.cos(e)*o,f=F([X-Math.cos(e)*.6,Z-Math.sin(e)*.6],[X+Math.cos(e)*.6,Z+Math.sin(e)*.6]),g=(f.n[0]*Math.sin(e)-f.n[1]*Math.cos(e)>0)?f:F([X+Math.cos(e)*.6,Z+Math.sin(e)*.6],[X-Math.cos(e)*.6,Z-Math.sin(e)*.6]);loose(SASH,PLAIN,()=>{for(const [c,w] of [[.04,.08],[.6,.09],[1.16,.08]])block(g,c-w/2,c+w/2,y,y+1.9,-.1,-.24);for(const t of [.02,.62,1.24,1.86])block(g,0,1.2,y+t,y+t+.06,-.1,-.24)});loose(TRIM,PLAIN,()=>block(g,-.12,1.32,y-.14,y,.12,-.1))}
    loose(TRIM,PLAIN,()=>{k.cone(...q,6.95,7.25,16.1,16.45,32)});k.using({ink:ROOF,kind:SLATE,loose:'roof'},()=>{k.cone(...q,7.5,6.7,16.35,17.3,32,{over:false});k.cone(...q,6.7,.1,17.3,25.6,32,{under:false})});vane(q,25.5,1.4)
  }

  /** The small gables on both slopes of the north wing, at u, before the wall v to the side s. */
  function gablet(s,u,v,white){const w=3.1,y=17.1,t=22.7,o=s==='s'?1:-1,f=W(s,u-w,u+w,v+o*.05),in_=h=>v-o*((h-17)/.936+.2)
    k.using({ink:WALL,kind:PLASTER},()=>k.polygon([spot(f,0,0,y-.3),spot(f,2*w,0,y-.3),spot(f,2*w,0,y+.2),spot(f,w,0,t),spot(f,0,0,y+.2)]))
    loose(TRIM,PLAIN,()=>{for(const e of [-1,1]){block(f,w+e*.95-.4,w+e*.95+.4,18,19.3,.05);block(f,w+e*.4-.2,w+e*.4+.2,20.1,20.9,.05)}});loose('#3a434b',GLASS,()=>{for(const e of [-1,1]){k.quad(spot(f,w+e*.95-.29,.07,18.1),spot(f,w+e*.95+.29,.07,18.1),spot(f,w+e*.95+.29,.07,19.2),spot(f,w+e*.95-.29,.07,19.2))}})
    if(white)loose('#d9d5cb',PLAIN,()=>{for(const h of [17.4,19.6])block(f,w-(t-h)*.53,w+(t-h)*.53,h,h+.14,.08);for(const e of [-1,0,1])block(f,w+e*1.75-.08,w+e*1.75+.08,17.5,e?18.9:21.8,.06)})
    for(const e of [-1,1])slate([[u+e*(w+.35),v+o*.45,y],[u,v+o*.45,t+.12],[u,in_(t),t+.12],[u+e*(w+.35),in_(y),y]])}
  function north(){
    const n=W('n',-9.9,63.1,-44.9),c=n.long,list=[4.5,9.2,14,18.8,24,29.5,35,40.6,46.5,52.5,58].map(q=>q);wall(n,0,17,[...row(n,list,12.6,2.4,{w:1.15}),...row(n,list.filter((_,i)=>i%2<1||i>7),8.2,2.5,{w:1.15}),...row(n,[14,29.5,52.5],3.4,2,{w:1.1})]);eaves(n,17,.4);for(const q of [7,21.5,37.8,49.5,c-1])pipe(n,q,0,16.4)
    const y=16.95,t=28;slate([[-10.4,-45.4,y],[63.4,-45.4,y],[64.2,-33.2,t],[-6,-33.2,t]]);slate([[-8,-21,y],[65.1,-21,y],[64.2,-33.2,t],[-6,-33.2,t]]);slate([[-10.4,-45.4,y],[-8,-30,y],[-6,-33.2,t]]);ridge([-6,-33.2],[64,-33.2],t,L,'#3f4247')
    for(const u of [3.6,12.5,20.9,29.3,37.9,46.6])gablet('s',u,-21.4,true);for(const u of [3.6,12.5,20.9,29.3,37.9,46.6,55])gablet('n',u,-44.95,false)
    // The great gable to the east.
    const g=EAST.W('s',24.9,48.5,0),h=g.long/2;wall(g,0,[[0,0],[g.long,0],[g.long,17],[h,28.2],[0,17]],[...row(g,[7,17,20.5],2.6,1.9,{w:1.15}),...row(g,[8.5,14,19.6],7.4,2.3,{w:1.2}),...row(g,[8.5,14,19.6],12.2,2.3,{w:1.2}),...row(g,[7.5,10.5,13.4,16.4],17,1.7,{w:.8}),...row(g,[7.8,h,15.6],20,1.7,{w:.7}),...row(g,[h-1.7,h+1.7],23.2,1.4,{w:.7})])
    loose('#dcd8ce',PLAIN,()=>{for(const [y,q] of [[16.6,11.8],[19.3,9],[22.4,5.8],[25.4,2.8]])block(g,h-q,h+q,y,y+.2,.16);for(const [y,q,e] of [[19.5,8,2.9],[22.6,5,2.6],[25.6,1.6,1.4]])for(let i=-2;i<3;i++)if(Math.abs(i*q/2)<q+.1)block(g,h+i*q/2-.09,h+i*q/2+.09,y-2.7<16.8?16.8:y-2.7,y,.1);for(const e of [-1,1])k.beam(spot(g,h+e*(h+.25),.12,16.8),spot(g,h,.12,28.2),.34,.2)})
    // The round bay at the corner and the bay on brackets.
    const o=L(59.6,-46.4);k.using({ink:WALL,kind:PLASTER},()=>tube(o,3.3,16,-.4,6.2,{openings:[-70,-46,-22,2,26,50].map(a=>[(a+360)%360,3.6,'rect',.85,2.2,.25,'pane'])}));bell(o,[[3.65,6.2],[3.3,6.5],[.1,8]],ROOF,16)
    const b=EAST.W('s',26.7,31.3,1.5);k.using({ink:WALL,kind:PLASTER},()=>{k.solid(EAST.box(26.7,31.3,.02,1.1),6.7,14.6);for(const q of [26.7,31.05])k.solid(EAST.box(q,q+.25,1,1.49),6.7,14.6)});wall(b,6.7,14.6,[...win(b,1.2,7.6,2.3,{n:1,w:1.25,cross:true,lead:false}),...win(b,3.4,7.6,2.3,{n:1,w:1.25,cross:true,lead:false}),...win(b,1.2,12,1.9,{n:1,w:1.25,cross:true,lead:false}),...win(b,3.4,12,1.9,{n:1,w:1.25,cross:true,lead:false})]);loose('#c9c3b4',PLAIN,()=>{for(const q of [27,29,31])k.solid(EAST.box(q-.25,q+.25,0,1.3),6.1,6.7);k.solid(EAST.box(26.6,31.4,0,1.55),6.6,6.8)})
    slate([[26.4,1.9,14.5],[31.6,1.9,14.5],[30.4,0,16.2],[27.6,0,16.2]],EAST.P);for(const [q,r] of [[26.4,27.6],[31.6,30.4]])slate([[q,1.9,14.5],[q,0,14.5],[r,0,16.2]],EAST.P)
  }

  function east(){
    const f=EAST.W('s',0,24.9,0),s=(list,y,h,w=1.1)=>row(f,list,y,h,{w});wall(f,0,18,[...s([2,8.2,12.6,19.5],3,1.9),...s([10.9,14.8],3,1.9,.95),...s([1.4,4.6,20.4],7.6,2.3),...s([8.6,10.6,14.4],7.6,2.2),...s([2,20.4],12.2,2.2),...s([5.8,7.6,10,12,16],12.2,2.1),...s([4.6,7.8,10.6,13,16.6],15.9,1.3,.95)])
    k.using({ink:WALL,kind:PLASTER},()=>k.solid(EAST.box(22,24.6,0,1.1),-.3,15.2));slate([[21.8,1.4,15.1],[24.8,1.4,15.1],[24.8,0,16.6],[21.8,0,16.6]],EAST.P)
    const g=EAST.W('s',0,12,0);wall(g,17.9,18.9);eaves(g,18.9,.4);eaves(f,17.6,.35);pipe(f,3.2,0,18);pipe(f,21.4,0,17)
    slate([[66.9,4.5,18.9],[66.1,-8.6,18.9],[60.2,-8.6,25.6],[60.4,8,25.6]]);slate([[53.4,4.5,18.9],[53.4,-8.6,18.9],[60.2,-8.6,25.6],[60.4,8,25.6]]);k.using({ink:ROOF,kind:PLAIN},()=>{const q=[[53.4,18.9],[60.2,25.6],[66.1,18.9],[66.1,17],[53.4,17]].map(([u,y])=>{const [x,z]=L(u,-8.6);return [x,y,z]});k.polygon(q);k.polygon([...q].reverse())})
    slate([[66.2,-8.6,17.6],[65.2,-21.6,17.6],[59,-28.4,23.8],[60.2,-8.6,23.8]]);slate([[53.4,-8.6,17.6],[52.4,-22,17.6],[59,-28.4,23.8],[60.2,-8.6,23.8]])
  }

  function court(){
    const w=W('e',-21.5,3.4,0),e=W('w',-22.6,3.4,54),n=W('s',0,54,-21.45)
    wall(w,0,21.3,[...row(w,[3,17.8,22],3.4,2.2),...row(w,[3,17.8,22],8.2,2.3),...row(w,[3,17.8,22],12.8,2.3),...row(w,[7.2,17.8,22],17.6,2,{w:1.1})]);eaves(w,21.3,.35)
    const eu=[2.4,6,18.6,22.4];wall(e,0,18,[...row(e,eu,3.2,2.1,{w:1.15}),...row(e,eu,8,2.1,{w:1.15}),...row(e,eu,12.6,2.1,{w:1.15}),...row(e,eu.slice(1),15.7,1.3,{w:.9})]);eaves(e,17.8,.35)
    const q=[4,8.6,13.2,17.8,22.4,26.8,35.2,39.6,44,48.6];wall(n,0,17,[...row(n,q,12.8,2.3,{w:1.15}),...row(n,q,8.2,2.4,{w:1.15}),...row(n,q.filter((_,i)=>i!==5),3.2,2.2,{w:1.15}),[n.at(26.8),.05,'round',2.2,3.6,.6,'door']]);eaves(n,17,.35)
    for(const [a,b,list] of [[0,34,[3.4,8,12.6,17.2,21.8,26.4,31]],[52,54,[]]]){const f=W('n',a,b,3.4),c=list.map(f.of);wall(f,0,21.4,[...row(f,c,3.9,2.6),...row(f,c,11.4,2.8),...row(f,c,16.9,2.6)]);eaves(f,21.4);for(const s of c)if(s>5)eye(f,s,9)}
    // Stair towers: a round one in the west, a slender one with a spire in the east, one before the north wing.
    const holes=(list,y0,step,n)=>list.flatMap(a=>Array.from({length:n},(_,i)=>[a+(i%2?18:0),y0+i*step,'rect',.75,1.5,.3,'pane']));k.using({ink:WALL,kind:PLASTER},()=>{tube(L(1.8,-10.8),3,16,0,20.6,{openings:holes([60,120],3,4.2,4)});tube(L(52.2,-11.8),2.5,8,0,22.4,{openings:holes([270,225,315],3.2,4.6,4)});tube(L(30.6,-20.6),2.1,8,0,17.6,{openings:holes([180],3,4.2,3)})})
    for(const [u,v,r,y,t] of [[1.8,-10.8,3.4,20.5,25.6],[52.2,-11.8,2.85,22.3,30.4],[30.6,-20.6,2.5,17.5,22.6]]){const c=L(u,v);loose(TRIM,PLAIN,()=>k.cone(...c,r-.4,r-.1,y-.35,y,16));bell(c,[[r,y],[r*.82,y+.6],[.08,t]],ROOF,r>3?20:8);vane(c,t-.1,1.2)}
    k.using({ink:'#a99f8e',kind:PAVING,loose:true},()=>k.solid(box(0,54,-21.4,3.4),-.4,.07,{under:false}))
  }

  /** A long house of yellow brick: body, saddle roof, windows under small arches. hip: the ends slope too. */
  function barn(A,[a,b,c,d],y,t,{roof=ORANGE,kind=TILES,hip=[0,0],long='v',every=4.4,rows=[[2.6,1.1]],wide=.95}={}){
    const P=long==='v'?(s,q)=>A.P(q,s):A.P,[s0,s1,q0,q1]=long==='v'?[c,d,a,b]:[a,b,c,d],mid=(q0+q1)/2,o=.4
    for(const s of ['s','n','e','w']){const f=A.W(s,...s==='s'||s==='n'?[a,b]:[c,d],{s:d,n:c,e:b,w:a}[s]),end=(s==='s'||s==='n')===(long==='v'),low=s==='s'||s==='e',h=end&&!(hip[low?1:0]),n=Math.max(1,Math.floor(f.long/every)),ops=rows.flatMap(([q,r])=>Array.from({length:n},(_,i)=>[f.at(f.long*(i+.5)/n),q,'round',wide,r,.22,'pane']))
      wall(f,-1,h?[[0,-1],[f.long,-1],[f.long,y],[f.long/2,t-.1],[0,y]]:y,[...ops,...(h?[[f.at(f.long/2),y+.1,'round',1,1.5,.22,'pane']]:[])],YELLOW);band(f,y-.3,{h:.3,o:.14,ink:'#c4a566'})
      if(h)loose('#c4a566',PLAIN,()=>{for(const e of [-1,1])k.beam(spot(f,f.long/2+e*(f.long/2+.1),.05,y),spot(f,f.long/2,.05,t+.1),.34,.3)})}
    const e0=hip[0]||0,e1=hip[1]||0;for(const [q,z] of [[q0-o,-1],[q1+o,1]])plane([[s0-(e0?o:0),q,y-.1],[s1+(e1?o:0),q,y-.1],[s1-e1,mid,t],[s0+e0,mid,t]],roof,kind,P);if(e0)plane([[s0-o,q0-o,y-.1],[s0-o,q1+o,y-.1],[s0+e0,mid,t]],roof,kind,P);if(e1)plane([[s1+o,q0-o,y-.1],[s1+o,q1+o,y-.1],[s1-e1,mid,t]],roof,kind,P)}
  /** A gable that steps out of a long house, with a door. */
  function porch(A,s,c,at,y,t,deep,w=3.3,roof=ORANGE,kind=TILES){const f=A.W(s,c-w,c+w,at),long=s==='s'||s==='n',o=s==='s'||s==='e'?1:-1,P=long?A.P:(q,r)=>A.P(r,q);wall(f,-1,[[0,-1],[2*w,-1],[2*w,y],[w,t],[0,y]],[[f.at(w),.1,'round',2,3,.4,'door'],[f.at(w-.75),y,'round',.7,1.2,.2,'pane'],[f.at(w+.75),y,'round',.7,1.2,.2,'pane']],YELLOW);loose('#c4a566',PLAIN,()=>{for(const e of [-1,1])k.beam(spot(f,w+e*(w+.1),.05,y),spot(f,w,.05,t+.1),.34,.3)})
    for(const e of [-1,1]){const g=long?A.W(e>0?'e':'w',Math.min(at,at-o*1.2),Math.max(at,at-o*1.2),c+e*w):A.W(e>0?'s':'n',Math.min(at,at-o*1.2),Math.max(at,at-o*1.2),c+e*w);wall(g,-1,y,[],YELLOW);plane([[c+e*(w+.3),at+o*.3,y-.2],[c,at+o*.3,t],[c,at-o*deep,t],[c+e*(w+.3),at-o*deep,y-.2]],roof,kind,P)}}
  function farm(){
    // Two courts north and south of the cross-shaped stable, dark-roofed ranges along the moat.
    for(const [a,b,c,d,h] of [[-23.5,-11,-96.6,-25.5,[6,0]],[11,23.5,-96.6,-25.5,[6,0]],[-23.6,-11,24.2,109,[0,6]],[11,23.6,24.2,109,[0,6]]])barn(FARM,[a,b,c,d],4.6,9.4,{hip:h,rows:[[2.7,1.1]],every:4.6,roof:c<0?'#a4553a':ORANGE})
    barn(FARM,[-11,11,-102.4,-91],4.6,9.2,{long:'u',rows:[[.6,3]],wide:2.2,every:3.6,roof:'#a4553a'});barn(FARM,[-11,11,102.8,112],4.4,8.6,{long:'u'})
    for(const [s,at] of [['w',-24.7],['e',24.7],['e',-9.8],['w',9.8]])for(const c of [-61,66])porch(FARM,s,c,at,5.4,8.8,6.5,3.2,c<0?'#a4553a':ORANGE)
    barn(FARM,[-6.6,6.6,-22.8,22.2],7.6,13.2,{rows:[[1.4,2],[5,1.6]],every:4.2,roof:'#ad5b3a'});barn(FARM,[-23.2,23.6,-7,6],7.6,13.1,{long:'u',rows:[[1.4,2],[5,1.6]],every:4.4,roof:'#ad5b3a'})
    barn(FARM,[33.6,45.2,20,136],5.2,9.6,{roof:ROOF,kind:SLATE,every:4.8});barn(FARM,[33.6,45.2,-131.4,-27.6],5.2,9.6,{roof:ROOF,kind:SLATE,every:4.8});barn(FARM,[33.6,51,-26.6,19],7.2,12.6,{roof:ROOF,kind:SLATE,rows:[[1.4,1.9],[4.8,1.6]],every:3.4});barn(FARM,[-21.4,21.6,-121.6,-110],5,9.4,{long:'u',roof:ROOF,kind:SLATE})
    for(const c of [78,-80])porch(FARM,'w',c,32.6,5.8,9,6.5,3.2,ROOF,SLATE)
  }
  function houses(){
    barn(HALL,[-8.4,8.4,-28.2,28.2],5.6,10.8,{roof:ROOF,kind:SLATE,hip:[0,7],every:4.6,rows:[[1.2,2.4]],wide:1.5})
    /** White houses with hipped roofs. */
    const white=(o,n,a,b,y,t,rows,top,every=3.3,ink='#eef0ee')=>{const A=axes((x,z)=>[x,z],o,n);for(const s of ['s','n','e','w']){const long=s==='s'||s==='n',f=A.W(s,...long?[-a,a]:[-b,b],{s:b,n:-b,e:a,w:-a}[s]),q=Math.max(1,Math.floor(f.long/every)),c=Array.from({length:q},(_,i)=>f.long*(i+.5)/q);wall(f,-1,y,rows.flatMap(([v,h],i)=>c.flatMap((u,j)=>!i&&s==='s'&&j===(q>>1)?[]:light(f,u,v,h,{w:1.05}))),ink);if(s==='s')loose('#6c5a48',WOOD,()=>block(f,c[q>>1]-.6,c[q>>1]+.6,0,2.3,.04));band(f,y-.25,{h:.3,o:.28,ink:'#d6d3ca'})}
      const o1=.45,l=Math.max(0,(a>b?a-b:b-a)),R=a>b?[[-l*.75,0],[l*.75,0]]:[[0,-l*.75],[0,l*.75]],u=top?t-(t-y)*.3:t,h=1.1,E=[[-a-o1,-b-o1],[a+o1,-b-o1],[a+o1,b+o1],[-a-o1,b+o1]];slate([[...E[3],y],[...E[2],y],[...R[1],t],[...(a>b?R[0]:R[1]),t]],A.P);slate([[...E[0],y],[...E[1],y],[...(a>b?R[1]:R[0]),t],[...R[0],t]],A.P);slate([[...E[1],y],[...E[2],y],[...R[1],t],...(a>b?[]:[[...R[0],t]])],A.P);slate([[...E[0],y],[...E[3],y],...(a>b?[]:[[...R[1],t]]),[...R[0],t]],A.P)
      if(top){const f=A.W('s',-a,a,b);for(const c of [a-2.2,a+2.2])lucarne(f,c,y+1,1.1,(t-y)/b,1.2,1.4)}}
    white([-22.9,104.9],[.163,.987],7.3,4.6,11.4,16.4,[[1,1.9],[4.7,2],[8.2,1.9]],true);white([70.9,51.7],[.995,.066],10,4.55,3.4,6.4,[[1,1.7]],false,3,);white([44.8,53],[-.996,-.05],9.4,4.6,3.4,6.2,[[1,1.7]],false,3)
    // The studio house in the north.
    const S=axes((x,z)=>[x,z],[70.3,-121.2],[-.976,-.22]);const wm=(a,b,c,d,y,t,h)=>barn(S,[a,b,c,d],y,t,{long:'u',roof:ROOF,kind:SLATE,hip:h,rows:[[1.2,1.8]],wide:1.5,every:2.6});wm(-11.4,11.4,-10.2,10.2,3.6,7.4,[8,8]);wm(-1.4,8.2,-3.8,3.8,7,9.6,[3.4,3.4])
  }

  function island(){
    const lid=(q,y,ink,kind)=>k.using({ink,kind,loose:true},()=>k.solid(q,-.5,y,{under:false})),P=list=>list.map(q=>L(...q))
    lid(P([[-26,20],[-26,-34],[-22,-34],[-16,20]]),.04,GRAVEL,PAVING);lid(P([[-30,19],[110,19],[112,30],[92,41],[70,47],[62,64],[58,80],[50,80],[44,74],[-20,74],[-32,44]]),.05,GRAVEL,PAVING);lid(P([[106,18],[112,18],[112,2],[109,-30],[105,-30]]),.045,'#a69a86',PAVING)
    lid(ring(20,38,25,5.2),.12,GREEN,TURF);lid(ring(77,44,9,6),.11,GREEN,TURF)
    lid([[110,-20],[126,-16],[121,8],[116,48],[108,46]],.03,'#a69a86',PAVING);
    const r=k.roll,wood=['#4d6635','#5c7340','#435b2f','#677c46'],t=(x,z,h,kind='round')=>p.tree(x,z,{kind,h,ink:wood[Math.floor(r()*4)]})
    // The rows before the stables, single trees on the lawns, a belt along the shore.
    for(let b=-88;b<104;b+=11.5)if(Math.abs(b)>24){const [x,z]=FARM.P(-31,b);t(x,z,10+r()*4)}for(let i=0;i<4;i++){const [x,z]=FARM.P(i%2?4:-4,45+i*9);t(x,z,9)}
    for(const [x,z,h] of [[-6,118,14],[2,124,13],[-44,72,14],[-34,40,12],[34,70,13],[26,76,12],[60,38,13],[82,60,14],[90,46,13],[98,60,12],[104,40,13],[92,76,14],[78,82,13],[110,62,13],[40,-72,10],[46,-92,12],[92,-92,11],[88,-70,9],[-34,-66,13],[36,-104,12],[118,-150,13]])t(x,z,h)
    for(let i=0;i<900;i++){const a=r()*6.2832,d=60+r()*190,x=30+Math.cos(a)*d*1.15,z=20+Math.sin(a)*d,y=ground(x,z),q=[[6,0],[0,6],[-6,0],[0,-6],[15,0],[0,15],[-15,0],[0,-15]].some(([e,f])=>ground(x+e,z+f)<WATERS+.2);const [fa,fb]=[(x-150)*.971-(z+42)*.239,(x-150)*.239+(z+42)*.971];if(y>-1&&q&&!(Math.abs(fa)<56&&Math.abs(fb)<140)&&!(x>42&&x<66&&z>70)&&Math.hypot(x+22,z-105)>14)t(x,z,9+r()*7)}
    for(const [x,z,q,c] of [[20,30,70,'#46607a'],[45,28,180,'#8a3d34'],[46,26.5,0,'#5a5f70'],[70,24,85,'#b08a3a'],[-10,34,280,'#6a7a42'],[88,18,260,'#8a3d34'],[-25,0,190,'#46607a'],[25,-10,90,'#5a5f70']])p.person(x,z,q,{coat:c})
  }
}

/** The lake with its island: a cut at the narrowest place joins both shores to one ring. */
const joined=([a,b])=>{if(!b)return a;let best=[1e9];a.forEach((p,i)=>b.forEach((q,j)=>{const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<best[0])best=[d,i,j]}));const [,i,j]=best;return [...a.slice(0,i+1),...b.slice(j),...b.slice(0,j+1),...a.slice(i)]}
const shore=lakes(townOf(text).rivers.map(joined),{water:WATERS,deep:2.2,bank:7})
function land(x,z,n){
  const d=Math.hypot(x-40,z+10),t=Math.max(0,Math.min(1,(d-210)/80));return shore(x,z,Math.max(-1.4,n)*t*t*(3-2*t))
}
const at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]}
export const castle=inValley(text,{river:WATERS,ink:'#3f5560',ground:'#6f8a4c',near:230,roofs:[['#a4583f',TILES],['#94523d',TILES],['#8a4b3a',TILES],['#55585f',SLATE]]},{
  id:'gottorf',name:['Gottorf Castle','Schloss Gottorf'],place:['Schleswig, Schleswig-Holstein','Schleswig, Schleswig-Holstein'],spot:[9.5407,54.5117],near:230,zero:4,office:'ie',park:200,reach:230,
  look:{wall:[WALL,PLASTER],trim:TRIM,roof:[ROOF,SLATE],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  sun:[205,38],level:[[[[-700,-700],[700,-700],[700,700],[-700,700]],land]],mini:{view:[at(42,0,8),200,28,240],foot:-6},table:[...L(42,8),76,185],more,clear:(x,z)=>x>-36&&x<116&&z>-52&&z<76||Math.hypot(x+23,z-105)<13,
  about:['The ground plan follows OpenStreetMap. Heights come from an aerial photograph whose camera was solved with that plan, to about a metre; windows were read from photographs. No open survey was at hand. The walls of the inner court, the east end and parts of the north side are estimated.','Der Grundriss folgt OpenStreetMap. Die Höhen stammen aus einem Luftbild, dessen Kamera mit diesem Grundriss berechnet wurde, auf etwa einen Meter genau; die Fenster sind aus Fotos abgelesen. Eine offene Vermessung lag nicht vor. Die Wände des Innenhofs, das Ostende und Teile der Nordseite sind geschätzt.'],
  stages:[[2025,['Today','Heute'],['The palace of the dukes with four wings, stables and the island in the Burgsee, now the seat of the state museums.','Das Schloss der Herzöge mit vier Flügeln, Stallungen und der Insel im Burgsee, heute Sitz der Landesmuseen.']]],
  home:[at(42,5,9),207,20,165],
  sights:[[['Portal and tower','Portal und Turm'],at(43,20,14),188,4,52],[['South front','Südfront'],at(38,20,10),222,7,95],[['Buttresses','Strebepfeiler'],at(-16,-8,8),255,9,48],[['Round tower','Rundturm'],at(-14,-38,10),262,6,48],[['Gables','Giebel'],at(30,-20,17),205,38,75],[['East side','Ostseite'],at(64,-22,11),62,5,62],[['Stables','Stallungen'],[150,4,-20],235,24,150],[['Island','Insel'],[45,0,10],215,42,330]],
  story:[
    ['The bishops of Schleswig moved their castle to this island in 1161. In 1268 it passed to the dukes of Schleswig, and in 1459 to Christian I, king of Denmark.','Die Bischöfe von Schleswig verlegten ihre Burg 1161 auf diese Insel. 1268 kam sie an die Herzöge von Schleswig, 1459 an Christian I., König von Dänemark.'],
    ['Around 1530 the west wing was built. From 1544 Gottorf was the seat of a line of dukes of its own. After a fire in 1565 they rebuilt it as a Renaissance palace, and in 1590 the chapel was begun.','Um 1530 entstand der Westflügel. Ab 1544 war Gottorf Sitz einer eigenen Herzogslinie. Nach einem Brand 1565 baute sie es als Renaissanceschloss wieder auf, 1590 begann der Bau der Kapelle.'],
    ['Between 1698 and 1703 the south wing got its long baroque front with the tower. In 1713 Danish troops occupied the duchy, and the time of the ducal court ended.','Zwischen 1698 und 1703 erhielt der Südflügel seine lange barocke Front mit dem Turm. 1713 besetzten dänische Truppen das Herzogtum, die Zeit des herzoglichen Hofs war vorbei.'],
    ['In the 19th century the palace became a barracks. A fire in December 1917 was repaired by 1925. Since 1948 it has housed the museums of Schleswig-Holstein, with the Nydam ship of the 4th century.','Im 19. Jahrhundert wurde das Schloss Kaserne. Die Schäden eines Brandes im Dezember 1917 waren 1925 behoben. Seit 1948 beherbergt es die Museen Schleswig-Holsteins mit dem Nydam-Schiff aus dem 4. Jahrhundert.']],
  sources:[['Burgenwelt: Gottorf','https://www.burgenwelt.org/deutschland/gottorf/burgenwelt-gottorf-deutschland.pdf'],['Lex.dk: Gottorp Slot','https://lex.dk/Gottorp_Slot'],['Alle Burgen: Gottorf','https://www.alleburgen.de/bd.php?id=27580']]
})
