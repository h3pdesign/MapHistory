import {area,arc,BRICK,CLOTH,DARK,EARTH,grow,IRON,PAVING,PLAIN,ASHLAR,RUBBLE,TILES,WOOD,within} from './kit.js'
import {face,mason} from './facade.js'
import {apart,fort,moved} from './fort.js'
import {props} from './props.js'
import {chance} from './ruin.js'
import {southern} from './southern.js'

// The fortress of Lucera. Walls, towers, ditch and dug-out foundations from OpenStreetMap (ODbL); heights and masonry by hand after
// photographs. Level 0 is the foot of the Tower of the Lioness.
// The wall against the clock from the palace: by turns the points of a stretch of wall and those of the tower that follows it.
const WEST=[[[93.3,-97.1],[77.9,-112.3]],[[80.2,-117.2],[75.3,-119.4]],[[73.6,-115.7],[43,-130.2]],[[44.5,-133.6],[39.5,-136.1]],[[37.7,-132.7],[7.4,-147.2]],[[8.9,-151.2],[3.6,-153.9],[-1.4,-151]],[[.6,-147.8],[-57.7,-114]],[[-60.4,-117.4],[-65.2,-113.9]],
  [[-63.1,-110],[-87.5,-91.7]],[[-89.8,-94.6],[-94.5,-91]],[[-92.2,-87.6],[-104.7,-58.5]],[[-108.3,-59.8],[-110.4,-54.7]],[[-106.7,-53.2],[-119.1,-23.8]],[[-123,-25.4],[-125.1,-20.5]],[[-121.1,-18.9],[-122.8,-14.6],[-138.8,8.7]],[[-142.3,6.3],[-145.3,10.7]],
  [[-142.1,12.9],[-162,41.2]],[[-164.9,39.4],[-168,44.2],[-165.8,48.5]],[[-161.8,46.3],[-148.1,71.3]],[[-151.6,73.2],[-149.3,78.1]],[[-145.5,76.3],[-117,85.9]],[[-117,89.4],[-111.7,89.3]],[[-111.8,85.7],[-79.9,84.7]],[[-79.7,89.1],[-74,88.9]],
  [[-74.2,84.8],[-42.7,83.4]],[[-43.4,86.7],[-38,87.8]],[[-37.3,84.5],[-5.3,90]],[[-6,94.2],[-.6,95.1]],[[.2,90.9],[54,99.9]]]
const EAST=[[[57,99.6],[60,93.4]],[[66.5,91]],[[64.4,85.7],[72.4,69.2]],[[77.9,66.8],[76.8,61.6]],[[75.8,62.2],[85.6,44.4]],[[90.5,42.1],[89.3,37]],[[88.4,37.4],[97.6,19.9]],[[102.6,17.9],[101.8,12.5]],[[100.9,13],[111.6,-6.7]],[[113.5,-10.2],[110.1,-10.1]],
  [[104.5,-13.4],[116.6,-27.1]],[[122.1,-27.2],[122.4,-33.3]],[[122.4,-33.3],[135.5,-46.6]],[[141.6,-46.6],[141.6,-52.5]],[[141.6,-52.5],[151.4,-61.2]]]
