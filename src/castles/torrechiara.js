import {area,arc,ASHLAR,BRICK,DARK,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,WOOD,within} from './kit.js'
import {face,mason} from './facade.js'
import {apart,fort} from './fort.js'
import {props} from './props.js'
import {southern} from './southern.js'

// Torrechiara above the Parma valley. Outlines of court, bastion, outer wall and village from OpenStreetMap (ODbL). Places and heights
// of the towers were worked out from five photographs together, the rest by hand after photographs from all sides.
// The castle has its own frame: u towards the north-east, v towards the south-east, 0,0 in the middle of the court. Level 0 is the
// terrace in front of the door.
const C=.7869,S=.6171,P=(u,v)=>[u*C+v*S,-u*S+v*C+3.55],Q=(x,z)=>[x*C-(z-3.55)*S,x*S+(z-3.55)*C]
const OUT=[[-53.5,16.9],[-49.4,30.9],[-29.7,46.4],[13.7,57.3],[52.4,28.3],[57.5,19.4],[68.1,16.9],[63.3,-19.8],[57.1,-35.1],[20.8,-45.4],[-35.7,-45.1],[-44.3,-37.7],[-44.8,-29.5],[-49.2,-25.9],[-50.7,5.7]],TOWNSHIP=[[50,30],[66,42],[100,18],[150,-5],[165,-40],[140,-60],[85,-44],[55,-38]]
const street=v=>-16.2-Math.max(0,Math.min(1,(v+12)/46))*6
export function land(x,z,natural){
  const [u,v]=Q(x,z)
  if(within(OUT,u,v)&&u<18&&apart(OUT,u,v)<5)return -16.8
  if(within(OUT,u,v)&&u>30&&v<-9)return -14.3-Math.max(0,Math.min(1,(u-42)/14))*1.9-.1
  if(within(OUT,u,v))return -12.3+(street(v)+12.3)*Math.max(0,Math.min(1,(u-14)/26))-.1
  if(within(TOWNSHIP,u,v))return u<70?street(v)-.1:-16.4
  const a=apart(OUT,u,v),b=apart(TOWNSHIP,u,v),d=Math.min(a,b),t=Math.min(1,d/55),s=t*t*(3-2*t),near=(a<b&&u<25?-17:-19)-d*.22
  return near+(natural-near)*s
}
// Houses around, from the mapped outlines: 'height x z dx dz …;' in metres.
const TOWN='7 99 -129 -6 12 8 4 2 -2 -2 -1 6 -13 1 1 1 -2 -6 -3 -2 4;7 84 -123 -6 15 9 4 1 -5 -1 0 4 -11;7 84 -96 -14 29 6 3 15 -29;7 53 -74 -7 -4 -7 15 7 3;7 72 -56 -7 -3 -1 1 -2 -1 16 -35 -6 -4 -22 41 10 4 -2 5 7 5;8 94 -89 -18 38 8 3 18 -38;7 328 -30 -5 11 10 4 5 -11;7 362 31 -11 -1 -2 10 12 2;7 362 31 -1 11 11 2 1 -12;7 357 49 -14 -2 -2 10 13 2;7 353 -169 -21 -9 -2 6 6 4 -7 16 17 8 1 -5 -9 -3 6 -15 7 3;7 362 -130 -8 -4 -3 5 9 4;7 375 -86 -15 -5 -2 6 15 6;7 343 -109 -3 12 12 3 2 -6 -6 -2 2 -6;7 360 -125 -12 -6 -5 11 12 6;7 348 -131 -18 -8 -4 8 5 2 -3 8 9 3 2 -3 4 1;7 205 -172 -2 6 8 2 0 2 9 4 0 -2 8 3 -3 6 10 4 10 -24 -10 -3 -1 2 -8 -3 -2 4 -11 -4 -2 5;7 331 -129 -5 -2 4 -8 -9 -3 -7 14 9 3 1 -3 6 2;7 269 -157 -6 15 12 5 6 -15;7 263 -205 -6 13 30 12 6 -14 -12 -5 -1 2;7 211 -176 -6 3 0 1 6 2 2 -5 11 4 2 -4 8 3 1 -2 10 3 1 -4 -12 -5 -10 3 -2 -6 -12 5;7 199 -198 -7 13 14 5 10 -14 -9 -6 -3 4;7 209 -234 -11 19 15 8 10 -19'

