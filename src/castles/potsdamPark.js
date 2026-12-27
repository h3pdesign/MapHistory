import {arc,ASHLAR,at,BRICK,frame,GLASS,grow,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,WATER,WOOD} from './kit.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {parts} from './palace.js'

// The garden buildings of Park Sanssouci, drawn by hand on outlines and heights of the official survey, after photographs. Metres from
// the Chinese House's lawn, x to the east, z to the south; heights above 31 m over the sea.
const STONE='#d8cdb4',MARBLE='#e2dfd6',GOLD='#c79a35',COPPER='#7fa596',LEAD='#8d979b',CREAM='#e5d7b4',RED='#a5694d',WHITE='#efece2',SAND='#cdbb9b',TRIM='#e6dcc2'
/** Name, text and the year from which a building stands. */
const story=(name,text,from)=>({item:{name,text},span:[from,1e4]})

/** What the garden buildings are drawn with. */
function tools(k){
  const m=mason(k,{stone:STONE,trim:STONE,roof:LEAD}),{block,loose,figure,arch,rows,balustrade}=m,{spot,people,pilaster,mask,column}=parts(k,m,{stone:STONE,pale:STONE})
  const wall=(ring,y0,y1,ink,openings=[],kind=PLASTER,o)=>k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings,...o})),lid=(ring,y,ink,kind=PLAIN)=>k.using({ink,kind},()=>k.lid(ring,y))
  const round=(x,z,r,y0,y1,ink,n=24,r1=r,kind=PLAIN)=>k.using({ink,kind,loose:true},()=>k.cone(x,z,r,r1,y0,y1,n,{under:false}))
  const ringed=(ring,list,ink=STONE)=>loose(ink,PLAIN,()=>{const l=k.lengthOf(ring);for(const [y0,y1,out] of list)k.band(ring,0,l,-.1,out,y0,y1)})
  /** A frame of its own for a house that stands askew: P(u, v), u along the bearing, v to the right of it. */
  const own=(x,z,turn)=>{const f=frame(x,z,turn),P=(u,v)=>at(f,u,v),box=(u0,v0,u1,v1)=>[P(u0,v0),P(u0,v1),P(u1,v1),P(u1,v0)];return {f,P,box}}
  /** Round arched openings in a row along a face. */
  const arcade=(f,n,y,w,h,{a=0,b=f.long,back='dark',ink=STONE,deep=.5,ribs=true}={})=>Array.from({length:n},(_,i)=>{const u=a+(b-a)*(i+.5)/n;if(ribs)loose(ink,PLAIN,()=>arch(f,u,y,y+h-w/2,w/2+.02,.16,.06,8));return [f.at(u),y,'round',w,h,deep,back]})
  /** A tall window with a round head, and the clock turret with an eagle: the New Chambers and the Picture Gallery share them. */
  const tall=(f,u,y,put,w=1.5,t=4)=>{put.push([f.at(u),y+.9,'round',w,t,.3,'pane']);loose(TRIM,PLAIN,()=>arch(f,u,y+.9,y+.9+t-w/2,w/2+.02,.2,.1,8));loose(WHITE,PLAIN,()=>{for(const d of [-.36,0,.36])block(f,u+d-.03,u+d+.03,y+.9,y+t+.3,-.08,-.28);for(let i=1;i<6;i++)block(f,u-w/2,u+w/2,y+.9+i*.68,y+.95+i*.68,-.08,-.28)});mask(f,u,y+5.35,.42,TRIM)}
  const turret=(c,sq,y)=>{
    for(const f of facesOf([...sq(4.9)].reverse()))balustrade(f,0,f.long,y+11.9,{h:.7,step:.4,ink:'#8f8a78'});wall(sq(3.3),y+11.9,y+15.6,'#77756a',[],ASHLAR);for(const f of facesOf([...sq(3.3)].reverse()))loose(WHITE,PLAIN,()=>k.polygon(Array.from({length:18},(_,i)=>{const [a,b]=f.at(f.long/2+Math.cos(i*.349)*.95,.08);return [a,y+13.9+Math.sin(i*.349)*.95,b]})))
    k.using({ink:'#6fa394',kind:PLAIN},()=>{k.solid(sq(3.9),y+15.6,y+16);for(const [a,b,s,t] of [[3.6,2.4,16,17.3],[2.4,1.3,17.3,18]])k.sweep([sq(a).map(([p,q])=>[p,y+s,q]),sq(b).map(([p,q])=>[p,y+t,q])])});loose(GOLD,PLAIN,()=>{k.cone(...c,.35,.45,y+18,y+18.5,8);k.beam([c[0]-1,y+19.6,c[1]],[c[0],y+19,c[1]],.5,.12);k.beam([c[0]+1,y+19.6,c[1]],[c[0],y+19,c[1]],.5,.12);k.cone(c[0],c[1],.3,.12,y+18.5,y+19.7,8)})
  }
  return {arch,rows,balustrade,block,loose,figure,people,pilaster,mask,column,spot,wall,lid,round,ringed,own,arcade,tall,turret,pillar:m.pillar,oval:m.oval}
}
/** The Picture Gallery beside Sanssouci, which sanssouci.js puts into its own frame. */
export function gallery(k,x,z,y){
  const {arch,balustrade,block,loose,figure,people,pilaster,mask,wall,ringed,own,tall,turret}=tools(k)
  k.using(story(['Picture Gallery','Bildergalerie'],['Built from 1755 to 1764 by Johann Gottfried Büring for the king\'s paintings, the oldest surviving museum building in Germany made for a ruler\'s pictures. Caravaggio, Rubens and van Dyck hang close together in one long hall. The wall to the garden is estimated in its smaller parts.','Von 1755 bis 1764 von Johann Gottfried Büring für die Gemälde des Königs gebaut, der älteste erhaltene fürstliche Museumsbau Deutschlands. Caravaggio, Rubens und van Dyck hängen dicht an dicht in einem langen Saal. Kleinere Teile der Gartenseite sind geschätzt.'],1764),()=>{
    const turn=86.1,{P,box}=own(x,z,turn),FACE='#dfc793',h=8.2,main=box(-47.8,-7.1,48.2,6.6),S=face(P(-47.8,6.6),P(48.2,6.6)),N=face(P(48.2,-7.1),P(-47.8,-7.1)),open=[],on=u=>u+47.8
    // Three windows to each side of the shallow projections.
    const jut=s=>s<0?-23:25.2;for(const s of [-1,1])for(const u of [10.6,14.9,19.2,30.8,35.6,40.4])tall(S,on(s*u+(s<0&&u>20?1.6:0)),y,open)
    for(let i=0;i<20;i++){const u=-45+i*4.7;if(Math.abs(u)>9)open.push([N.at(48.2-u),y+1.4,'rect',1.2,2.6,.3,'pane'])}
    wall(main,y-3,y+h-.9,FACE,open)
    for(const s of [-1,1]){const r=box(jut(s)-2.6,5,jut(s)+2.6,7.8),f=face(P(jut(s)-2.6,7.8),P(jut(s)+2.6,7.8)),o=[];tall(f,2.6,y,o,1.5,4);wall(r,y-3,y+h+.2,FACE,o);k.using({ink:TRIM,kind:PLAIN},()=>k.solid(grow(r,.3),y+h-.9,y+h-.5));for(const u of [.45,4.75])pilaster(f,u,y+.4,y+6.9,{w:.7,ink:TRIM,flutes:3})
      balustrade(S,on(s<0?-47.8:8.4),on(s<0?-8.4:48.2),y+h-.7,{h:.8,every:3.7,step:.5,ink:TRIM})}
    // The round middle with its door between two niches, under the green dome.
    const V=u=>5.6+Math.sqrt(1-(u/7.6)**2)*3.2,bow=[P(-7.6,-7.4),...[-7.6,-7.2,-6.4,-5.2,-2.5,-1.4,1.4,2.5,5.2,6.4,7.2,7.6].map(u=>P(u,V(u))),P(7.6,-7.4)].reverse(),bays=[]
    for(const u of [-3.85,0,3.85]){const w=u?1.35:1.4,f=face(P(u-w,V(u-w)),P(u+w,V(u+w))),c=f.long/2;bays.push([f.at(c),y+.4,'round',u?1.8:1.9,u?4.9:5.1,.6,u?'':'pane']);loose(TRIM,PLAIN,()=>arch(f,c,y+.4,y+(u?4.35:4.5),1.02,.22,.12,9));mask(f,c,y+6,.5,TRIM);if(u)people([...f.at(c,.35)].flatMap((q,i)=>i?[y+1.2,q]:[q]),2.1,180,{ink:MARBLE,arm:u<0});else loose(WHITE,PLAIN,()=>block(f,c-.85,c+.85,y+.5,y+4.4,-.2,-.35))}
    wall(bow,y-3,y+h+.6,FACE,bays);k.using({ink:TRIM,kind:PLAIN},()=>{k.solid(grow(bow,.15),y+h-.6,y+h+.1);k.solid(grow(bow,.55),y+h+.1,y+h+.6)})
    for(const [ring,t] of [[main,h-.9]])k.using({ink:TRIM,kind:PLAIN},()=>{k.solid(grow(ring,.12),y+t-.5,y+t-.1);k.solid(grow(ring,.42),y+t-.1,y+t+.2)});ringed(main,[[y-.1,y+.55,.12]],TRIM)
    k.using({ink:'#6d7577',kind:PLAIN},()=>k.roof(frame(...P(.2,-.3),turn),95.6,13,y+h-.68,2.9,{hip:4,over:0}))
    const c=P(.2,.4),sq=a=>rect(frame(...c,turn),a*1.02,a),up=[[7.2,8.7],[6.9,10.2],[6,12],[4.6,13.4],[3.3,14.2]];k.using({ink:'#86ab99',kind:PLAIN},()=>{for(let i=0;i<4;i++)k.sweep([up[i],up[i+1]].map(([r,t])=>arc(...c,r,0,360,28).map(([a,b])=>[a,y+t,b])))})
    turret(c,sq,y+2.3)
    for(let i=0;i<7;i++){const u=-6+i*2,q=P(u,5.6+Math.sqrt(1-(u/7.8)**2)*2.8);people([q[0],y+h+.6,q[1]],i===3?2.6:1.5,180,{ink:'#5b554b',arm:i%2>0,group:i===3})}
    for(let i=0;i<14;i++){const s=i<7?-1:1,q=P(s*[8.6,12.75,17.05,28.6,33.2,38,43][i%7],9.4);loose(STONE,PLAIN,()=>k.box(frame(...q),.8,.8,y-1,y+1.2));figure(q[0],y+1.2,q[1],1.9,{ink:MARBLE,turn:180,arm:i%2>0,n:6})}
  })
}
export function park(k,ground){
  const {arch,rows,balustrade,block,loose,figure,people,pilaster,mask,column,wall,lid,round,ringed,own,arcade,tall,turret,pillar,oval}=tools(k)
  // ------------------------------------------------------------------ Chinese House
  k.using(story(['Chinese House','Chinesisches Haus'],['A garden pavilion of 1755 to 1764 by Johann Gottfried Büring, after an idea of Frederick the Great. Gilded palm trees carry the roof, and gilded life-size figures drink tea and play music around it.','Ein Gartenpavillon von 1755 bis 1764 von Johann Gottfried Büring, nach einer Idee Friedrichs des Großen. Vergoldete Palmen tragen das Dach, ringsum trinken lebensgroße vergoldete Figuren Tee und musizieren.'],1764),()=>{
    // What stays in the small picture on the map.
    const whole=(ink,draw)=>k.using({ink,kind:PLAIN,loose:'roof'},draw)
    const x=.3,z=117.9,y=.55,g='#b4c4b0',eave=(a,r)=>r+.8*Math.cos((a-60)*3/57.2958)
    k.using({ink:SAND,kind:PAVING},()=>{k.solid(arc(x,z,12.3,0,360,48),y-1.5,y+.2,{under:false});k.solid(arc(x,z,11.8,0,360,48),y+.1,y+.4,{under:false})})
    // Three cabinets stand between three open halls.
    const ring=[],open=[],near=a=>Math.min(...[60,180,300].map(b=>Math.abs((a-b+540)%360-180)))
    for(let a=0;a<360;a+=6)ring.push([x+Math.sin(a/57.2958)*(near(a)<33?9:6.7),z-Math.cos(a/57.2958)*(near(a)<33?9:6.7)])
    for(const c of [60,180,300])for(const d of [-18,0,18]){const s=side(x,z,8.95,c+d,2);open.push([s.at(1),y+1,'round',1.15,2.9,.25,'pane']);loose(GOLD,PLAIN,()=>arch(s,1,y+1,y+3.33,.6,.16,.14,8));loose(WHITE,PLAIN,()=>{for(const u of [.98])block(s,u,u+.05,y+1,y+3.8,.0,-.2);for(const h of [1.8,2.6,3.3])block(s,.45,1.55,y+h,y+h+.05,0,-.2)});mask(s,1,y+4.55,.45,GOLD)}
    for(const c of [0,120,240]){const s=side(x,z,6.65,c,3);open.push([s.at(1.5),y+.45,'round',1.7,3.6,.3,'pane']);loose(GOLD,PLAIN,()=>arch(s,1.5,y+.45,y+3.2,.88,.2,.14,9));mask(s,1.5,y+4.6,.6,GOLD)}
    wall(ring,y+.3,y+6,g,open)
    ringed(ring,[[y+.35,y+.7,.14],[y+5.3,y+5.55,.12],[y+5.75,y+6.05,.3]],GOLD)
    // Palm trees of gilded sandstone, and the figures.
    for(const c of [0,120,240])for(const d of [-27,-9.5,9.5,27]){const a=(c+d)/57.2958,px=x+Math.sin(a)*10.3,pz=z-Math.cos(a)*10.3
      whole(GOLD,()=>{k.cone(px,pz,.42,.3,y+.35,y+.8,10,{under:false});k.cone(px,pz,.24,.19,y+.8,y+4.7,9,{under:false});for(let i=0;i<5;i++)k.cone(px,pz,.27,.21,y+1+i*.75,y+1.25+i*.75,8);for(let i=0;i<8;i++){const b=i*.785;k.beam([px,y+4.5,pz],[px+Math.sin(b)*.8,y+5.5,pz-Math.cos(b)*.8],.24,.07);k.beam([px+Math.sin(b)*.8,y+5.5,pz-Math.cos(b)*.8],[px+Math.sin(b)*1.05,y+5.15,pz-Math.cos(b)*1.05],.2,.05)}})
      if(Math.abs(d)<10)people([x+Math.sin(a+.1)*11,y+.4,z-Math.cos(a+.1)*11],1.35,c+d*3,{ink:GOLD,group:d<0,arm:d>0})}
    for(const c of [60,180,300])for(const d of [-26,-9,9,26]){const a=(c+d)/57.2958,q=[x+Math.sin(a)*9.7,z-Math.cos(a)*9.7];loose(STONE,PLAIN,()=>k.box(frame(...q,c+d),.8,.8,y+.3,y+.8));figure(q[0],y+.8,q[1],1.9,{ink:GOLD,turn:c+d,arm:Math.abs(d)<10,n:7})}
    // The roof hangs like a tent and is painted in wide bands.
    const n=48,rows_=[[12.7,5.95,1],[12.85,6.15,1],[10.9,6.75,.7],[8.7,7.7,.4],[6.6,9.1,.1],[5,10.6,0]],q=(i,[r,h,w])=>{const a=i*360/n,R=eave(a,r-.55*(1-w))*1;return [x+Math.sin(a/57.2958)*(r+(R-r)*w),h+y,z-Math.cos(a/57.2958)*(r+(R-r)*w)]}
    for(let j=0;j<rows_.length-1;j++)for(let i=0;i<n;i++)k.using({ink:j<1?GOLD:i%16<1?'#c0cac4':['#a3b3b0','#9babaa','#a9b8b3','#a0b0ad'][j-1],kind:PLAIN},()=>k.quad(q(i+1,rows_[j]),q(i,rows_[j]),q(i,rows_[j+1]),q(i+1,rows_[j+1])))
    k.using({ink:'#c5ccb9',kind:PLAIN,loose:true},()=>{for(let i=0;i<n;i++){const a=q(i,rows_[0]),b=q(i+1,rows_[0]);k.quad(a,b,[x+(b[0]-x)*.5,y+6,z+(b[2]-z)*.5],[x+(a[0]-x)*.5,y+6,z+(a[2]-z)*.5])}})
    // The lantern with oval windows, its own roof, and the mandarin under his parasol.
    const D=drum(x,z,4.55,[0,60,120,180,240,300].map(a=>[a,1.7]),30);wall(D,y+10.3,y+14.1,g);ringed(D,[[y+10.5,y+10.8,.25],[y+13.7,y+14.1,.35]],GOLD)
    for(let a=0;a<360;a+=60){const s=side(x,z,4.54,a,1.7);oval(s,.85,y+12.2,.55,.75,{ink:GOLD})}
    for(const [r,a,b,t,ink] of [[5.2,14.1,14.35,5.2,GOLD],[5.1,14.35,15.2,3.4,'#9bacaa'],[3.4,15.2,16.3,1,'#a7b6b1']])whole(ink,()=>k.cone(x,z,r,t,y+a,y+b,32,{under:false}));round(x,z,1.05,y+16.2,y+16.6,GOLD,12)
    figure(x,y+16.5,z,1.9,{ink:GOLD,turn:0,n:8});loose(GOLD,PLAIN,()=>{k.beam([x+.35,y+17,z],[x+.55,y+19.2,z],.07);k.cone(x+.55,z,1,.1,y+18.9,y+19.4,12);k.cone(x+.55,z,.1,.02,y+19.4,y+19.7,8)})
  })

  // ------------------------------------------------------------------ Belvedere on the Klausberg
  k.using(story(['Belvedere on the Klausberg','Belvedere auf dem Klausberg'],['Frederick\'s last building in the park, 1770 to 1772 by Georg Christian Unger, after a picture of Nero\'s Macellum in Rome. Burnt out in 1945 and rebuilt until 2003.','Friedrichs letzter Bau im Park, 1770 bis 1772 von Georg Christian Unger, nach einem Bild von Neros Macellum in Rom. 1945 ausgebrannt, bis 2003 wiederhergestellt.'],1772),()=>{
    const x=-868.9,z=-643.9,y=26.1,flats=Array.from({length:9},(_,i)=>[100+i*40,2.4]),body=drum(x,z,6.6,flats,36),low=[],high=[]
    const FACE='#dcb673',PALE='#e0c48c';k.using({ink:'#c9b48a',kind:ASHLAR},()=>{k.solid(arc(x,z,9.4,0,360,48),y-3,y+.5,{under:false});k.solid(arc(x,z,9.9,0,360,48),y-3,y+.25,{under:false})})
    for(const [a] of flats){const f=side(x,z,6.58,a,2.4);for(const [list,h,w,t] of [[low,y+1.2,1.5,3.6],[high,y+10,1.5,4]]){list.push([f.at(1.2),h,'round',w,t,.35,'pane']);loose(WHITE,PLAIN,()=>{for(const u of [-.4,0,.4])block(f,1.2+u-.03,1.2+u+.03,h,h+t-.3,-.1,-.3);for(let i=1;i<5;i++)block(f,.45,1.95,h+i*.75,h+i*.75+.05,-.1,-.3)});loose(PALE,PLAIN,()=>arch(f,1.2,h,h+t-w/2,w/2,.2,.08,8))}}
    wall(body,y+.4,y+8.9,FACE,low);wall(body,y+8.9,y+18,FACE,high);ringed(body,[[y+.4,y+1,.1]],PALE)
    // Twenty columns on each floor; two square porches interrupt the ring.
    const porch=[102,284];for(const [y0,y1,r] of [[y+.5,y+7.9,.4],[y+9.3,y+16.8,.36]])for(let i=0;i<20;i++){const a=i*18+3;if(porch.some(p=>Math.abs((a-p+540)%360-180)<14))continue;column(x+Math.sin(a/57.2958)*8.55,z-Math.cos(a/57.2958)*8.55,r,y0,y1,{ink:PALE,turn:a})}
    const ringAt=r=>arc(x,z,r,0,360,48);k.using({ink:PALE,kind:PLAIN},()=>{for(const [r,y0,y1] of [[9,y+7.9,y+8.5],[9.45,y+8.5,y+8.8],[9,y+16.8,y+17.5],[9.5,y+17.5,y+17.9]])k.solid(ringAt(r),y0,y1,{holes:[ringAt(6.4)]})})
    lid(ringAt(9.4),y+8.82,PALE);lid(ringAt(9.4),y+17.92,LEAD)
    const rail=(r,h)=>{for(let i=0;i<20;i++){const f=side(x,z,r,i*18+12,r*.313);balustrade(f,0,f.long,h,{h:.85,every:3,step:.42,ink:PALE,pier:.3})}};rail(8.9,y+8.85);rail(8.9,y+17.95)
    for(const p of porch){const {P,box}=own(x+Math.sin(p/57.2958)*10.3,z-Math.cos(p/57.2958)*10.3,p),B=box(-1.7,-2.3,1.75,2.3)
      k.using({ink:'#c9b48a',kind:ASHLAR},()=>{k.solid(box(-1.7,-2.4,2.3,2.4),y-3,y+.5,{under:false});for(let i=0;i<3;i++)k.solid(box(2.2,-1.6,2.6+i*.4,1.6),y-3,y+.35-i*.15,{under:false})})
      for(const [y0,y1,r] of [[y+.5,y+7.9,.4],[y+9.3,y+16.8,.36]])for(const v of [-1.85,1.85])for(const u of [1.25,-.9])column(...P(u,v),r,y0,y1,{ink:PALE,turn:p})
      k.using({ink:PALE,kind:PLAIN},()=>{for(const [h,t] of [[7.9,8.8],[16.8,17.9]]){k.solid(B,y+h,y+t-.35);k.solid(grow(B,.4),y+t-.35,y+t)}})
      for(const h of [8.85,17.95])for(const f of facesOf(grow(B,-.05)).filter((_,i)=>i!==3))balustrade(f,0,f.long,y+h,{h:.85,step:.42,ink:PALE,pier:.34})
      for(const v of [-1.9,1.9])people([...P(1.4,v)].flatMap((q,i)=>i?[y+18.8,q]:[q]),2,p,{ink:PALE,arm:v>0})}
    // The dome, and the winding stairs in their curved wall on the north side.
    const dome=[[6.8,17.9],[6.75,18.6],[6.3,20.4],[5.4,22],[4.1,23.3],[2.4,24.4],[.9,25],[.5,25.3]];for(let i=0;i<dome.length-1;i++)k.using({ink:i<1?PALE:'#8b999f',kind:PLAIN},()=>k.cone(x,z,dome[i][0],dome[i+1][0],y+dome[i][1],y+dome[i+1][1],36,{under:false,over:i===dome.length-2}))
    round(x,z,.5,y+25.2,y+26,GOLD,8,.1)
    const way=[[-863.6,-653.6],[-867.6,-655.2],[-871.6,-656.8],[-873.6,-659.4],[-872.6,-662.6],[-869.6,-663.8]],other=[[-863.4,-653.2],[-859.6,-651.9],[-856.3,-652.6],[-855,-655.4],[-856,-658],[-859,-659.6]]
    for(const path of [way,other])for(let i=0;i<path.length-1;i++){const f=face(path[i],path[i+1]),h=y+8.6-i*1.5,l=y+8.6-(i+1)*1.5;loose(FACE,PLASTER,()=>{for(const o of [1.5,-1.5])k.sweep([[f.at(0,o-.2),f.at(0,o+.2)],[f.at(f.long,o-.2),f.at(f.long,o+.2)]].map(([a,b],j)=>[[a[0],y-2,a[1]],[b[0],y-2,b[1]],[b[0],j?l:h,b[1]],[a[0],j?l:h,a[1]]]));k.sweep([0,f.long].map((u,j)=>{const a=f.at(u,-1.4),b=f.at(u,1.4),t=(j?l:h)-1;return [[a[0],y-2,a[1]],[b[0],y-2,b[1]],[b[0],t,b[1]],[a[0],t,a[1]]]}))})}
  })

  // ------------------------------------------------------------------ Dragon House
  k.using(story(['Dragon House','Drachenhaus'],['Built in 1770 by Carl von Gontard in the form of a Chinese pagoda, for the keeper of the vineyard. Today an inn with sixteen dragons on its roofs.','1770 von Carl von Gontard in Form einer chinesischen Pagode für den Winzer gebaut. Heute ein Gasthaus mit sechzehn Drachen auf den Dächern.'],1770),()=>{
    const x=-717.8,z=-537.6,y=17.3,tier=(r,h,rise,up,n=8)=>{const p=(i,q,t)=>{const a=(i*45+22.5)/57.2958;return [x+Math.sin(a)*q,y+t,z-Math.cos(a)*q]};k.using({ink:COPPER,kind:PLAIN},()=>{for(let i=0;i<n;i++){const mid=(a,b,d=.12)=>[(a[0]+b[0])/2*(1-d)+x*d,(a[1]+b[1])/2-.25,(a[2]+b[2])/2*(1-d)+z*d],a=p(i,r,h+.3),b=p(i+1,r,h+.3),c=mid(a,b),e=p(i,up,h+rise),g=p(i+1,up,h+rise),o=[(e[0]+g[0])/2,(e[1]+g[1])/2,(e[2]+g[2])/2];k.tri(...[b,c,g],[[0,0],[1,0],[1,1]]);k.tri(...[c,o,g],[[0,0],[1,0],[1,1]]);k.tri(...[c,e,o],[[0,0],[1,0],[1,1]]);k.tri(...[a,e,c],[[0,0],[1,0],[1,1]])
      k.tri(b,a,c,[[0,0],[1,0],[1,1]])}})
      loose(GOLD,PLAIN,()=>{for(let i=0;i<n;i++){const a=p(i,r,h+.35),b=p(i,r+.35,h+.95),c=p(i,r-.5,h+.6);k.beam(c,a,.16,.18);k.beam(a,b,.14,.22);k.beam(b,p(i,r+.6,h+.9),.1,.14)}})}
    const oct=(r,t=22.5)=>arc(x,z,r,t,360+t,8),f=facesOf([...oct(4.3)].reverse());wall(oct(4.3),y-2,y+5.1,'#d9c08e',f.map(q=>[q.at(q.long/2),y+.4,'round',1.3,3.2,.3,'pane']));ringed(oct(4.3),[[y,y+.35,.12],[y+4.1,y+4.4,.12]],RED);tier(6,4.7,3.5,2.6)
    wall(oct(2.45),y+7,y+9.8,'#d9c08e',facesOf([...oct(2.45)].reverse()).map(q=>[q.at(q.long/2),y+8.25,'round',.8,1.2,.25,'pane']));tier(3.5,9.4,2.4,1.35)
    for(let i=0;i<8;i++){const a=(i*45+22.5)/57.2958;loose(RED,PLAIN,()=>k.beam([x+Math.sin(a)*1.25,y+11.5,z-Math.cos(a)*1.25],[x+Math.sin(a)*1.25,y+14,z-Math.cos(a)*1.25],.16))}round(x,z,.75,y+11.4,y+14,'#d9c08e',8);tier(2.2,13.6,2.2,.35);round(x,z,.36,y+15.6,y+16.5,GOLD,8);round(x,z,.12,y+16.4,y+18.2,GOLD,6,.02)
    const {box}=own(-719.5,-549.5,16);wall(box(-1,-7.2,13,-1),y-2,y+3.7,CREAM);wall(box(-7.5,-7.4,-1,6),y-2,y+3.3,CREAM);wall(box(-1,-1,8,6),y-2,y+3.3,CREAM);lid(grow(box(-1,-7.2,13,-1),.3),y+3.8,'#767a7c');lid(grow(box(-7.5,-7.4,-1,6),.3),y+3.42,'#767a7c');lid(grow(box(-1,-1,8,6),.25),y+3.4,'#767a7c')
  })

  // ------------------------------------------------------------------ Two temples before the New Palace
  k.using(story(['Temple of Friendship','Freundschaftstempel'],['Frederick had it built from 1768 to 1770 in memory of his sister Wilhelmine of Bayreuth, whose marble figure sits inside. The columns carry pictures of famous friends of antiquity.','Friedrich ließ ihn von 1768 bis 1770 zum Gedenken an seine Schwester Wilhelmine von Bayreuth bauen, deren Marmorfigur darin sitzt. Die Säulen tragen Bildnisse berühmter Freundespaare der Antike.'],1769),()=>{
    const x=-892.4,z=82.3,y=.1,c=t=>arc(x,z,t,0,360,40);k.using({ink:STONE,kind:PLAIN},()=>{for(let i=0;i<4;i++)k.solid(c(6.1-i*.3),y-2,y+.2+i*.2,{under:false})})
    for(let i=0;i<4;i++)for(const d of [-9,9]){const a=45+i*90+d;column(x+Math.sin(a/57.2958)*4.75,z-Math.cos(a/57.2958)*4.75,.36,y+.8,y+6.9,{ink:MARBLE,turn:a})}
    const back=[...arc(x,z,4.2,305,415,16),...arc(x,z,3.7,305,415,16).reverse()];wall(back,y+.8,y+6.9,'#cdb9a0');k.using({ink:MARBLE,kind:PLAIN},()=>{k.solid(c(5.2),y+6.9,y+7.8,{holes:[c(4.2)]});k.solid(c(5.6),y+7.8,y+8.3);k.solid(c(4.8),y+8.3,y+8.8)})
    const dome=[[4.7,8.8],[4.5,9.8],[3.8,10.9],[2.6,11.8],[1.2,12.3],[.5,12.45]];for(let i=0;i<5;i++)round(x,z,dome[i][0],y+dome[i][1],y+dome[i+1][1],'#a9b8b2',32,dome[i+1][0]);round(x,z,.4,y+12.4,y+13,GOLD,8,.1)
    loose(MARBLE,PLAIN,()=>k.box(frame(x,z-2.6,0),1.1,1.3,y+.8,y+2));people([x,y+2,z-2.6],1.7,180,{ink:MARBLE})
  })
  k.using(story(['Temple of Antiquity','Antikentempel'],['The counterpart of the Temple of Friendship, 1768 to 1770, for the king\'s collection of ancient art. Since 1921 it has been the tomb of members of the House of Hohenzollern.','Das Gegenstück zum Freundschaftstempel, 1768 bis 1770, für die Antikensammlung des Königs. Seit 1921 Grabstätte von Mitgliedern des Hauses Hohenzollern.'],1769),()=>{
    const x=-906.6,z=-109.8,y=.3,c=t=>arc(x,z,t,0,360,44);k.using({ink:STONE,kind:PLAIN},()=>{for(let i=0;i<4;i++)k.solid(c(8.5-i*.25),y-2,y+.2+i*.2,{under:false})})
    wall(c(6.6),y+.6,y+7.7,'#d3c2a1');for(let i=0;i<10;i++){const a=198+(i+.5)*-36/10*10;column(x+Math.sin(a/57.2958)*7.6,z-Math.cos(a/57.2958)*7.6,.38,y+.8,y+7,{ink:MARBLE,turn:a})}
    k.using({ink:MARBLE,kind:PLAIN},()=>{k.solid(c(8),y+7,y+7.9,{holes:[c(6.5)]});k.solid(c(8.4),y+7.9,y+8.4)})
    wall(c(5.6),y+8.4,y+10.4,'#d3c2a1');const dome=[[7.9,8.4],[5.5,9.3]];round(x,z,...[dome[0][0]],y+8.4,y+9.3,'#a9b8b2',36,5.6);for(const [a,h,b,t] of [[5.6,10.4,5.1,12.3],[5.1,12.3,3.9,14],[3.9,14,2.2,15.2],[2.2,15.2,1.2,15.6]])round(x,z,a,y+h,y+t,'#a9b8b2',36,b);round(x,z,1.2,y+15.5,y+16.4,MARBLE,16);round(x,z,1.3,y+16.4,y+17,'#a9b8b2',16,.1)
    const R=[[-911.4,-102.6],[-910.4,-92.7],[-899.9,-93.3],[-900.6,-102.9]];wall(R,y-1,y+7.4,'#d3c2a1');k.using({ink:MARBLE,kind:PLAIN},()=>k.solid(grow(R,.35),y+7.4,y+7.8));lid(R,y+7.84,'#8b8781')
  })

  // ------------------------------------------------------------------ New Chambers
  k.using(story(['New Chambers','Neue Kammern'],['Built in 1747 by Georg Wenzeslaus von Knobelsdorff as an orangery, turned into a guest house by Georg Christian Unger from 1771 to 1775. Its twin on the other side of Sanssouci is the Picture Gallery.','1747 von Georg Wenzeslaus von Knobelsdorff als Orangerie gebaut, von 1771 bis 1775 von Georg Christian Unger zum Gästehaus umgebaut. Ihr Gegenstück auf der anderen Seite von Sanssouci ist die Bildergalerie.'],1747),()=>{
    const {P,box}=own(248.6,-267.9,88.4),y=9.2,FACE='#dba04e',h=7.9,line=(v,a,b,s)=>s>0?face(P(a,v),P(b,v)):face(P(b,v),P(a,v))
    const y0=y-.1,main=box(-51,-6.6,51,5.4),mid=box(-12.2,-7.6,2.4,7.4),S=line(5.4,-51,51,1),N=line(-6.6,-51,51,-1),open=[]
    const on=u=>u+51
    for(let i=0;i<12;i++)tall(S,on(5+i*3.72),y,open);for(let i=0;i<10;i++)tall(S,on(-15-i*3.72),y,open);for(let i=0;i<24;i++){const u=on(-48.5+i*4.2);if(u<on(-13)||u>on(4))open.push([N.at(102-u),y+1,'rect',1.2,2.8,.3,'pane'])}
    wall(main,y0-3,y+h-.9,FACE,open);const sOpen=[],SM=line(7.4,-12.2,2.4,1);for(const u of [2.6,5.8,8.8,12])tall(SM,u,y,sOpen,1.6,4.2);wall(mid,y0-3,y+h+.1,FACE,sOpen);for(const u of [.5,4.2,7.3,10.4,14.1])pilaster(SM,u,y+.4,y+6.7,{w:.75,ink:TRIM,flutes:3})
    for(const [ring,t] of [[main,h-.9],[mid,h+.1]]){k.using({ink:TRIM,kind:PLAIN},()=>{k.solid(grow(ring,.12),y+t-.5,y+t-.1);k.solid(grow(ring,.42),y+t-.1,y+t+.2)});ringed(ring,[[y-.1,y+.55,.12]],TRIM)}
    k.using({ink:'#7f9c93',kind:PLAIN},()=>k.roof(frame(...P(0,-.6),88.4),101.6,11.6,y+h-.68,1.2,{hip:5,over:0}))
    for(const [a,b] of [[-51,-12.6],[2.8,51]])balustrade(S,on(a),on(b),y+h-.7,{h:.8,every:3.7,step:.5,ink:TRIM});for(let i=0;i<11;i++)for(const s of [-1,1]){const u=s<0?-15-i*3.6:5+i*4.2,q=P(u,6.4);if(Math.abs(u)<51){loose(STONE,PLAIN,()=>k.box(frame(...q),.7,.7,y-1,y+1));figure(q[0],y+1,q[1],1.7,{ink:MARBLE,turn:180,arm:i%2>0,n:6})}}
    // The curved copper dome with its clock turret and eagle.
    const c=P(-4.9,-.1),sq=a=>rect(frame(...c,88.4),a*1.02,a),up=[[6.9,8.1],[6.4,9.4],[5.3,10.6],[3.9,11.5],[2.9,11.9]];k.using({ink:'#6f9a8b',kind:PLAIN},()=>{for(let i=0;i<4;i++)k.sweep([sq(up[i][0]*2).map(([a,b])=>[a,y+up[i][1],b]),sq(up[i+1][0]*2).map(([a,b])=>[a,y+up[i+1][1],b])])})
    turret(c,sq,y)
    people([...SM.at(SM.long/2,-.6)].flatMap((q,i)=>i?[y+8.4,q]:[q]),2.6,180,{ink:'#8f8671',group:true});for(const u of [1,3.6,11,13.6])people([...SM.at(u,-.4)].flatMap((q,i)=>i?[y+8.4,q]:[q]),1.8,180,{ink:'#a59a80',arm:u<5})
  })

  // ------------------------------------------------------------------ Historic Mill
  k.using(story(['Historic Mill','Historische Mühle'],['A Dutch windmill of 1787 to 1791 on the site of an older one. The tale that its miller defied Frederick the Great is a legend. Burnt down in 1945, rebuilt in 1993.','Eine Holländerwindmühle von 1787 bis 1791 am Platz einer älteren. Dass ihr Müller Friedrich dem Großen getrotzt habe, ist Legende. 1945 abgebrannt, 1993 wieder aufgebaut.'],1791),()=>{
    const x=243.9,z=-316.6,y=20.1,oct=r=>arc(x,z,r,22.5,382.5,8);wall(oct(7.6),y-9,y+7,'#b9784f',facesOf([...oct(7.6)].reverse()).flatMap(f=>[[f.at(f.long/2),y+.4,'segment',1.3,2.2,.35,'pane'],[f.at(f.long/2),y+4,'segment',1.2,1.7,.35,'pane']]),BRICK);ringed(oct(7.6),[[y+6.6,y+7,.2]],'#cbb893')
    // The gallery on slanting beams.
    k.using({ink:'#6a5642',kind:WOOD},()=>k.solid(oct(10.3),y+7,y+7.25,{holes:[oct(6.2)]}));loose('#5d4a38',WOOD,()=>{for(let i=0;i<8;i++)for(const t of [0,.5]){const q=(r,h)=>{const a=oct(r)[i],b=oct(r)[(i+1)%8];return [a[0]+(b[0]-a[0])*t,h,a[1]+(b[1]-a[1])*t]};k.beam(q(7.6,y+4.2),q(10,y+7),.2);k.beam(q(10.2,y+7.2),q(10.2,y+8.3),.12)}for(const h of [7.7,8.25])oct(10.2).forEach((a,i,l)=>{const b=l[(i+1)%8];k.beam([a[0],y+h,a[1]],[b[0],y+h,b[1]],.1)})})
    k.using({ink:'#73685a',kind:SLATE},()=>k.sweep([[6.9,7],[5.7,13],[4.5,19.6]].map(([r,h])=>oct(r).map(([a,b])=>[a,y+h,b]))));loose('#d8d2c2',PLAIN,()=>{for(let i=0;i<8;i+=2){const f=side(x,z,5.95,i*45,1.4);block(f,.2,1.2,y+12,y+13.7,.35,-.5)}});loose('#2f363b',GLASS,()=>{for(let i=0;i<8;i+=2){const f=side(x,z,5.95,i*45,1.4);block(f,.35,1.05,y+12.15,y+13.55,.4,.3)}})
    // The cap turns the sails into the wind, here to the south-west.
    const {f,P}=own(x,z,215);k.using({ink:'#5f5346',kind:SLATE},()=>{const s=[[-5,2.2,21.6],[-3,3.9,24.2],[1,4.2,25.2],[5,2.9,23.8]].map(([u,w,t])=>Array.from({length:9},(_,i)=>{const a=i*Math.PI/8,[p,q]=P(u,Math.cos(a)*w);return [p,y+19.6+Math.sin(a)*(t-19.6),q]}));k.sweep(s)});k.using({ink:'#5d4a38',kind:WOOD},()=>k.solid(oct(4.8),y+19.3,y+19.8))
    const hub=[...P(6.2,0)],hy=y+22;loose('#4d3d30',WOOD,()=>{k.beam([P(3,0)[0],hy,P(3,0)[1]],[P(6.8,0)[0],hy+.3,P(6.8,0)[1]],.7);for(let i=0;i<4;i++){const a=(28+i*90)/57.2958,q=(r,s)=>[hub[0]-Math.cos(215/57.2958)*-1*(Math.sin(a)*r+Math.cos(a)*s),hy+.25+Math.cos(a)*r-Math.sin(a)*s,hub[1]+Math.sin(215/57.2958)*(Math.sin(a)*r+Math.cos(a)*s)];k.beam(q(0,0),q(12.4,0),.36);k.beam(q(2.6,1.9),q(12.2,1.9),.1);k.beam(q(2.6,.95),q(12.2,.95),.08);for(let j=0;j<17;j++)k.beam(q(2.6+j*.6,-.35),q(2.6+j*.6,1.95),.07)}});void f
    for(let i=0;i<4;i++){const q=P(-6-i*1.8,0);if(i<3)loose('#5d4a38',WOOD,()=>k.beam([q[0],y+21-i*4,q[1]],[P(-7.8-i*1.8,0)[0],y+17-i*4,P(-7.8-i*1.8,0)[1]],.3))}
    const {box}=own(214.2,-311.5,88.4);{const panes=(ring,n)=>facesOf([...ring].reverse()).flatMap(q=>q.long<9?[]:Array.from({length:n},(_,i)=>[-5,-1.6,1.8].map(t=>[q.at(q.long*(i+.5)/n),y+t,'rect',1.1,2,.25,'pane'])).flat());for(const [ring,t,n] of [[box(-1.5,-6.3,12.3,6.4),7.3,4],[box(-12.4,-5.2,-1.5,5.6),5.6,3]])wall(ring,y-9,y+t,'#e4dfd0',panes(ring,n))}k.using({ink:'#b9bcb9',kind:PLAIN},()=>{k.roof(frame(...at(frame(214.2,-311.5,88.4),5.4,0),88.4),13.8,12.7,y+7.3,.9,{hip:5,over:.3});k.roof(frame(...at(frame(214.2,-311.5,88.4),-7,.2),88.4),11,10.8,y+5.6,.6,{hip:4,over:.3})})
  })

  // ------------------------------------------------------------------ Neptune Grotto
  k.using(story(['Neptune Grotto','Neptungrotte'],['Knobelsdorff\'s last work, 1751 to 1757, with shells and coloured glass inside. Water never fell over its steps in Frederick\'s day, as the king\'s waterworks failed.','Knobelsdorffs letztes Werk, 1751 bis 1757, innen mit Muscheln und farbigem Glas. Zu Friedrichs Zeit floss nie Wasser über ihre Stufen, denn die Wasserkünste des Königs misslangen.'],1757),()=>{
    const x=698.8,y=3.4,S=face([691.6,-225.4],[706,-225.4]),c=S.long/2;wall([[691.6,-225.4],[706,-225.4],[704.4,-229.8],[701.6,-232.4],[696,-232.4],[693.2,-229.8]],y-2,y+6.2,MARBLE,[[S.at(c),y+.1,'round',3.4,5,2.2,'dark']],ASHLAR)
    for(const s of [-1,1]){pilaster(S,c+s*2.7,y,y+5.4,{w:.8,ink:MARBLE,flutes:3});pillar(S,c+s*3.9,.7,.34,y,y+5.4,{ink:MARBLE});wall(rect(frame(x+s*6.8,-224.6,90),2.6,2.4),y-2,y+4.2,MARBLE,[],ASHLAR);for(let j=0;j<4;j++)loose(MARBLE,PLAIN,()=>k.cone(x+s*6.6,-223+j*.45,.95-j*.05,1.15-j*.05,y+3.1-j*.8,y+3.4-j*.8,14));people([x+s*6.6,y+4.3,-224.6],1.6,180,{ink:MARBLE,arm:s>0})}
    loose(MARBLE,PLAIN,()=>{block(S,.2,S.long-.2,y+5.4,y+5.9,1);block(S,-.1,S.long+.1,y+5.9,y+6.25,1.35)});people([x,y+6.3,-225.6],3,180,{ink:MARBLE,arm:true});for(const s of [-1,1])people([x+s*3.6,y+6.3,-225.4],1.7,180,{ink:MARBLE})
    k.using({ink:'#77715f',kind:PLAIN},()=>k.roof(frame(x,-229,90),11.4,6.4,y+6.2,.5,{hip:3,over:0}))
  })

  // ------------------------------------------------------------------ Obelisk portal at the east end of the avenue
  k.using(story(['Obelisk portal and obelisk','Obeliskportal und Obelisk'],['The eastern entrance of the park, 1747, by Knobelsdorff, with the goddesses Flora and Pomona. Before it stands the obelisk of 1748. From here the main avenue runs 2.3 kilometres straight to the New Palace.','Der östliche Eingang des Parks von 1747, von Knobelsdorff, mit den Göttinnen Flora und Pomona. Davor steht der Obelisk von 1748. Von hier läuft die Hauptallee 2,3 Kilometer gerade auf das Neue Palais zu.'],1747),()=>{
    const {P,box}=own(852.3,-204.9,5),y=2.6;for(const s of [-1,1]){wall(box(s*3.2-1.3,-1.7,s*3.2+1.3,1.7),y-1,y+.8,STONE,[],ASHLAR);for(const v of [-1.1,1.1])for(const u of [-.75,.75])column(...P(s*3.2+u,v),.3,y+.8,y+6,{ink:MARBLE,turn:5});k.using({ink:STONE,kind:PLAIN},()=>{k.solid(box(s*3.2-1.2,-1.6,s*3.2+1.2,1.6),y+6,y+6.7);k.solid(box(s*3.2-1.5,-1.9,s*3.2+1.5,1.9),y+6.7,y+7.1)});people([...P(s*3.2,0)].flatMap((q,i)=>i?[y+7.1,q]:[q]),2.2,95,{ink:MARBLE,group:true})
      wall(box(s*4.6-(s<0?12:0),-.25,s*4.6+(s>0?12:0),.25),y-1,y+.7,STONE);loose('#4b5a52',PLAIN,()=>{for(let i=0;i<30;i++){const q=P(s*(4.8+i*.4),0);k.beam([q[0],y+.7,q[1]],[q[0],y+2.6,q[1]],.05)}k.beam([P(s*4.7,0)[0],y+2.4,P(s*4.7,0)[1]],[P(s*16.6,0)[0],y+2.4,P(s*16.6,0)[1]],.07)})}
    const o=[876.5,-207],h=ground(...o),f=frame(...o,5);k.using({ink:'#cdbd9c',kind:ASHLAR},()=>{k.box(f,4.4,4.4,h-1,h+.6);k.box(f,2.9,2.9,h+.6,h+3.6);k.box(f,3.3,3.3,h+3.6,h+4);k.sweep([[2.1,4],[1.3,17.4],[.05,19]].map(([a,t])=>rect(f,a,a).map(([p,q])=>[p,h+t,q])))})
  })

  // ------------------------------------------------------------------ Church of Peace
  k.using(story(['Church of Peace','Friedenskirche'],['Built from 1845 to 1854 for Frederick William IV after San Clemente in Rome, by Ludwig Persius and Friedrich August Stüler. A Venetian mosaic of the 13th century shines in the apse. The king and his wife Elisabeth lie here; the domed mausoleum holds Emperor Frederick III.','Von 1845 bis 1854 für Friedrich Wilhelm IV. nach San Clemente in Rom gebaut, von Ludwig Persius und Friedrich August Stüler. In der Apsis leuchtet ein venezianisches Mosaik des 13. Jahrhunderts. Hier ruhen der König und seine Frau Elisabeth, im Kuppelbau des Mausoleums Kaiser Friedrich III.'],1849),()=>{
    const {P,box}=own(780.6,9.5,73.4),y=-.9,ROOF='#98a1a6',W=CREAM,house=(u0,v0,u1,v1,e,rise,{along=true,openings=[],ink=W,low=y-1}={})=>{wall(box(u0,v0,u1,v1),low,y+e,ink,openings,PLASTER);const c=P((u0+u1)/2,(v0+v1)/2);k.using({ink:ROOF,kind:PLAIN},()=>k.roof(frame(...c,along?73.4:163.4),along?u1-u0:v1-v0,along?v1-v0:u1-u0,y+e,rise,{over:.35,gable:{ink,kind:PLASTER}}))}
    const line=(v,a,b,s)=>s>0?face(P(a,v),P(b,v)):face(P(b,v),P(a,v)),N=line(-5.9,-16.8,17,-1),S=line(5.9,-16.8,17,1),win=(f,n,h,w,t)=>arcade(f,n,h,w,t,{back:'pane'})
    // Nave and aisles, apse and side apses towards the water.
    house(-16.8,-5.9,17,5.9,16.5,2.3,{openings:[...win(N,9,y+13.2,1,2),...win(S,9,y+13.2,1,2)]});for(const s of [-1,1]){const v0=s<0?-10.4:5.9,v1=s<0?-5.9:11.2,f=line(s*(s<0?10.4:11.2),-16.8,17,s);wall(box(-16.8,v0,17,v1),y-1,y+10.6,W,win(f,9,y+6.6,1.1,2.4));const a=P(-17,s<0?-10.8:11.6),b=P(17.3,s<0?-10.8:11.6),c=P(17.3,s*5.9),d=P(-17,s*5.9);k.using({ink:ROOF,kind:PLAIN},()=>{const q=[[a[0],y+10.8,a[1]],[b[0],y+10.8,b[1]],[c[0],y+12.8,c[1]],[d[0],y+12.8,d[1]]];s>0?k.quad(...q):k.quad(...q.reverse());for(const [e,g] of [[a,d],[b,c]]){k.tri([e[0],y+10.6,e[1]],[g[0],y+10.6,g[1]],[g[0],y+12.8,g[1]],[[0,0],[1,0],[1,1]]);k.tri([g[0],y+10.6,g[1]],[e[0],y+10.6,e[1]],[g[0],y+12.8,g[1]],[[0,0],[1,0],[1,1]])}})}
    for(const [u,v,r,h] of [[17,0,4.3,14],[17,-8.1,2.1,7.6],[17,8.4,2.2,7.6]]){const [a,b]=P(u,v),ring=arc(a,b,r,-17,163.4,14);wall(ring,y-2,y+h,W);k.using({ink:ROOF,kind:PLAIN},()=>k.cone(a,b,r+.3,.1,y+h,y+h+r*.42,24));ringed(arc(a,b,r,0,360,24),[[y+h-.5,y+h,.18]])}
    house(-22,-11.3,-16.8,10.8,11.2,1.9,{along:false});
    // The campanile with its seven open floors.
    const t=[775.8,29.4],T=rect(frame(...t,73.4),6.2,6.2),TF=facesOf([...T].reverse()),o=[];for(let i=0;i<7;i++)for(const f of TF)for(const d of [-1.45,0,1.45]){const n=i<2?1:3;if(n===1&&d)continue;o.push([f.at(f.long/2+d),y+10.4+i*4,'round',n===1?.9:1,i<2?2:2.6,1,'dark'])}
    wall(T,y-1,y+38.8,'#d9b98a',o,PLASTER);for(let i=0;i<8;i++)ringed(T,[[y+9.3+i*4,y+9.6+i*4,.2]],'#cda679');k.using({ink:ROOF,kind:PLAIN},()=>{k.solid(grow(T,.55),y+38.8,y+39.2);const [a,b]=t;for(const [i,p] of grow(T,.7).entries()){const q=grow(T,.7)[(i+1)%4];k.tri([p[0],y+39.2,p[1]],[a,y+41,b],[q[0],y+39.2,q[1]],[[0,0],[1,1],[2,0]]);k.tri([p[0],y+39.2,p[1]],[q[0],y+39.2,q[1]],[a,y+41,b],[[0,0],[1,1],[2,0]])}})
    // Atrium with the figure of Christ, colonnades and the houses to the south.
    const A=[[-43,-10.6],[-22,-10.6],[-22,10.8],[-43,10.8]];for(const [u0,v0,u1,v1,al] of [[-43,-11,-22,-7,true],[-43,7,-22,11,true],[-43,-7,-39,7,false]]){house(u0,v0,u1,v1,6.6,1.1,{along:al})}
    {const f=line(-7,-38.6,-22.4,1),g=line(7,-38.6,-22.4,-1);for(const q of [f,g]){loose('#33302a',GLASS,()=>block(q,.2,q.long-.2,y+1,y+4.6,.03));for(let i=0;i<=8;i++){const [a,b]=q.at(q.long*i/8,.25);loose(STONE,PLAIN,()=>k.cone(a,b,.24,.2,y+.2,y+4.4,9))}loose(W,PLAIN,()=>block(q,0,q.long,y+4.4,y+5,.4))}
      const [a,b]=P(-30.5,0);k.using({ink:'#55644d',kind:LEAVES,loose:true},()=>k.solid(box(-37.5,-5.6,-23.5,5.6),y-.6,y+.12,{under:false}));round(a,b,1.6,y,y+.7,STONE,18);round(a,b,.7,y+.7,y+1.6,STONE,8);people([a,y+1.6,b],2.6,253,{ink:MARBLE,arm:true})}
    house(-39,11,-35,53,6.6,1.1,{along:false});house(-36.8,49.6,-10.5,53.4,6.6,1.1);house(-10.2,16,-6.2,52.6,6.6,1.1,{along:false});
    {const f=face(P(-35,49),P(-35,11.6)),n=16;loose('#33302a',GLASS,()=>block(f,.2,f.long-.2,y+1,y+4.8,.03));loose(STONE,PLAIN,()=>{for(let i=0;i<=n;i++){const [a,b]=f.at(f.long*i/n,.25);k.cone(a,b,.22,.18,y+.2,y+4.5,8)}block(f,0,f.long,y+4.5,y+5.1,.4)})}
    house(-5.8,14.5,4.2,51,11,1.4,{along:false,openings:arcade(line(0,0,1,1),0,0,1,1)});house(-35,53.4,7,61,11.4,1.6);house(.2,54.4,5.8,60.2,14.4,1.6)
    // The mausoleum on the north side of the atrium.
    const q=[746.2,-1.2];wall(arc(...q,5.6,0,360,28),y-1,y+8.6,W);k.using({ink:ROOF,kind:PLAIN},()=>k.cone(...q,6,4.6,y+8.6,y+10.4,28));wall(arc(...q,4.6,0,360,24),y+10.2,y+12.6,W,[]);for(const [a,h,b,s] of [[4.8,12.6,4.4,14.4],[4.4,14.4,3.1,16],[3.1,16,1,16.9]])round(...q,a,y+h,y+s,'#7fb3a2',28,b);round(...q,.7,y+16.9,y+18.2,'#7fb3a2',10,.5);round(...q,.7,y+18.2,y+18.8,GOLD,8,.05)
  })

  // ------------------------------------------------------------------ Roman Baths
  k.using(story(['Roman Baths','Römische Bäder'],['Karl Friedrich Schinkel and Ludwig Persius built this group in the manner of Italian farmhouses from 1829 to 1840 for Crown Prince Frederick William: the gardener\'s house with its tower, the great arbour, the bath and a tea pavilion like a small temple on the lake.','Karl Friedrich Schinkel und Ludwig Persius bauten diese Gruppe von 1829 bis 1840 für Kronprinz Friedrich Wilhelm nach dem Vorbild italienischer Landhäuser: das Gärtnerhaus mit Turm, die große Laube, das Bad und einen Teepavillon wie ein kleiner Tempel am See.'],1840),()=>{
    const {P,box}=own(-265.9,400.85,95.6),y=-.5,ROOF='#9aa9a8',line=(v,a,b,s)=>s>0?face(P(a,v),P(b,v)):face(P(b,v),P(a,v)),flat=(ring,h)=>{wall(ring,y-1,y+h,CREAM);k.using({ink:STONE,kind:PLAIN},()=>k.solid(grow(ring,.3),y+h,y+h+.25));lid(grow(ring,.2),y+h+.27,ROOF)}
    const low=(u0,v0,u1,v1,e,rise,al,openings=[])=>{wall(box(u0,v0,u1,v1),y-1.5,y+e,CREAM,openings);k.using({ink:ROOF,kind:PLAIN},()=>k.roof(frame(...P((u0+u1)/2,(v0+v1)/2),al?95.6:185.6),al?u1-u0:v1-v0,al?v1-v0:u1-u0,y+e,rise,{over:.75,gable:{ink:CREAM,kind:PLASTER}}))}
    const S=line(4,-1.8,28.6,1),E=(u,v0,v1)=>face(P(u,v1),P(u,v0)),W=(u,v0,v1)=>face(P(u,v0),P(u,v1))
    // The hall of arches, wide open to the garden, with the bath behind it.
    wall(box(-1.8,-2.2,28.6,4),y-1,y+5,CREAM,arcade(S,9,y+.4,2.5,3.9,{back:'dark',deep:1.6}));k.using({ink:STONE,kind:PLAIN},()=>k.solid(grow(box(-1.8,-16.8,28.6,4),.3),y+5,y+5.25));wall(box(1.8,-16.8,28.6,-2.2),y-1,y+5,CREAM);lid(grow(box(-1.8,-16.8,28.6,4),.2),y+5.28,ROOF);wall(box(9,-15.8,17,-6.4),y+5,y+6,CREAM);lid(box(9,-15.8,17,-6.4),y+6.02,ROOF)
    low(-9.6,-19,-2.6,-4,7,1,false,[...rows(E(-2.6,-19,-4),[[y+4,[3,7.5,12],{n:1,w:1,h:1.6}]]),...rows(W(-9.6,-19,-4),[[y+3.6,[3,7.5,12],{n:1,w:1,h:1.8}],[y+.8,[3,12],{n:1,w:1,h:1.9}]])])
    // The gardener's house and its tower.
    const h=line(20.6,-18.9,-4.6,1);low(-18.9,7,-4.2,14.4,8.4,1,true,[...rows(W(-18.9,7,14.4),[[y+5.4,[3.7],{n:3,w:.7,h:1.7,gap:.25}],[y+1,[2,5.4],{n:1,w:1,h:1.8}]])]);low(-18.9,14.4,-4.6,20.6,5.6,.9,true,rows(h,[[y+1.2,[2.4,7.1,11.8],{n:1,w:1.1,h:2.2}]]));low(-7.6,4.2,-2.4,9.4,10.4,.9,true,facesOf([...box(-7.6,4.2,-2.4,9.4)].reverse()).flatMap(f=>arcade(f,3,y+7.6,1,1.8,{a:.5,b:f.long-.5,back:'dark'})))
    // The great arbour over the court, with vines.
    loose('#d7cdb6',PLAIN,()=>{for(let i=0;i<5;i++)for(let j=0;j<4;j++){const [a,b]=P(-18.2+i*3.1,-4.6+j*3.6);k.box(frame(a,b,95.6),.5,.5,y,y+4.2)}for(let j=0;j<4;j++){const a=P(-18.6,-4.6+j*3.6),b=P(-5,-4.6+j*3.6);k.beam([a[0],y+4.4,a[1]],[b[0],y+4.4,b[1]],.3,.35)}for(let i=0;i<20;i++){const a=P(-18.4+i*.7,-5.2),b=P(-18.4+i*.7,6.9);k.beam([a[0],y+4.7,a[1]],[b[0],y+4.7,b[1]],.12,.16)}});loose('#58773a',LEAVES,()=>{for(let i=0;i<34;i++){const [a,b]=P(-18+(i*37%130)/10,-4.6+(i*53%110)/10);k.cone(a,b,.5,1,y+4.6,y+5,6);k.cone(a,b,1,.3,y+5,y+5.4,6,{under:false})}})
    // The tea pavilion on the lake.
    const t=box(-8,32.9,4,41.4);wall(t,y-2,y+6.6,'#dcd3bf',[...rows(line(41.4,-8,4,1),[[y+1.6,[1.8,4.6,7.4],{n:1,w:1.1,h:2.8,kind:'rect'}]]),...rows(line(32.9,-8,4,-1),[[y+1.6,[4,7],{n:1,w:1.1,h:2.8,kind:'rect'}]])]);k.using({ink:STONE,kind:PLAIN},()=>{k.solid(box(4,32.9,6.8,41.4),y-2,y+.5);k.solid(grow(box(-8,32.9,6.6,41.4),.05),y+5.7,y+6.5);k.solid(grow(box(-8,32.9,6.6,41.4),.4),y+6.5,y+6.8)});for(let i=0;i<4;i++)column(...P(6.1,33.5+i*2.43),.36,y+.5,y+5.7,{ink:STONE,turn:95.6});k.using({ink:ROOF,kind:PLAIN},()=>k.roof(frame(...P(-.7,37.15),95.6),15,8.8,y+6.8,1.7,{over:.3,gable:{ink:'#dcd3bf',kind:PLASTER}}))
    // Walls along the water, bowl and beds in the garden.
    k.using({ink:'#b3a88f',kind:RUBBLE},()=>{k.solid(box(6,40.6,28,41.6),y-2.4,y+.7);k.solid(box(-8.6,41.4,-7.8,34),y-2.4,y+.7)});const [a,b]=P(13,20.5);round(a,b,3,y-.2,y+.25,STONE,20);round(a,b,.5,y+.2,y+1.4,STONE,10,.3);round(a,b,.3,y+1.4,y+2,STONE,16,1.3);loose('#c9728f',LEAVES,()=>{for(let i=0;i<30;i++){const [c,d]=P(1.5+(i%15)*1.6,i<15?7:33.4);k.cone(c,d,.5,.2,y-.1,y+.5,6,{under:false})}})
  })

  // ------------------------------------------------------------------ Ruins on the Ruinenberg
  k.using(story(['Ruins on the Ruinenberg','Künstliche Ruinen auf dem Ruinenberg'],['In 1748 Frederick had made ruins put up around the basin that was to feed the Great Fountain. The water never came up with enough force in his lifetime. The Norman Tower was added in 1846.','1748 ließ Friedrich künstliche Ruinen um das Becken errichten, das die Große Fontäne speisen sollte. Zu seinen Lebzeiten reichte die Kraft des Wassers nie. Der Normannische Turm kam 1846 hinzu.'],1748),()=>{
    const c=[455,-950],y=41.6,OLD='#b3a182',ring=(r0,r1,a,b,n=20)=>[...arc(...c,r1,a,b,n),...arc(...c,r0,a,b,n).reverse()];k.using({ink:'#9f9681',kind:ASHLAR},()=>k.solid(arc(...c,25.3,0,360,60),y-3,y+2.3,{holes:[arc(...c,24.2,0,360,60)],under:false}));k.using({ink:'#2f3a3a',kind:WATER,loose:true},()=>k.lid(arc(...c,24.3,0,360,60),y+1.2))
    const outer=32.6,n=11;for(let i=0;i<n;i++){const a=3+i*6.6,h=y+(i<1?15.4:[16.6,13.8,17,14.4,16.8,13.6,15.6,17,12.6,18.6][i-1]),seg=ring(30.8,outer,a,a+6.6,1),f=side(...c,outer*Math.cos(3.3/57.2958),a+3.3,3.75),o=[[f.at(1.87),y+1.2,'round',1.7,3.2,1.9,'open'],[f.at(1.87),y+6.4,'round',1.7,4,1.9,'open']];k.using({ink:OLD,kind:RUBBLE},()=>k.plate(frame(...f.at(1.87,-.9),f.turn),[[-1.92,y-1],[1.92,y-1],[1.92,h],[.6,h-(i%3)*.5],[-1.92,h-(i%2)*.9]],[[1.2,2.9],[6.3,3.7]].map(([v,t])=>[[-.85,y+v],[.85,y+v],[.85,y+v+t-.8],[.5,y+v+t-.2],[0,y+v+t],[-.5,y+v+t-.2],[-.85,y+v+t-.8]]),1.7));void o}
    const T=rect(frame(450.4,-982.8,3),7.2,7),TF=facesOf([...T].reverse());wall(T,y-2,y+23.6,'#b8a98c',TF.flatMap(f=>[6,11.5,17].flatMap(h=>arcade(f,h>16?2:1,y+h,1,2.2,{a:1,b:f.long-1,back:'pane',ribs:false}))),RUBBLE);k.using({ink:'#b8a98c',kind:RUBBLE},()=>{k.corbels(T,y+22.8,{out:.35,every:.9,high:.6,wide:.3});k.parapet(T,y+23.6,{thick:.45,breast:.6,high:.7,merlon:.9,gap:.6,loops:false,out:.35})});wall(rect(frame(443.9,-985.8,3),5,3.6),y-2,y+3.6,'#b8a98c',[],RUBBLE)
    const R=[446.9,-914.7],B='#a4664a';for(let i=0;i<16;i++){const a=i*22.5/57.2958,p=[R[0]+Math.sin(a)*4.6,R[1]-Math.cos(a)*4.6],h=y+7.4;k.using({ink:B,kind:BRICK},()=>k.cone(...p,.46,.4,y-.6,h-.5,12));loose(OLD,PLAIN,()=>{k.cone(...p,.62,.5,y-.7,y-.1,12);k.cone(...p,.42,.66,h-.5,h,12)})}
    const hoop=(r0,r1)=>[arc(...R,r1,0,360,32),{holes:[arc(...R,r0,0,360,32)]}];k.using({ink:OLD,kind:PLAIN},()=>k.solid(hoop(4.1,5.2)[0],y+7.4,y+8.4,hoop(4.1,5.2)[1]));for(let i=0;i<14;i++)k.using({ink:B,kind:BRICK},()=>{const a=95+i*14,h=y+8.4+[1,1.9,2.6,3.4,3.9,3.2,3.8,3,2.6,3.2,2,1.4,1.7,.6][i];k.solid([...arc(...R,4.9,a,a+14,2),...arc(...R,4.2,a,a+14,2).reverse()],y+8.3,h)})
    const {P,box}=own(459.6,-907.5,86.5);k.using({ink:OLD,kind:ASHLAR},()=>k.solid(box(-5.6,-1.4,5.6,1.4),y-1.5,y+.8));for(const u of [-4,0,4])loose('#c6b797',PLAIN,()=>{const q=P(u,0);k.cone(...q,.95,.8,y+.8,y+1.3,16);k.cone(...q,.72,.6,y+1.3,y+13,16);for(const s of [-1,1]){const e=P(u+s*.7,0);k.box(frame(...e,86.5),.5,1.5,y+12.8,y+13.5)}k.box(frame(...q,86.5),1.9,1.7,y+13.5,y+13.8)});k.using({ink:OLD,kind:PLAIN},()=>{k.solid(box(-5,-.8,5,.8),y+13.8,y+15.4);k.solid(box(-5.3,-1.1,4.4,1.1),y+15.4,y+16.2)})
  })

  // ------------------------------------------------------------------ Fountains of the main avenue
  const basin=(x,z,r,jet,n=40)=>{const y=ground(x,z);k.using({ink:STONE,kind:PLAIN},()=>k.solid(arc(x,z,r,0,360,n),y-1.4,y+.55,{holes:[arc(x,z,r-.5,0,360,n)],under:false}));k.using({ink:'#4f625c',kind:WATER,loose:true},()=>k.lid(arc(x,z,r-.45,0,360,n),y+.25));loose('#e6eef0',PLAIN,()=>{k.cone(x,z,.09,.06,y+.2,y+jet,7,{under:false});for(let i=0;i<9;i++){const a=i*.7,s=.14+(i%3)*.05;k.beam([x,y+jet-.1,z],[x+Math.sin(a)*s*jet*.35,y+jet*(.75-(i%4)*.1),z-Math.cos(a)*s*jet*.35],.07)}});return y}
  k.using(story(['Bell Fountain','Glockenfontäne'],['One of the round places with water and marble figures on the main avenue. They had to wait for a steam engine: only in 1842 did the pumps on the Havel bring enough water.','Einer der runden Plätze mit Wasser und Marmorfiguren an der Hauptallee. Sie mussten auf eine Dampfmaschine warten: Erst 1842 brachten die Pumpen an der Havel genug Wasser.'],1849),()=>{
    for(const [x,z,r,jet] of [[254.5,-89,5.6,3.4],[623.5,-112.7,6.4,5]]){basin(x,z,r,jet);for(let i=0;i<8;i++){const a=(22.5+i*45)/57.2958,q=[x+Math.sin(a)*(r+9),z-Math.cos(a)*(r+9)],y=ground(...q);loose(STONE,PLAIN,()=>k.box(frame(...q,i*45+22.5),.8,.8,y-.5,y+1.3));figure(q[0],y+1.3,q[1],1.9,{ink:MARBLE,turn:i*45+202.5,arm:i%3===0,n:7})}}
  })
}