const PALACE=[[99.6,-103.6],[65.2,-68.2],[100.9,-33.8],[135.3,-69.2]],RING=[...WEST.flat(),...arc(54.5,106.2,6.3,300,60,9).map(p=>p),...EAST.flat(),[158.4,-60.6],[158,-64.4],[154.5,-66],[134.6,-68.4],PALACE[0]]
// The edge of the ditch towards the town.
const EDGE=[[48.5,120.7],[57,122.4],[61.2,118.1],[66.4,113.8],[68.9,107.4],[68.9,104],[66.8,96.6],[71.3,93],[69.5,86.7],[76.4,72.4],[81.8,68.8],[81.2,61.8],[88.6,47.2],[94.8,44.4],[93.9,37.4],[100.3,23.6],[107.5,19.4],[106.8,13.2],[113.9,-1],[117.8,-3.1],[122.2,-1.1],[125.5,-7.6],[134.3,-28.2],[129.7,-30.7],[139.3,-41],[145.6,-43],[146.8,-48.6],[150.4,-52.4],[159.4,-55],[164.1,-60.7],[162,-67.2],[153.5,-73.3]]
const TERRACE=[...EDGE,[100,-70],[0,0],[40,100]],TOWN='7 -111 401 -7 -4 -3 6 7 4;0 -207 356 5 2 10 -19 -25 -12 -7 15 4 2 -1 2 7 4 2 -3 7 4;1 -216 325 -13 -6 -3 7 13 5;8 -329 272 2 -3 -12 -9 -4 6 10 7 2 -2;9 -305 289 5 2 3 -7 -10 -4 -2 5 5 2;2 -262 311 4 3 6 -11 -22 -12 -14 24 13 7 11 -20 5 3;2 -258 314 4 2 2 -3 5 3 1 -3 -4 -3 2 -4 -4 -2;7 -303 247 6 -10 -6 -4 -6 10;7 241 -81 4 1 2 -7 -5 -6 -2 7 2 0;7 241 -60 3 -12 -7 -2 -3 12;7 227 -96 5 -13 -7 -3 -11 28 12 5 5 -15;7 273 -11 9 12 2 -1 -9 -14 -12 8 1 5 2 -2 0 -3;6 282 -12 6 7 9 -6 -7 -9;5 303 -15 5 9 10 -5 -6 -10 -3 2 -2 -3 -6 1 4 5;8 282 24 25 -16 -8 -12 -24 17;5 263 14 19 -13 -9 -12 -7 5 0 3 -5 4;7 243 33 7 -4 -3 -5 -7 4;7 264 22 1 10 7 -1 -1 -10;7 331 33 1 -2 -25 -9 -1 2;7 315 15 1 3 17 5 -1 2 15 5 15 -40 -6 -2 -4 5 -2 -2 -2 4 -2 -1 -2 4 -3 -1 -1 4 -3 -1 -1 3 -3 -1 -1 5 6 2 -1 3 -9 -3 -1 2 -3 -1 -1 3 -3 -1 -1 2;10 385 -11 -10 -5 -18 50 25 7 3 -13 -8 -3 -2 6 -4 -3 1 -8 14 3 -1 -13 -3 -1 3 -8 -4 -2;7 424 0 -1 -9 -3 0 1 14;8 424 -9 -4 -18 -14 2 -3 1 2 10 -12 3 2 14 6 -1 1 6 18 -1 0 -16;7 332 -9 5 -3 -6 -10 -9 6 5 9 4 -3;12 379 171 4 -20 -23 -8 -7 16 -19 -7 -5 14 50 17 4 -10;7 350 152 4 -11 -14 -5 -4 11;6 328 157 8 -23 -11 -4 -8 23;8 364 114 3 -7 15 5 3 -8 -14 -8 1 -4 -33 -12 -4 13 16 5 -1 4 4 2 -2 3 -9 -6 -2 6 -9 -4 -5 12 58 22 5 -13;6 419 29 6 2 2 -8 -29 -8 -10 37 20 7;7 382 85 3 -11 -16 -6 2 -6 12 5 3 -15 -32 -12 -13 35 24 9 1 -3;9 319 53 -10 -4 2 -4 -5 -2 -6 16 32 12 13 -35 -39 -12 -5 13 21 8;6 292 41 -5 -8 -12 8 3 4 -3 1 2 3 4 1;7 258 50 3 -2 1 -3 -4 -4 -2 1 -2 4;5 331 76 -54 -20 -2 6 3 1 -6 12 -3 -1 -20 12 66 24 3 -1;8 228 95 -24 -9 -6 16 24 9;7 189 105 -4 10 3 1 -2 4 2 2 26 10 6 -15;4 229 114 52 19 6 -17 -52 -18;6 313 157 10 -28 -11 -3 -10 27;3 295 156 13 -32 -12 -4 -12 33;7 234 126 1 -3 -8 -3 -6 16 8 3 2 -4 16 6 1 -2 16 5 1 -4 5 2 -2 4 -2 -1 -2 4 10 3 5 -14 -36 -12 -1 3;7 313 292 -18 -7 -7 11 28 10 15 -25 -34 -13 -6 11 24 9;7 277 299 4 -5 -3 -2 -1 1 -13 -9 -10 14 14 11 8 -11;7 277 315 6 -8 -9 -6 -6 8;7 44 411 -2 6 9 3 2 -9'
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t
export function land(x,z,natural){
  const west=clamp((55-x)/140),d=apart(RING,x,z)
  const home=within(PALACE,x,z),deep=home?apart(PALACE,x,z):d,e=apart(EDGE,x,z,false)
  if(home||within(RING,x,z)){const out=x>56?0:4.2*west+(z<-66?1.6*(1-west):0),lower=home&&x+z<30&&x-z<166;return lower?4:mix(out-.3,4+4*west+(home?0:.5*Math.sin(x*.07+z*.05)*clamp(d/14)*west),clamp((deep-2.6)/(Math.hypot(x-106,z+15)<16?11:3)))}
  if(within(TERRACE,x,z)&&x>45)return e<2.4?-7:z<-40?1.2*clamp((e-3)/5):0
  const near=4.2*west+(z<-66?1.6*(1-west):0)-Math.max(0,d-7)*.42,slope=mix(near,natural,clamp((d-8)/60)),out=Math.min(natural,.4+Math.max(0,e-25)*.05),ditch=mix(-8,out,clamp((e-11)/14))
  return mix(slope,ditch,clamp((d-e)/4))
}