export function build(k,ground){
  const {person,tree}=props(k,ground),{town}=southern(k,ground),{hole}=fort(k,ground),{roll}=k,u=k.using
  const STONE='#cdb896',WARM='#cfb18f',RED='#bd8f74',OLD='#a89a82',PALE='#dccaa8',ROOF='#ae8767',m=mason(k,{stone:STONE,trim:PALE,roof:ROOF,metal:'#4b4a48'}),{block,arch,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),p3=(f,v,y,o)=>{const [x,z]=f.at(v,o);return [x,y,z]},p=(a,b,y)=>{const [x,z]=P(a,b);return [x,y,z]},both=(...q)=>{k.polygon(q);k.polygon([...q].reverse())}
  const ringOf=r=>{const q=r.map(a=>P(...a));return area(q)<0?q:q.reverse()},box=(u0,u1,v0,v1)=>[P(u0,v1),P(u1,v1),P(u1,v0),P(u0,v0)],sides=r=>r.map((a,i)=>face(a,r[(i+1)%r.length])),F=(a,b)=>face(P(...a),P(...b)),strip=(f,a,b,c,d)=>[f.at(a,c),f.at(b,c),f.at(b,d),f.at(a,d)]
  const stone=(draw,ink=STONE)=>u({ink,kind:RUBBLE},draw),win=(f,v,y,w=.9,h=1.5,o={})=>hole(f,v,y,w,h,{round:true,...o})
  /** Tiled roof over four corners in the frame of the castle; the first and the last two are the ends, hipped or not. */
  const roof=(c,y,h,a=true,b=true,ink=ROOF)=>{const q=c.map(e=>p(...e,y)),mid=(i,j)=>q[i].map((n,e)=>(n+q[j][e])/2),A=mid(0,1),B=mid(2,3),w=Math.hypot(q[0][0]-q[1][0],q[0][2]-q[1][2])/2,L=Math.hypot(A[0]-B[0],A[2]-B[2]),t=Math.min(.48,w/L),on=t=>A.map((n,e)=>e===1?y+h:n+(B[e]-n)*t),S=on(a?t:0),E=on(b?1-t:1)
    loose(ink,TILES,()=>{both(q[1],q[2],E,S);both(q[3],q[0],S,E);if(a)both(q[0],q[1],S);if(b)both(q[2],q[3],E)});loose(STONE,RUBBLE,()=>{if(!a)both(q[0],q[1],S);if(!b)both(q[2],q[3],E)});loose('#5d4a3c',WOOD,()=>{for(let i=0;i<4;i++)k.beam(q[i],q[(i+1)%4],.14,.14)})}
  /** The mark of Torrechiara: long thin corbels that carry the storey of the guards. */
  const teeth=(f,y0,y1,{a=0,b=f.long,out=.8,every=.92,w=.21,ends=true,ink=WARM}={})=>loose(ink,BRICK,()=>{
    const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n,q=(v,y,o)=>p3(f,v,y,o)
    for(let i=ends?1:0;i<(ends?n:n+1);i++){const v=a+i*e,l=v-w,r=v+w;k.quad(q(l,y0,.02),q(r,y0,.02),q(r,y1,out),q(l,y1,out));both(q(r,y0,0),q(r,y1,0),q(r,y1,out));both(q(l,y0,0),q(l,y1,0),q(l,y1,out))}
    if(ends){both(q(a,y0,0),q(a+.45,y0,.02),q(a+.45,y1,out),q(a-out,y1,out));both(q(b-.45,y0,.02),q(b,y0,0),q(b+out,y1,out),q(b-.45,y1,out));both(q(a+.45,y0,0),q(a+.45,y1,0),q(a+.45,y1,out));both(q(b-.45,y0,0),q(b-.45,y1,0),q(b-.45,y1,out))}
  })
  /** Tower of any four corners: shaft, corbels, storey with windows. */
  const tower=(ring,foot,low,sill,eave,{n=5,out=.8,rise=2.4,top=true}={})=>{
    stone(()=>k.solid(ring,foot,sill+.1));const g=grow(ring,out);u({ink:WARM,kind:BRICK},()=>k.solid(g,sill,eave));loose('#4a3a30',DARK,()=>k.lid(grow(ring,out-.02),sill-.01,[],true))
    for(const f of sides(ring)){teeth(f,low,sill,{out});loose(RED,BRICK,()=>{for(const v of [0,f.long-.5])for(let y=foot+.6;y<low;y+=.9)block(f,v,v+.5,y,y+.45,.03)})}
    for(const f of sides(g)){const c=Math.max(3,Math.round(n*f.long/11.3));for(let i=0;i<c;i++)win(f,(i+.5)*f.long/c,sill+.75,1,1.75);loose(RED,BRICK,()=>block(f,0,f.long,sill,sill+.16,.07))}
    if(top){const e=grow(g,.6),c=[0,1].map(i=>e.reduce((s,a)=>s+a[i]/e.length,0));loose(ROOF,TILES,()=>e.forEach((a,i)=>{const b=e[(i+1)%e.length];k.polygon([[a[0],eave+.1,a[1]],[b[0],eave+.1,b[1]],[c[0],eave+rise,c[1]]])}));loose('#5d4a3c',WOOD,()=>k.solid(e,eave-.06,eave+.1))}
  }
  const door=(f,v,y,w,h,ink='#6b4a35')=>{loose(RED,BRICK,()=>arch(f,v,y,y+h-w/2,w/2,.32,.1,8));hole(f,v,y,w,h,{round:true,o:.05,ink})}
  /** A window between the corbels, in a little projecting wall. */
  const niche=(f,v,y,w,h)=>{stone(()=>k.solid(strip(f,v-w/2-.35,v+w/2+.35,.55,-.1),y-.3,y+h+.5),WARM);win(f,v,y,w,h,{o:.58})}
  const bars=(f,v,y,w=1,h=2.2,round=false)=>{hole(f,v,y,w,h,{o:.04,ink:'#3b4650',round});loose(RED,BRICK,()=>{if(round)arch(f,v,y,y+h-w/2,w/2,.2,.09,8);else{block(f,v-w/2-.18,v-w/2,y,y+h+.16,.08);block(f,v+w/2,v+w/2+.18,y,y+h+.16,.08);block(f,v-w/2,v+w/2,y+h,y+h+.16,.08)}});loose('#e2d6bf',PLAIN,()=>block(f,v-w/2-.2,v+w/2+.2,y-.2,y,.14));loose('#5b4636',WOOD,()=>{block(f,v-.05,v+.05,y,y+h-.05,.08);block(f,v-w/2,v+w/2,y+h*.55,y+h*.55+.09,.08)})}

  const T=9.7,W=box(-18.5,-8.8,-18.8,-9.1),L=box(13.8,23.5,-18.8,-9.1),Z=box(-18.5,-8.8,8.9,18.6),G=box(13.8,23.5,8.9,18.6)
  named(['Lion Tower','Löwenturm'],['The keep rises above the other towers in two storeys of corbels. It is named after the lion in the arms of Pier Maria Rossi, who built the castle from 1448 to 1460.','Der Bergfried überragt die anderen Türme mit zwei Geschossen auf Konsolen. Er heißt nach dem Löwen im Wappen von Pier Maria Rossi, der die Burg von 1448 bis 1460 baute.'],()=>{
    tower(L,-1,11.8,15.2,18,{top:false});const g=grow(L,1.35),i=grow(L,-.8);loose(ROOF,TILES,()=>g.forEach((a,n)=>{const b=g[(n+1)%4],c=i[(n+1)%4],d=i[n];k.quad([a[0],18,a[1]],[b[0],18,b[1]],[c[0],18.8,c[1]],[d[0],18.8,d[1]])}));loose('#5d4a3c',WOOD,()=>k.solid(g,17.9,18.02));tower(i,17.9,19.6,21.7,24.2,{n:4.6,out:.75,rise:2.3})
    const [,ne,nw,sw]=sides(L);for(const [v,y,h] of [[5.2,4.4,2.6],[5.2,.2,2.2]])bars(ne,v,y,1.1,h);win(ne,3.2,8,.5,1);hole(ne,7,7.6,.8,2,{ink:'#b39d7e'});niche(ne,5.4,12.4,.8,1.7);bars(nw,5,4.6,1.1,2.4);hole(nw,3,7.4,.7,1.4,{ink:'#b39d7e'});niche(sw,4.8,13,.6,1.5);niche(sides(i)[3],4.6,19.8,.6,1.3)
  })
  named(['Tower of the Lily','Lilienturm'],['The western tower. Like the others it once carried only a wooden roof over the guard room with its open windows all around.','Der westliche Turm. Wie die anderen trägt er unter dem Dach einen Wachraum mit Fenstern nach allen Seiten.'],()=>{
    tower(W,-1,11.8,15.2,18);const [,,nw,sw]=sides(W);win(nw,5.2,7.6,.8,1.7);niche(sw,5.4,12.6,.8,1.7);win(sw,5.4,7.2,.8,1.8);win(sw,5.4,3.4,.5,.9);hole(sw,5.7,.1,.8,1.9,{ink:'#5d4636'});loose(PALE,ASHLAR,()=>{for(const f of [nw,sw])block(f,0,f.long,4.1,4.25,.06)})
    stone(()=>{k.solid(strip(nw,5.6,6.8,.75,-.1),1,11);k.solid(strip(nw,4.6,5.6,.7,-.1),10.4,11.6)});loose(WARM,BRICK,()=>block(nw,7.6,8.9,-1,12.6,.1))
  })
  named(['Tower of Saint Nicomedes','Turm des heiligen Nikomedes'],['The chapel at the foot of this tower was meant as the resting place of Pier Maria Rossi and Bianca Pellegrini. Its old door is set with their initials.','Die Kapelle am Fuß dieses Turms war als Ruhestätte von Pier Maria Rossi und Bianca Pellegrini gedacht. Ihre alte Tür trägt die Anfangsbuchstaben der beiden.'],()=>{
    tower(Z,-1.2,11.8,15.2,18);const [se,,,sw]=sides(Z);win(sw,5,10.6,.9,2);win(sw,5,4.7,.8,2);niche(se,5,12.6,.8,1.6);loose(PALE,ASHLAR,()=>block(sw,0,sw.long,4.1,4.25,.06));stone(()=>k.solid(strip(sw,0,2.2,.9,-.1),-1,7.6));loose(ROOF,TILES,()=>k.solid(strip(sw,-.1,2.3,1.1,-.1),7.6,7.8));hole(sw,1.1,5.4,.5,1,{o:.94})
  })
  named(['Tower of the Golden Chamber','Turm der Goldenen Kammer'],['Upstairs lies the room that made the castle famous. Its terracotta tiles were covered with gold leaf, and the paintings, dated 1462, show Bianca as a pilgrim who searches for her beloved from castle to castle.','Oben liegt der Raum, der die Burg berühmt machte. Seine Terrakottaplatten waren mit Blattgold belegt, und die Malereien von 1462 zeigen Bianca als Pilgerin, die ihren Geliebten von Burg zu Burg sucht.'],()=>{
    tower(G,-1.2,11.8,15.2,18);const [se,ne]=sides(G);niche(se,5,11.2,1,2.2);niche(ne,4.6,12.4,1,2);bars(ne,4,4.6,1.1,2.6);bars(ne,4,.1,1.1,2.2);loose(PALE,ASHLAR,()=>block(ne,0,ne.long,3.2,3.35,.06))
  })

  // Wings between the towers around the court, each with the storey on corbels outside.
  const COURT=-.7,wing=(ring,f,y0,y1,eave,n,{foot=-1.2,wy=1.35,w=1,h=1.6,a=.2,b=f.long-.2}={})=>{stone(()=>k.solid(ring,foot,eave));teeth(f,y0,y1,{ends:false,a:.4,b:f.long-.4});u({ink:WARM,kind:BRICK},()=>k.solid(strip(f,0,f.long,.8,-.2),y1,eave));for(let i=0;i<n;i++)win(f,a+(i+.5)*(b-a)/n,y1+wy,w,h,{o:.84});loose(RED,BRICK,()=>block(f,0,f.long,y1,y1+.14,.88,.7))}
  const NW=F([14,-17.6],[-9,-17.6]),SW=F([-17.3,-9.3],[-17.3,9.1]),SE=F([-9,17.4],[14,17.4]),NE=F([22.3,9.1],[22.3,-9.3])
  named(['Wings of the castle','Flügel der Burg'],['Between the towers the walls carry a covered walk on long brick corbels. It let the guards run all around the castle without leaving the roof.','Zwischen den Türmen tragen die Mauern auf langen Ziegelkonsolen einen gedeckten Gang. Auf ihm konnten die Wachen die ganze Burg unter Dach umrunden.'],()=>{
    wing(box(-9,14,-17.6,-7.3),NW,2.7,5.9,9.4,10,{wy:1.2,w:.95,h:1.4});wing(box(-17.3,-13,-9.3,9.1),SW,4.3,6.6,10,3,{w:1.1,h:1.8,wy:1});wing(box(-9,14,11.2,17.4),SE,5.4,8.5,11.2,8,{wy:.7});wing(box(13,22.3,-9.3,9.1),NE,5.1,8.1,11,8,{wy:.9})
    roof([[14.2,-18.9],[14.2,-6.5],[-9.2,-6.5],[-9.2,-18.9]],9.3,2.5,false,false);roof([[-18.4,9.2],[-12.3,9.2],[-12.3,-9.4],[-18.4,-9.4]],10,1.3,false,false);roof([[-9.2,18.5],[-9.2,10.5],[14.2,10.5],[14.2,18.5]],11.2,1.9,false,false);roof([[12.2,9.2],[23.4,9.2],[23.4,-9.4],[12.2,-9.4]],11,2.2,false,false)
    stone(()=>k.solid([P(-1.6,-12.4),P(-.9,-12.4),P(-.9,-13.1),P(-1.6,-13.1)],10.5,12.9),RED)
    door(SW,9.2,0,1.9,3.4,'#553b2b');hole(SW,4.6,.1,.9,2,{ink:'#8a5a3c'});win(SW,11.4,2.2,.4,.9);door(NW,1.4,.1,1.2,2.4);hole(NW,3.6,3.6,.8,1.8,{ink:'#b39d7e'})
    for(const v of [3.4,11.5,19.6]){bars(SE,v,4.7,1.2,2.4);hole(SE,v,.5,1.2,1.3,{ink:'#3b4650',o:.04})}hole(SE,8.4,5.2,1.7,3,{round:true,ink:'#bfa384',o:.05})
    for(const v of [3.8,14.6]){bars(NE,v,4.8,1.2,2.5)}for(const v of [3.8,9.2,14.6])bars(NE,v,-.7,1.4,1.9,true)
    loose('#6e6a62',IRON,()=>{for(const [f,v,y] of [[NW,12.2,9.3],[SE,13.2,11],[SE,8,11]])block(f,v-.07,v+.07,0,y,.95,.82)})
  })

  named(['Court of Honour','Ehrenhof'],['The court is about 26 metres long. Its southern side has two open galleries, with brick columns below and sandstone columns above. The windows opposite the door have pointed frames of terracotta.','Der Hof ist rund 26 Meter lang. An seiner Südseite öffnen sich zwei Galerien, unten mit Säulen aus Backstein, oben aus Sandstein. Die Fenster gegenüber dem Tor haben spitzbogige Rahmen aus Terrakotta.'],()=>{
    const ne=F([13,-7.3],[13,7.3]),sw=F([-13,7.3],[-13,-7.3]),nw=F([-13,-7.3],[13,-7.3]),se=F([13,7.3],[-13,7.3]),back=F([13,11.2],[-13,11.2]),L=se.long,e=L/8
    loose('#a97f69',BRICK,()=>k.lid(box(-13,13,-7.3,11.2),COURT))
    // Two galleries with eight arches each.
    const gallery=(y,spring,r,ink,top)=>{u({ink:PALE,kind:PLASTER},()=>{const n=9;for(let i=0;i<8;i++){const c=(i+.5)*e,q=[[-e/2,spring],[-r,spring]];for(let j=1;j<=n;j++){const t=Math.PI*(1-j/n);q.push([Math.cos(t)*r,spring+Math.sin(t)*r])}q.push([e/2,spring]);for(let j=0;j<q.length-1;j++){const [a,b]=q[j],[s,t]=q[j+1];if(s-a<1e-4)continue;both(p3(se,c+a,b,0),p3(se,c+s,t,0),p3(se,c+s,top,0),p3(se,c+a,top,0));both(p3(se,c+a,b,0),p3(se,c+s,t,0),p3(se,c+s,t,-.55),p3(se,c+a,b,-.55));both(p3(se,c+a,b,-.55),p3(se,c+s,t,-.55),p3(se,c+s,top,-.55),p3(se,c+a,top,-.55))}}})
      for(let i=0;i<=8;i++){const v=Math.max(.25,Math.min(L-.25,i*e)),[x,z]=se.at(v,-.28);loose(ink,ink===RED?BRICK:PLAIN,()=>k.cone(x,z,.27,.23,y,spring-.35,9));loose(PALE,PLAIN,()=>{k.cone(x,z,.23,.42,spring-.35,spring+.02,9);k.cone(x,z,.4,.28,y,y+.18,9)})}}
    gallery(COURT,2,1.36,RED,4.1);gallery(5,6.7,1.3,'#d8c6a2',8.6);u({ink:PALE,kind:PLASTER},()=>k.solid(strip(se,0,L,.04,-.5),4.05,5.05));loose('#c9b393',PLASTER,()=>k.lid([se.at(0),se.at(L),se.at(L,-3.9),se.at(0,-3.9)].reverse(),4.1,[],true));loose('#b99a80',PAVING,()=>k.lid(strip(se,0,L,0,-3.9),4.2));loose(ROOF,TILES,()=>both(p3(se,-.1,8.4,.7),p3(se,L+.1,8.4,.7),p3(se,L+.1,9.7,-3.9),p3(se,-.1,9.7,-3.9)))
    for(let i=0;i<8;i++){if(i%3===1)hole(back,(i+.5)*e,COURT,1.1,2.3,{ink:'#5d4636'});if(i%2)hole(back,(i+.5)*e,4.2,1,2.1,{ink:'#5d4636'})}for(const v of [3,10.5,20])win(back,v,9.9,.6,.9)
    // Pointed windows of the great hall.
    const point=(v,y,w,h)=>[[v-w/2,y],[v+w/2,y],[v+w/2,y+h-w*.75],[v+w*.36,y+h-w*.32],[v,y+h],[v-w*.36,y+h-w*.32],[v-w/2,y+h-w*.75]],flat=(f,q,o)=>k.polygon(q.map(([a,b])=>p3(f,a,b,o)))
    for(const v of [2.8,7.3,11.8]){loose(RED,BRICK,()=>flat(ne,point(v,3.9,2.1,3.6),.07));loose(PALE,PLASTER,()=>flat(ne,point(v,3.9,1.5,3),.1));hole(ne,v,4,1.2,1.7,{o:.13,ink:'#3b4650'});loose('#5b4636',IRON,()=>{for(const d of [-.3,0,.3])block(ne,v+d-.02,v+d+.02,4,5.7,.16)})}
    hole(ne,7.3,COURT,1.4,2.8,{ink:'#3b4650',o:.05});loose('#7d4a38',WOOD,()=>{for(const s of [-1,1])block(ne,7.3+s*1.15-.4,7.3+s*1.15+.4,COURT+.05,2.1,.1)});for(const v of [2.4,7.3,12.2])win(ne,v,8.4,.5,.8)
    loose(RED,BRICK,()=>flat(sw,point(7.1,0,2.9,4.6),.08));loose(PALE,PLASTER,()=>flat(sw,point(7.1,0,2.1,3.9),.1));hole(sw,7.1,0,1.7,3.2,{round:true,o:.13,ink:'#7d6a52'});loose(RED,BRICK,()=>{for(let i=0;i<3;i++)block(sw,5.3-i*.1,8.9+i*.1,COURT-.1,0-i*.23,.5+i*.35)});for(const [v,y] of [[2.6,1.4],[11.6,1.5],[12.8,1.2],[4,6.4],[10.4,6.4]])win(sw,v,y,.7,1.3);loose(RED,BRICK,()=>block(sw,0,sw.long,5.4,5.7,.12))
    for(const [v,w] of [[3.1,2.3],[6,2.3],[11.6,1.9],[14,1.9],[16.3,1.5],[21.8,2.6]]){hole(nw,v,COURT,w,w>2?3.5:3,{round:true,ink:'#4a4038',o:.04});loose(PALE,PLASTER,()=>arch(nw,v,COURT,COURT+(w>2?3.5:3)-w/2,w/2,.16,.08,9))}for(const v of [4.5,12.7]){const [x,z]=nw.at(v,.1);loose(RED,BRICK,()=>k.cone(x,z,.25,.22,COURT,2.1,8))}hole(nw,8.6,COURT,.9,2.1,{ink:'#5d4636'});for(const v of [3,9.6,16,22.6]){win(nw,v,6.1,.9,1.6,{ink:'#3b4650'});loose(RED,BRICK,()=>block(nw,v-.7,v+.7,5.75,6.05,.25))}
    const [x,z]=P(2,-.6);loose(RED,BRICK,()=>{k.solid(arc(x,z,2.1,22.5,382.5,8),COURT-.1,COURT+.15);k.solid(arc(x,z,1.05,22.5,382.5,8),COURT,COURT+1.05)});loose('#2a2623',DARK,()=>k.lid(arc(x,z,.75,22.5,382.5,8),COURT+1.07));loose('#4b4a48',IRON,()=>{for(const a of [0,2.09,4.19])k.beam([x+Math.cos(a)*.8,COURT+1,z+Math.sin(a)*.8],[x,COURT+3,z],.05)});const [a,b]=P(8,3.4);loose(PALE,PLAIN,()=>{k.cone(a,b,.5,.35,COURT,COURT+.7,8);k.cone(a,b,.6,.95,COURT+.7,COURT+1.05,8)})
    for(const q of [[-11.8,-2.4],[-11.8,2.7]]){const [x,z]=P(...q);loose('#b1694a',PLAIN,()=>k.cone(x,z,.3,.42,COURT,COURT+.65,9));tree(x,z,{y:COURT+.5,h:2.1,ink:'#7c8560'})}
  })

  // The two loggias of the late 16th century on the valley side.
  const loggia=(ring,foot,floor,eave,open)=>{stone(()=>k.solid(ring,foot,floor));u({ink:WARM,kind:BRICK},()=>{for(const [i,f] of sides(ring).entries()){const n=open[i];if(!n){k.solid(strip(f,0,f.long,0,-.5),floor-.1,eave);continue}const [c,from,to]=n;k.solid(strip(f,from,to,0,-.45),floor-.1,floor+.85);if(from>0)k.solid(strip(f,0,from,0,-.45),floor-.1,eave);if(to<f.long)k.solid(strip(f,to,f.long,0,-.45),floor-.1,eave);for(let j=0;j<=c;j++){const v=Math.max(from+.32,Math.min(to-.32,from+(to-from)*j/c));k.solid(strip(f,v-.32,v+.32,0,-.62),floor+.8,eave)}}});loose(PALE,PLAIN,()=>{for(const [i,f] of sides(ring).entries())if(open[i])block(f,open[i][1],open[i][2],floor+.85,floor+.98,.07,-.5)});loose('#a98f7a',PAVING,()=>k.lid(grow(ring,-.4),floor+.05))}
  named(['Southern loggia','Südliche Loggia'],['In the late 16th century the fortress became a country seat. Two wings with covered terraces were built in front of the towers, open to the valley of the Parma.','Im späten 16. Jahrhundert wurde aus der Festung ein Landsitz. Vor die Türme kamen zwei Flügel mit gedeckten Terrassen, die sich zum Tal der Parma öffnen.'],()=>{
    const q=ringOf([[-23.6,33.9],[-4.9,30.7],[-5.6,18.6],[-24.4,18.6]]),b=sides(q);loggia(q,-1.4,5.4,8.9,[[6,0,b[0].long],[2,0,5.8],0,[2,9.6,b[3].long]]);u({ink:OLD,kind:RUBBLE},()=>k.solid(q,-14.6,-1.3,{out:4}));loose(OLD,PLAIN,()=>{for(const f of b)block(f,-.05,f.long+.05,-1.45,-1.15,.14)})
    roof([[-25.2,17.8],[-4.4,17.8],[-3.9,31.6],[-24.4,34.9]],8.85,2.7,false,true)
    for(const v of [2.8,9.4,15.6])bars(b[0],v,1.6,.95,1.7);for(const v of [4.5,10.4,17])hole(b[0],v,-.4,.6,.5);for(const v of [5.4,10.8])hole(b[3],v,6.4,.9,1.8);for(const v of [4.2,8.6,14.2])hole(b[3],v,.3,.7,1.4);hole(b[3],1.4,0,1,2.1,{ink:'#5d4636'});bars(b[1],4,1.4,.9,1.6)
  })
  named(['Eastern loggia','Östliche Loggia'],['The second belvedere, with a lower wing in front of it. From here the owners looked down on village, river and road to the Apennines.','Das zweite Belvedere mit einem niedrigeren Flügel davor. Von hier blickten die Herren auf Dorf, Fluss und Straße in den Apennin.'],()=>{
    const q=box(9,27.7,18.6,27.7),low=box(22.3,34.3,17.6,28.6),b=sides(q),c=sides(low);loggia(q,-2.2,4.9,8.4,[[6,0,b[0].long],[2,0,5.4],0,[1,0,3]]);u({ink:OLD,kind:RUBBLE},()=>{k.solid(q,-15,-2.1,{out:3});k.solid(low,-16.5,-2.3,{out:3.6})});stone(()=>k.solid(low,-2.4,3.2));loose(OLD,PLAIN,()=>{for(const f of [...b,...c])block(f,-.05,f.long+.05,-2.35,-2.05,.14)})
    roof([[8.3,17.8],[8.3,28.5],[28.5,28.5],[28.5,17.8]],8.3,2.8);roof([[22,16.8],[22,29.3],[35,29.3],[35,16.8]],3.15,1.9,false,true)
    for(const v of [2.4,7.6,12.2])bars(b[0],v,1.1,.95,1.7);for(const v of [5.6,11.6])hole(b[0],v,-1,.8,.4);for(const v of [3.8,8.6])bars(c[0],v,-.4,.9,1.5);for(const v of [2.4,5.4,8.2])bars(c[1],v,.2,.8,1);bars(c[1],5.4,-2,1,1.7)
  })

  named(['Bastion','Bastion'],['Three rings of walls surrounded the castle. This high platform with its leaning foot was built up on the slope to carry it.','Drei Mauerringe umgaben die Burg. Diese hohe Plattform mit ihrem schrägen Fuß wurde am Hang aufgeschüttet, um sie zu tragen.'],()=>{
    const road=a=>-5*Math.max(0,Math.min(1,(a+24)/35.6)),top=ringOf([[-30.6,-21.6],[-31.2,18.7],[30.6,18.7],[30.6,-19.2],[11.6,-19.2],[-22,-21.6]])
    u({ink:OLD,kind:RUBBLE},()=>{k.solid(top,-13,-.06,{holes:[box(-13,13,-7.3,11.2)]});k.solid(ringOf([[-31.3,-32.7],[-31.6,-21.5],[11.6,-19.2],[11.6,-27.8]]),-13,-5.2)})
    loose('#93a160',PLAIN,()=>k.lid(top,.0,[box(-13,13,-7.3,11.2)]));const path=ringOf([[-30,-21.4],[-30,10],[-17.4,3.6],[-17.4,-3.4],[-23.4,-6],[-23.4,-21.4]]);loose('#b8ab95',PAVING,()=>{k.lid(path,.05);for(let i=0;i<8;i++){const a=11.6-i*5.2,b=a-5.2,q=(e,v)=>p(e,v,road(e)+.02);both(q(a,-27.9-(11.6-a)*.115),q(b,-27.9-(11.6-b)*.115),q(b,-19.2-(11.6-b)*.066),q(a,-19.2-(11.6-a)*.066))}k.lid(ringOf([[-31.2,-32.5],[-31.4,-21.5],[-26,-21.4],[-26,-32]]),.04)})
    // Upright breast wall, a cord of stone, then the slope.
    const edge=[[12,-27.9],[-31.4,-32.8],[-31.8,-20.3],[-30.2,-20.2],[-31.3,18.7],[-23.9,18.7]];for(let i=1;i<edge.length;i++){const f=F(edge[i-1],edge[i]),L=f.long;u({ink:OLD,kind:RUBBLE},()=>{k.solid(strip(f,0,L,0,-.9),-6,.95);const o=i===3?0:3.3,q=(v,y,e)=>p3(f,v,y,e),a=i===1?0:i===3?0:i===4?0:-3.3,b=i===1||i===4?L+3.3:L;both(q(0,-3.2,.05),q(L,-3.2,.05),q(b,-13.5,o),q(a,-13.5,o))});loose('#b9ab92',PLAIN,()=>{block(f,0,L,-3.35,-3.05,.16);block(f,-.1,L+.1,.9,1.05,.1,-1)})}
    // Roofed walk on the wall above the village.
    const V=[[34.4,17.4],[34.4,-18.9]],f=F(...V);u({ink:OLD,kind:RUBBLE},()=>k.solid(ringOf([[30.5,17.6],[34.4,17.6],[34.4,-18.9],[30.5,-19.2]]),-17.5,-5));loose('#b9ab92',PLAIN,()=>block(f,0,f.long,-9.2,-8.95,.12));loose(ROOF,TILES,()=>both(p(35.1,17.6,-5.1),p(35.1,-19,-5.1),p(30.5,-19.2,-3.2),p(30.5,17.6,-3.2)));for(let i=0;i<7;i++)hole(f,3+i*5,-6.6,.6,.9)
    u({ink:'#5d7040',kind:LEAVES,loose:true},()=>k.solid(strip(F([29.4,14],[29.4,-17]),0,31,.5,-.7),-.1,1.2));both(p(30.55,17.6,-3.2),p(30.55,-19.2,-3.2),p(30.55,-19.2,0),p(30.55,17.6,0))
  })
  named(['Upper gate tower','Oberer Torturm'],['The way into the castle climbs through this tower and a long vaulted passage. Beside the arch are the slots for the beams of the drawbridge.','Der Weg in die Burg steigt durch diesen Turm und einen langen gewölbten Gang an. Neben dem Bogen sind die Schlitze für die Balken der Zugbrücke zu sehen.'],()=>{
    const R=ringOf([[30.5,-32.8],[41.6,-31.4],[40.4,-19],[29.6,-20.4]]);tower(R,-17,-3.9,-.7,2.6,{rise:2.3});for(const f of sides(R)){const [a,b]=f.n,ne=a*C-b*S>.8,sw=a*C-b*S<-.8;if(ne||sw){door(f,f.long/2,ne?-14.2:-12.6,3.2,5,'#231f1c');win(f,f.long/2,-6.4,.9,1.7)}if(ne)for(const d of [-2.4,0,2.4])hole(f,f.long/2+d,-5.6,.35,3.6)}
    const w=box(11.6,29.8,-27.8,-18.9),b=sides(w),h=box(26.2,30.6,-28,-18.6);stone(()=>{k.solid(w,-13.5,2.9);k.solid(h,-13.5,3)});loose(ROOF,TILES,()=>both(p(11.2,-28.6,2.75),p(26.4,-28.6,2.75),p(26.4,-18.8,4.4),p(11.2,-18.8,4.4)));stone(()=>both(p(11.6,-27.8,2.7),p(11.6,-18.9,2.7),p(11.6,-18.9,4.3)));roof([[25.7,-28.6],[31,-28.6],[31,-18],[25.7,-18]],3,1.6)
    for(let i=0;i<8;i++)win(b[2],4.4+i*1.72,.9,.85,1.35);win(b[3],2.2,-.2,.9,1.5);win(sides(h)[1],5,.6,.9,1.5);door(b[3],4.6,-5,2.9,4.1,'#231f1c')
  })
  named(['Outer wall','Äußere Mauer'],['The lowest ring follows the edge of the hill and once took in the village as well.','Der unterste Ring folgt der Hangkante und schloss einst auch das Dorf ein.'],()=>{
    const line=[[57.1,-35.1],[20.8,-45.4],[-35.7,-45.1],[-44.3,-37.7],[-44.8,-29.5],[-49.2,-25.9],[-50.7,5.7],[-53.5,16.9],[-49.4,30.9],[-29.7,46.4],[13.7,57.3],[50.4,34]];for(let i=1;i<line.length;i++){const f=F(line[i-1],line[i]),y=j=>j===0?-15:j===line.length-1?-19:-11.3;const n=y(i)===y(i-1)?1:5;for(let j=0;j<n;j++){const a=f.long*j/n,b=f.long*(j+1)/n,h=y(i-1)+(y(i)-y(i-1))*(j+.5)/n;u({ink:'#b8ab93',kind:RUBBLE},()=>{k.solid(strip(f,a,b,0,-1),h-9,h,{out:0})});loose('#c4b79f',PLAIN,()=>block(f,a,b,h-3.5,h-3.25,.12))}if(n===1)loose('#97a35f',PLAIN,()=>k.solid(strip(f,-.8,f.long+.8,-.9,-7),-18,-12.2))}
  })
  named(['Lower gate tower','Unterer Torturm'],['The road from the plain enters the village here. Long slots in the wall held the beams of a drawbridge for carts and a small one for people on foot.','Hier führt die Straße aus der Ebene ins Dorf. In langen Schlitzen lagen die Balken einer Zugbrücke für Wagen und einer kleinen für Fußgänger.'],()=>{
    const R=ringOf([[49,32.8],[55.3,41.6],[64.3,35.5],[58,26.7]]);stone(()=>k.solid(R,-27,-10.6));for(const f of sides(R)){for(let i=0;i<4;i++)win(f,(i+.5)*f.long/4,-12.7,.75,1.3);loose(PALE,PLAIN,()=>block(f,0,f.long,-23.9,-23.7,.1));const s=f.n[0]*S+f.n[1]*C;if(Math.abs(s)>.55&&f.long>9&&Math.abs(f.n[0]*C-f.n[1]*S)<.75){door(f,f.long/2,-22.6,3,4.8,'#231f1c');if(s>0)for(const d of [-1.9,0,1.9])hole(f,f.long/2+d,-17.4,.35,4);else win(f,f.long/2,-16,.9,1.8)}}
    const e=grow(R,.7),c=[0,1].map(i=>e.reduce((s,a)=>s+a[i]/4,0));loose(ROOF,TILES,()=>e.forEach((a,i)=>{const b=e[(i+1)%4];k.polygon([[a[0],-10.5,a[1]],[b[0],-10.5,b[1]],[c[0],-8.2,c[1]]])}));loose('#5d4a3c',WOOD,()=>k.solid(e,-10.64,-10.5))
  })

  // The old village between the walls.
  const house=(c,foot,eave,h,a,b,{n=0,ink=STONE,side=1}={})=>{const q=c.map(e=>P(...e)),r=area(q)<0?q:[...q].reverse(),g=[0,1].map(i=>c.reduce((s,e)=>s+e[i]/4,0)),w=c.map(e=>e.map((x,i)=>x+(x-g[i])/Math.max(1,Math.hypot(e[0]-g[0],e[1]-g[1]))*.6));stone(()=>k.solid(r,foot,eave),ink);roof(w,eave,h,a,b);if(n)for(const f of sides(r))if(f.long>6)for(let i=0;i<Math.round(f.long/4);i++){const v=(i+.5)*f.long/Math.round(f.long/4);hole(f,v,eave-2,.8,1.25);loose('#9c4f38',WOOD,()=>{for(const s of [-1,1])block(f,v+s*.62-.2,v+s*.62+.2,eave-2,eave-.75,.07)});if(i%2)hole(f,v,foot<-22?-16.2:eave-5.4,1,2,{ink:'#5d4636'})}}
  named(['Village of Torrechiara','Dorf Torrechiara'],['A row of stone houses leans on the wall below the castle. A second gate with a corbelled storey closes the street to the upper gate.','Eine Reihe Steinhäuser lehnt sich unterhalb der Burg an die Mauer. Ein zweites Tor mit einem Geschoss auf Konsolen schließt die Straße zum oberen Torturm.'],()=>{
    house([[53.1,-31.9],[57.4,-33.8],[62.6,-19.8],[57.1,-20.3]],-24,-8.6,1.5,false,false,{n:1});house([[56.6,-20.4],[62.8,-19.8],[65.4,3],[58.7,3.4]],-24,-9.4,1.7,false,true,{n:1});house([[58.7,3.6],[65.4,3],[67.2,15.9],[60,14]],-24,-10.4,1.5,false,true,{n:1})
    const [x,z]=P(58.4,14.4);stone(()=>k.solid(arc(x,z,3.6,0,360,18).slice(0,18),-24,-9.6));loose(ROOF,TILES,()=>k.cone(x,z,4.2,0,-9.6,-8,18));const g=ringOf([[57.1,-20.3],[45.3,-17],[46.1,-14.2],[56.8,-15.4]]);stone(()=>k.solid(g,-22,-7.8));roof([[56.9,-20.9],[56.9,-15],[45.4,-13.6],[44.8,-17.4]],-7.8,1,false,false);for(const f of sides(g))if(f.long>9){door(f,f.long/2,-16.2,3,4.6,'#231f1c');if(f.n[0]*S+f.n[1]*C>0)teeth(f,-11,-9.4,{ends:false,a:.6,b:f.long-.6,out:.35});hole(f,f.long/2,-9.6+.4,.8,1)}
    for(const [a,b,c,d] of [[[60.6,16.9],[52.7,30.2],-12.6,1.2],[[63.2,33.5],[97.5,15.4],-15,2],[[34.6,-19],[45.6,-16.6],-9,1.4]]){const f=F(a,b);u({ink:'#b8ab93',kind:RUBBLE},()=>k.solid(strip(f,0,f.long,d/2,-d/2),-26,c))}
  })
  named(['Church of Saint Lawrence','Kirche San Lorenzo'],['The village church stands on the small square in front of the gate, a plain stone gable with a bell tower at its side.','Die Dorfkirche steht am kleinen Platz vor dem Tor, ein schlichter Steingiebel mit einem Glockenturm an der Seite.'],()=>{
    house([[71.9,19.4],[82.4,17.6],[79.8,-3.6],[70,-2.6]],-20,-8.8,2.8,false,true);const f=F([71.9,19.4],[82.4,17.6]),c=f.long/2;door(f,c,-16.2,1.5,3,'#4d3a2e');loose(PALE,PLAIN,()=>{block(f,c-1.2,c-.75,-16.2,-13.2,.14);block(f,c+.75,c+1.2,-16.2,-13.2,.14);block(f,c-1.4,c+1.4,-13.2,-12.7,.25);arch(f,c,-11.6,-11.6,1,.3,.12,10);block(f,c-1.1,c+1.1,-12.3,-11.7,.1)})
    const B=box(70.7,74.1,11.6,15);stone(()=>k.solid(B,-20,-2.6));for(const q of sides(B)){win(q,1.7,-5.8,1.4,2.3);loose(PALE,PLAIN,()=>block(q,0,3.4,-6.6,-6.4,.1))}roof([[70.2,11.1],[70.2,15.5],[74.6,15.5],[74.6,11.1]],-2.6,1)
  })
  town(TOWN,{near:260,base:(x,z)=>ground(x,z)+.2,walls:['#d6c3a0','#cdb896','#dccbb0','#d8b795'],tiles:'#b58a6c'})

  // Paving, woods on the slopes, vines and people.
  loose('#b3a78f',PAVING,()=>{k.lid(ringOf([[57,-14],[57,-30],[42,-31],[41,-19],[45,-14]]),(x,z)=>ground(x,z)+.12);k.lid(ringOf([[56.4,-14.8],[46,-13.6],[36,-12],[36,14],[48,30],[53,26],[59,12]]),(x,z)=>ground(x,z)+.12);k.lid(ringOf([[68,17],[63,31],[84,20],[90,4],[84,-2],[83,16]]),(x,z)=>ground(x,z)+.12)})
  const way=(pts,w,ink)=>loose(ink,PAVING,()=>{for(let i=1;i<pts.length;i++){const f=face(pts[i-1],pts[i]),n=Math.max(1,Math.ceil(f.long/6));for(let j=0;j<n;j++){const q=(t,s)=>{const [x,z]=f.at(t*f.long,s*w);return [x,ground(x,z)+.16,z]};both(q(j/n,-1),q((j+1)/n,-1),q((j+1)/n,1),q(j/n,1))}}})
  way([[201,-204],[170,-152],[126,-78],[79,2],[66,30],[60,37]],2.4,'#9d978b');way([[60,37],[18,60],[0,64],[-21,63],[-54,49],[-70,39],[-88,70],[-107,100]],1.4,'#c4b594')
  const WOOD_=['#5d7a41','#6b8748','#527038','#789150'];for(let i=0;i<1700;i++){const a=roll()*6.283,r=50+Math.pow(roll(),1.3)*110,[u0,v0]=[Math.cos(a)*r,Math.sin(a)*r],[x,z]=P(u0,v0),o=apart(OUT,u0,v0),t=apart(TOWNSHIP,u0,v0);if(within(OUT,u0,v0)||within(TOWNSHIP,u0,v0)||o<3.5||t<4||(u0>30&&(roll()<.72||v0>0&&o<16))||v0>40&&o>38&&roll()<.8)continue;tree(x,z,{h:7+roll()*6,kind:'crown',ink:WOOD_[Math.floor(roll()*4)]})}
  for(const [a,b,h] of [[-42,22,3],[-36,32,3.4],[-38,-2,3],[42,40,5],[38,46,5.5],[45,26,4]]){const [x,z]=P(a,b);tree(x,z,{h})}
  loose('#7d8f4c',LEAVES,()=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){const a=-250+i*4.4,b=-140+j*22,q=[a,b],e=[a+3,b+20];k.beam([q[0],ground(...q)+.7,q[1]],[e[0],ground(...e)+.7,e[1]],.7,1.1)}})
  for(let i=0;i<70;i++){const a=roll()*6.283,r=170+roll()*170,x=Math.sin(a)*r,z=-Math.cos(a)*r;tree(x,z,{h:5+roll()*5,kind:'crown'})}
  for(const [a,b,y] of [[-24,-2,.05],[-25.5,2,.05],[-22,8,.02],[-28,14,.02],[5,-3,COURT],[-6,2,COURT],[-4,1,COURT],[9,5.4,COURT],[-1,-29,-3.4],[16,25,5.7]]){const [x,z]=P(a,b);person(x,z,roll()*360,{y})}for(const q of [[50,5],[52,8],[47,-6],[72,26],[75,24]]){const [x,z]=P(...q);person(x,z)}
}

