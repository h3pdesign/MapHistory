import {gablehouse,lamp} from './gablehouse.js'
import {spot} from './timber.js'
import {arc,BRICK,GLASS,IRON,LEAVES,outline,PLAIN,PLASTER,SLATE,TILES} from './kit.js'

// The landmarks of Wismar's market, by hand after photographs and the survey's outlines: Alter Schwede, An der Wasserkunst, Reuterhaus, town hall and Wasserkunst.
const DARK='#3b2a27',BRICKS='#8a5445',COPPER='#7fa593',GOLD='#d6ab3f',STONE='#c9bfa8',GREEN='#5d7f4c'
export const MARKET=[[216.5,155.1,272],[217.1,143.6,274],[216.3,169,270],[164.4,91.5,178],[189.9,96.4,178],[139.3,97.9,179]]

export function market(k,ground){
  const {draw,plate}=gablehouse(k),loose=(ink,kind,go)=>k.using({ink,kind,loose:true},go)
  alterSchwede();wasserkunstHouse();reuterhaus();townHall();waterworks()

  function alterSchwede(){
    const c=6.55,sky={back:'open',trim:DARK,sill:false,kind:'pointed',rim:.16},pane={kind:'pointed',trim:DARK,sill:false,bars:[2,2],wood:'#d8cfc0',rim:.16},blind={...sky,back:'stone',deep:.12}
    const pair=(...list)=>list.map(v=>c+v),six=pair(-4.1,-2.95,-.58,.58,2.95,4.1)
    draw({at:[216.5,155.1,272,13.1],y:14,h:8.3,ink:BRICKS,kind:BRICK,trim:'#6a3f34',cope:false,plinth:0,gable:[[6.5,8.3],[5.75,8.3],[5.75,12.5],[3.9,12.5],[3.9,14.8],[2.25,14.8],[2.25,17.1],[0,17.1]],
      rows:[[5.75,1.2,six,.72,pane],[7.9,1.45,six,.72,pane],[10.1,1.6,pair(-4.1,4.1),.8,sky],[10.1,1.6,pair(-2.95,2.95),.8,blind],[10.1,1.6,pair(-.58,.58),.78,pane],[12.6,1.7,pair(-3,3),.85,sky],[12.4,1.5,pair(-.58,.58),.78,pane],[15,1.3,pair(-.62,.62),.8,sky]],
      shops:[[2.5,2.8,3.7,'#2b2a2c'],[10.6,2.8,3.7,'#2b2a2c']],
      extra(f,Y,{ledge}){
        // The portal in its stepped jamb of glazed brick.
        ;[[3.4,5.35,DARK,.1],[3,5.05,BRICKS,.16],[2.65,4.8,DARK,.22],[2.3,4.55,'#784638',.28]].forEach(([w,h,ink,o],i)=>loose(ink,BRICK,()=>{const next=[3,2.65,2.3,1.95][i],hn=[5.05,4.8,4.55,4.3][i],a=[...outline('pointed',w,h).slice(1),[-w/2,0]],b=[...outline('pointed',next,hn).slice(1),[-next/2,0]];for(let j=1;j<a.length;j++)k.quad(spot(f,c+b[j][0],o,Y(b[j][1])),spot(f,c+b[j-1][0],o,Y(b[j-1][1])),spot(f,c+a[j-1][0],o,Y(a[j-1][1])),spot(f,c+a[j][0],o,Y(a[j][1])))}))
        loose('#26211f',PLAIN,()=>k.polygon(outline('pointed',1.95,4.3).map(([u,v])=>spot(f,c+u,.06,Y(v)))));loose(GOLD,PLAIN,()=>plate(f,c-.22,c+.22,Y(2.95),Y(3.5),.1))
        loose(DARK,BRICK,()=>{for(const [a,b] of [[.7,c-1.75],[c+1.75,12.4]])ledge(f,a,b,Y(4.75),Y(5.35),.12);ledge(f,.75,4.3,Y(3.98),Y(4.2),.14);ledge(f,8.8,12.35,Y(3.98),Y(4.2),.14);for(const u of [-3.52,0,3.52])plate(f,c+u-.07,c+u+.07,Y(5.35),Y(Math.abs(u)>1?12.4:17),.1);for(const y of [7.45,9.75,12])plate(f,c-5.6,c+5.6,Y(y),Y(y+.12),.06);plate(f,c-3.8,c+3.8,Y(14.3),Y(14.42),.06)})
        // Four pillars run up the gable, with wreaths of glazed leaves and dark crowns.
        for(const [u,top] of [[-5.3,13.5],[-1.75,17.9],[1.75,17.9],[5.3,13.5]]){
          loose(BRICKS,BRICK,()=>{const s=(q,o,v)=>spot(f,c+u+q,o,Y(v)),low=5.35;k.quad(s(-.42,.1,low),s(-.2,.42,low),s(-.2,.42,top),s(-.42,.1,top));plate(f,c+u-.2,c+u+.2,Y(low),Y(top),.42);k.quad(s(.2,.42,low),s(.42,.1,low),s(.42,.1,top),s(.2,.42,top));k.quad(s(-.42,.1,low),s(-.42,.1,top),s(-.42,-.4,top),s(-.42,-.4,low));k.quad(s(.42,.1,top),s(.42,.1,low),s(.42,-.4,low),s(.42,-.4,top));k.quad(s(.42,-.4,low+3),s(-.42,-.4,low+3),s(-.42,-.4,top),s(.42,-.4,top))})
          loose(DARK,BRICK,()=>{const [x,z]=f.at(c+u,.05);for(let y=7;y<top;y+=2.15)k.cone(x,z,.42,.6,Y(y),Y(y+.55),6);k.cone(x,z,.5,.56,Y(top-.1),Y(top+.25),6);k.cone(x,z,.36,.05,Y(top+.25),Y(top+.85),6)})
        }
        // Parasols and the wall that joins the next house.
      },name:['Alter Schwede','Alter Schwede'],text:['A merchant\u2019s house of about 1380, one of the oldest in the town. Behind the brick gable with its glazed pillars lay storage floors; the topmost openings show the sky. It has been an inn since 1878.','Ein Kaufmannshaus von etwa 1380, eines der ältesten der Stadt. Hinter dem Backsteingiebel mit seinen glasierten Pfeilern lagen Speicherböden, durch die obersten Öffnungen sieht man den Himmel. Seit 1878 ist es ein Gasthaus.']})
  }

  function wasserkunstHouse(){
    const c=4.95,PALE='#e6dfcc',wood=GREEN,seg={kind:'segment',wood,trim:'#efe9d8'}
    draw({at:[217.1,143.6,274,9.9],y:13.9,h:14.2,ink:PALE,trim:'#a8674a',gable:[[4.95,15.9],[4.4,15.9],[4.4,14.9],[3.6,14.9],[3.6,16.1],[3.15,16.1],[3.15,15.9],[2.55,15.9],[2.55,17],[1.65,17],[1.65,19.9],[.7,19.9],[.7,20.6],[.5,20.95],[0,21.1]],frame:'#efe9d8',
      rows:[[.8,2.3,[1.35,2.9,7,8.55],1.05,seg],[4.8,2.4,[1.35,2.9,7,8.55],1.1,{wood,trim:GREEN}],[4.8,2.5,[c],1.75,{wood,n:2,trim:GREEN}],[9.4,2.2,[2.1,7.8],.8,{trim:'#d3c9b2'}],[9.4,2.6,[c],1.1,{kind:'round',trim:'#d3c9b2'}],[13.7,1.35,[c-.47,c+.47],.62,{kind:'round',trim:false}],[16.3,1.05,[c-.36,c,c+.36],.22,{trim:false,sill:false,bars:[1,2]}]],
      door:[c,1.6,2.8,'rect','#3f6a45'],bands:[[4.2,.1,.18],[8.55,.08,.14]],
      extra(f,Y,{ledge}){
        loose(GREEN,PLAIN,()=>{for(const a of [.75,6.4])plate(f,a,a+2.75,Y(7.45),Y(8.4),.06);const m=[[-1.25,7.4],[1.25,7.4],[1.2,8.3],[1.3,9],[.9,9.3],[-.9,9.3],[-1.3,9],[-1.2,8.3]];k.polygon(m.map(([u,v])=>spot(f,c+u,.08,Y(v))));for(const s of [-1,1])for(const [u,a,b] of [[2.2,8.8,14.5],[2.45,8.8,14.5],[3.35,12.4,14.2],[4.25,8.8,13],[4.45,8.8,13]])plate(f,c+s*u-.035,c+s*u+.035,Y(a),Y(b),.05);for(const s of [-1,1])for(const [u,y] of [[4,13.7],[2.9,14.7],[2.1,15.6]])plate(f,c+s*u-.09,c+s*u+.09,Y(y-.6),Y(y+.1),.05)})
        loose('#f3eee0',PLAIN,()=>{for(const a of [.95,2.25,6.6,7.9])plate(f,a,a+1.05,Y(7.7),Y(8.15),.1);for(const u of [-.55,.45]){plate(f,c+u-.16,c+u+.16,Y(7.7),Y(8.75),.12);plate(f,c+u-.1,c+u+.1,Y(8.75),Y(9),.12)}})
        loose(GOLD,PLAIN,()=>{for(const s of [-1,1])for(const [u,y] of [[2.32,14.7],[4.35,13.2],[3.35,14.35]])plate(f,c+s*u-.16,c+s*u+.16,Y(y),Y(y+.32),.06)})
        loose('#6d4a3a',PLAIN,()=>{for(const [u,y] of [[4.1,14.3],[2.9,15.3],[2.05,16.3],[0,15.45]])for(const s of u?[-1,1]:[1])k.polygon(Array.from({length:8},(_,i)=>spot(f,c+s*u+Math.cos(i*.785)*.2,.05,Y(y)+Math.sin(i*.785)*.2)))})
        loose('#9fae8c',PLAIN,()=>{for(const [u,v] of [[0,.24],[0,-.24],[.24,0],[-.24,0]])k.polygon(Array.from({length:7},(_,i)=>spot(f,c+u+Math.cos(i*.898)*.2,.06,Y(18.3)+v+Math.sin(i*.898)*.2)))})
        for(const s of [-1,1]){const [x,z]=f.at(c+s*1.35,-.17);loose(PALE,PLASTER,()=>k.cone(x,z,.3,.34,Y(19.8),Y(20.25),4));loose('#8d99a5',SLATE,()=>k.cone(x,z,.4,.03,Y(20.25),Y(22),4));loose(GOLD,PLAIN,()=>k.cone(x,z,.07,.07,Y(22),Y(22.15),5))}
        const [x,z]=f.at(c,-.17);loose('#3a3330',PLAIN,()=>k.cone(x,z,.17,.17,Y(21.15),Y(21.45),7))
      },name:['House An der Wasserkunst','Haus An der Wasserkunst'],text:['The slender stepped gable was painted with green tendrils in the style of about 1900; a couple in old dress stands over the first floor.','Der schlanke Treppengiebel trägt grüne Ranken im Stil der Zeit um 1900, über dem ersten Obergeschoss steht ein Paar in alter Tracht.']})
  }

  function reuterhaus(){
    const c=7.35,W='#f0ece0',seg={kind:'segment'}
    draw({at:[216.3,169,270,14.7],y:14.3,h:8.2,ink:'#ecd48a',trim:W,mid:c,gable:[[2.2,8.2],[2.2,10.9],[2.45,10.9],[2.45,11.25],[2,11.4],[1.8,12],[1.72,12.6],[1.4,13.2],[.8,13.6],[0,13.75]],rows:[[.6,2.4,[1.6,4,10.7,13.1],1.15,seg],[5.1,1.95,[1.6,4,c,10.7,13.1],1.15,seg],[8.6,1.7,[c],1.05,seg]],door:[c,1.6,3.2,'round','#5e6670'],bands:[[4.4,.1,.3],[7.9,.28,.3],[10.8,.14,.3,4.9,9.8]],strips:[[.3,.2,7.9,.5,.08],[14.4,.2,7.9,.5,.08],[5.3,.2,10.8,.36,.08],[9.4,.2,10.8,.36,.08]],
      extra(f,Y){
        loose('#4c4a48',PLAIN,()=>k.polygon(Array.from({length:10},(_,i)=>spot(f,c+Math.cos(i*.628)*.42,.05,Y(12.1)+Math.sin(i*.628)*.24))))
        for(const u of [4.75,9.95]){loose('#c23a3a',PLAIN,()=>plate(f,u-.24,u+.24,Y(1.5),Y(4.2),.2));loose(W,PLAIN,()=>{for(const q of [-.1,.1])plate(f,u+q-.04,u+q+.04,Y(1.5),Y(4.2),.22)})}
        // Two dormers stand in the roof.
        for(const u of [2.4,12.3]){const s=(q,o,v)=>spot(f,u+q,o,Y(v));loose(W,PLAIN,()=>{plate(f,u-.7,u+.7,Y(8.9),Y(10.6),-1.1);for(const q of [-.7,.7]){const r=[s(q,-1.1,8.9),s(q,-1.1,10.6),s(q,-3,10.6),s(q,-3,8.9)];k.quad(...q<0?r:r.reverse())}});loose('#3a444c',GLASS,()=>plate(f,u-.45,u+.45,Y(9.15),Y(10.35),-1.07));loose('#6a5146',TILES,()=>k.quad(s(-.85,-.95,10.6),s(.85,-.95,10.6),s(.85,-3.4,10.95),s(-.85,-3.4,10.95)))}
      },name:['Reuterhaus','Reuterhaus'],text:['The publisher Dethloff Carl Hinstorff worked here from 1849 and brought out the works of Fritz Reuter, the great writer of Low German.','Hier arbeitete ab 1849 der Verleger Dethloff Carl Hinstorff, der die Werke des niederdeutschen Dichters Fritz Reuter herausgab.']})
  }

  function townHall(){
    const W='#eceae2',text=['The old Gothic town hall fell in partly in 1807. Johann Georg Barca built the white front with its two pedimented wings between 1817 and 1819; the medieval cellar remains.','Das gotische Rathaus stürzte 1807 teilweise ein. Johann Georg Barca baute von 1817 bis 1819 die weiße Front mit zwei Giebelflügeln, der mittelalterliche Keller blieb.'],name=['Town hall','Rathaus'],many=Array.from({length:13},(_,i)=>19.4+(i-6)*2.78)
    draw({at:[164.4,91.5,178,38.8],y:12.1,h:12,ink:W,trim:W,frame:'#fbfaf5',cope:false,rows:[[.7,2.7,many.filter((_,i)=>i<5||i>7),1.25,{bars:[2,4],sill:false}],[5.9,2.5,many,1.25,{head:'cap'}],[10.1,1,many,1.1,{sill:false,bars:[2,2]}]],door:[19.4,2,3.9,'round','#33302e'],bands:[[4.7,.12,.35],[9.3,.1,.2],[11.6,.45,.4]],
      extra(f,Y,{ledge}){
        loose(W,PLASTER,()=>{ledge(f,15.3,23.5,Y(4.35),Y(4.95),3);for(const u of [15.9,18.1,20.7,22.9]){const [x,z]=f.at(u,2.6);k.cone(x,z,.34,.28,Y(0),Y(4.35),10);k.cone(x,z,.42,.42,Y(4.15),Y(4.36),4)}ledge(f,15.1,23.7,Y(-.4),Y(.25),3.2)})
        loose('#33383a',IRON,()=>{for(let i=0;i<=20;i++){const [x,z]=f.at(15.4+i*.4,2.85);k.beam([x,Y(4.95),z],[x,Y(5.85),z],.05,.05)}k.beam(spot(f,15.4,2.85,Y(5.85)),spot(f,23.4,2.85,Y(5.85)),.09,.07);for(const u of [15.4,23.4])k.beam(spot(f,u,.1,Y(5.85)),spot(f,u,2.85,Y(5.85)),.09,.07)})
        loose('#b23b45',LEAVES,()=>{for(let i=0;i<18;i++){const [x,z]=f.at(15.6+i*.45,3);k.cone(x,z,.22,.14,Y(5.7),Y(6.05),5)}})
      },name,text})
    for(const [x,z,t,w] of [[189.9,96.4,178,11.8],[139.3,97.9,179,11.6]])draw({at:[x,z,t,w],y:12.1,h:14.4,ink:W,trim:W,frame:'#fbfaf5',gable:[[w/2,14.4],[w/2,15],[0,19.2]],rows:[[1.2,2.4,[2.9,w-2.9],1.5,{kind:'round',bars:[3,3]}],[6.3,2.9,[2.9,w-2.9],1.5,{kind:'round',bars:[3,3]}],[12.1,1.1,[2.4,w-2.4],1.5,{sill:false,bars:[3,2]}],[15.4,1.45,[w/2],2.9,{kind:'round',sill:false,bars:[6,2]}]],bands:[[4.7,.12,.35],[11,.08,.14],[14,.4,.45]],
      extra(f,Y){loose('#8b8578',PLAIN,()=>{plate(f,w/2-2.2,w/2+2.2,Y(9.75),Y(10.65),.04)});loose(W,PLAIN,()=>{for(let i=0;i<9;i++)plate(f,w/2-1.95+i*.46,w/2-1.7+i*.46,Y(9.9),Y(10.5),.08);for(let i=0;i<10;i++){const u=1.1+i*(w-2.2)/9;k.polygon(Array.from({length:7},(_,j)=>spot(f,u+Math.cos(j*.898)*.24,.07,Y(11.55)+Math.sin(j*.898)*.24)))}})},name,text})
  }

  function waterworks(){
    const [x,z]=[187,172],n=12,g=ground(x,z),y=g+.95,turn=i=>(i+.5)*Math.PI*2/n,P=(r,i,h)=>[x+r*Math.sin(turn(i)),h,z-r*Math.cos(turn(i))],around=go=>{for(let i=0;i<n;i++)go(i)}
    const wall=(r0,r1,a,b)=>around(i=>k.quad(P(r0,i+1,a),P(r0,i,a),P(r1,i,b),P(r1,i+1,b)))
    k.using({item:{name:['Wasserkunst','Wasserkunst'],text:['The water pavilion was built from 1579 to 1602 to a design by the Dutch master Philipp Brandin. Spring water came through wooden pipes from outside the town and supplied some 220 houses until 1897.','Der Wasserpavillon entstand von 1579 bis 1602 nach einem Entwurf des Niederländers Philipp Brandin. Quellwasser kam in Holzrohren von außerhalb und versorgte bis 1897 rund 220 Häuser.']}},()=>{
      loose('#a99d8e',PLAIN,()=>{k.solid(arc(x,z,7.2,0,360,24),g-.6,y,{});k.solid(arc(x,z,7.7,0,360,24),g-.6,g+.22,{})})
      loose('#5f7a3c',LEAVES,()=>k.cone(x,z,6.4,5.6,y,y+.45,24))
      loose(STONE,PLASTER,()=>{wall(3.75,3.6,y,y+.7);wall(3.6,3.6,y+3.35,y+4.1)})
      loose('#23272b',PLAIN,()=>wall(3.42,3.42,y+.7,y+3.4))
      // Gilded iron lattice between twelve stone figures; the inscriptions run above and below.
      around(i=>{
        const a=P(3.5,i,0),b=P(3.5,i+1,0),L=(t,v)=>[a[0]+(b[0]-a[0])*t,y+.75+v*2.55,a[2]+(b[2]-a[2])*t]
        loose(GOLD,PLAIN,()=>{for(const [s,e] of [[[.16,0],[.84,.5]],[[.16,.5],[.84,1]],[[.84,0],[.16,.5]],[[.84,.5],[.16,1]],[[.16,.25],[.5,0]],[[.5,1],[.84,.75]],[[.5,0],[.84,.25]],[[.16,.75],[.5,1]]])k.beam(L(...s),L(...e),.045,.045)})
        loose('#8e3a2b',PLAIN,()=>{for(const [r,v0,v1] of [[3.64,3.5,3.95],[3.74,.2,.55]]){const p=P(r,i,0),q=P(r,i+1,0),m=(t,v)=>[p[0]+(q[0]-p[0])*t,y+v,p[2]+(q[2]-p[2])*t];k.quad(m(.88,v0),m(.12,v0),m(.12,v1),m(.88,v1))}})
        loose(STONE,PLASTER,()=>{const [px,,pz]=P(3.68,i,0);k.cone(px,pz,.32,.26,y,y+.75,6);k.cone(px,pz,.16,.3,y+.75,y+2.5,6);k.cone(px,pz,.17,.15,y+2.5,y+2.95,6);k.cone(px,pz,.22,.34,y+2.95,y+3.4,6)})
      })
      loose(COPPER,PLAIN,()=>{const rings=[[4.35,3.95],[4.25,4.15],[3.35,4.6],[3.05,5.2],[2.8,5.9],[2.3,6.6],[1.5,7.1],[.85,7.45],[.8,8.1]];k.solid(Array.from({length:n},(_,i)=>{const p=P(4.35,i,0);return [p[0],p[2]]}),y+3.8,y+3.96,{});for(let j=1;j<rings.length;j++)wall(rings[j-1][0],rings[j][0],y+rings[j-1][1],y+rings[j][1]);around(i=>{for(let j=2;j<7;j++)k.beam(P(rings[j][0]+.02,i,y+rings[j][1]),P(rings[j+1][0]+.02,i,y+rings[j+1][1]),.09,.06)})})
      loose('#8a8474',PLASTER,()=>{for(let i=0;i<6;i++)k.cone(x+.68*Math.sin(i*1.047),z-.68*Math.cos(i*1.047),.12,.12,y+8.1,y+9.35,5);k.cone(x,z,.95,.95,y+8,y+8.14,8)})
      loose(COPPER,PLAIN,()=>{for(const [a,b,p,q] of [[1.2,1.15,9.35,9.5],[1.15,.75,9.5,9.95],[.75,.6,9.95,10.5],[.6,.25,10.5,11.2],[.25,.06,11.2,12.1]])k.cone(x,z,a,b,y+p,y+q,8)})
      loose(GOLD,PLAIN,()=>{k.cone(x,z,.05,.2,y+12.1,y+12.25,7);k.cone(x,z,.2,.05,y+12.25,y+12.4,7);k.quad([x-.5,y+12.95,z],[x+.35,y+12.95,z],[x+.35,y+13.25,z],[x-.5,y+13.25,z]);k.quad([x+.35,y+12.95,z],[x-.5,y+12.95,z],[x-.5,y+13.25,z],[x+.35,y+13.25,z])});loose('#4a4a44',IRON,()=>k.cone(x,z,.035,.02,y+12.4,y+13.9,4))
      // Railing and lanterns on the round of granite.
      const R=(r,a,h)=>[x+r*Math.sin(a),h,z-r*Math.cos(a)];loose('#4a3f3a',IRON,()=>{for(let i=0;i<48;i++){const a=i*Math.PI/24,b=a+Math.PI/24;for(const h of [.15,.85])k.beam(R(6.9,a,y+h),R(6.9,b,y+h),.05,.05);k.beam(R(6.9,a,y+.15),R(6.9,b,y+.85),.03,.03);k.beam(R(6.9,b,y+.15),R(6.9,a,y+.85),.03,.03)}})
      for(let i=0;i<8;i++){const p=R(6.9,i*Math.PI/4+.2,0);loose('#a99d8e',PLAIN,()=>k.cone(p[0],p[2],.32,.3,y,y+1,4));lamp(k,p[0],p[2],y+.95,{h:1.6})}
    })
  }
}
/** The survey's houses behind these fronts. */
export const BEHIND_MARKET=MARKET.map(([x,z,t],i)=>{const a=t*Math.PI/180,n=[Math.sin(a),-Math.cos(a)];return [x-n[0]*3,z-n[1]*3,{wall:[BRICKS,'#e6dfcc','#ecd48a','#eceae2','#eceae2','#eceae2'][i],blank:n,timber:false,roof:['#75493c','#74655c','#6a4c40','#99624c','#99624c','#99624c'][i],slate:false,...i===0?{top:28.3}:{}}]})