export function build(k,ground){
  const {person,tree}=props(k,ground),{pine,town}=southern(k,ground),{hole}=fort(k,ground),{roll}=k,u=k.using
  const BRICKS='#dcb58d',WORN='#dcc3a0',PALE='#e2d8c3',LIME='#d8cdb6',RUBBLES='#c4b08e',WALK='#a58f70',STEEL='#4a3630',m=mason(k,{stone:PALE,trim:PALE,roof:BRICKS,metal:STEEL}),{block,arch,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),wall=(ink,kind,draw)=>u({ink,kind},draw),turn=r=>area(r)<0?r:[...r].reverse(),both=(...q)=>{k.quad(...q);k.quad(...q.reverse())}
  const R=(f,a,b,c,d)=>turn([f.at(a,c),f.at(b,c),f.at(b,d),f.at(a,d)]),plane=(f,v,y,o)=>{const [x,z]=f.at(v,o);return [x,y,z]},sheet=(f,a,b,y0,y1,o=.03)=>k.quad(plane(f,a,y0,o),plane(f,b,y0,o),plane(f,b,y1,o),plane(f,a,y1,o))
  /** Level of the top of the wall at a place. */
  const crown=(x,z)=>x>56&&z>93?mix(10.4,13,clamp((99.6-z)/6)):x>56&&z>-75?13:11.4+3.2*clamp((40-x)/140)
  /** An arrow slit with a stone above and below. */
  const slit=(f,v,y,h=2.2)=>{loose(LIME,PLAIN,()=>{sheet(f,v-.45,v+.45,y+h-.05,y+h+.4);sheet(f,v-.45,v+.45,y-.4,y+.05)});loose('#2b2723',DARK,()=>sheet(f,v-.07,v+.07,y,y+h,.04))}
  /** A stretch of wall with a broken breastwork, a sunken walk and a lower part of rubble. gap: from, to along the wall. */
  const stretch=(a,b,gap)=>{
    const f=face(a,b),n=Math.max(1,Math.round(f.long/1.7)),s=f.long/n,T=2.1,foot=v=>Math.min(ground(...f.at(v,.6)),ground(...f.at(v,-T-.6)))-1.6
    for(let i=0;i<n;i++){const v=i*s,w=v+s,c=v+s/2;if(gap&&c>gap[0]&&c<gap[1])continue
      const p=f.at(c),y=crown(...p),r=chance(p[0],p[1]),q=chance(p[1],p[0],3)
      const single=gap||(a[0]>56&&a[1]>95);if(i%4===0||single){const l=single?1:Math.min(4,n-i),t=Math.min(crown(...f.at(v)),crown(...f.at(v+l*s)));wall(BRICKS,BRICK,()=>k.solid(R(f,v,v+l*s,0,-T),Math.min(foot(c),foot(v+l*s-.5)),t-1.1,{top:[WALK,PAVING]}))}
      wall(BRICKS,BRICK,()=>{k.solid(R(f,v,w,0,-.6),y-1.4,y+.18*r-(r<-.8?.8:0));k.solid(R(f,v,w,-T+.5,-T),y-1.4,y-.45+.16*q)})
      loose(RUBBLES,RUBBLE,()=>sheet(f,v,w,foot(c),ground(...f.at(c,.6))+3.1+1.1*q+.5*r))
      const g=ground(...f.at(c,-T-.5));loose(WORN,RUBBLE,()=>k.quad(plane(f,w,g-1.5,-T-.03),plane(f,v,g-1.5,-T-.03),plane(f,v,g+2+.8*r,-T-.03),plane(f,w,g+2+.8*r,-T-.03)))
      if(i%2)loose('#4a3a2c',DARK,()=>{for(const h of [2.4,4.7,7])if(y-1.4>g+h){const e=.1;k.quad(plane(f,c+e,g+h,-T-.05),plane(f,c-e,g+h,-T-.05),plane(f,c-e,g+h+.22,-T-.05),plane(f,c+e,g+h+.22,-T-.05));const o=ground(...f.at(c,1))+h+1;sheet(f,c-.1,c+.1,o,o+.22,.05)}})
    }
    for(let v=9;v<f.long-5;v+=11)if(!gap||v<gap[0]-2||v>gap[1]+2)slit(f,v,ground(...f.at(v,1))+3.6,1.8)
    return f
  }
  /** A tower in front of the wall between a and b: pale corners, slits, a broken top. up: how far it stands above the wall. */
  const tower=(a,pts,b,up,i)=>{
    const front=[a,...pts,b],c=face(a,b),ring=turn([...front,c.at(c.long,-2.2),c.at(0,-2.2)]),mid=c.at(c.long/2),y=crown(...mid),top=y+up,foot=Math.min(...front.map(p=>ground(...p)))-2.5
    wall(BRICKS,BRICK,()=>k.solid(ring,foot,top-1,{top:[WALK,PAVING]}))
    for(let j=1;j<front.length;j++){const f=face(front[j-1],front[j]),L=f.long,n=Math.max(2,Math.round(L/1.2)),g=ground(...f.at(L/2,1));if(L<.1)continue
      wall(BRICKS,BRICK,()=>{for(let q=0;q<n;q++){const p=f.at((q+.5)*L/n),r=chance(p[0],p[1],i);k.solid(R(f,q*L/n,(q+1)*L/n,0,-.7),top-1.05,top-.35+.5*r-(q%3===1?.45:0))}})
      loose(RUBBLES,RUBBLE,()=>sheet(f,.02,L-.02,foot,g+3.4+chance(j,i)));if(L>3.6){slit(f,L/2,g+2.4,2.3);slit(f,L/2,top-4,2)}
      loose(PALE,PLAIN,()=>{for(let h=g-.6,q=0;h<top-1.1;h+=.62,q++){const w=q%2?.5:1;if(j>1&&chance(q,i,j)>-.7)sheet(f,0,w,h,h+.56,.045);if(j<front.length-1&&chance(q,j,i)>-.7)sheet(f,L-1.5+w,L,h,h+.56,.045)}})
    }
    // A doorway led from the ward into the tower.
    const back=face(c.at(c.long,-2.1),c.at(0,-2.1)),g=ground(...back.at(c.long/2,1));hole(back,c.long/2,g-.1,1.25,2.3,{round:true,o:.07})
    if(up>1.8)wall(BRICKS,BRICK,()=>{for(const [v,w] of [[.1,c.long/2-.6],[c.long/2+.6,c.long-.1]])k.solid(R(c,v,w,-1.3,-2.2),top-1.05,top+.9);for(let i=0;i<4;i++)k.solid(R(c,.1+i*(c.long-.2)/4,.1+(i+1)*(c.long-.2)/4,-1.3,-2.2),top+.85,top+1.3+.35*chance(i,c.long))})
  }
  const line=(L,ups,gaps={})=>L.forEach((p,i)=>{if(i%2){tower(L[i-1].at(-1),p,L[i+1][0],ups[(i-1)/2]??.8,i);return}for(let j=1;j<p.length;j++)stretch(p[j-1],p[j],gaps[i])})

  named(['Walls of Charles of Anjou','Mauern Karls von Anjou'],['Charles I of Anjou enclosed the whole hilltop between 1269 and 1283. The wall is about 900 metres long. Many towers have lost their upper parts.','Karl I. von Anjou ließ von 1269 bis 1283 die ganze Kuppe ummauern. Die Mauer ist rund 900 Meter lang. Viele Türme haben ihre oberen Teile verloren.'],()=>{
    line(WEST,[.3,2.4,.6,1.2,2.2,.2,2.6,.5,1.4,.3,2.2,.4,.9,1.3]);stretch([151.1,-63.4],[134.6,-68.2])
  })
  named(['Wall towards the town','Mauer zur Stadt'],['On the only side without a steep slope the wall is highest. A deep ditch lies in front, and pointed towers stand close together.','Auf der einzigen Seite ohne steilen Hang ist die Mauer am höchsten. Davor liegt ein tiefer Graben, und spitze Türme stehen dicht beieinander.'],()=>line(EAST,[1.9,1.4,1.5,1.2,.8,1.6,1.4],{10:[4.2,8.2]}))
  named(['Main gate','Haupttor'],['The gate lies in a corner of the wall, so that defenders could reach attackers from the side. A bridge crosses the ditch today.','Das Tor liegt in einem Winkel der Mauer, damit Verteidiger Angreifer von der Seite treffen konnten. Heute führt eine Brücke über den Graben.'],()=>{
    const f=face([104.5,-13.4],[116.6,-27.1]),n=Math.max(1,Math.round(f.long/1.7)),s=f.long/n,cs=[];for(let i=0;i<n;i++){const c=(i+.5)*s;if(c>4.2&&c<8.2)cs.push(i)}
    const v0=cs[0]*s,v1=(cs.at(-1)+1)*s,c=(v0+v1)/2,w=1.45,base=ground(...f.at(c,1.5)),N=10;wall(BRICKS,BRICK,()=>{k.solid(R(f,v0,c-w,0,-2.1),-3,13);k.solid(R(f,c+w,v1,0,-2.1),-3,13);for(let i=0;i<N;i++){const t=Math.abs((i+.5)/N*2-1),h=base+2.6+Math.sqrt(4*w*w-(w+t*w)**2);k.solid(R(f,c-w+i*2*w/N,c-w+(i+1)*2*w/N,0,-2.1),h,13)}})
    loose(PALE,PLAIN,()=>{for(const e of [f,face(f.at(f.long,-2.1),f.at(0,-2.1))]){const C=e===f?c:f.long-c,g=ground(...e.at(C,1));block(e,C-w-.5,C-w,g-.3,base+2.6,.12);block(e,C+w,C+w+.5,g-.3,base+2.6,.12);const p=(t,r)=>{const a=w+t*w;return Math.sqrt(Math.max(0,(2*w+r)**2-a*a))};for(const q of [-1,1])for(let i=0;i<7;i++){const a=i/7,b=(i+1)/7,P=(t,r)=>{const lim=Math.PI/3*(1-t),x=-w+(2*w+r)*Math.cos(lim);return plane(e,C+q*x,base+2.6+(2*w+r)*Math.sin(lim),.1)};both(P(a,0),P(a,.5),P(b,.5),P(b,0))}}})
  })
  named(['Tower of the Lioness','Turm der Löwin'],['Also called the Tower of the Queen, 25 metres high. Rough blocks cover the lower part, smooth stone the upper part. Defenders could drop stones through the holes between the brackets.','Auch Turm der Königin genannt, 25 Meter hoch. Unten ist er mit rauen Buckelquadern verkleidet, oben mit glattem Stein. Durch die Öffnungen zwischen den Konsolen konnten Verteidiger Steine werfen.'],()=>{
    const X=54.5,Z=106.2,r=6.3,out=(a,b,c,d)=>k.quad(b,a,d,c),at=(a,q,y)=>[X+Math.sin(a)*q,y,Z-Math.cos(a)*q],D=Math.PI/180
    wall(PALE,ASHLAR,()=>{k.cone(X,Z,r+.16,r+.04,-2.5,11,40);k.solid(turn(arc(X,Z,r)),10.9,20.6,{top:[WALK,PAVING]});k.solid(turn(arc(X,Z,r)),20.55,22.7,{holes:[turn(arc(X,Z,r-.8))]})})
    loose('#cfc3aa',PLAIN,()=>{for(let i=0;i<20;i++){const y=-.3+i*.56,q=r+.16-.012*(y+2.5)*.8;for(let j=0;j<36;j++){const a=(j+(i%2)/2+.04)*10*D,b=a+9.1*D,h=.47,o=.13+.07*roll(),A=at(a,q,y),B=at(b,q,y),C=at(b,q,y+h),E=at(a,q,y+h),F=[at(a+.9*D,q+o,y+.09),at(b-.9*D,q+o,y+.09),at(b-.9*D,q+o,y+h-.09),at(a+.9*D,q+o,y+h-.09)];out(...F);const O=[A,B,C,E];O.forEach((p,n)=>out(p,O[(n+1)%4],F[(n+1)%4],F[n]))}}})
    const slab=(a,b,q0,q1,y0,y1)=>{const n=Math.max(1,Math.round((b-a)/(8*D))),o=[],i=[];for(let j=0;j<=n;j++){const t=a+(b-a)*j/n;o.push(at(t,q1,0));i.unshift(at(t,q0,0))}k.solid(turn([...o,...i].map(p=>[p[0],p[2]])),y0,y1)}
    wall(LIME,PLAIN,()=>{for(let i=0;i<28;i++){const a=(i+.5)/28*360*D,w=2.6*D;for(const [o,y] of [[.32,19.5],[.58,19.87],[.86,20.24]])slab(a-w,a+w,r-.1,r+o,y,y+.38)}})
    loose('#2b2723',DARK,()=>{for(let i=0;i<28;i++){const a=(i+.5)/28*360*D,w=2.3*D;out(at(a-w,r+.04,20.62),at(a+w,r+.04,20.62),at(a+w,r+.04,21.05),at(a-w,r+.04,21.05))}})
    wall(PALE,ASHLAR,()=>{for(let i=0;i<8;i++){const a=(i*45+20)*D;slab(a-15*D,a+14*D,r-.75,r,22.6,23.1+.12*chance(i,1));slab(a-11*D,a+11*D,r-.75,r,23,23.6);slab(a-7.4*D,a+7.4*D,r-.75,r,23.5,24.75);slab(a-8*D,a+8*D,r-.85,r+.1,24.7,25)}})
    // Windows, slits and the door from the walk on the wall.
    loose('#2b2723',DARK,()=>{const open=(a,y,w,h)=>{const s=w/2/r;a*=D;out(at(a-s,r+.05,y),at(a+s,r+.05,y),at(a+s,r+.05,y+h),at(a-s,r+.05,y+h))};open(172,16.8,.55,1.5);open(275,16.6,1,1.9);open(22,10.7,1.1,2.1);for(const a of [98,225,150])open(a,7.6,.14,4.8)})
    loose('#6c5b48',WOOD,()=>{const f=face([57.9,95],[56.2,99.2]);k.solid(R(f,0,f.long+.6,.7,-.7),10.5,10.62)});loose(STEEL,IRON,()=>{for(const s of [-1,1])for(const y of [11.2,11.75]){const f=face([57.9,95],[56.2,99.2]);k.beam(plane(f,0,y,s*.7),plane(f,f.long+.5,y,s*.7),.05)}})
  })
  named(['Tower of the Lion','Turm des Löwen'],['The smaller of the two round corner towers, also called the Tower of the King. It is plain and rises from a sloping foot above the ditch.','Der kleinere der beiden runden Ecktürme, auch Turm des Königs genannt. Er ist schlicht und steigt über dem Graben aus einem schrägen Fuß auf.'],()=>{
    const X=154.8,Z=-62.1,r=3.95,D=Math.PI/180,out=(a,b,c,d)=>k.quad(b,a,d,c),at=(a,q,y)=>[X+Math.sin(a*D)*q,y,Z-Math.cos(a*D)*q];wall(LIME,ASHLAR,()=>{k.solid(turn(arc(X,Z,r,0,360,32)),-3,14.6,{top:[WALK,PAVING]});k.solid(turn(arc(X,Z,r,0,360,32)),14.55,15.8,{holes:[turn(arc(X,Z,r-.7,0,360,32))]})})
    loose('#2b2723',DARK,()=>{const open=(a,y,w,h)=>{const s=w/2/r/D;out(at(a-s,r+.04,y),at(a+s,r+.04,y),at(a+s,r+.04,y+h),at(a-s,r+.04,y+h))};for(let a=0;a<360;a+=30)open(a+8,13.6,.3,.36);for(const [a,y,w,h] of [[60,8.4,.13,3.8],[92,7.9,.28,.75],[150,8.4,.13,3.8],[20,8.4,.13,3.8]])open(a,y,w,h)})
  })
  named(['Ditch and foot wall','Graben und Stützmauer'],['The ditch cuts the castle hill off from the town. A sloping wall holds its edge on the castle side.','Der Graben trennt den Burghügel von der Stadt. Auf der Burgseite stützt eine schräge Mauer seinen Rand.'],()=>{
    const low=moved(EDGE,1.7),back=moved(EDGE,-3.3);for(let i=1;i<EDGE.length;i++){const q=(p,y)=>[p[0],y,p[1]],a=EDGE[i-1],b=EDGE[i],y=p=>p[1]<-40?1:.1;wall('#c2b498',RUBBLE,()=>{both(q(low[i-1],-10.5),q(low[i],-10.5),q(b,y(b)),q(a,y(a)))});loose('#a99f78',EARTH,()=>{const l=[q(a,y(a)),q(b,y(b)),q(back[i],y(b)+.04),q(back[i-1],y(a)+.04)];both(...l);both(l[3],l[2],[l[2][0],-8,l[2][2]],[l[3][0],-8,l[3][2]])})}
    for(const [i,s] of [[0,1],[EDGE.length-1,0]]){const q=(p,y)=>[p[0],y,p[1]];loose('#c2b498',RUBBLE,()=>both(q(low[i],-10.5),q(back[i],-8),q(back[i],0),q(EDGE[i],i?1:.1)))}
    const f=face([160.7,-7.3],[124.5,-25.3]);loose('#b9ad97',PLAIN,()=>k.solid(R(f,0,f.long,1.5,-1.5),-.1,.32));loose('#a59880',RUBBLE,()=>{for(const v of [11,18,25])k.solid(R(f,v-.6,v+.6,1.3,-1.3),-10,-.05)});loose(STEEL,IRON,()=>{for(const s of [-1.4,1.4]){for(let v=.2;v<f.long;v+=1.8)k.beam(plane(f,v,.3,s),plane(f,v,1.4,s),.06);for(const y of [.85,1.4])k.beam(plane(f,.2,y,s),plane(f,f.long-.2,y,s),.06)}})
  })
  named(['Steel supports','Stahlstützen'],['They keep the leaning southern wall from falling.','Sie bewahren die schiefe Südmauer vor dem Einsturz.'],()=>{
    const f=face([.2,90.9],[54,99.9]);for(let i=0;i<6;i++){const v=f.long-9-i*2.7,[x,z]=f.at(v,7.2),g=ground(x,z),y0=ground(...f.at(v,.4)),t=crown(...f.at(v));loose('#e0ddd2',PLAIN,()=>k.solid(R(f,v-.9,v+.9,8,6.6),g-.6,g+.7));loose(STEEL,IRON,()=>{k.beam(plane(f,v,y0,.2),plane(f,v,t-1.6,.2),.28);for(const h of [.42,.68,.94])k.beam(plane(f,v,g+.6,7.2),plane(f,v,y0+(t-1.8-y0)*h,.25),.2);if(i)for(const h of [.42,.68,.94])k.beam(plane(f,v,y0+(t-1.8-y0)*h,.2),plane(f,v+2.7,y0+(t-1.8-y0)*h,.2),.16)})}
  })

  /* ---- Palace of Frederick II: a frame of its own, u towards the south-east, v towards the north-east ---- */
  const Q=(a,b)=>[100.25+a*.72+b*.694,-68.7+a*.694-b*.72],box=(a,b,c,d)=>turn([Q(a,c),Q(b,c),Q(b,d),Q(a,d)]),sq=h=>box(-h,h,-h,h),H=24.7
  named(['Palace of Frederick II','Palast Friedrichs II.'],['Begun about 1233 around a square court, which turned into an octagon higher up. Of its three floors only the sloping base with its vaulted passage is left. The earthquake of 1456 damaged the palace, and people took most of the stones in the 18th century.','Um 1233 um einen quadratischen Hof begonnen, der weiter oben achteckig wurde. Von den drei Geschossen ist nur der schräge Sockel mit seinem Umgang geblieben. Das Erdbeben von 1456 beschädigte den Palast, im 18. Jahrhundert holten sich die Menschen die meisten Steine.'],()=>{
    const s=turn(sq(H)),wide=turn(sq(H+3.2));s.forEach((p,i)=>{const j=(i+1)%4,q=(e,y)=>[e[0],y,e[1]];wall(PALE,ASHLAR,()=>both(q(wide[i],-1.5),q(wide[j],-1.5),q(s[j],7.4),q(p,7.4)))
      const f=face(p,s[j]),n=26,e=f.long/n;for(let c=0;c<n;c++){const [x,z]=f.at((c+.5)*e),r=chance(x,z),far=clamp((x-95)/40),end=c<4||c>n-5?1.6:0;wall(c%5?RUBBLES:PALE,RUBBLE,()=>k.solid(R(f,c*e,(c+1)*e,0,-2.3),1,8+far*1.4+end*Math.max(0,.4+r)+.6*r))}
      const inner=face(f.at(f.long-2.3,-2.3),f.at(2.3,-2.3));for(let c=0;c<9;c++){const v=(c+.5)*inner.long/9;hole(inner,v,5.3,.95,1.5,{round:true,o:.05});loose(LIME,PLAIN,()=>{for(const w of [-1.2,1.2])block(inner,v+w-.16,v+w+.16,4.5,4.9,.42)})}
    })
    wall('#bcae8f',RUBBLE,()=>{k.solid(sq(17.3),1,6.9,{top:['#8f9463',EARTH],holes:[turn(sq(8.8))]})})
    const edge=(h,out,ink)=>{const r=turn(sq(h));r.forEach((p,i)=>{const f=face(p,r[(i+1)%4]),n=Math.round(f.long/2);for(let c=0;c<n;c++){const [x,z]=f.at((c+.5)*f.long/n),q=chance(x,z,5);if(q>-.45)wall(ink,RUBBLE,()=>k.solid(R(f,c*f.long/n,(c+1)*f.long/n,out?0:1.1,out?-1.1:0),6.8,7.3+.8*Math.max(0,q)))}})};edge(17.3,true,'#cbbb9a');edge(8.8,false,'#cbbb9a')
    loose('#b8aa86',EARTH,()=>{k.lid(turn(sq(22.5)),4.12);k.lid(turn(sq(8.9)),4.3)})
    // The pieces that still stand high.
    for(const [a,b,c,d,h] of [[-24.7,-20.5,14,24.7,12.4],[-20.5,-17.5,22,24.7,10.6],[18.5,24.7,22.2,24.7,11.8],[8,12,-17,-14.6,10.2],[12,14,-17,-14.9,8.8]])wall(RUBBLES,RUBBLE,()=>{const n=3;for(let i=0;i<n;i++){const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n;k.solid(box(p,q,c,d),4,h-1.1*i*(a<0?1:-1)*.5-.4*roll())}})
    // Iron stairs into the passage.
    loose(STEEL,IRON,()=>{for(let i=0;i<13;i++){const c=Q(-6+i*.32,-19.4),e=Q(-6+i*.32,-18.2);k.beam([c[0],4.3+i*.2,c[1]],[e[0],4.3+i*.2,e[1]],.08,.3)}for(const w of [-19.4,-18.2]){const a=Q(-6,w),b=Q(-2.2,w);for(const y of [.05,1.05])k.beam([a[0],4.25+y,a[1]],[b[0],6.75+y,b[1]],.07)}})
    for(let i=0;i<26;i++){const t=(i%4)*Math.PI/2,a=-15+roll()*30,b=9.8+roll()*6.5,c=Math.round(Math.cos(t)),e=Math.round(Math.sin(t));tree(...Q(a*c-b*e,a*e+b*c),{y:6.7,h:1.6+roll()*2.2,kind:'bush'})}
  })

  /* ---- Dug-out foundations in the ward ---- */
  const LOW=[[[-25,-22.4],[-22.6,-21.4],[-20.6,-26.1],[-29.4,-29.1],[-30.8,-24.3],[-52.8,-31.1],[-55.5,-21.1],[-31.9,-13.4],[-26.6,-14.4],[-24.8,-19.4]],[[15.2,-11.5],[-.1,15.1]],[[17.1,-15],[34.4,-44],[38.3,-41.6],[21,-13.1]],[[27.4,87.4],[48,91.3]],[[46,73.6],[47.4,64.9]],[[42.7,45.4],[48,48.6]],[[48.4,61.2],[50.4,53]],[[75.7,29.4],[61.4,57.3],[53.6,52.4]],[[46.8,28.5],[47.5,27],[57.4,31],[55.1,35.1]],[[37.9,41.4],[42.5,42.9]],[[43,20.1],[44.1,23.1],[43.2,26.1],[41.7,27]],[[28.1,30.4],[26.1,36.6]],[[22.3,37.4],[20.9,39.6],[23.1,41.5],[25.1,39.4]],[[15.9,53.5],[9.6,52.1]],[[10.9,39.9],[10,46.7],[19.3,48.4]],[[4.6,42.2],[4.9,38.6],[30.3,44.2],[28.7,50.6],[26.3,50.1]],[[18.1,33.7],[16.7,38.1]],[[22.6,74.3],[21,84.2]],[[22,78.2],[25.4,78.7],[26.3,74.3],[29.3,75]],[[-50.9,66.6],[-26.4,69.8],[-25.2,63.1]],[[-70.5,55.3],[-66.2,29.2],[-27.9,34.7]],[[-65.4,26.2],[-64.5,21],[-28,26.4],[-29.3,34.5]],[[-52.9,57.6],[-62.2,56.3],[-56.1,22.2]]]
  named(['Foundations of the Angevin town','Grundmauern der angevinischen Stadt'],['The wall protected a small town, not just a garrison. Excavations have uncovered its houses and a church. People also lived on this hill in prehistoric and Roman times.','Die Mauer schützte eine kleine Stadt, nicht nur eine Besatzung. Ausgrabungen haben Häuser und eine Kirche freigelegt. Auch in vorgeschichtlicher und römischer Zeit lebten Menschen auf dem Hügel.'],()=>{
    for(const P of LOW)for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]),n=Math.max(1,Math.round(f.long/1.5));for(let c=0;c<n;c++){const [x,z]=f.at((c+.5)*f.long/n),r=chance(x,z,2);if(r<-.88)continue;wall(r>.45?PALE:'#cdb48e',RUBBLE,()=>k.solid(R(f,c*f.long/n-.02,(c+1)*f.long/n+.02,.42,-.42),ground(x,z)-1,ground(x,z)+.75+.4*r))}}
    loose('#d5cbb5',PAVING,()=>{for(const [x,z,w,d] of [[34,56,9,6],[40,33,5,6],[17,44,5,2.5]])for(let i=0;i<w;i++)for(let j=0;j<d;j++){if(chance(x+i,z+j)<-.5)continue;const X=x+i-w/2+j*.3,Z=z+j-d/2-i*.2,y=ground(X,Z)+.12;k.quad([X,y,Z],[X+.3,y,Z+.95],[X+1.25,y,Z+.75],[X+.95,y,Z-.2])}})
    for(let i=0;i<100;i++){const x=8+roll()*52,z=18+roll()*66,t=roll()*3,s=.3+roll()*.5,l=.5+roll()*1.3,y=ground(x,z),c=Math.cos(t),e=Math.sin(t),p=(a,b)=>[x+a*c-b*e,z+a*e+b*c];if(!within(RING,x,z)||apart(RING,x,z)<6)continue;loose(roll()<.5?PALE:LIME,PLAIN,()=>k.solid(turn([p(-l/2,-s/2),p(l/2,-s/2),p(l/2,s/2),p(-l/2,s/2)]),y-.2,y+.25+s*.5))}
  })
  // Boardwalk along the wall for visitors.
  {const P=[[49,90],[53.5,86],[63,65.4],[73.6,43],[84.6,20.6],[91.6,6.6]];for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]),n=Math.ceil(f.long/2.4);for(let c=0;c<n;c++){const v=c*f.long/n,w=(c+1)*f.long/n,y=ground(...f.at((v+w)/2))+.45;loose('#8d755a',WOOD,()=>k.solid(R(f,v,w+.05,.85,-.85),y-.14,y));loose(STEEL,IRON,()=>{k.beam(plane(f,v,y,-.85),plane(f,v,y+1.1,-.85),.06);for(const h of [.55,1.1])k.beam(plane(f,v,y+h,-.85),plane(f,w,y+h,-.85),.05)})}}}
  loose('#7a5f46',WOOD,()=>{const f=face([70,-30],[75,-30]),y=ground(72,-28);for(const v of [0,5])for(const o of [0,-3.6])k.beam(plane(f,v,y-.3,o),plane(f,v,y+2.6,o),.16);k.solid(R(f,-.5,5.5,.6,-4.2),y+2.55,y+2.75)})
  const way=(P,w,ink='#cbbb98')=>{for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]),n=Math.ceil(f.long/3),q=(a,o)=>{const [x,z]=f.at(a*f.long/n,o);return [x,ground(x,z)+.13,z]};loose(ink,EARTH,()=>{for(let a=0;a<n;a++)both(q(a,w),q(a+1,w),q(a+1,-w),q(a,-w))})}}
  const TRACK=moved(WEST.filter((p,i)=>i%2===0&&i>=18).map(p=>p[0]),9),FIELD=[[106,-24],[96,-20],[84,-2],[60,2],[40,8],[14,24],[-10,30],[-22,10],[-60,-2]],DITCH=[[175.5,-69.5],[143.6,-28],[128.8,4.6],[101.2,57],[87,92],[80,113],[69,130],[53.6,140]]
  way([[62,113],[55,115.4],[47.6,112],[40,106.4],...TRACK.reverse()],.8);way(FIELD,.8);way(DITCH,1.1,'#a9a27a');way([[125.9,-24.6],[114.8,-22]],1.3);way([[207,-55],[175.5,-69.5],[160.4,-81.8],[138.6,-100.2],[95.2,-127]],2,'#b8b3a6')
  loose('#8f8c86',PAVING,()=>{const p=[[170.7,-16.5],[150,16],[158,56.7],[188.1,19.4],[201.3,20.8],[207.7,.7]],c=turn(p);k.lid(c,Math.max(...p.map(q=>ground(...q)))+.12)})
  loose('#d8d2c4',PLAIN,()=>{const y=ground(258.3,45.5);k.cone(258.3,45.5,1.8,1.8,y-1,y+17,14);k.cone(258.3,45.5,1.8,4.2,y+17,y+19.5,14);k.cone(258.3,45.5,4.2,4.2,y+19.5,y+24,14);k.cone(258.3,45.5,4.2,0,y+24,y+25,14)})
  town(TOWN,{near:0,base:(x,z)=>ground(x,z)})

  // The wood on the slopes.
  const G=['#46582f','#526436','#3d4f2b','#5c6b3d','#66713f']
  for(let i=0;i<9800;i++){const x=-300+roll()*600,z=-300+roll()*600,d=apart(RING,x,z);if(within(RING,x,z)||d<16)continue;const e=apart(EDGE,x,z,false),north=z<-60||x<-60
    if(e<d){if(z>150&&roll()<.8||e<17&&roll()<.93||x>165&&z>-90||e>40&&z>-60)continue}else if(!north&&(d<34||roll()<.45)||north&&d<24&&roll()<.6)continue
    if(apart(DITCH,x,z,false)<2.5||Math.hypot(x-172,z-20)<46||x>200&&z>-90&&z<70)continue
    if(d<60&&roll()<.16)pine(x,z,6+roll()*4);else tree(x,z,{h:5+roll()*5,kind:roll()<.72?'crown':roll()<.5?'bush':'spruce',ink:G[i%5]})}
  for(const [x,z,h] of [[74,122,8],[83,110,9],[92,86,8],[98,70,9],[88,126,9],[108,48,8],[66,138,8],[116,28,9],[128,12,8]])pine(x,z,h,{ink:'#54683a'})
  const COAT=['#3f5a78','#a44b3c','#e3ddd0','#c9824a','#54603f'];for(const [x,z] of [[52,87],[62,66],[63,67.5],[90,9],[108,-21],[146,-14.6],[40,38],[30,50],[-8,29],[-9,30.6],[66,113],[36,104]])person(x,z,roll()*360,{coat:COAT[Math.floor(roll()*5)],...(Math.abs(x-146)<1?{y:.32}:[52,62].includes(x)?{y:ground(x,z)+.45}:{})})
}