export const castle={
  id:'torrechiara',name:['Torrechiara Castle','Burg Torrechiara'],place:['Langhirano, Italy','Langhirano, Italien'],spot:[10.27369,44.65539],zero:278,dem:'torrechiara',usual:2026,seed:62,reach:340,
  soil:{uGrass:'#8fa356',uDry:'#b9b06f',uSoil:'#bfa67c',uRock:'#b3a68f',uTree:'#6d8548'},sun:[215,44],air:['#5f97d6','#e6e6da'],haze:.0001,
  stages:[[2026,['Today','Heute'],['The castle as it stands, with the loggias of the 16th century.','Die Burg, wie sie heute steht, mit den Loggien des 16. Jahrhunderts.']]],
  home:[[4,2,6],252,17,140],cover:[[4,4,4],246,12,118],mini:{view:[[4,3,4],240,30,150],foot:-13},
  sights:[
    [['Main door','Haupttor'],[-10,5,12],226,8,38],[['Court of Honour','Ehrenhof'],[5,2,1],236,9,15],[['From the valley','Vom Tal'],[8,0,14],150,-1,130],[['From the village','Vom Dorf'],[14,2,-6],62,5,120],[['Loggias','Loggien'],[16,3,24],128,12,60],[['Upper gate','Oberer Torturm'],[22,-4,-34],20,16,62],[['Bastion','Bastion'],[-30,-3,-8],290,10,75],[['From above','Von oben'],[4,2,4],232,58,125]
  ],
  cuts:[],
  story:[['Pier Maria Rossi, count and captain in the service of Milan, had the castle built from 1448 to 1460. It watched the point where the river Parma leaves the mountains.','Pier Maria Rossi, Graf und Feldhauptmann im Dienst Mailands, ließ die Burg von 1448 bis 1460 bauen. Sie bewachte die Stelle, an der die Parma aus den Bergen tritt.'],['It was also a home for him and his love Bianca Pellegrini. The paintings of the Golden Chamber tell their story.','Sie war auch ein Heim für ihn und seine Geliebte Bianca Pellegrini. Die Malereien der Goldenen Kammer erzählen ihre Geschichte.'],['Around 1600 the fortress was turned into a country house with loggias and painted halls. In the 1980s the film Ladyhawke was partly made here.','Um 1600 wurde aus der Festung ein Landsitz mit Loggien und ausgemalten Sälen. In den 1980er Jahren entstand hier ein Teil des Films Der Tag des Falken.']],
  themes:[['ã',['Castles and palaces','Burgen und Schlösser']],['5',['The Renaissance','Die Renaissance']]],
  about:['Court, bastion, outer wall and village come from the map. The map shows the castle as one block, so the places and heights of the towers were worked out from five photographs and may be a metre or two off. Façades, loggias and court follow photographs from all sides. The covered passage at the upper gate, the village houses and the lower ground are simplified.','Hof, Bastion, äußere Mauer und Dorf stammen aus der Karte. Dort ist die Burg ein einziger Block, daher sind Lage und Höhe der Türme aus fünf Fotografien errechnet und können um ein bis zwei Meter abweichen. Fassaden, Loggien und Hof folgen Fotografien von allen Seiten. Der gedeckte Gang am oberen Tor, die Häuser des Dorfes und das Gelände darunter sind vereinfacht.'],
  sources:[['Ministero della cultura: Castello di Torrechiara','https://cultura.gov.it/luogo/castello-di-torrechiara'],['Regione Emilia-Romagna: Castello di Torrechiara','https://bbcc.regione.emilia-romagna.it/samira/api/print/card/26888'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
