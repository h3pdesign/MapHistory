import {carpenter,F,front,spot} from './timber.js'
import {weser} from './weser.js'
import {arc,ASHLAR,BRICK,GLASS,IRON,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// The best-known houses of Hamelin, by hand after photographs; outlines and heights of eaves and ridges after the official survey.
export function landmarks(k,ground,p,data){
  const m=carpenter(k,{}),{loose,block}=m,u=(o,draw)=>k.using(o,draw),item=(name,text,draw)=>u({item:{name,text}},draw)
  const up=q=>{const [a,b,c]=q,n=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);return n>0?q:[...q].reverse()}
  /** A slope of a roof: uv in metres along the level and up the slope; small: left out of the picture on the map. */
  const slope=(ink,kind,ring,small=true)=>u({ink,kind,loose:small},()=>{const r=up(ring),[a,b,c]=r,e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(n[0],n[2])||1,L=Math.hypot(...n),d=[n[2]/l,-n[0]/l],s=l/L,uv=q=>[q[0]*d[0]+q[2]*d[1],q[1]/(s||1)];for(let i=1;i<r.length-1;i++)k.tri(a,r[i],r[i+1],[a,r[i],r[i+1]].map(uv))})

  function wedding(){
    const w=weser(k,m,{ink:'#b7a17c',trim:'#ab9672',carved:'#a8977a',plain:'#ad9871'}),{win,cornice,carve,courses}=w,X0=-32.4,X1=10.35,Z0=-94.9,Z1=-80.1,E=13,ROOF='#75655a'
    const S=F([X0,Z1],[X1,Z1]),N=F([X1,Z0],[X0,Z0]),W=F([X0,Z0],[X0,Z1]),O=F([X1,Z1],[X1,Z0]),axis=i=>2.2+3.835*i,G=[6.05,21.4,36.7]
    const bands=f=>{cornice(f,2.95,{o:.12,h:.18});cornice(f,6.1,{o:.24});cornice(f,6.85,{o:.24,every:0});cornice(f,9.75,{o:.22});loose('#ab9672',PLAIN,()=>block(f,0,f.long,9.4,9.5,.07));cornice(f,E-.25,{o:.3,h:.34})}
    // The long front on Osterstraße: three doors, eleven axes of windows, three gables.
    const free=(list,h=1)=>list.map(c=>[c,h]),all=Array.from({length:11},(_,i)=>axis(i)),low=all.filter((_,i)=>![1,5,9].includes(i))
    w.wall(S,[-.4,E],[...low.flatMap(c=>win(S,c,3.35,2.15)),...all.flatMap(c=>win(S,c,7.45,1.75)),...all.flatMap(c=>win(S,c,10.4,1.65,{cross:.55})),
      ...w.portal(S,G[0],1.46,2.1,3.9,{kind:'round',columns:false,ink:'#8a5a38'}),...w.portal(S,G[1],1.46,1.2,2.5,{ink:'#5d4632'}),...w.portal(S,G[2],1.46,1.2,2.5,{ink:'#5d4632'})])
    courses(S,3.35,5.6,[...free(low),...G.map((c,i)=>[c,i?1.45:1.5])]);courses(S,7.45,9.3,free(all));courses(S,10.3,12.5,free(all))
    for(let i=0;i<24;i++)w.arms(S,.95+i*1.78,6.6,.2,.02)
    bands(S);w.arms(S,G[0],6.65,.45,.06)
    const SMALL=[[2.85,E],[2.85,16],[2.72,16.35],[2.3,16.6],[2.05,17.2],[1.95,17.8],[1.75,17.95],[1.35,18.2],[1.1,18.9],[.95,19.1],[.6,19.45],[.42,19.9],[.3,20.1]]
    for(const c of G){
      const back=y=>-(y-E)/((22.5-E)/7.4),q=(a,o,y)=>spot(S,c+a,o,y),t=18.4
      w.gable(S,c,SMALL,{ops:win(S,c,14.35,1.45,{w:.72,cross:.55}),marks:[13.75,15.95,17.8,19],curls:[[2.45,16.72,.3],[1.5,18.4,.24]],balls:[[2.7,16.4],[1.75,18.1,.12],[0,20.1,.2]]})
      courses(S,14.3,15.8,[[c,1.05]],{a:c-2.75,b:c+2.75});carve(S,c-1.8,c+1.8,16.85,.34);carve(S,c-1.75,c+1.75,17.3,.3);carve(S,c-.8,c+.8,18.3,.3);w.vane(...spot(S,c,-.25,20.4),1.9)
      u({ink:'#b7a17c',kind:RUBBLE},()=>{for(const s of [-1,1]){const g=s<0?F(S.at(c-2.75,back(16)),S.at(c-2.75,-.4)):F(S.at(c+2.75,-.4),S.at(c+2.75,back(16)));front(k,g,s<0?[[g.long,E-.2],[g.long,16],[0,16]]:[[0,E-.2],[g.long,16],[0,16]],[])}})
      slope(ROOF,SLATE,[q(-2.95,-.4,15.9),q(-2.95,back(15.9),15.9),q(0,back(t),t),q(0,-.4,t)]);slope(ROOF,SLATE,[q(2.95,-.4,15.9),q(0,-.4,t),q(0,back(t),t),q(2.95,back(15.9),15.9)])
    }
    // The end towards the market with the bells, and the one behind.
    const BIG=[[7.4,E],[7.4,14.6],[7.2,14.9],[6.75,15.1],[6.35,15.5],[6.1,16.1],[5.75,16.35],[5.6,16.9],[5.3,17.1],[4.75,17.3],[4.35,17.9],[4.1,18.5],[3.75,18.75],[3.6,19.25],[3.35,19.4],[2.8,19.6],[2.35,20.2],[2.1,20.7],[1.65,20.95],[1.5,21.3],[1.5,21.6]]
    const curls=[[6.85,15.2,.4],[6.15,15.95,.36],[5.05,17.35,.38],[4.25,18.15,.34],[3.05,19.65,.34],[2.15,20.45,.3]],marks=[14.5,16.75,19.15,21.3],balls=[[7.15,14.95],[5.5,17.1],[3.5,19.45]]
    for(const [f,west] of [[W,true],[O,false]]){
      const c=7.4,low=west?[2.5,6.6,11.3]:[1.9,4.3,6.7,9.1,12.6],three={n:3,w:.72,gap:.24}
      w.wall(f,[-.4,E],west?[...low.flatMap(q=>win(f,q,3.35,2.2,three)),...[2.5,11.3].flatMap(q=>win(f,q,7.45,1.75,three)),...[2.5,6.8,11.5].flatMap(q=>win(f,q,10.4,1.6,{cross:.55}))]
        :[...low.flatMap(q=>win(f,q,3.35,2.2,{n:q>12?2:1,w:q>12?.76:1.05,panes:[2,3]})),...[2.2,4.8,9.6,12.6].flatMap(q=>win(f,q,7.45,1.8,{n:q>12?2:1,w:q>12?.76:1})),...win(f,3.1,10.4,1.6,{cross:.55}),...[6.8,9.9].flatMap(q=>win(f,q,10.4,1.6,{n:1,w:.8,cross:.55})),...win(f,12.7,10.4,1.6,{cross:.55})])
      w.gable(f,c,BIG,{ops:[...(west?[-3.4,-.1,3.2]:[-3.9,-1.4,1.5,3.9]).flatMap(q=>win(f,c+q,14.95,1.45,{w:.68,cross:.55})),...[-1.6,1.5].flatMap(q=>win(f,c+q,17.25,1.4,{w:.66,cross:.55})),...west?win(f,c,19.7,1.15,{w:.55,cross:0}):[]],marks,curls,balls})
      bands(f);loose('#a8977a',PLAIN,()=>{k.polygon([spot(f,c-1.75,.05,21.6),spot(f,c+1.75,.05,21.6),spot(f,c,.05,22.75)]);k.polygon([spot(f,c+1.75,-.5,21.6),spot(f,c-1.75,-.5,21.6),spot(f,c,-.5,22.75)]);for(const s of [-1,1])k.beam(spot(f,c+s*1.85,-.2,21.6),spot(f,c,-.2,22.82),.75,.18);w.ball(f,c,22.85,.22)})
      // The chimney behind it, with an open arch of stone.
      const [x,z]=f.at(c,-1.5);u({ink:'#b3a184',kind:ASHLAR,loose:true},()=>k.solid(arc(x,z,.95,45,405,4).reverse(),21,23.5));loose('#bdb09a',PLAIN,()=>{k.solid(arc(x,z,1.15,45,405,4).reverse(),23.5,23.68);const g=f.part(c-.6,c+.6,-1.4);m.arch(g,.6,23.68,23.9,.42,.14,.1,8);m.arch(g,.6,23.68,23.9,.42,.14,-.3,8);w.ball(g,.6,24.45,.13,-.1)})
      loose('#8f8069',PLAIN,()=>{for(const [y,l] of [[9.95,[1,4.6,9.2,13.8]],[7.2,[4.6,8.9]],[13,[.9,5,9.9,13.9]],[16.9,[4.2,7.4,10.6]]])for(const q of l){block(f,q-.03,q+.03,y-.25,y+.25,.09);block(f,q-.14,q+.14,y+.02,y+.07,.08)}})
    }
    const bell=(c,y,r,o=.55)=>loose('#49564b',IRON,()=>{const [x,z]=W.at(c,o),h=r*1.9;k.beam(spot(W,c,0,y+h+.08),spot(W,c,o+.1,y+h+.08),.07,.07);k.cone(x,z,r,r*.68,y,y+h*.3,9);k.cone(x,z,r*.68,r*.5,y+h*.3,y+h*.8,9);k.cone(x,z,r*.5,r*.12,y+h*.8,y+h,9)})
    for(let i=0;i<13;i++)bell(1.35+i*1.01,13.55+Math.abs(i-6)*.015,.11+i*.006,.4)
    for(const [c,y,r] of [[1.75,14.75,.24],[1.9,15.5,.15],[4.7,15.2,.34],[5.1,14.75,.19],[8.05,15.7,.34],[7.8,15,.2],[8.55,15.15,.17],[11.75,15.35,.38],[11.8,16.4,.2],[12.55,15.6,.15],[3.35,17.8,.26],[3.55,17.25,.18],[2.95,17.15,.17],[6.55,18.15,.27],[6.25,17.45,.2],[6.95,17.4,.2],[9.6,18.45,.27],[9.55,17.85,.18],[10.35,17.6,.2]])bell(c,y,r)
    // The shutters behind which the figures of the Pied Piper come out.
    loose('#4a2f28',PLAIN,()=>block(W,5.35,8.35,7.3,9.35,.09));loose('#6d4438',PLAIN,()=>{for(let i=0;i<4;i++){const a=5.4+i*.725;k.polygon([spot(W,a,.1,8.32),spot(W,a+.36,.1,7.35),spot(W,a+.72,.1,8.32),spot(W,a+.36,.1,9.3)])}})
    // Towards the church: plaster with corner stones.
    const n=Array.from({length:10},(_,i)=>2.6+i*4.15);w.wall(N,[-.4,E],n.flatMap(c=>[...win(N,c,3.35,2,{n:3,w:.62}),...win(N,c,7.45,1.75,{n:c%3<1.5?3:2,w:.66}),...win(N,c,10.4,1.5,{cross:.55})]),'#ddcfbd',PLASTER)
    loose('#ab9672',PLAIN,()=>{for(let y=1.5,i=0;y<12.6;y+=.45,i++){const s=i%2?.9:.55;block(N,-.02,s,y,y+.42,.04);block(N,N.long-s,N.long+.02,y,y+.42,.04)}});for(const y of [6.4,9.8])cornice(N,y,{o:.12,h:.18});cornice(N,E-.25,{o:.26})
    slope(ROOF,SLATE,[[X0+.4,E-.1,Z1+.35],[X1-.4,E-.1,Z1+.35],[X1-.4,22.5,-87.5],[X0+.4,22.5,-87.5]],false);slope(ROOF,SLATE,[[X1-.4,E-.1,Z0-.35],[X0+.4,E-.1,Z0-.35],[X0+.4,22.5,-87.5],[X1-.4,22.5,-87.5]],false)
    // Long dormers with rows of windows.
    const shed=(f,c,y,wide,many)=>{const s=(22.5-E)/7.4,o=-(y-E)/s,h=1.15,d=h/(s-.35),q=(a,b,v)=>spot(f,c+a,b,v);loose('#5d4a40',PLAIN,()=>{k.quad(q(-wide/2,o,y),q(wide/2,o,y),q(wide/2,o,y+h),q(-wide/2,o,y+h));k.polygon([q(wide/2,o,y),q(wide/2,o-d,y+s*d),q(wide/2,o,y+h)]);k.polygon([q(-wide/2,o,y),q(-wide/2,o,y+h),q(-wide/2,o-d,y+s*d)])});slope(ROOF,SLATE,[q(-wide/2-.2,o+.25,y+h-.02),q(wide/2+.2,o+.25,y+h-.02),q(wide/2+.2,o-d,y+s*d+.03),q(-wide/2-.2,o-d,y+s*d+.03)])
      const g=f.part(0,f.long,o);for(let i=0;i<many;i++){const e=wide/many,a=c-wide/2+e*i;loose('#eeece4',PLAIN,()=>block(g,a+.1,a+e-.1,y+.12,y+h-.08,.03));loose('#3a444c',GLASS,()=>{for(const [b,d] of [[.17,.48],[.52,.83]])block(g,a+e*b,a+e*d,y+.2,y+h-.16,.05)})}}
    for(const c of [13.7,29.05])shed(S,c,14,6.4,5);for(const c of [2.1,40.8])shed(S,c,16.8,1.6,1);for(const c of [13.7,21.4,29.05])shed(S,c,17.6,4,3);for(const c of [8,21.4,34.8]){shed(N,c,14.2,6.2,4);shed(N,c,17.6,3.6,3)}
    // Benches along the front and the steps before the market end.
    loose('#8d8575',PLAIN,()=>{for(const [a,b] of [[1.2,4],[8.4,13.4],[14.4,19],[24,28.6],[30,34.4]])k.beam(spot(S,a,.35,ground(...S.at(a,.4))+.45),spot(S,b,.35,ground(...S.at(b,.4))+.45),.4,.1)})
  }
  /** A bay before a front from a to b, o metres deep. ops: (face, whether it is the front) => openings. */
  const bay=(w,f,a,b,o,y0,y1,ops,ink,kind)=>{const g=f.part(a,b,o),l=F(f.at(a,0),f.at(a,o)),r=F(f.at(b,o),f.at(b,0));w.wall(g,[y0,y1],ops(g,true),ink,kind);for(const e of [l,r])w.wall(e,[y0,y1],ops(e,false),ink,kind);loose('#8d857b',PLAIN,()=>k.polygon([spot(f,a,o,y1),spot(f,b,o,y1),spot(f,b,0,y1),spot(f,a,0,y1)]));return [g,l,r]}
  const figure=(f,c,y,h,o,ink)=>loose(ink,PLAIN,()=>{const [x,z]=f.at(c,o);k.cone(x,z,h*.15,h*.1,y,y+h*.45,8);k.cone(x,z,h*.1,h*.14,y+h*.45,y+h*.72,8);k.cone(x,z,h*.14,h*.04,y+h*.72,y+h*.84,8);k.cone(x,z,h*.05,h*.075,y+h*.84,y+h*.92,7);k.cone(x,z,h*.075,.01,y+h*.92,y+h,7);for(const s of [-1,1])k.beam(spot(f,c+s*h*.13,o,y+h*.76),spot(f,c+s*h*.1,o+h*.12,y+h*.5),h*.06,h*.06)})
  const obelisk=(f,c,y,h,o=.1,ink='#a99b84')=>loose(ink,PLAIN,()=>{const [x,z]=f.at(c,o);k.cone(x,z,h*.14,h*.14,y,y+h*.12,6);k.cone(x,z,h*.1,h*.03,y+h*.12,y+h*.86,4);k.cone(x,z,h*.03,h*.06,y+h*.86,y+h*.92,6);k.cone(x,z,h*.06,.01,y+h*.92,y+h,6)})

  function piper(){
    const STONE='#a59789',w=weser(k,m,{ink:STONE,trim:'#9d9083',carved:'#a99c8e',plain:'#e3dbcd',white:'#3f5c50'}),{win,cornice,courses,carve}=w,f=F([250.05,-36.15],[238,-39]),L=f.long,c=6.05,cx=[6.55,9.95],top=12.5
    const four={n:4,w:.46,gap:.12,cross:.62},three={n:3,w:.46,gap:.12,cross:.62},free=h=>[[cx[0],1.45],[cx[1],1.15],[1.85,h]]
    w.wall(f,[-.6,top],[...win(f,cx[1],1.95,2.3,three),...win(f,cx[0],6.35,2,four),...win(f,cx[1],6.35,2,three),...win(f,cx[0],10,1.75,four),...win(f,cx[1],10,1.75,three),...win(f,2.75,9.75,2,{n:2,w:.5}),...w.portal(f,cx[0],.9,2.2,3.65,{kind:'round',columns:false,ink:'#7c5232'})])
    courses(f,1.95,4.7,[[cx[0],1.5],[cx[1],1.15],[1.85,1.85]],{step:.46});courses(f,6.3,8.7,free(1.85),{step:.46});courses(f,10,12.1,[[cx[0],1.45],[cx[1],1.15],[2.75,.75]],{step:.46})
    for(const y of [1.45,5.05,5.95,9.15,9.7])cornice(f,y,{o:.22,h:.24});cornice(f,12.3,{o:.34,h:.36,every:.8})
    for(let i=0;i<8;i++)w.arms(f,4.3+i*1.02,5.6,.24,.03);carve(f,3.8,L,8.75,.34)
    for(const q of [3.95,8.55,L-.35])for(const [a,b] of [[1.7,5.05],[6.2,9.15],[9.95,12.3]])w.shaft(f,q,a,b,{r:.15,o:.12,stand:.5})
    const [g,l,r]=bay(w,f,.15,3.65,1,-.6,9.75,(e,on)=>on?[...win(e,1.75,2.5,2.35,{n:3,w:.88,gap:.2,cross:.7,panes:[3,4]}),...win(e,1.75,6.7,2.3,{n:3,w:.88,gap:.2,cross:.7,panes:[3,4]})]:[...win(e,.5,2.5,2.35,{n:1,w:.55,cross:.7}),...win(e,.5,6.7,2.3,{n:1,w:.55,cross:.7})],STONE)
    for(const e of [g,l,r])for(const y of [1.9,5.05,6.2,9.2,9.6])cornice(e,y,{o:.14,h:.2});for(const q of [.1,1.2,2.3,3.4]){w.shaft(g,q,2.15,5.05,{r:.1,o:.08,stand:.35});w.shaft(g,q,6.45,9.2,{r:.1,o:.08,stand:.35})}for(let i=0;i<4;i++)w.arms(g,.45+i*.87,5.72,.26,.03)
    loose('#5f7f9b',IRON,()=>{for(const e of [g,l,r]){for(const y of [9.95,10.75])k.beam(spot(e,0,-.08,y),spot(e,e.long,-.08,y),.05,.06);const n=Math.round(e.long/.16);for(let i=0;i<=n;i++)k.beam(spot(e,e.long*i/n,-.08,9.95),spot(e,e.long*i/n,-.08,10.75),.025,.025)}})
    w.gable(f,c,[[6.05,top+.1],[6.05,12.95],[5.95,13.4],[5.5,13.75],[5.35,14.4],[4.75,14.6],[4.3,15.1],[4.15,15.5],[3.95,15.8],[3.5,16],[3.1,16.45],[2.95,17],[2.35,17.3],[2.1,17.7],[2.05,17.95],[1.7,18.15],[1.2,18.45],[.8,18.75],[.78,19.75],[.55,20],[.3,20.45]],
      {ops:[...win(f,3.15,13.35,1.35,{n:2,w:.36,gap:.12,cross:0}),...win(f,4.65,13.35,1.35,{n:2,w:.4,gap:.12,cross:0}),...win(f,6.45,13.35,1.35,{...four,cross:0}),...win(f,8.65,13.35,1.35,{n:2,w:.36,gap:.12,cross:0}),...win(f,c,16.1,1.05,{...four,cross:0})],
        marks:[13,15.35,17.75,19.7],curls:[[5.6,13.45,.42],[4.65,14.85,.36],[3.75,16.15,.34],[2.6,17.4,.28],[1.55,18.35,.26],[.95,18.8,.18]],balls:[[5.4,14.6],[4.05,15.85],[2.95,17.2],[1.95,18.1],[0,20.45,.17]]})
    courses(f,13.3,14.9,[[3.15,.75],[4.65,.75],[6.45,1.4],[8.65,.75]],{a:c-4.3,b:c+4.3,step:.42});courses(f,15.95,17.5,[[c,1.4]],{a:c-2.9,b:c+2.9,step:.4});carve(f,c-1.3,c+1.3,18.1,.34);w.arms(f,c,19.05,.42,.05)
    for(const s of [-1,1]){obelisk(f,c+s*3.3,15.6,1.8,-.2,'#a59789');obelisk(f,c+s*5.75,13.3,1.2,-.2,'#a59789')}
    // The sign, and flowers before the windows.
    loose('#3a332b',IRON,()=>{k.beam(spot(f,8.6,0,4.75),spot(f,8.6,1.6,4.75),.06,.06);k.beam(spot(f,8.6,0,4.1),spot(f,8.6,1.6,4.65),.05,.05)});loose('#c79a3a',PLAIN,()=>{const [x,z]=f.at(8.6,1.1);k.cone(x,z,.3,.3,3.7,4.3,10)})
    for(const [q,h] of [[cx[0],1.3],[cx[1],.9]])for(const y of [6.2,9.85])m.flowers(f,q-h,q+h,y,.2);m.flowers(g,.3,3.2,6.55,.2)
  }
  function leist(){
    const RED='#cf9c8b',w=weser(k,m,{ink:RED,trim:'#c9c3b0',carved:'#cfc8b6',plain:RED,white:'#f1eee6'}),{win,cornice}=w,f=F([79.8,-85.2],[88.75,-84.1]),L=f.long,Y=y=>1.54+(y-1.54)*1.21,c=4.45,wall=(e,r,o,ink=RED,kind)=>w.wall(e,r,o,ink,kind??7)
    wall(f,[-.4,Y(9.4)],[...win(f,6.2,Y(5.55),1.75,{n:3,w:.62,gap:.2}),...win(f,6.2,Y(7.7),1.4,{n:3,w:.62,gap:.2,cross:.5}),...win(f,1.7,Y(7.8),1.2,{n:1,w:.55}),...win(f,3.3,Y(7.8),1.2,{n:1,w:.55}),...w.portal(f,6.25,1.6,2.3,3.2,{kind:'round',columns:false,ink:'#2f6468'})])
    loose('#c9c3b0',PLAIN,()=>{for(let y=1.6,i=0;y<Y(9.2);y+=.62,i++)for(const s of [0,1]){const q=i%2?.62:.42;s?block(f,L-q,L+.02,y,y+.6,.04):block(f,-.02,q,y,y+.6,.04)}});loose('#c0b8a4',ASHLAR,()=>block(f,4.3,L,1.2,2.25,.06))
    cornice(f,Y(4.7),{o:.16,h:.2});cornice(f,Y(5.1),{o:.2});cornice(f,Y(7.45),{o:.2,h:.24});cornice(f,Y(9.35)-.1,{o:.32,h:.36,every:.85})
    for(const [y0,y1] of [[Y(5.4),Y(7.4)],[Y(7.65),Y(9.1)]])for(const q of [5,5.85,6.65,7.45])w.shaft(f,q,y0,y1,{r:.09,o:.06,stand:.3});for(const q of [5.25,7.05])w.arms(f,q,Y(4.95),.24,.03)
    const pane={n:3,w:.94,gap:.2,cross:.62,panes:[2,3]},[g,l,r]=bay(w,f,.5,4.3,.65,-.4,Y(7.5),(e,on)=>on?[...win(e,1.9,Y(2.7),Y(4.3)-Y(2.7),pane),...win(e,1.9,Y(5.65),Y(7.15)-Y(5.65),pane)]:[...win(e,.32,Y(2.7),Y(4.3)-Y(2.7),{n:1,w:.4}),...win(e,.32,Y(5.65),Y(7.15)-Y(5.65),{n:1,w:.4})],'#c6bfab',ASHLAR)
    for(const e of [g,l,r]){for(const y of [2.45,4.45,5.45,7.3])cornice(e,Y(y),{o:.16,h:.22})}
    for(const q of [.12,1.32,2.48,3.68]){w.shaft(g,q,Y(2.6),Y(4.45),{r:.09,o:.07,stand:.3});w.shaft(g,q,Y(5.6),Y(7.3),{r:.09,o:.07,stand:.3})}
    // The virtues in their shells between the storeys.
    for(let i=0;i<5;i++){const q=.42+i*.74,y=Y(4.72);loose('#7f9682',PLAIN,()=>k.polygon(Array.from({length:9},(_,j)=>spot(g,q+Math.cos(j*Math.PI/8)*.3,.03,y+.4+Math.sin(j*Math.PI/8)*.3)).concat([spot(g,q-.3,.03,y),spot(g,q+.3,.03,y)])));figure(g,q,y,.62,.1,i%2?'#b5564a':'#d8cdb6');loose('#c9a24a',PLAIN,()=>block(g,q+.33,q+.41,y+.1,y+.7,.08))}
    // Lucretia above the bay.
    {const b=Y(7.55);loose('#bdb29a',PLAIN,()=>{block(g,.75,3.05,b,b+.25,.05,-.4);block(g,1.15,1.45,b+.25,b+1.75,.02,-.35);block(g,2.35,2.65,b+.25,b+1.75,.02,-.35);block(g,1.45,2.35,b+.25,b+1.75,-.25,-.35);block(g,1,2.8,b+1.75,b+1.95,.12,-.4);k.polygon([spot(g,1,.1,b+1.95),spot(g,2.8,.1,b+1.95),spot(g,1.9,.1,b+2.5)]);for(const s of [-1,1])k.beam(spot(g,1.9+s*.95,-.12,b+1.95),spot(g,1.9,-.12,b+2.55),.5,.12)});figure(g,1.9,b+.28,1.35,-.08,'#e6dfcc');for(const s of [-1,1]){w.curl(f,2.4+s*1.05,b+.62,.34);obelisk(g,1.9+s*1.7,b+.05,1,-.15,'#bdb29a')}w.ball(g,1.9,b+2.55,.12,-.12)}
    const T=Y(9.4)+.15;w.gable(f,c,[[4.45,T],[4.35,T+.5],[3.85,T+.9],[3.6,T+1.6],[3.35,Y(11.5)],[3.2,Y(11.75)],[2.75,Y(12)],[2.25,Y(12.5)],[1.95,Y(13.1)],[1.75,Y(13.35)],[1.35,Y(13.55)],[.85,Y(13.9)],[.75,Y(14.45)],[.65,Y(14.75)],[0,Y(15.15)]],
      {kind:7,ops:[...win(f,2.95,Y(9.85),1.4,{w:.55,gap:.16}),...win(f,5.95,Y(9.85),1.4,{w:.55,gap:.16}),...win(f,c,Y(11.95),1,{w:.6,gap:.16,cross:0})],marks:[Y(11.5),Y(13.2),Y(14.35)],curls:[[3.95,T+1,.4],[3.95,T+.35,.3],[2.6,Y(12.05),.34],[2.1,Y(12.75),.24],[1.15,Y(13.65),.24]],balls:[[0,Y(15.15),.16]]})
    for(const [a,y,h] of [[4.3,T+.5,1.5],[3.05,Y(11.75),1.3],[1.65,Y(13.4),1.1]])for(const s of [-1,1])obelisk(f,c+s*a,y,h,-.25,'#c9c3b0');for(const q of [1.6,4.45,7.3])w.shaft(f,q,T+.2,Y(11.5),{r:.09,o:.06,stand:.4});w.arms(f,c,Y(13.95),.3,.04);w.vane(...spot(f,c,-.25,Y(15.3)),1.5)
  }
  function dempter(){
    const w=weser(k,m,{ink:'#ad9f88',trim:'#a4967f',carved:'#b3a68f',plain:'#a89a82',white:'#f1eee6'}),{win,cornice,courses,carve}=w,f=F([-59.5,-114.9],[-59.55,-125.8]),L=f.long,PINK='#d08a7b',BEAM='#c3c3c4',c=5.45,rise=(19-12.2)/5.45
    w.wall(f,[-.4,9],[...win(f,8.95,2.3,2.2,{n:3,w:.62,gap:.1,cross:.6}),...win(f,5.35,6.25,2.05,{n:3,w:.5,gap:.24}),...win(f,8.9,6.25,2.05,{n:3,w:.5,gap:.24}),...w.portal(f,5.4,1.15,2.3,3.6,{kind:'round',columns:false,ink:'#e9e6de'})])
    courses(f,2.6,4.9,[[5.4,1.55],[8.95,1.25],[1.7,1.9]]);courses(f,6.2,8.4,[[5.35,1.3],[8.9,1.3],[1.7,1.9]])
    for(const y of [5.35,6])cornice(f,y,{o:.18,h:.2});cornice(f,8.75,{o:.26,h:.3,every:.5});for(let i=0;i<5;i++)w.arms(f,4.4+i*1.35,5.72,.17,.03)
    const pane={n:3,w:.92,gap:.18,cross:.6,panes:[2,3]},[g,l,r]=bay(w,f,.05,3.6,.95,-.4,9.15,(e,on)=>on?[...win(e,1.78,2.05,3,{...pane,cross:.62}),...win(e,1.78,6.35,2.15,pane)]:[...win(e,.48,2.05,3,{n:1,w:.55}),...win(e,.48,6.35,2.15,{n:1,w:.55})],'#ad9f88')
    for(const e of [g,l,r])for(const [y,o] of [[1.8,.14],[5.2,.18],[6,.16],[8.65,.14],[9,.26]])cornice(e,y,{o,h:.2});for(const q of [.12,1.22,2.33,3.43]){w.shaft(g,q,1.95,5.2,{r:.1,o:.08,stand:.8});w.shaft(g,q,6.2,8.65,{r:.09,o:.08,stand:.25})}for(let i=0;i<3;i++)w.arms(g,.67+i*1.1,5.6,.24,.03)
    {const b=9.2;loose('#978a75',PLAIN,()=>{block(g,.9,2.65,b,b+.3,.05,-.5);for(const q of [1.1,2.2])block(g,q,q+.25,b+.3,b+2,0,-.4);block(g,1.35,2.2,b+.3,b+2,-.28,-.4);block(g,.95,2.6,b+2,b+2.45,.08,-.45);k.polygon([spot(g,.85,.1,b+2.45),spot(g,2.7,.1,b+2.45),spot(g,1.775,.1,b+3.05)]);for(const s of [-1,1])k.beam(spot(g,1.775+s,-.15,b+2.45),spot(g,1.775,-.15,b+3.1),.6,.12)});figure(g,1.775,b+.32,1.45,-.1,'#ece7da');for(const s of [-1,1]){w.curl(g,1.775+s*1.05,b+.55,.36,.02);w.curl(g,1.775+s*.95,b+1.25,.22,.02);obelisk(g,1.775+s*1.6,b,1.2,-.15,'#978a75')}figure(g,1.775,b+3,.55,-.15,'#978a75')}
    // Half-timbering in grey and rose above the stone, each storey further out.
    const half=y=>(19-y)/rise,floor=[[9.05,12.15,.22],[12.15,14.25,.42],[14.25,16.35,.6],[16.35,18.9,.72]],spots=[.9,3.15,5.4,7.6,9.75]
    floor.forEach(([y0,y1,o],i)=>{
      const e=f.part(0,L,o),h0=i?half(y0):c,h1=i?half(y1):c,ring=[[c-h0,y0],[c+h0,y0],...i<3?[[c+h1,y1],[c-h1,y1]]:[[c,19]]]
      const ops=i===0?spots.flatMap(q=>win(e,q,10.3,1.6,{n:1,w:.86,ink:BEAM,panes:[2,2]})):i===1?[2.75,3.85,4.95,6,7.05,8.15].flatMap(q=>win(e,q,13.1,.72,{n:1,w:.6,cross:0,ink:BEAM})):i===2?[4.9,6].flatMap(q=>win(e,q,15.2,.72,{n:1,w:.6,cross:0,ink:BEAM})):[]
      w.wall(e,ring,ops,PINK,PLASTER)
      loose('#7c7468',PLAIN,()=>k.polygon([spot(f,c-h0,o,y0),spot(f,c-h0,(i?floor[i-1][2]:0)-.02,y0),spot(f,c+h0,(i?floor[i-1][2]:0)-.02,y0),spot(f,c+h0,o,y0)]))
      const n=i?Math.round(h0*2/1.08):10,step=h0*2/n
      loose(BEAM,PLAIN,()=>{block(e,c-h0,c+h0,y0-.02,y0+.24,.06);if(i<3)block(e,c-h1,c+h1,y1-.26,y1-.05,.04);const sill=i===0?10.12:i<3?y0+.82:0;if(sill)block(e,c-half(Math.max(sill,12.2)),c+half(Math.max(sill,12.2)),sill-.1,sill+.05,.05)
        for(let j=0;j<=n;j++){const q=c-h0+step*j,t=Math.min(y1-.1,i?19-Math.abs(q-c)*rise-.1:y1);if(t-y0>.35)block(e,Math.max(c-h0,q-.11),Math.min(c+h0,q+.11),y0,t,.045)}if(i===3)block(e,c-half(17.4),c+half(17.4),17.32,17.5,.06)})
      // Carved boards under the windows and on the beams.
      if(i<3){const top=i===0?10:y0+.7;loose('#d9cdb0',PLAIN,()=>{for(let j=0;j<n;j++){const q=c-h0+step*(j+.5);if(i&&19-(Math.abs(q-c)+step/2)*rise<top)continue;block(e,q-step/2+.13,q+step/2-.13,y0+.28,top,.03);const m=(y0+.28+top)/2;for(const [a,b] of [[-.18,0],[.18,0],[0,.14],[0,-.14]])block(e,q+a-.05,q+a+.05,m+b-.05,m+b+.05,.055)}});loose('#c69a45',PLAIN,()=>{for(let j=0;j<n;j++){const q=c-h0+step*(j+.5);if(i&&19-(Math.abs(q-c)+step/2)*rise<top)continue;const m=(y0+.28+top)/2;block(e,q-.06,q+.06,m-.06,m+.06,.075)}})}
      loose('#a5a39f',PLAIN,()=>{for(let j=0;j<=n;j++){const q=c-h0+step*j;block(e,q-.1,q+.1,y0-.42,y0,-.02,-.3,-.18)}})
    })
    slope('#5d5452',TILES,[spot(f,-.35,1.05,11.8),spot(f,-.35,-.6,11.8),spot(f,c,-.6,19.15),spot(f,c,1.05,19.15)]);slope('#5d5452',TILES,[spot(f,L+.35,-.6,11.8),spot(f,L+.35,1.05,11.8),spot(f,c,1.05,19.15),spot(f,c,-.6,19.15)])
    loose('#e6e2d8',PLAIN,()=>{for(const s of [-1,1])k.beam(spot(f,c+s*(c+.35),1.02,11.7),spot(f,c,1.02,19.05),.08,.3)})
    loose('#a4967f',PLAIN,()=>{for(let y=1.2,i=0;y<8.6;y+=.55,i++){const q=i%2?.75:.45;block(f,L-q,L+.02,y,y+.52,.05)}})
  }
  function canons(){
    const w=weser(k,m,{ink:'#b5a88f',trim:'#8b8d94',carved:'#a9a294',white:'#eef0ee'}),{win}=w,f=F([62.8,-86.9],[77.1,-85.5]),L=f.long,GREY='#85878e',ORANGE='#c8743f',BLUE='#7d94bb',PALE='#dcd6c6',posts=[0,1.9,3.45,4.9,6.4,8.1,9.75,11.25,12.7,L],c=posts.slice(1).map((v,i)=>(v+posts[i])/2),n=c.length
    const fan=(g,c,y,r)=>{const q=(t,d,o=.09)=>spot(g,c+Math.cos(t)*d,o,y+Math.sin(t)*d*.72);for(let i=0;i<8;i++){const a=i*Math.PI/8,b=a+Math.PI/8;loose(i%2?ORANGE:PALE,PLAIN,()=>k.quad(q(a,r*.3),q(a,r*.84),q(b,r*.84),q(b,r*.3)));loose(BLUE,PLAIN,()=>{k.quad(q(a,r*.84,.11),q(a,r,.11),q(b,r,.11),q(b,r*.84,.11));k.quad(q(a,r*.16,.11),q(a,r*.3,.11),q(b,r*.3,.11),q(b,r*.16,.11))})}}
    w.wall(f,[-.4,2.55],[],'#a7977d',RUBBLE)
    w.wall(f,[2.55,5.9],[...[.95,2.55,4.2,5.95,10.3,11.85,13.35].flatMap(c=>win(f,c,2.95,2.35,{n:2,w:.5,gap:.08,cross:.68,panes:[2,3]}))],'#ece8dd',PLASTER)
    loose(GREY,PLAIN,()=>{block(f,0,L,2.5,2.75,.08);for(const q of posts)if(q<7||q>9)block(f,Math.max(0,q-.15),Math.min(L,q+.15),2.75,5.9,.05);block(f,0,L,5.4,5.6,.06);block(f,7.2,9.05,1.3,1.62,1.3);block(f,7.4,8.85,1.62,1.94,.85)})
    for(const [y0,y1,o] of [[5.9,9.05,.32],[9.05,12.15,.62]]){
      const g=f.part(-.02,L+.02,o);w.wall(g,[y0,y1],c.flatMap(q=>win(g,q,y0+1.15,1.6,{n:2,w:.48,gap:.06,ink:GREY,panes:[2,2]})),'#ece8dd',PLASTER)
      for(const s of [0,1]){const a=s?f.at(L,o):f.at(0,o-.32),b=s?f.at(L,o-.32):f.at(0,o);w.wall(F(a,b),[y0,y1],[],GREY,PLASTER)}
      loose(GREY,PLAIN,()=>{k.polygon([spot(f,0,o,y0),spot(f,0,o-.35,y0),spot(f,L,o-.35,y0),spot(f,L,o,y0)]);block(g,0,g.long,y0,y0+.3,.06);block(g,0,g.long,y0+1,y0+1.13,.06);block(g,0,g.long,y1-.3,y1-.12,.05);for(const q of posts)block(g,Math.max(0,q-.17),Math.min(g.long,q+.17),y0,y1,.05)})
      for(let i=0;i<=n;i++){const q=posts[i],e=(posts[i+1]??0)-q;if(i&&i<n)fan(g,q,y0+.32,.72)
        loose(i%3?'#8f9097':'#b98a5e',PLAIN,()=>block(g,Math.max(0,q-.14),Math.min(g.long,q+.14),y0-.62,y0,.02,-.35,-.22));loose(i%2?'#d8c7a4':ORANGE,PLAIN,()=>block(g,Math.max(0,q-.1),Math.min(g.long,q+.1),y0-.5,y0-.12,.07,-.1,-.12))
        if(i<n)for(let j=0;j<8;j++){const a=q+.17+(e-.34)*j/8;loose(j%2?PALE:ORANGE,PLAIN,()=>k.beam(spot(g,a,-.12,y0-.22),spot(g,a+(e-.34)/8,-.12,y0-.05),.16,.13))}}
    }
    // The door under a curved hood with a fanlight, a carved stone on each side of the steps.
    loose('#8f98a3',PLAIN,()=>{for(const s of [-1,1]){block(f,8.12+s*.82-.16,8.12+s*.82+.16,1.95,4.6,.22);for(let i=0;i<5;i++){const t=v=>[8.12+s*(1.35-v*.27),4.6+Math.sin(v/5*Math.PI/2)**2*1.1],[a,b]=[t(i),t(i+1)];k.beam(spot(f,a[0],.25,a[1]),spot(f,b[0],.25,b[1]),.5,.1)}}block(f,7.1,9.14,4.5,4.64,.4)})
    loose('#3a444c',GLASS,()=>k.polygon(Array.from({length:9},(_,i)=>spot(f,8.12+Math.cos(i*Math.PI/8)*.85,.07,4.66+Math.sin(i*Math.PI/8)*.85))))
    loose('#93887a',PLAIN,()=>{for(const c of [7,9.24]){block(f,c-.32,c+.32,1.2,3.1,1.75,1.3);k.polygon(Array.from({length:7},(_,i)=>spot(f,c+Math.cos(i*Math.PI/6)*.32,1.75,3.1+Math.sin(i*Math.PI/6)*.32)));figure(f,c,1.5,1.3,1.62,'#a89d8c')}})
    loose('#352f2b',PLAIN,()=>block(f,7.47,8.77,1.95,4.5,.09));loose('#8f98a3',PLAIN,()=>{for(const q of [7.75,8.4])block(f,q-.02,q+.26,2.1,4.35,.11);block(f,8.09,8.15,1.95,4.5,.12)});loose(GREY,PLAIN,()=>block(f,-.1,L+.1,12.05,12.3,.95,-.1))
  }
  function burgher(){
    const w=weser(k,m,{ink:'#a7977d',trim:'#f0eee6',white:'#f4f2ea'}),{win}=w,f=F([-168.1,44.7],[-169.7,54.7]),L=f.long,BEAM='#3b2d24',WALL='#f1eee6',c=5.05,E=10.05,rise=(15.9-E)/c,half=y=>(15.9-y)/rise
    const FANS=[['#e2b064','#efe4c4','#6f9197'],['#e8d7a8','#d98f4e','#5f8088'],['#c4553c','#efe0b8','#6f9197']],fan=(g,q,y,r,n)=>{const [A,B,C]=FANS[n%3],at=(t,d,o=.09)=>spot(g,q+Math.cos(t)*d,o,y+Math.sin(t)*d*.85);for(let i=0;i<10;i++){const a=i*Math.PI/10,b=a+Math.PI/10;loose(i%2?A:B,PLAIN,()=>k.quad(at(a,r*.12),at(a,r*.8),at(b,r*.8),at(b,r*.12)));loose(C,PLAIN,()=>k.quad(at(a,r*.8,.11),at(a,r,.11),at(b,r,.11),at(b,r*.8,.11)))}}
    w.wall(f,[-.4,1.9],[],'#a7977d',RUBBLE)
    const pane={n:2,w:.46,gap:.06,panes:[2,2]},low=[[.75,.5],[1.75,.5],[5.5,1],[7.3,1],[9.2,1]]
    w.wall(f,[1.9,6.2],low.flatMap(([q,s])=>[...win(f,q,2.55,1.75,{...pane,n:s<1?1:2,w:s<1?.62:.46,cross:.66}),...win(f,q,4.85,1.05,{...pane,n:s<1?1:2,w:s<1?.62:.46,cross:.5})]).concat([2.95,4.15].flatMap(q=>win(f,q,5.2,.7,{...pane,cross:0}))),WALL,PLASTER)
    // The gate for carts, green with white squares, under a carved arch.
    loose('#3f7150',PLAIN,()=>{block(f,2.55,4.55,.6,3.1,.06);k.polygon(Array.from({length:11},(_,i)=>spot(f,3.55+Math.cos(i*Math.PI/10),.06,3.1+Math.sin(i*Math.PI/10))))})
    loose('#f0eee6',PLAIN,()=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)block(f,2.64+i*.5,2.96+i*.5,.95+j*.52,1.32+j*.52,.075);for(let i=1;i<8;i++)k.beam(spot(f,3.55,.09,3.15),spot(f,3.55+Math.cos(i*Math.PI/8)*.92,.09,3.15+Math.sin(i*Math.PI/8)*.92),.05,.02)})
    loose('#c9b487',PLAIN,()=>{m.arch(f,3.55,.6,3.1,1.02,.2,.16,12);for(const s of [-1,1])block(f,3.55+s*1.12-.1,3.55+s*1.12+.1,.6,3.1,.16);for(let q=.1;q<L-.2;q+=.3)k.beam(spot(f,q,.14,4.2),spot(f,q+.22,.14,4.36),.08,.05)})
    loose(BEAM,PLAIN,()=>{block(f,0,2.4,1.85,2.1,.07);block(f,4.7,L,1.85,2.1,.07);block(f,0,L,4.2,4.4,.12);block(f,0,L,5.98,6.24,.1);for(const q of [0,1.25,2.35,4.8,6.35,8.2,L])block(f,Math.max(0,q-.13),Math.min(L,q+.13),2.1,6.2,.06)});[.7,1.8,5.5,7.3,9.2].forEach((q,i)=>fan(f,q,4.42,.42,i+1))
    // The upper storey and the gable, each further out than the one below, fans on the sills, twisted cords under them.
    const floors=[[6.24,9.2,.25],[9.2,11.5,.45],[11.5,13.7,.62],[13.7,15.9,.76]],holes=[[[.95,7.35,1.2],[3.1,7.35,1.2],[5.95,7.35,1.2],[9,7.35,1.2]],[[2.9,9.95,1],[5.7,9.95,1]],[],[]]
    floors.forEach(([y0,y1,o],i)=>{
      const g=f.part(-.02,L+.02,o),h0=i?Math.min(c,half(y0)):c,h1=i?Math.min(c,half(y1)):c,n=Math.max(2,Math.round(h0*2/1.26)),e=h0*2/n
      w.wall(g,i===3?[[c-h0,y0],[c+h0,y0],[c,y1]]:i===1?[[0,y0],[L,y0],[L,E],[c+h1,y1],[c-h1,y1],[0,E]]:[[c-h0,y0],[c+h0,y0],[c+h1,y1],[c-h1,y1]],holes[i].flatMap(([q,y,h])=>win(g,q,y,h,{n:i?2:1,w:i?.45:.62,gap:.06,cross:.55})),WALL,PLASTER)
      if(!i)for(const s of [0,1]){const a=s?f.at(L,o):f.at(0,0),b=s?f.at(L,0):f.at(0,o);w.wall(F(a,b),[y0,y1],[],WALL,PLASTER)}
      loose(BEAM,PLAIN,()=>{k.polygon([spot(f,c-h0,o,y0),spot(f,c-h0,o-.27,y0),spot(f,c+h0,o-.27,y0),spot(f,c+h0,o,y0)]);block(g,c-h0,c+h0,y0-.02,y0+.24,.07);if(i<3)block(g,c-h1,c+h1,y1-.24,y1-.02,.05);const rail=y0+(i?1.45:1.02),r=i?Math.min(half(rail),h0):c;if(i<3)block(g,c-r,c+r,rail-.06,rail+.06,.045)
        for(let j=0;j<=n;j++){const q=c-h0+e*j,t=i?Math.min(y1-.05,15.9-Math.abs(q-c)*rise-.1):y1;if(t-y0>.4)block(g,Math.max(c-h0,q-.12),Math.min(c+h0,q+.12),y0,t,.05);block(g,q-.12,q+.12,y0-.45,y0,-.02,-.3,-.18)}})
      for(let j=0;j<n;j++){const q=c-h0+e*(j+.5);if(i===3||i&&15.9-(Math.abs(q-c)+.5)*rise<y0+.7)continue;fan(g,q,y0+.26,.46,i+j);loose('#8fa39c',PLAIN,()=>{for(let s=0;s<4;s++)k.beam(spot(g,q-.42+s*.21,-.1,y0-.2),spot(g,q-.26+s*.21,-.1,y0-.05),.08,.08)})}
      if(!i)loose('#c2a55c',PLAIN,()=>block(g,.3,L-.3,y0+.07,y0+.15,.09))
    })
    for(const s of [-1,1]){const a=c+s*(c+.4),y=E-.46;slope('#a5533a',TILES,[spot(f,a,1.05,y),spot(f,a,-.4,y),spot(f,c,-.4,16.05),spot(f,c,1.05,16.05)]);loose('#9d4c33',PLAIN,()=>k.beam(spot(f,a,1.02,y-.08),spot(f,c,1.02,15.95),.1,.26))}
  }
  function mill(){
    // Brick between pilasters of yellow brick; the measured walls stay, windows and ornaments are laid on them.
    const RED='#c08a74',GOLD='#c9aa78',ROWS=[[.55,2.1],[4.7,1.75],[8.35,1.75],[12,1.75],[15.5,1.9]],TOP=18.6,w=weser(k,m,{carved:'#b99b6b'})
    const pane=(f,c,y,h,w)=>{const ring=(q,o)=>[[-q,0],[q,0],[q,h-q*.55],[q*.6,h-q*.12],[0,h],[-q*.6,h-q*.12],[-q,h-q*.55]].map(([a,b])=>spot(f,c+a,o,y+b)),q=w/2+.1,p=[[q,h-q*.6],[q*.6,h],[0,h+.12],[-q*.6,h],[-q,h-q*.6]]
      loose('#d9a868',PLAIN,()=>{block(f,c-w/2-.12,c+w/2+.12,y-.16,y,.1);for(let i=0;i<4;i++)k.beam(spot(f,c+p[i][0],.03,y+p[i][1]),spot(f,c+p[i+1][0],.03,y+p[i+1][1]),.08,.2)});loose('#39444b',GLASS,()=>k.polygon(ring(w/2,.03)));loose('#cfcabd',PLAIN,()=>{block(f,c-.03,c+.03,y,y+h-.05,.05);for(const t of [.35,.68])block(f,c-w/2,c+w/2,y+h*t,y+h*t+.04,.05)})}
    const side=(f,parts,pilasters)=>{
      for(const [a,b,many,fine] of parts)ROWS.forEach(([y,h],i)=>{const n=i===4?fine:many,e=(b-a)/n;for(let j=0;j<n;j++)pane(f,a+e*(j+.5),y,h,i===4?Math.min(.75,e*.62):i?1.05:1.3)})
      loose(GOLD,PLAIN,()=>{for(const q of pilasters)block(f,q-.5,q+.5,.2,TOP,.22);for(const [y,h,o] of [[3.35,.4,.2],[7.6,.16,.1],[14.55,.24,.16],[TOP-.5,.3,.24]])block(f,0,f.long,y,y+h,o)})
      loose('#e3c793',PLAIN,()=>{for(const q of pilasters){block(f,q-.62,q+.62,TOP-1.1,TOP-.5,.34);block(f,q-.62,q+.62,3.3,3.8,.3)}for(let q=.4;q<f.long;q+=.8)block(f,q-.13,q+.13,TOP,TOP+.55,.7)})
      loose('#6f706c',PLAIN,()=>block(f,-.75,f.long+.75,TOP+.55,TOP+.8,.95,-.3))
    }
    const W=F([-257.1,-71.7],[-241.1,-21.5]),S=F([-241,-21.1],[-226.5,-25.7]),N=F([-240.2,-77.1],[-257.1,-71.7]),O=F([-226.2,-34.1],[-239.1,-73.8])
    side(W,[[.9,6.2,2,3],[7.2,18.2,4,8],[19.2,23.7,1,2],[24.7,28.1,1,2],[29.1,33.6,1,2],[34.6,45.6,4,8],[46.6,51.9,2,3]],[.5,6.7,18.7,24.2,28.6,34.1,46.1,52.2])
    side(S,[[1,4.4,1,2],[10.8,14.2,1,2]],[.5,4.9,10.3,14.7]);side(N,[[1,6.5,2,4],[11.2,16.7,2,4]],[.5,7,10.7,17.2]);side(O,[[1,12,4,8],[14,27.5,5,9],[29.5,40.7,4,8]],[.5,13,28.5,41.2])
    // The tall blind arch on the end wall, attics on the roof and a carved gable over the middle.
    loose('#a0604a',PLAIN,()=>{block(S,5.9,9.3,3.9,14.6,.05);k.polygon(Array.from({length:11},(_,i)=>spot(S,7.6+Math.cos(i*Math.PI/10)*1.7,.05,14.6+Math.sin(i*Math.PI/10)*1.7)))});loose(GOLD,PLAIN,()=>{m.arch(S,7.6,3.9,14.6,1.7,.4,.18,12);for(const s of [-1,1])block(S,7.6+s*1.9-.2,7.6+s*1.9+.2,3.9,14.6,.18)});for(const y of [4.9,8.6,12.3])pane(S,7.6,y,1.75,1.1)
    const attic=(a,b,deep,h=1.75)=>{u({ink:RED,kind:BRICK},()=>k.solid([W.at(a,.1),W.at(b,.1),W.at(b,-deep),W.at(a,-deep)],19.3,19.4+h));loose(GOLD,PLAIN,()=>{block(W,a-.15,b+.15,19.3+h,19.65+h,.3,-deep-.2);for(const q of [a+.45,b-.45])block(W,q-.45,q+.45,19.35,19.4+h,.2)})}
    attic(.1,6.7,8);attic(46.1,52.5,8,2.4);attic(18.4,34.4,1.2,1.5)
    loose('#b99b6b',PLAIN,()=>{const y=21.2;block(W,24.4,28.4,y,y+.8,.25,-.5);for(const s of [1,-1])k.polygon(Array.from({length:9},(_,i)=>spot(W,26.4+s*Math.cos(i*Math.PI/8)*1.7,s>0?.2:-.4,y+.8+Math.sin(i*Math.PI/8)*1.5)))});w.arms(W,26.4,22.3,.8,.2);for(const s of [-1,1]){figure(W,26.4+s*1.5,21.9,1.9,0,'#b99b6b');w.curl(W,26.4+s*2.6,21.5,.5,.1)}
  }
  function market(){
    const w=weser(k,m,{ink:'#c0ad8a',trim:'#ab9a7b'}),X0=-32.9,X1=-26.3,Z0=-126,Z1=-114.5,E=28.6,COPPER='#83b5a0',x=-29.6,z=-119.9
    for(const f of [F([X0,Z0],[X0,Z1]),F([X0,Z1],[X1,Z1]),F([X1,Z1],[X1,Z0]),F([X1,Z0],[X0,Z0])]){
      const c=f.long/2,long=f.long>8;w.wall(f,[-.4,E],[...[-1.35,0,1.35].slice(long?0:0,3).map(q=>[f.at(c+q*.8),19.2,'rect',.5,1.5,.4,'pane']),[f.at(c),15.5,'rect',.5,1.6,.4,'pane'],[f.at(c),11,'rect',.5,1.6,.4,'pane']])
      for(const y of [21.7,E-.3])w.cornice(f,y,{o:.16,h:.26})
      for(const q of long?[-2.9,0,2.9]:[-1.45,1.45]){loose('#4c443b',PLAIN,()=>block(f,c+q-.95,c+q+.95,22.5,27.1,.03));loose('#6f6557',PLAIN,()=>{for(let y=22.6;y<27;y+=.3)k.quad(spot(f,c+q-.9,.16,y),spot(f,c+q+.9,.16,y),spot(f,c+q+.9,.05,y+.24),spot(f,c+q-.9,.05,y+.24))})}
      loose('#d9b95a',PLAIN,()=>{for(let i=0;i<12;i++){const t=i*Math.PI/6,[a,b]=[c+Math.cos(t)*1.35,24.9+Math.sin(t)*1.35];block(f,a-.1,a+.1,b-.1,b+.1,.22,.1)}k.beam(spot(f,c,.24,24.9),spot(f,c-.55,.24,25.5),.12,.05);k.beam(spot(f,c,.24,24.9),spot(f,c+.15,.24,25.95),.1,.05)})
    }
    // The spire: a wide foot on the square tower, eight sides above it, a lantern and a needle.
    const ring=(r,y,s=1)=>Array.from({length:8},(_,i)=>{const t=(i*45+22.5)*Math.PI/180;return [x+Math.sin(t)*r,y,z-Math.cos(t)*r*s]}),box=(o,y)=>{const a=[X0-o,Z0-o],b=[X1+o,Z1+o],mx=.29*(b[0]-a[0]),mz=.29*(b[1]-a[1]);return [[b[0]-mx,y,a[1]],[b[0],y,a[1]+mz],[b[0],y,b[1]-mz],[b[0]-mx,y,b[1]],[a[0]+mx,y,b[1]],[a[0],y,b[1]-mz],[a[0],y,a[1]+mz],[a[0]+mx,y,a[1]]]}
    const levels=[box(.55,E-.1),box(-.6,30.1),ring(3.05,31.8,1.25),ring(2.5,33.6,1.08),ring(1.45,47.6)],skin=(a,b,ink)=>u({ink,kind:PLAIN},()=>{for(let i=0;i<8;i++){const j=(i+1)%8;k.quad(a[j],a[i],b[i],b[j])}})
    loose(COPPER,PLAIN,()=>{for(const [sx,sz] of [[0,0],[1,0],[1,1],[0,1]]){const q=[sx?X1+.55:X0-.55,sz?Z1+.55:Z0-.55],b=box(.55,E-.1),c=b.filter(p=>Math.abs(p[0]-q[0])<2.3&&Math.abs(p[2]-q[1])<3.7);if(c.length>1)k.polygon(up([[q[0],E-.1,q[1]],c[0],c[1]]))}k.polygon(box(.55,E-.12))})
    for(let i=1;i<levels.length;i++)skin(levels[i-1],levels[i],i%2?COPPER:'#7bad99')
    loose('#6d9c89',PLAIN,()=>{for(let i=1;i<levels.length;i++)for(let j=0;j<8;j++)k.beam(levels[i-1][j],levels[i][j],.1,.1)})
    skin(ring(1.45,47.6),ring(1.75,47.9),'#5f7f74');skin(ring(1.75,47.9),ring(1.75,48.2),'#5f7f74');skin(ring(1.35,48.2),ring(1.35,51),'#3c4744');loose('#c9d3cd',PLAIN,()=>{const a=ring(1.45,48.2),b=ring(1.45,51);for(let i=0;i<8;i++){k.beam(a[i],b[i],.2,.2);for(const t of [.33,.66]){const j=(i+1)%8,q=(u,v)=>u.map((c,e)=>c+(v[e]-c)*t);k.beam(q(a[i],a[j]),q(b[i],b[j]),.08,.08)}}})
    skin(ring(1.35,51),ring(1.8,51.2),'#5f7f74');skin(ring(1.8,51.2),ring(1.25,52),COPPER);skin(ring(1.25,52),ring(.1,62.4),COPPER);w.vane(x,62.3,z,2.4)
    // The steps in front of the church, with the sail over them.
    loose('#a59f93',PLAIN,()=>{for(let i=0;i<5;i++)k.solid([[-33+i*.45,-96.4-i*.5],[-33+i*.45,-105.2],[-9-i*.45,-105.2],[-9-i*.45,-96.4-i*.5]].reverse(),0,1.25+i*.17)})
    loose('#5b6063',IRON,()=>{for(const [a,b,h] of [[-28,-97.6,9.5],[-15,-97.8,8.2]])k.cone(a,b,.14,.1,1,h,8)});loose('#dcd9cf',PLAIN,()=>{const S=[[-31.5,7.2,-103.5],[-28,9.2,-97.6],[-22,5.4,-97.2],[-20.5,6.8,-103.2]],T=[[-19.5,6.6,-103.2],[-20.5,5.6,-97.2],[-15,8,-97.8],[-12.5,5.4,-103]];for(const s of [S,T]){k.quad(...s);k.quad(...[...s].reverse())}})
  }
  function minster(){
    const STONE='#a39174',SLATES='#4b5058',w=weser(k,m,{ink:STONE,trim:'#b5a489'}),pairs=(f,y,o={})=>{const c=f.long/2+(o.c||0),h=o.h||2.6;loose('#b5a489',PLAIN,()=>m.arch(f,c,y,y+h-.5,1.15,.28,.08,10));return [-.55,.55].map(q=>[f.at(c+q),y,'round',.8,h-.6,.45,'dark'])}
    const skin=(a,b,ink=SLATES)=>u({ink,kind:SLATE,loose:true},()=>{a.forEach((p,i)=>{const j=(i+1)%a.length,q=b[i],r=b[j],s=a[j],l=Math.hypot(s[0]-p[0],s[2]-p[2]),h=Math.hypot(q[1]-p[1],Math.hypot((q[0]+r[0]-p[0]-s[0])/2,(q[2]+r[2]-p[2]-s[2])/2)),m2=Math.hypot(r[0]-q[0],r[2]-q[2]);k.quad(s,p,q,r,[[0,0],[l,0],[(l+m2)/2,h],[(l-m2)/2,h]])})})
    // The west tower with its steep hat of slate, gables with clocks on two sides.
    const X0=-214.1,X1=-206,Z0=239.9,Z1=250.5,E=29.6,box=(o,y)=>[[X1+o,y,Z0-o],[X1+o,y,Z1+o],[X0-o,y,Z1+o],[X0-o,y,Z0-o]],cx=(X0+X1)/2,cz=(Z0+Z1)/2,small=(a,b,y)=>[[cx+a,y,cz-b],[cx+a,y,cz+b],[cx-a,y,cz+b],[cx-a,y,cz-b]]
    for(const f of [F([X0,Z0],[X0,Z1]),F([X0,Z1],[X1,Z1]),F([X1,Z1],[X1,Z0]),F([X1,Z0],[X0,Z0])]){const slit=y=>[f.at(f.long/2),y,'round',.45,1.5,.4,'dark'];w.wall(f,[-.4,E],[[f.at(f.long/2),26.5,'rect',.75,1.7,.4,'dark'],...[-1.9,1.9].flatMap(c=>pairs(f,22.6,{h:2.8,c})),...pairs(f,17.4),slit(12.5),slit(8.5)],STONE,RUBBLE);for(const y of [16.4,21.6,25.9,E-.3])w.cornice(f,y,{o:.14,h:.24})
      loose(SLATES,PLAIN,()=>{const c=f.long/2;block(f,c-1.25,c+1.25,E+.6,E+4,-.35,-2.6);k.polygon([spot(f,c-1.4,-.3,E+4),spot(f,c+1.4,-.3,E+4),spot(f,c,-.3,E+6.2)]);k.polygon(up([spot(f,c-1.5,-.2,E+3.9),spot(f,c,-.2,E+6.3),spot(f,c,-3.6,E+6.3),spot(f,c-1.5,-2.6,E+3.9)]));k.polygon(up([spot(f,c+1.5,-.2,E+3.9),spot(f,c,-.2,E+6.3),spot(f,c,-3.6,E+6.3),spot(f,c+1.5,-2.6,E+3.9)]))});const [a,b]=[f.long/2,E+2.9];loose('#e6dfc8',PLAIN,()=>k.polygon(Array.from({length:14},(_,i)=>spot(f,a+Math.cos(i*.4488)*.95,-.3,b+Math.sin(i*.4488)*.95))));loose('#26282b',PLAIN,()=>{k.beam(spot(f,a,-.26,b),spot(f,a,-.26,b+.7),.1,.05);k.beam(spot(f,a,-.26,b),spot(f,a+.45,-.26,b+.2),.1,.05)})}
    skin(box(.55,E),small(3.55,4.7,E+1.5));skin(small(3.55,4.7,E+1.5),small(.06,.06,E+13));w.vane(cx,E+12.9,cz,3.6)
    // The eight-sided tower over the crossing under a lantern of 1744.
    const x=-178.6,z=245.8,ring=(r,y)=>Array.from({length:8},(_,i)=>{const t=(i*45+22.5)*Math.PI/180;return [x+Math.sin(t)*r,y,z-Math.cos(t)*r]}),R=5.7,wallRing=ring(R,0)
    wallRing.forEach((p,i)=>{const q=wallRing[(i+1)%8],f=F([q[0],q[2]],[p[0],p[2]]);w.wall(f,[13,28.8],pairs(f,24.3,{h:2.9}),STONE,RUBBLE);w.cornice(f,28.5,{o:.18,h:.3});w.cornice(f,23.3,{o:.1,h:.18})})
    skin(ring(R+.5,28.8),ring(4.4,30.5));skin(ring(4.4,30.5),ring(2,31.5));skin(ring(1.35,31.5),ring(1.35,36),'#3d4146');loose('#6c6f70',PLAIN,()=>{const a=ring(1.6,31.4),b=ring(1.6,36);for(let i=0;i<8;i++){const j=(i+1)%8;k.beam(a[i],b[i],.3,.3);for(const t of [.3,.96]){const y=t*4.6;k.beam([a[i][0],31.4+y,a[i][2]],[a[j][0],31.4+y,a[j][2]],.12,.14)}}});{const d=[[2.15,36],[1.75,36.4],[1.85,37.2],[1.6,38.1],[.95,39],[.45,39.8],[.08,41.4]];for(let i=1;i<d.length;i++)skin(ring(...d[i-1]),ring(...d[i]),'#83aa99')}w.vane(x,41.2,z,3)
  }
  function garrison(){
    // Two rows of windows in grey stone between the measured buttresses, quoins, a copper turret on the west end of the ridge.
    const G=1.2,STONE='#a0998a',pane=(f,c,y,h=2.6,w=1.25)=>{const arch=(q,o)=>[[-q/2,0],[q/2,0],[q/2,h-.3],[q/4,h-.07],[0,h],[-q/4,h-.07],[-q/2,h-.3]].map(([a,b])=>spot(f,c+a,o,y+b));loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(w/2+.13)-.13,c+s*(w/2+.13)+.13,y-.1,y+h-.25,.1);block(f,c-w/2-.4,c+w/2+.4,y-.28,y-.05,.16);for(const s of [-1,1])k.beam(spot(f,c+s*(w/2+.2),.05,y+h-.22),spot(f,c,.05,y+h+.12),.12,.26)});loose('#46525a',GLASS,()=>k.polygon(arch(w,.03)));loose('#f0eee6',PLAIN,()=>{for(const q of [-.58,-.02,.54])block(f,c+q,c+q+.05,y,y+h-.25,.06);for(const v of [0,.75,1.5,1.62])block(f,c-w/2,c+w/2,y+v,y+v+.05,.06)})}
    const S=F([249.5,-50.1],[285.2,-41.8]),N=F([288.8,-56.8],[254.9,-65]),O=F([285.6,-43.4],[288.8,-56.8]),W=F([252.1,-65.7],[249.5,-50.1])
    for(const [f,at,feet] of [[S,[9.4,15.25,21,26.8,32.5],[.7,6.5,12.35,18.1,23.9,29.7,35.5]],[N,[3.2,9.1,14.9,20.7,26.5,31.6],[.4,6.25,12.1]],[O,[2.95,10.6],[6.75]],[W,[3,12.6],[]]]){
      for(const c of at){pane(f,c,2.6,3.4,1.5);pane(f,c,7.6,2.7,1.5)}
      for(const c of feet)loose(STONE,PLAIN,()=>{block(f,c-.76,c+.76,.2,10.2,1.17);block(f,c-.82,c+.82,G+1.6,G+1.8,1.25);for(let y=G-.6,i=0;y<10.6;y+=.5,i++){const q=i%2?1.35:1.05;block(f,Math.max(0,c-q),Math.min(f.long,c+q),y,y+.44,.05)}})
      loose('#b9b1a0',PLAIN,()=>block(f,0,f.long,10.75,10.9,.1));loose('#5b5047',PLAIN,()=>block(f,-.3,f.long+.3,11.4,11.75,.6))}
    pane(S,3.55,7.6,2.7,1.5);loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(S,3.55+s*1.1-.3,3.55+s*1.1+.3,G-.5,G+2.9,.3);block(S,2,5.1,G+2.9,G+3.15,.4);k.polygon(Array.from({length:9},(_,i)=>spot(S,3.55+Math.cos(i*Math.PI/8)*1.5,.3,G+3.15+Math.sin(i*Math.PI/8)*1)))});loose('#2f3336',PLAIN,()=>k.polygon([[2.75,G-.3],[4.35,G-.3],[4.35,G+2.9],[2.75,G+2.9]].map(([a,y])=>spot(S,a,.1,y))))
    const x=253.4,z=-57.2,COPPER='#7fae98',D=-1.7;loose('#4e5f5c',PLAIN,()=>k.solid(arc(x,z,1.7,22.5,382.5,8).reverse(),16.5,22.4+D));loose('#8fa09a',GLASS,()=>{for(let i=0;i<8;i++){const a=i*Math.PI/4,n=[Math.sin(a),-Math.cos(a)],q=(u,y)=>[x+n[0]*1.6-n[1]*u,y+D,z+n[1]*1.6+n[0]*u];k.quad(q(.32,20.4),q(-.32,20.4),q(-.32,22),q(.32,22));k.quad(q(-.32,20.4),q(.32,20.4),q(.32,22),q(-.32,22))}});loose(COPPER,PLAIN,()=>{for(const [a,b,c,d] of [[2.1,1.9,22.4,22.8],[1.9,1.5,22.8,23.7],[1.5,.6,23.7,24.4],[.6,.08,24.4,25.2]])k.cone(x,z,a,b,c+D,d+D,8)});loose('#c9a24a',IRON,()=>k.cone(x,z,.05,.03,25+D,26.6+D,5))
  }
  /** One of the two eight-sided towers left of the town wall; heights after the surface model. steps: the roof's rings [radius, height]; dark: windows [side, height]. */
  const keep=(cx,cz,r,y,turn,steps,dark)=>{
    const ring=(r,y)=>Array.from({length:8},(_,i)=>{const t=(i*45+turn)*Math.PI/180;return [cx+Math.sin(t)*r,y,cz-Math.cos(t)*r]}),foot=ring(r,0),ops=i=>dark.filter(q=>q[0]===i)
    foot.forEach((p,i)=>{const q=foot[(i+1)%8],f=F([q[0],q[2]],[p[0],p[2]]),c=f.long/2;u({ink:'#a3967f',kind:RUBBLE},()=>front(k,f,[[0,.6],[f.long,.6],[f.long,y],[0,y]],ops(i).map(([,h])=>[f.at(c),h,'rect',.62,1,.4,'dark'])));loose('#b4a791',PLAIN,()=>{for(const [,h] of ops(i)){block(f,c-.5,c+.5,h+1,h+1.18,.05);block(f,c-.5,c+.5,h-.16,h,.08);for(const s of [-1,1])block(f,c+s*.4-.09,c+s*.4+.09,h,h+1,.05)}})})
    for(let i=1;i<steps.length;i++){const [a,b]=[steps[i-1],steps[i]],flat=a[0]===b[0];if(a[1]===b[1]&&!flat)continue;const p=ring(...a),q=ring(...b);u({ink:flat?'#8f4a3a':'#8a4d3b',kind:flat?PLASTER:TILES,loose:true},()=>p.forEach((s,j)=>{const n=(j+1)%8,l=Math.hypot(p[n][0]-s[0],p[n][2]-s[2]),m=Math.hypot(q[n][0]-q[j][0],q[n][2]-q[j][2]),h=Math.hypot(b[1]-a[1],a[0]-b[0]);k.quad(p[n],s,q[j],q[n],[[0,0],[l,0],[(l+m)/2,h],[(l-m)/2,h]])}))
      if(b[1]-a[1]>.5&&flat)p.forEach((s,j)=>{const n=p[(j+1)%8],f=F([n[0],n[2]],[s[0],s[2]]);loose('#efece2',PLAIN,()=>block(f,f.long/2-.5,f.long/2+.5,a[1]+.25,b[1]-.12,.04));loose('#3a444c',GLASS,()=>block(f,f.long/2-.42,f.long/2+.42,a[1]+.33,b[1]-.2,.06))})}
  }
  item(['Hochzeitshaus','Hochzeitshaus'],['The town’s hall for weddings and feasts, built from 1610 to 1617, one of the last great buildings of the Weser Renaissance. Below the bells on the end wall a door opens for the figures of the Pied Piper.','Das Festhaus der Stadt für Hochzeiten und Feiern, 1610 bis 1617 gebaut, eines der letzten großen Werke der Weserrenaissance. Unter den Glocken am Giebel öffnet sich ein Tor für die Figuren des Rattenfängers.'],wedding)

  item(['Pied Piper’s House','Rattenfängerhaus'],['Built in 1602 and 1603 for the councillor Hermann Arendes. It has its name from an inscription on its side wall that tells of the 130 children who left the town in 1284.','1602 und 1603 für den Ratsherrn Hermann Arendes gebaut. Seinen Namen hat es von einer Inschrift an der Seitenwand, die von den 130 Kindern berichtet, die 1284 die Stadt verließen.'],piper)
  item(['Leisthaus','Leisthaus'],['The merchant Gerd Leist had it built in 1589 by Cord Tönnis. In the shells of the bay stand virtues, above it Lucretia. Today it is a part of the town’s museum.','Der Kaufmann Gerd Leist ließ es 1589 von Cord Tönnis bauen. In den Muscheln der Auslucht stehen Tugenden, darüber Lukretia. Heute gehört es zum Museum der Stadt.'],leist)
  item(['Dempterhaus','Dempterhaus'],['A mayor’s house on the market. The date 1608 stands above its bay: two storeys of stone, the rest half-timbered with carved boards.','Das Haus eines Bürgermeisters am Markt. Über der Auslucht steht die Jahreszahl 1608: zwei Geschosse aus Stein, darüber Fachwerk mit geschnitzten Brüstungen.'],dempter)
  item(['Stiftsherrenhaus','Stiftsherrenhaus'],['Half-timbered house of the merchant and mayor Friedrich Poppendiek, 1558. It is the only one in the town whose timbers carry carved figures. Between them stand painted fans.','Fachwerkhaus des Kaufmanns und Bürgermeisters Friedrich Poppendiek, 1558. Als einziges der Stadt trägt es geschnitzte Figuren, dazwischen stehen bemalte Fächerrosetten.'],canons)
  item(['Market Church of St Nicholas','Marktkirche St. Nicolai'],['Destroyed in 1945 and rebuilt after the war, consecrated again in 1959. The tower was built anew with its copper spire.','1945 zerstört, nach dem Krieg wieder aufgebaut und 1959 neu geweiht. Der Turm mit seiner Kupferspitze entstand neu.'],market)
  item(['Minster of St Boniface','Münster St. Bonifatius'],['The oldest church of the town, founded in 802 or 812. After a fire in 1209 it became a Gothic hall church, finished in 1378. The lantern on the tower over the crossing dates from 1744; Conrad Wilhelm Hase restored the building from 1870 to 1875.','Die älteste Kirche der Stadt, 802 oder 812 gegründet. Nach einem Brand 1209 wurde sie bis 1378 zur gotischen Hallenkirche. Die Laterne auf dem Vierungsturm ist von 1744; Conrad Wilhelm Hase erneuerte den Bau von 1870 bis 1875.'],minster)
  item(['Garrison Church','Garnisonkirche'],['Built for the garrison in 1713 and 1714 and a church until 1843. The savings bank has been in it since 1929.','1713 und 1714 für die Garnison gebaut, Kirche bis 1843. Seit 1929 sitzt hier die Sparkasse.'],garrison)
  item(['Pulverturm','Pulverturm'],['The powder tower, medieval, one of two towers of the town wall that outlived the demolition ordered by Napoleon in 1808.','Mittelalterlich, einer von zwei Türmen der Stadtmauer, die den von Napoleon 1808 befohlenen Abbruch überstanden haben.'],()=>keep(-47.1,-319.8,3.95,18.4,22.5,[[4.3,18.2],[.06,21.9]],[[0,5.5],[0,12.4],[1,15],[2,8.8],[4,12.4],[5,15],[6,9],[7,12.4],[7,6]]))
  item(['Haspelmathsturm','Haspelmathsturm'],['A tower of the town wall from about 1450. It too was spared in 1808.','Ein Turm der Stadtmauer aus der Zeit um 1450. Auch er blieb 1808 stehen.'],()=>keep(25.9,-324.3,4.3,18.1,22.5,[[4.7,17.9],[3.35,19],[3.35,20.1],[3.65,20.1],[3.65,19.95],[.06,21.6]],[[0,12],[0,8.6],[1,15.2],[7,15.2],[7,12],[2,12],[4,15],[6,15.2]]))
  item(['Bürgerhus','Bürgerhus'],['Half-timbered house of 1560 by Cord Tönnis, who built the Leisthaus as well, with painted fans, twisted cords and a green gate for carts.','Fachwerkhaus von 1560, gebaut von Cord Tönnis, der auch das Leisthaus schuf, mit bemalten Fächerrosetten, gedrehten Tauen und einem grünen Tor für Wagen.'],burgher)
  item(['Pfortmühle','Pfortmühle'],['A mill at the upper weir is known from 1405. The large brick building stands on its place.','Eine Mühle am oberen Wehr ist schon 1405 bekannt. An ihrer Stelle steht der große Backsteinbau.'],mill)
}