export const castle={
  id:'lucera',name:['Lucera Castle','Burg Lucera'],place:['Lucera, Apulia, Italy','Lucera, Apulien, Italien'],spot:[15.3218,41.50917],zero:237,dem:'lucera',usual:2026,seed:31,reach:300,
  soil:{uGrass:'#7d8a4c',uDry:'#b3a368',uSoil:'#a08a62',uRock:'#d3c8af',uTree:'#4f6136'},sun:[205,38],air:['#6ea6dc','#e9ebe6'],haze:.0001,
  stages:[[2026,['Today','Heute'],['The walls of Charles of Anjou, the base of Frederick’s palace and the excavations.','Die Mauern Karls von Anjou, der Sockel von Friedrichs Palast und die Ausgrabungen.']]],
  home:[[40,6,30],142,20,250],cover:[[48,9,86],150,9,95],mini:{view:[[0,4,-20],150,38,400],foot:-14},
  sights:[
    [['Tower of the Lioness','Turm der Löwin'],[56,10,102],128,3,58],[['From the wall','Von der Mauer'],[-30,9,72],108,8,72],[['Tower of the Lion','Turm des Löwen'],[153,6,-60],95,2,52],[['Main gate','Haupttor'],[110,4,-19],122,9,40],[['Palace of Frederick II','Palast Friedrichs II.'],[100,5,-68],215,24,70],[['Foundations of the town','Grundmauern der Stadt'],[30,5,46],150,17,70],[['South-western walls','Südwestmauern'],[-20,8,86],168,7,100],[['From above','Von oben'],[0,0,-15],180,62,330]
  ],
  cuts:[],
  story:[['Emperor Frederick II moved Muslims from Sicily to Lucera and built a palace here from about 1233. Its square base had no door at ground level. Three floors with 32 rooms surrounded the court.','Kaiser Friedrich II. siedelte Muslime aus Sizilien nach Lucera um und baute hier ab etwa 1233 einen Palast. Sein quadratischer Sockel hatte keine Tür zu ebener Erde. Drei Geschosse mit 32 Räumen umgaben den Hof.'],['After the victory of Charles I of Anjou, his architect Pierre d’Angicourt made the palace part of a much larger fortress. The great wall and the two round towers rose from 1269 to 1283. An earthquake brought down large parts in 1456, and later builders took stones away. The fortress has been a national monument since 1871.','Nach dem Sieg Karls I. von Anjou machte sein Architekt Pierre d’Angicourt den Palast zum Teil einer viel größeren Festung. Die große Mauer und die beiden runden Türme entstanden von 1269 bis 1283. 1456 brachte ein Erdbeben große Teile zum Einsturz, später holte man hier Steine. Seit 1871 ist die Festung ein Nationaldenkmal.']],
  themes:[['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['Walls, towers, ditch, palace base and foundations come from the map. The Tower of the Lioness is 25 metres high according to the town’s guide; all other heights were scaled from photographs and may be two metres off. Its stonework, the brick walls and the steel supports follow photographs. No photograph showed the outside of the palace base, the bridge or the outside of the main gate clearly, so these are simplified.','Mauern, Türme, Graben, Palastsockel und Grundmauern stammen aus der Karte. Der Turm der Löwin ist nach dem Stadtführer 25 Meter hoch; alle anderen Höhen sind aus Fotografien abgeleitet und können um zwei Meter abweichen. Sein Mauerwerk, die Backsteinmauern und die Stahlstützen folgen Fotografien. Keine Fotografie zeigte die Außenseite des Palastsockels, die Brücke oder das Haupttor von außen deutlich, daher sind sie vereinfacht.'],
  sources:[['Visit Lucera: Swabian and Angevin fortress (in Italian)','https://www.visitlucera.it/fortezzasvevodilucera/'],['I Castelli: fortress of Lucera (in Italian)','https://www.icastelli.it/it/puglia/foggia/lucera/fortezza-sveva-angioina-di-lucera'],['Mondi Medievali: the palace of Frederick II in Lucera (in Italian)','https://www.mondimedievali.it/ricerca-iconografica/il-palatium-svevo-di-lucera/'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
