import {surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {blend,clearOf,round,shade} from './valois.js'
import {area,ASHLAR,CLOTH,DARK,EARTH,frame,grow,IRON,LEAVES,outline,PAVING,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'
import {chance,ruins} from './ruin.js'

// Drawn by hand after photographs, on places and heights measured by laser. 0 is the upper court, 169 m above the sea.
const STONE='#cfc3aa',WARM='#d3ba90',GREY='#b8b0a0',ROUGH='#b9ab91',TRIM='#ddd2bb',ROCK='#a39c90',LAUZE='#8b8880',FLOOR='#c9c0ac',GRASS='#7f8f56'
const BARE=[[[-64,-14],[-41,-13],[-37,-27],[-24,-31],[-18,-37],[-19,-52],[-12,-61],[6,-62],[16,-52],[22,-36],[29,-25],[36,-18],[33,-6],[33,12],[29,26],[16,31],[6,30],[-10,36],[-16,43],[-24,38],[-36,30],[-54,34],[-66,20]],[[-40,-63],[-36,-50.6],[-19,-54.6],[-17,-62.5],[-24.6,-74],[-38,-69.4]]]
const KEEP=[[-1,-13.3],[.6,-12.8],[2.2,-11],[3.5,-7.5],[4.2,-3],[4.4,3],[4.4,8.5],[3.9,10.4],[2.4,10.8],[0,8.4],[-2,6],[-3.4,3],[-3.7,-3],[-3.2,-8],[-2.3,-12]],GREAT=[-32.5,-6.3],COURT=[-13.5,4.5]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r

function more(k,ground,p){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:LAUZE,metal:'#5b5f60'}),r=ruins(k,ground),t=tools(k,m,r)
  platforms(k,m,t);keep(k,m,t);great(k,m,t);north(k,m,r,t);west(k,m,r,t);south(k,m,r,t);east(k,m,r,t);barbican(k,m,r,t);lower(k,m,r,t,ground);garden(k,m,t,p);church(k,m,t)
})}

function tools(k,m,r){
  const {loose,block}=m
  /** A wall of one piece along a path [x, z, top], its outer line given, from right to left as seen from outside. */
  const strip=(path,thick,{lift=0,out=0,...own}={})=>{
    const n=path.map((_,i)=>{const e=[i-1,i].filter(j=>j>=0&&j<path.length-1).map(j=>{const a=path[j],b=path[j+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),[a,b]=e.length>1?e:[e[0],e[0]],q=Math.max(.45,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/q,(a[1]+b[1])/q]})
    const line=o=>path.map(([x,z],i)=>[x+n[i][0]*o,z+n[i][1]*o])
    r.wall(pos([...line(-out),...line(thick).reverse()]),path.map(([x,z,y])=>[x,z,y+lift]),{rag:.2,step:1.5,...own})
  }
  /** A hollow round tower with a broken rim. */
  const drum=(x,z,rad,y0,y1,{out=.5,low=(y0+y1)/2,thick=1.3,floor=-1,rag=.25,n=36}={})=>{
    const R=round(x,z,rad,n)
    k.solid(R,y0,low,{out});k.solid(R,low-.01,floor,{top:[FLOOR,PAVING]});r.wall(R,y1,{rag,step:1,foot:floor-.3,inner:[round(x,z,rad-thick,28)]})
  }
  /** A window painted on a wall: frame, dark panes, bars of stone; cross: [upright, level]. */
  const win=(f,u,y,w,h,{cross=[1,1],trim=true,ink='#2b2f33',back,o=0}={})=>{
    loose(back||ink,back?PLAIN:DARK,()=>block(f,u-w/2,u+w/2,y,y+h,o+.05))
    if(trim)loose(TRIM,PLAIN,()=>{const e=.16;for(const s of [-1,1])block(f,u+s*(w/2+e/2)-e/2,u+s*(w/2+e/2)+e/2,y,y+h,o+.11);block(f,u-w/2-e,u+w/2+e,y+h,y+h+e,o+.13);block(f,u-w/2-.28,u+w/2+.28,y-.18,y,o+.24)
      const [a,b]=cross;for(let i=1;i<=a;i++)block(f,u-w/2+w*i/(a+1)-.07,u-w/2+w*i/(a+1)+.07,y,y+h,o+.1);for(let j=1;j<=b;j++)block(f,u-w/2,u+w/2,y+h*(b===1?.6:j/(b+1))-.06,y+h*(b===1?.6:j/(b+1))+.08,o+.1)})
  }
  const slit=(f,u,y,w=.18,h=1.2,o=0)=>loose('#2b2620',DARK,()=>block(f,u-w/2,u+w/2,y,y+h,o+.05))
  /** The mouth for a gun: low and wide, under a lintel. */
  const gun=(f,u,y,w=1,o=0)=>{loose('#2b2620',DARK,()=>block(f,u-w/2,u+w/2,y,y+.32,o+.05));loose(TRIM,PLAIN,()=>block(f,u-w/2-.2,u+w/2+.2,y+.32,y+.6,o+.05))}
  /** A door: dark, under a round or a pointed arch, with its ring of stones. */
  const door=(f,u,y,w,h,kind='round',o=0,ring=.3)=>{
    const e=outline(kind,w,h),q=(a,b,out)=>at(f.at(u+a,out),y+b),grown=outline(kind,w+ring*2,h+ring);loose(TRIM,PLAIN,()=>{const n=grown.length;if(n===e.length)for(let i=0;i<n;i++){const j=(i+1)%n,A=[e[i],e[j],grown[j],grown[i]].map(c=>q(...c,o+.08)),s=(A[1][1]-A[0][1]);if(e[i][1]<.01&&e[j][1]<.01)continue;k.quad(A[1],A[0],A[3],A[2])}})
    loose('#231f1a',DARK,()=>k.polygon(e.map(c=>q(...c,o+.05))))
  }
  /** Corbels shaped like pyramids standing on their points, as on the great tower. */
  const pyramids=(ring,y,{out=.8,high=1.7,wide=1.7,n}={})=>{const total=k.lengthOf(ring),c=n||Math.round(total/(wide+.2)),s=total/c;for(let i=0;i<c;i++)for(let j=0;j<5;j++){const w=wide*(j+1)/5;k.band(ring,(i+.5)*s-w/2,(i+.5)*s+w/2,-.05,out*(j+1)/5,y+high*j/5,y+high*(j+1)/5+.01)}}
  /** A rock face between its upper and its lower edge, both [x, z, y]. */
  const cliff=(top,foot,seed,rough=.6)=>{
    const wide=(l,n)=>l.slice(0,-1).flatMap((a,i)=>Array.from({length:n},(_,j)=>a.map((v,e)=>v+(l[i+1][e]-v)*j/n))).concat([l.at(-1)]),A=wide(top,4),B=wide(foot,4),n=8,L=A.length
    const q=(i,j)=>{const t=j/n,[a,b]=[A[i],B[i]],e=Math.sin(t*Math.PI)**.5,f=Math.hypot(b[0]-a[0],b[1]-a[1])||1,o=e*rough*(.8*chance(i*1.7,j*2.3,seed)+.5*chance(i>>1,j>>1,seed+2)+.6),u=[(b[0]-a[0])/f,(b[1]-a[1])/f];return [a[0]+(b[0]-a[0])*t+u[0]*o,a[2]+(b[2]-a[2])*t+e*rough*.5*chance(j,i,seed+4),a[1]+(b[1]-a[1])*t+u[1]*o]}
    for(let i=0;i<L-1;i++)for(let j=0;j<n;j++)k.using({ink:'#aca69b',kind:PLAIN},()=>{const tint=(a,b)=>shade('#b5ac9c','#98917f',.5+.5*chance(b>>1,a>>1,seed)+.15*chance(b,a,seed)),inks=[tint(i,j+1),tint(i+1,j+1),tint(i+1,j),tint(i,j)],Q=[q(i,j+1),q(i+1,j+1),q(i+1,j),q(i,j)],n=[Q[0],Q[1],Q[2]],ux=n[1][0]-n[0][0],uz=n[1][2]-n[0][2],vx=n[2][0]-n[0][0],vz=n[2][2]-n[0][2],vy=n[2][1]-n[0][1],uy=n[1][1]-n[0][1],nx=uy*vz-uz*vy,nz=ux*vy-uy*vx,[a,b]=[A[i],B[i]];nx*(b[0]-a[0])+nz*(b[1]-a[1])>0?blend(k,Q,inks):blend(k,[Q[1],Q[0],Q[3],Q[2]],[inks[1],inks[0],inks[3],inks[2]])})
  }
  return {strip,drum,win,slit,gun,door,pyramids,cliff}
}

/** The levels inside the walls, each a body with an upright edge: the rock was cut down around them. */
function platforms(k,m,{cliff}){
  const {loose}=m
  k.using({...story(['Upper court','Oberer Hof'],['The court lies on the rock between the keep, the living quarters and the northern wall. A single gate leads into it.','Der Hof liegt auf dem Felsen zwischen Wohnturm, Wohnräumen und Nordmauer. Nur ein Tor führt hinein.']),ink:ROCK,kind:RUBBLE},()=>{
    k.solid(pos([[-17.4,-7],[-10,-11],[-2,-11.6],[-2,10.6],[-4.6,14.3],[-9.6,16.8],[-11.6,18.8],[-13.4,13],[-12.6,6],[-17,3]]),-16,0,{top:[FLOOR,PAVING]})
    cliff([[-11.6,19,.1],[-9.4,17,.1],[-7,15.7,.1],[-4.4,14.4,.1],[-1.6,13.2,.1]],[[-10.8,21,-12.4],[-8.4,19.4,-12.4],[-5.8,18.4,-12.4],[-3,17.6,-12.4],[-.2,17,-12.4]],3,.5)
  })
  k.using({ink:ROCK,kind:RUBBLE},()=>{
    // The yard beside the keep, the terrace below it in the east, and the floors of the kitchen block
    k.solid(pos([[0,-12.6],[13.2,-12.4],[13.2,2.6],[11.4,3],[11.4,12],[6,10.6],[2,12]]),-15,-4,{top:[GRASS,EARTH]});k.solid(pos([[13.1,-12.4],[18.8,-12.4],[18.8,3],[13.1,3]]),-15,-8,{top:[GRASS,EARTH]});k.solid(pos([[11.6,3],[17.8,3],[17.2,12.4],[11.6,12]]),-15,-8.1,{top:['#8f8a70',EARTH]})
    k.solid(pos([[-1.4,12],[3,11],[3.4,15.8],[-1,15.8]]),-14,-1,{top:[FLOOR,PAVING]});k.solid(pos([[3,11],[9.4,12.6],[9.4,16],[3.4,15.8]]),-14,-5,{top:[GRASS,EARTH]});k.solid(pos([[9.2,12.4],[12.6,12.2],[14.6,20.4],[13.4,23.6],[11.6,25],[9.4,21]]),-16,-5,{top:['#a79f85',PAVING]})
  })
}

function keep(k,m,{win,slit,cliff,door}){
  const {loose,block}=m,crown=pos(KEEP),shaft=pos(grow(crown,-.62)),A=[...shaft].reverse(),near=(x,z)=>{let e,d=1e9;for(let i=0;i<A.length;i++){const f=face(A[i],A[(i+1)%A.length]),c=f.at(f.long/2),q=Math.hypot(c[0]-x,c[1]-z);if(q<d){d=q;e=f}}return e}
  const on=(x,z)=>{const f=near(x,z),[a,b]=f.at(0);return [f,Math.max(.3,Math.min(f.long-.3,(x-a)*f.d[0]+(z-b)*f.d[1]))]}
  k.using(story(['Keep','Wohnturm'],['The keep is long and narrow and ends in the north in an edge like the bow of a ship. Its core is from the 13th century, its present form from between 1445 and 1482. A crown of stone corbels runs around the top.','Der Wohnturm ist lang und schmal und endet im Norden in einer Kante wie der Bug eines Schiffes. Der Kern stammt aus dem 13. Jahrhundert, die heutige Form aus der Zeit zwischen 1445 und 1482. Oben läuft ein Kranz aus Kragsteinen um.']),()=>{
    k.solid(shaft,-1,17.2,{top:[FLOOR,PAVING]});k.solid(grow(shaft,.5),-15,1.4,{out:.5})
    k.corbels(shaft,16,{out:.66,high:1.25,wide:.34,every:.8});loose('#37312a',DARK,()=>k.band(shaft,0,k.lengthOf(shaft),-.02,.03,16.3,17.2))
    k.band(crown,0,k.lengthOf(crown),-.42,0,17.2,18.6);k.band(crown,0,k.lengthOf(crown),-1.2,-.4,17,17.45);loose(TRIM,PLAIN,()=>k.band(crown,0,k.lengthOf(crown),-.47,.06,18.55,18.72))
    // The east front, best seen from the ditch
    for(const [x,z,y,w,h,c] of [[4,.6,13.2,2.3,1.7,[3,1]],[4,1,10,2,1.6,[3,1]],[4,6.2,12.6,1.1,1.5,[1,1]],[4,7.6,9,.6,1.7,[0,0]],[3.9,-1,6.4,1.1,1.3,[1,0]],[3.9,4,5.4,.5,1,[0,0]]]){const [f,u]=on(x,z);win(f,Math.max(w/2+.2,Math.min(f.long-w/2-.2,u)),y,w,h,{cross:c})}
    for(const [x,z,y] of [[-.2,-13,11],[1.6,-11.6,6.4],[2.9,-9,9.4],[-2,-12,13]])slit(...on(x,z),y,.16,1.3)
    // Towards the court and the valley
    for(const [x,z,y,w,h] of [[-3.3,-1,10.6,1.1,1.8],[-3.1,-6,6,1,1.5],[-3.3,1,4.4,.9,1.4]]){const [f,u]=on(x,z);win(f,u,y,w,h,{cross:[1,1]})}
    {const [f,u]=on(1,9.4);door(f,u,2.8,.8,1.9,'round',0,.2)}
    // The rock on which it stands
    cliff([[-2.6,-13.6,2.4],[-.8,-14.2,3.2],[1.4,-13.2,3.4],[3.2,-10.4,3.2],[4.4,-6,2.6],[4.9,-1,2],[5,4,1.6],[4.9,9,1.2],[3.6,11.6,.4],[1,10.4,.2]],[[-3,-16.6,-11.4],[-.4,-17.2,-11.4],[3.4,-15.4,-5],[5.2,-11.4,-4.2],[6.2,-6.4,-4.2],[6.4,-1,-4.2],[6.4,4,-4.2],[6.2,9.4,-4.2],[4.4,12.6,-4.4],[1,12.2,-1.2]],5,.55)
  })
  k.using(story(['Stair tower of the keep','Treppenturm des Wohnturms'],['A round tower for the stairs leans against the keep. A slender turret with a pointed stone roof stands on top of it.','Ein runder Turm für die Treppe lehnt am Wohnturm. Oben sitzt ein schlankes Türmchen mit spitzem Steindach.']),()=>{
    const [x,z]=[-3.7,4.7],R=round(x,z,2.45,32);k.solid(R,-10,21,{out:.2,top:[FLOOR,PAVING]});k.corbels(R,20,{out:.5,high:1,wide:.3,every:.66});loose('#37312a',DARK,()=>k.band(R,0,k.lengthOf(R),-.02,.03,20.3,21))
    const C=round(x,z,2.98,32);k.band(C,0,k.lengthOf(C),-.4,0,21,22.1);k.solid(round(x,z,2.6,32),20.9,21.2,{top:[FLOOR,PAVING]});loose(TRIM,PLAIN,()=>k.band(C,0,k.lengthOf(C),-.45,.05,22.05,22.2))
    const S=side(x,z,2.45,176,2);win(S,1,13,.8,2,{cross:[0,1]});for(const [b,y,h] of [[178,16.6,.7],[200,7.6,.6],[176,4.6,.7],[262,10.6,.8],[250,3,1],[300,14,.8]])slit(side(x,z,2.45,b,1),.5,y,.26,h)
    const [a,b]=[-1.7,5.3];k.solid(round(a,b,1.38,20),17,24.4);loose(TRIM,PLAIN,()=>k.cone(a,b,1.52,1.52,24.3,24.5,20));k.using({ink:LAUZE,kind:SLATE},()=>{k.cone(a,b,1.62,1.1,24.5,25.5,20);k.cone(a,b,1.1,.08,25.5,26.6,20)})
    const D=side(x,z,2.45,40,2);win(D,1,17.3,.8,2,{cross:[0,0]});loose('#2b2620',DARK,()=>block(side(a,b,1.38,175,1),.3,.7,18.4,20.4,.05))
    loose('#a9adab',IRON,()=>k.cone(a,b,.05,.03,26.4,31,6));for(const [i,ink] of ['#b3302a','#e2b437'].entries())loose(ink,CLOTH,()=>{const q=(s,y)=>[a-s*.85,y+Math.sin(s*2.4)*.12,b-s*.4],s=i*1.05,Q=[q(s,28.6),q(s+1.05,28.6-i*.5),q(s+1.05,29.9-i*.2),q(s,30)];k.quad(...Q);k.quad(...Q.reverse())})
    k.solid(pos([[.1,3.4],[1.9,3.4],[1.9,4.7],[.1,4.7]]),17,22.6);loose(LAUZE,PLAIN,()=>k.solid(pos([[0,3.3],[2,3.3],[2,4.8],[0,4.8]]),22.6,22.85))
  })
}

function great(k,m,{win,slit,gun,pyramids,strip}){
  const {loose,block}=m,[X,Z]=GREAT,R=6.6,S=(b,r=R)=>side(X,Z,r,b,3)
  k.using({...story(['Great tower','Großer Turm'],['The thickest tower of the castle guards its north-western corner. It was built around 1500, when guns had to be reckoned with. Corbels like pyramids turned upside down carry its gallery.','Der dickste Turm der Burg deckt die Nordwestecke. Er entstand um 1500, als man mit Geschützen rechnen musste. Kragsteine wie umgedrehte Pyramiden tragen seinen Umgang.']),ink:'#d2c3a5'},()=>{
    k.solid(round(X,Z,R,56),-13.6,7.4,{});k.solid(round(X,Z,R+.05,56),-17,-13.4,{out:.9});const B=round(X,Z,R,56);pyramids(B,6.3,{n:22,out:.86,high:1.75})
    const C=round(X,Z,R+.95,56);k.solid(C,8,8.7,{top:[LAUZE,SLATE]});k.using({ink:LAUZE,kind:SLATE},()=>k.cone(X,Z,R+1.1,5.2,8.7,9.15,56))
    k.using({ink:STONE},()=>{const D=round(X,Z,5.45,48);k.solid(D,8.5,11.4,{top:['#a9a69e',PAVING]});strip([...D,D[0]].map(([x,z])=>[x,z,12.9]).reverse(),.8,{rag:.16,foot:11.2})})
    for(const [b,y,w,h,c] of [[318,4.4,1.8,1.9,[1,1]],[225,3.4,1.9,2.6,[1,1]],[20,1,1.4,1.7,[1,1]]])win(S(b),1.5,y,w,h,{cross:c})
    for(const [b,y,w,h] of [[236,-2.4,.45,1.2],[228,-6,.35,.7],[224,-7.6,.25,.6],[200,-2,.3,.9],[262,-1.6,.3,.8],[285,2.4,.3,.9],[345,-1.4,.3,.9]])win(S(b),1.5,y,w,h,{cross:[0,0]})
    for(const b of [212,280,316,352])gun(S(b),1.5,-9.6,1.1)
    win(S(205,5.45),1.5,9.6,1.5,2.1,{cross:[1,1]});win(S(338,5.45),1.5,9.8,1.2,1.7,{cross:[1,1]});win(S(100,5.45),1.5,9.1,1,2.1,{cross:[0,0]});win(S(168,5.45),1.5,9.3,.7,1.9,{cross:[0,0]})
    k.using({ink:ROCK,kind:RUBBLE},()=>k.cone(X,Z,R+1.5,R+.6,-16.4,-13.8,28))
  })
}

function north(k,m,r,{strip,win,slit,door,cliff}){
  const {loose,block}=m
  k.using(story(['North wall and gate','Nordmauer und Tor'],['A pointed gate, once closed by a drawbridge, is the only way into the inner castle. The tall slots above it took the beams that lifted the bridge. A small door beside it served people on foot.','Ein spitzbogiges Tor, einst mit einer Zugbrücke verschlossen, ist der einzige Weg in die innere Burg. In den hohen Schlitzen darüber lagen die Balken, die die Brücke hoben. Eine kleine Tür daneben diente Fußgängern.']),()=>{
    const W=[[-27.6,-8.6],[-22,-9.6],[-16.4,-11.7],[-12.4,-13.3],[-2,-13.6]],inner=[[-2,-11],[-12,-10.8],[-15.6,-9.2],[-19.6,-6.8],[-26,-4.4]],ring=pos([...W,...inner])
    k.solid(ring,0,9.2,{top:[FLOOR,PAVING]});k.using({ink:ROCK,kind:RUBBLE},()=>k.solid(ring,-17,.1,{out:.5}))
    // Merlons with capping stones; seen from the court the walk lies behind them
    k.parapet(W.slice(1),9.2,{closed:false,thick:.7,breast:.75,high:1.05,merlon:1.55,gap:.95,loops:false,cope:LAUZE});k.band(W.slice(0,2),0,5.6,-.7,0,9.1,10.2,{closed:false})
    const f=face([-2,-13.6],[-12.4,-13.3]);loose('#d8d1c0',ASHLAR,()=>block(f,1.8,7.8,0,8.6,.04))
    door(f,4.5,0,2.2,3.4,'pointed',.04,.4);door(f,6.9,0,.8,2,'rect',.04,.16)
    for(const [u,y,h] of [[3.3,4,4.6],[5.7,4,4.6],[6.9,3,5.6]])slit(f,u,y,.24,h,.04)
    loose('#bdb5a5',PLAIN,()=>block(f,4,5,5,6.3,.1));loose('#8d867a',PLAIN,()=>block(f,4.15,4.85,5.15,6.1,.15))
    const g=face([-16.4,-11.7],[-22,-9.6]);win(g,4.6,-.6,1.1,1.7,{cross:[1,1]});slit(g,2,3,.18,1.2);for(const u of [1.2,8.6])slit(f,u,2,.16,1.3)
    const c=face([-12,-10.8],[-2,-11]);door(c,5.6,0,2,3,'round',0,.3);door(c,2.4,0,.9,2,'round',0,.2)
    cliff([[-24,-9.4,-1],[-18.6,-11.2,-.6],[-13.4,-13.6,-.4],[-9,-14,-.4],[-3.4,-14,.4]],[[-24.6,-11.4,-15.2],[-19.6,-13.4,-15.2],[-14.6,-15.6,-15.2],[-9.6,-16.2,-14.6],[-3.6,-16.8,-12]],7,.5)
  })
  k.using({...story(['Bridge','Brücke'],['A stone bridge on two arches crosses the ditch, which was cut into the living rock. In front of the gate a drawbridge once closed the last gap.','Eine steinerne Brücke auf zwei Bögen überquert den Graben, der in den Felsen geschlagen wurde. Vor dem Tor schloss einst eine Zugbrücke die letzte Lücke.']),kind:RUBBLE},()=>{
    const x0=-8.6,x1=-3.4,Z=[-29,-13.4],n=52,hole=[[-27.4,-21.7],[-19.7,-14.4]],under=z=>{for(const [a,b] of hole)if(z>a&&z<b){const t=(z-(a+b)/2)/((b-a)/2);return -4.6+3.2*Math.sqrt(1-t*t)}return -16}
    const zs=[...new Set([...Array.from({length:n+1},(_,i)=>Z[0]+(Z[1]-Z[0])*i/n),...hole.flat().flatMap(v=>[v-.001,v+.001])])].sort((a,b)=>a-b)
    for(let i=0;i<zs.length-1;i++){const [a,b]=[zs[i],zs[i+1]],mid=(a+b)/2,open=hole.some(([p,q])=>mid>p&&mid<q),ya=open?under(a+.0005):-16,yb=open?under(b-.0005):-16;k.quad([x0,ya,a],[x0,yb,b],[x0,0,b],[x0,0,a]);k.quad([x1,yb,b],[x1,ya,a],[x1,0,a],[x1,0,b]);if(open)k.quad([x0,ya,a],[x1,ya,a],[x1,yb,b],[x0,yb,b])}
    for(const [a,b] of hole){k.quad([x1,-16,a],[x1,-4.6,a],[x0,-4.6,a],[x0,-16,a]);k.quad([x0,-16,b],[x0,-4.6,b],[x1,-4.6,b],[x1,-16,b])}
    k.using({ink:FLOOR,kind:PAVING},()=>k.quad([x0,.02,Z[0]],[x0,.02,Z[1]],[x1,.02,Z[1]],[x1,.02,Z[0]]))
    for(const x of [x0+.25,x1-.25])k.box(frame(x,-21.2,0),15.6,.5,-.05,.75);loose(TRIM,PLAIN,()=>{for(const x of [x0+.25,x1-.25])k.box(frame(x,-21.2,0),15.6,.62,.75,.87)})
    for(const s of [x0-.3,x1+.3])k.box(frame(s,-20.7,0),1.7,.6,-16,-1.2);loose(TRIM,PLAIN,()=>k.box(frame((x0+x1)/2,-20.7,0),2.2,6.2,-4.9,-4.6))
  })
}

function west(k,m,r,{strip,drum,win,slit,gun,door,cliff}){
  const {loose,block}=m
  k.using(story(['Living quarters','Wohnräume'],['The rooms of the lord lay between the great tower and the south-western tower. Roofs and floors were lost after the Revolution; bare walls with window frames of stone are left.','Zwischen dem großen Turm und dem Südwestturm lagen die Räume des Burgherrn. Dächer und Decken gingen nach der Revolution verloren, übrig sind kahle Mauern mit steinernen Fensterrahmen.']),()=>{
    const w=pos([[-26.4,-4.6],[-25.4,0],[-24.2,6.6],[-16,6.2],[-17.1,1],[-18.6,-6.6]]);k.using({ink:ROCK,kind:RUBBLE},()=>k.solid(w,-17,-4,{out:.8}));k.solid(w,-4.1,4,{top:['#b98764',PAVING]})
    strip([[-24.2,6,6.6],[-25.4,0,6.4],[-26.6,-4.6,6.8]],.8,{foot:3.8,windows:[[-25.2,1,4.4,1.1,1.7]]})
    k.band([[-16.4,3.6],[-17.1,1],[-18.6,-6.6]],0,99,-.4,0,3.9,4.5,{closed:false})
    const f=face([-17.1,1],[-18.6,-6.6]);win(f,3.4,.8,1.9,2,{cross:[1,1]});slit(f,6.4,1.6,.4,.8);const h=face([-25.4,0],[-24.2,6.6]),i=face([-26.4,-4.6],[-25.4,0]);win(h,2.4,-.6,1.2,1.9);win(i,2.6,0,1,1.7)
  })
  k.using({...story(['Stair tower in the court','Treppenturm im Hof'],['The stairs to the living quarters turned in this round tower. A Gothic frame surrounds its door.','In diesem runden Turm lief die Treppe zu den Wohnräumen. Um die Tür liegt ein gotischer Rahmen.'])},()=>{
    const [x,z]=COURT,R=round(x,z,2.9,32);k.solid(R,-5,4);r.wall(R,[[x+1.6,z+2.4,10.6],[x-2,z-2.2,9.6],[x+2.8,z-1.4,6.6],[x-2.6,z+2,8]],{rag:.4,step:.8,foot:3.8,inner:[round(x,z,2.1,24)]})
    const f=side(x,z,2.9,58,2);door(f,1,0,1.05,2.05,'rect',0,.2);loose(TRIM,PLAIN,()=>{const q=(a,y)=>at(f.at(1+a,.1),y);for(const s of [-1,1]){const P=[[.9,2.3],[.62,2.75],[.2,3],[0,3.7]];for(let i=0;i<3;i++)k.beam(q(s*P[i][0],P[i][1]),q(s*P[i+1][0],P[i+1][1]),.14);k.beam(q(s*.9,.2),q(s*.9,2.9),.13)}});win(side(x,z,2.9,40,2),1,4,.8,.9,{cross:[0,0]});win(side(x,z,2.9,20,2),1,6,.5,.7,{cross:[0,0]});win(side(x,z,2.9,95,2),1,5,.8,1.4,{cross:[0,1]})
  })
  k.using({...story(['Square tower','Viereckiger Turm'],['The large square tower stands in the middle of the western front, between two round ones.','Der große viereckige Turm steht mitten in der Westfront, zwischen zwei runden.'])},()=>{
    const A=[-31.2,8.7],B=[-29.8,15.5],C=[-20.2,14],D=[-20,6.4],ring=pos([A,B,C,D]),w=face(A,B),s=face(B,C),n=face(D,A);k.using({ink:ROCK,kind:RUBBLE},()=>k.solid(ring,-17,-11.6,{out:.8}));k.solid(ring,-11.7,5.2,{top:['#a9a491',PAVING]})
    r.wall(ring,[[...A,8.2],[...B,8],[...C,6.4],[...D,8.1],[-25,14.8,7.8]],{rag:.18,step:1.2,foot:5,inner:[pos([[-29.4,9.9],[-28.4,13.9],[-21.4,12.6],[-21.2,7.9]])],windows:[[...s.at(2.6),5.9,.7,1.5],[...s.at(6),5.9,.8,1.5]]})
    win(s,4.6,.3,1,2.6,{cross:[0,1]});win(s,4.2,-3.4,.8,2,{cross:[1,1]});win(s,8.4,1,.9,2.2,{cross:[0,1]});loose(TRIM,PLAIN,()=>{const e=outline('round',1.7,3),q=(a,y)=>at(s.at(8.4+a,.14),.7+y);for(let i=1;i<e.length;i++)k.beam(q(...e[i]),q(...e[(i+1)%e.length]),.16)})
    for(const [u,y] of [[4,-10.6],[6.4,-10.6],[8.8,-4.8]])gun(s,u,y,.8);door(s,5.2,-10.8,.9,2,'rect',0,.16);gun(w,3.4,-10.6,.9);slit(w,3.4,-3,.2,1.1);win(n,8,.4,1.1,1.9);win(n,4,-3.6,1,1.6)
    loose('#8a7358',WOOD,()=>{const q=(u,o,y)=>at(s.at(u,o),y);k.beam(q(5.2,.5,-10.95),q(7,2.2,-13.9),.9,.14);for(const e of [-.4,.4])k.beam(q(5.2+e,.6,-9.9),q(7+e,2.3,-12.9),.07)})
    cliff([[-31.6,8.2,-10.6],[-31.4,12,-10.8],[-30.2,16,-11],[-26,15.8,-11],[-21,14.8,-10]],[[-33.4,7.8,-14.8],[-33,12.4,-14.8],[-31.2,17.4,-14.4],[-26,17.6,-11.4],[-20.8,17,-11.2]],4,.4)
  })
  k.using({...story(['Ruined halls','Ruinen der Säle'],['Of the halls between the towers only outer walls and one high gable remain. Doors and fireplaces hang in them without a floor.','Von den Sälen zwischen den Türmen stehen nur noch Außenmauern und ein hoher Giebel. Türen und Kamine hängen ohne Boden in der Wand.']),kind:RUBBLE},()=>{
    k.using({ink:ROCK},()=>k.solid(pos([[-20.4,6.4],[-12.4,6.4],[-11.4,19.4],[-18.8,20],[-20.2,14]]),-16,-4.6,{top:['#9b947e',EARTH]}))
    r.wall(pos([[-20,7],[-12.4,7.2],[-12,12.6],[-19.6,14.4]]),[[-19,8,5.4],[-15.5,8,5],[-13,7.6,8.4],[-12.6,10,3.4],[-12.4,12.6,5],[-19.6,12,3]],{rag:.4,step:.9,foot:-5,inner:[pos([[-18.8,8.4],[-13.8,8.5],[-13.4,11.6],[-18.6,12.9]])],windows:[[-12.2,10,.9,1.1,1.9,'rect']]})
    // The gable that stands up over everything, thin and steep
    r.wall(pos([[-19.6,14.3],[-12,12.4],[-11.8,13.5],[-19.2,15.5]]),[[-19.4,14.9,8.2],[-18,14.5,9.6],[-17,14.2,12.4],[-15.8,13.9,12.2],[-15,13.7,9],[-13.6,13.3,8],[-12,13,6]],{rag:.25,step:.6,foot:-5,windows:[[-14.6,13.9,2,1.2,2.2,'rect','dark'],[-17.2,14.6,-1.4,1.2,2.2,'rect','dark']]})
    strip([[-18.2,20.2,4.6],[-18.8,17,5.2],[-19.4,14.4,7.6]],1.2,{rag:.4,foot:-16,windows:[[-19,16.4,.4,1,2,'rect']]});strip([[-12,13,3.6],[-11.4,16.4,5.4],[-11,19.6,9.6]].reverse(),1.3,{rag:.5,step:.8,foot:-14,windows:[[-11.4,16.6,.6,1,2,'rect']]});strip([[-11,19.8,9.8],[-12.4,20,4],[-14,20,1.2],[-18,20,2]],1.1,{rag:.3,step:.7,foot:-16})
    cliff([[-10.6,19.4,-.2],[-12,20.6,-3],[-13.4,21.4,-6]],[[-9.4,20.8,-12.4],[-11.2,22.4,-12.4],[-13,23.4,-12.4]],8,.4)
  })
  k.using({...story(['South-western tower','Südwestturm'],['One of the round towers that Bérenger de Roquefeuil added between 1482 and 1530. The gallery on corbels is partly gone.','Einer der runden Türme, die Bérenger de Roquefeuil zwischen 1482 und 1530 anbauen ließ. Der Umgang auf Kragsteinen ist teilweise verschwunden.']),ink:WARM},()=>{
    const [x,z]=[-16.3,23.2],R=4.25,B=round(x,z,R,40),S=b=>side(x,z,R,b,2.4);k.solid(B,-9.6,7.4);k.solid(round(x,z,R+.02,40),-17,-9.5,{out:1});k.corbels(B,6.5,{out:.52,high:1,wide:.34,every:.72});const C=round(x,z,R+.55,40);k.solid(C,7.5,7.9,{top:[FLOOR,PAVING]});r.wall(round(x,z,3.5,32),[[x,z-3,10.4],[x-3,z,9.6],[x+2,z+2.8,9.8],[x+3,z,8.6],[x-2,z+3,8.6]],{rag:.22,step:.8,foot:7.6,inner:[round(x,z,2.5,24)]})
    win(S(193),1.2,5,.9,2.1,{cross:[0,1],back:'#c3b79c'});win(S(193),1.2,.4,.9,2.4,{cross:[0,1]});slit(S(222),1.2,-5.6,.2,.9);slit(S(150),1.2,-3,.2,1);win(S(268),1.2,1,.9,2);for(const b of [185,240,290])gun(S(b),1.2,-9.2,.9)
  })
}

function south(k,m,r,{strip,win,slit,gun,door,drum,cliff}){
  const {loose,block}=m
  k.using({...story(['Southern buildings','Südliche Gebäude'],['Broken walls in the south belong to service buildings around a passage below the keep.','Die zerbrochenen Mauern im Süden gehören zu Wirtschaftsgebäuden an einem Durchgang unterhalb des Wohnturms.']),kind:RUBBLE,ink:'#c4b392'},()=>{
    // The turret with its window beside the arched passage
    const [x,z]=[-.2,13.4];k.solid(round(x,z,1.9,24),-15,-1);r.wall(round(x,z,1.9,24),[[x-1,z-1,1.4],[x+1,z+1,.2]],{rag:.4,step:.7,foot:-1.2,inner:[round(x,z,1.2,18)]});win(side(x,z,1.9,235,2),1,-4.6,.9,1.6,{cross:[0,1]})
    const f=face([-.6,15.6],[.4,20.6]),out=[[-.4,15.4,-.8],[.4,20.2,-3.6]];strip([[.4,20.4,-4.4],[-.3,17,-3.6],[-.6,15,-.6]],1.2,{rag:.4,foot:-16});door(face([-.6,15],[.4,20.4]),2.9,-10.6,2.3,3.4,'round',.12,.35);r.wall(pos([[.4,20.4],[9.2,21.4],[9.4,20.2],[.4,19.2]]),[[.4,20,-5],[3,20.4,-4],[5,20.6,-1.6],[7,20.8,.4],[9,21,2]],{rag:.5,step:.9,foot:-17,windows:[[5,20.9,-7.4,.8,1.6,'rect','dark'],[7.6,21.1,-3.4,1,1.9]]})
    strip([[9.6,12.6,1.6],[9.7,16,.4],[9.4,21.4,2]],1.1,{rag:.5,foot:-13,windows:[[9.6,14.4,-3.8,1,1.9]]})
    r.wall(pos([[-1.2,15.2],[9.4,15.4],[9.4,16.4],[-1.2,16.2]]),[[-1,15.8,1],[3,15.8,.2],[6,15.8,-1],[9,16,1]],{rag:.5,step:.9,foot:-13,windows:[[2,16.3,-6.4,.9,1.8,'rect','dark'],[6,16.3,-4.2,1.1,2]]});r.line([3.2,11.4],[3.4,15.6],.9,.4,{rag:.4,foot:-9})
    r.wall(pos([[5,10.2],[10.4,12.6],[10,13.8],[4.8,11.4]]),[[5,10.6,2.2],[7.6,11.8,1.8],[10,13,2.8]],{rag:.5,step:.8,foot:-9})
    k.using({ink:'#8f8b7c'},()=>k.solid(pos([[.4,16],[9.2,16.2],[9.2,20.4],[.8,19.4]]),-16,-10.8,{top:['#8f8a70',EARTH]}))
  })
  k.using({...story(['Southern gate','Südtor'],['A pointed archway in a tall wall with battlements leads from the foot of the towers up into the castle.','Ein Spitzbogen in einer hohen Mauer mit Zinnen führt vom Fuß der Türme hinauf.']),ink:WARM,kind:RUBBLE},()=>{
    const a=[11,25.8],b=[16.2,20.6],f=face(a,b),e=face([9.2,21.2],a);k.solid(pos([a,b,[15,19.4],[13.6,20.6],[10.6,23.6],[10.3,21],[9.2,21.2]]),-20,-5,{out:.3,top:[FLOOR,PAVING]});k.parapet([[9.2,21.2],a,b],-5,{closed:false,thick:.5,breast:.4,high:.9,merlon:1.1,gap:1.2,loops:false});door(f,3.9,-13.2,2.3,5,'pointed',.08,.35);gun(e,2.4,-12.4,.6);slit(f,1.2,-9,.2,1.2)
    k.solid(round(11,25.6,.75,14),-20,-3.6)
  })
}

function east(k,m,r,{strip,drum,win,slit,gun,door}){
  const {loose,block}=m
  k.using({...story(['Eastern towers','Osttürme'],['Two round towers were added with a new building east of the keep between 1482 and 1530.','Zwei runde Türme kamen zwischen 1482 und 1530 mit einem neuen Bau östlich des Wohnturms hinzu.']),ink:'#cbb993'},()=>{
    const [x,z]=[16.4,16],S=(b,X=x,Z=z,R=4.3)=>side(X,Z,R,b,2.4);drum(x,z,4.3,-18,-.4,{floor:-5,low:-12,out:.6,rag:.5,thick:1.4});win(S(202),1.2,-4.4,.9,2.8,{cross:[0,2],back:'#b9a27c'});win(S(140),1.2,-4,.9,2);gun(S(182),1.2,-9.6,.8);gun(S(120),1.2,-9.6,.8);slit(S(225),1.2,-8,.2,1)
    const [a,b]=[21,-16.2];k.solid(round(a,b,4.2,36),-18,-12,{out:.6});k.solid(round(a,b,4.2,36),-12.1,-4,{top:[FLOOR,PAVING]});r.wall(round(a,b,4.2,36),[[a-3.6,b+2,3.4],[a,b-4,.6],[a+4,b,1.4],[a+1,b+4,4.2],[a-3,b-3,3.8]],{rag:.3,step:1,foot:-4.3,inner:[round(a,b,2.9,28)]});win(S(150,a,b,4.2),1.2,-3.6,.9,2.2,{cross:[0,1]});gun(S(150,a,b,4.2),1.2,-11.4,.8);slit(S(110,a,b,4.2),1.2,-4,.3,1.2);slit(S(60,a,b,4.2),1.2,-6,.2,1.2);slit(S(330,a,b,4.2),1.2,-6,.2,1.2);win(S(300,a,b,4.2),1.2,-1.4,.8,1)
  })
  k.using({...story(['Eastern range','Ostflügel'],['Of the building between the two eastern towers the ground walls and a ruined block are left.','Von dem Bau zwischen den beiden Osttürmen blieben Grundmauern und ein zerfallener Block.']),kind:RUBBLE,ink:ROUGH},()=>{
    strip([[2.4,-14.6,1],[8,-14.4,-.2],[13,-14.4,-.4],[17.6,-14.2,.2]],1.7,{rag:.3,foot:-15,windows:[[5.6,-14.4,-2.6,.6,2,'rect']]})
    strip([[19.3,-12.6,-6],[19.3,-5,-7.4],[19,2.6,-7]],1,{rag:.3,foot:-16});r.line([13.3,-12.4],[13.2,2.6],.7,-3.4,{rag:.3,foot:-9})
    r.wall(pos([[11.4,2.6],[18.4,2.2],[17.8,12.8],[11.2,12.2]]),[[12,3,.2],[15,2.6,.8],[18,2.4,-.6],[18,7,-2],[17.6,12.6,.4],[14.4,12.4,2.4],[11.4,12,-1],[11.4,7,-3.4]],{rag:.6,step:.9,foot:-16,inner:[pos([[12.6,3.7],[17.2,3.4],[16.7,11.6],[12.4,11.1]])],windows:[[18.2,5,-6.2,1.1,2],[18,9,-6.2,1.1,2],[14.6,2.4,-3.6,1,1.8]]})
    r.line([11.6,.4],[17.6,.2],.8,[[11.6,.4,-2.4],[17.6,.2,-6.6]],{rag:.5,foot:-10})
  })
}

function barbican(k,m,r,{strip,drum,win,slit,gun,door,cliff}){
  const {loose,block}=m,W=[[-20.6,-28.6,4],[-17.8,-32.4,4.2],[-14.2,-37,4],[-14.2,-44,4],[-14.6,-50,5],[-12.2,-54.8,6.2],[-7.4,-58,7.4],[-1,-57.2,7],[3,-53.6,6.6],[6,-50.4,6.4],[9,-48.4,6.6],[12.6,-48.2,5],[12.2,-42,3],[10.6,-35,3],[9.8,-27,3]]
  k.using({...story(['Barbican','Barbakane'],['The large fore-work before the ditch has thick walls and a tower of its own. Whoever wanted to reach the gate had to cross its court first.','Das große Vorwerk vor dem Graben hat dicke Mauern und einen eigenen Turm. Wer zum Tor wollte, musste erst seinen Hof durchqueren.']),kind:RUBBLE,ink:'#beb29b'},()=>{
    strip(W.slice(0,5),3,{rag:.2,foot:-9,windows:[[-15,-34,.2,.9,1.9]]});strip(W.slice(4,11),2.7,{rag:.2,foot:-9});strip(W.slice(10),1.9,{rag:.25,foot:-11})
    // Mouths for guns, a door to a stair, and the way in from the north-east under an arch
    for(const [a,b,u,y] of [[4,3,3,-2.4],[3,2,3,-2.4],[2,1,3,-1.6],[13,12,4,-1.6]].map(([i,j,u,y])=>[W[i],W[j],u,y])){const f=face(a,b);gun(f,u,y,1,.02)}
    for(const [a,b,u] of [[W[5],W[4],2.6],[W[7],W[6],3]])slit(face(b,a),u,1.6,.2,1.2,.02)
    door(face(W[9],W[8]),2.2,0,2.2,3.4,'round',.06,.35);const n=face([.9,-51.6],[4,-48.4]);door(n,2,0,2.2,3.2,'round',.35,.3)
    door(face([-11.2,-37.6],[-17.4,-29.8]),4,0,1.1,2,'rect',.12,.2)
    drum(12.4,-48,2,-11,7,{floor:4,thick:.7,rag:.4});k.using({ink:ROCK},()=>k.solid(pos([[-20.4,-28.4],[10,-27.6],[10,-31],[-18,-31.4]]),-17,-.3,{out:.3,top:[GRASS,EARTH]}))
    r.line([4.6,-58.6],[-6,-60.4],1.1,-.8,{rag:.4,foot:-8});r.line([4.8,-58.6],[5,-54],1.1,-.4,{rag:.4,foot:-8});r.line([-20.6,-28.4],[-38,-29.2],1,[[-20.6,-28.4,-8.6],[-38,-29,-9]],{rag:.3,foot:-17})
  })
  k.using({...story(['Tower of the barbican','Turm der Barbakane'],['A round tower guards the eastern side of the fore-work. Its flat roof is of stone slabs.','Ein runder Turm deckt die Ostseite des Vorwerks. Sein flaches Dach besteht aus Steinplatten.']),ink:'#c2b7a1',kind:RUBBLE},()=>{
    const [x,z]=[15,-31];k.solid(round(x,z,4.6,40),-14,-8,{out:.6});k.solid(round(x,z,4.6,40),-8.01,4.2);loose(TRIM,PLAIN,()=>k.cone(x,z,4.76,4.76,4.1,4.35,40));k.using({ink:LAUZE,kind:SLATE},()=>k.cone(x,z,4.8,.2,4.35,5.6,40));for(const b of [40,90,140])gun(side(x,z,4.6,b,2),1,-6,.9);for(const b of [65,115])slit(side(x,z,4.6,b,2),1,-1,.2,1.2)
  })
  k.using({kind:RUBBLE,ink:ROUGH},()=>{
    // Foundations of rooms in the court, and the two walls that cross the ditch on their way to the east
    for(const [a,b] of [[[-1.6,-32.6],[-1.2,-28.6]],[[-1.4,-28.8],[9,-28.4]],[[3.4,-36],[3.4,-28.8]],[[3.4,-36],[9.6,-35.6]],[[8.6,-35],[4.4,-29.4]]])r.line(a,b,.7,.7,{rag:.4,foot:-1.4})
    for(const [x,y] of [[7,-2.8],[10.4,-4.6]])r.line([x,-27.6],[x,-14],1.1,y,{rag:.35,foot:-14,windows:[[x-.6,-22.4,-11.4,2.2,4.4,'round'],[x-.6,-17.8,-11.4,2.2,4.4,'round']]})
  })
  // The stage of timber that stands in the ditch in summer
  k.using(story(['Stage in the ditch','Bühne im Graben'],['A wooden floor stands in the ditch west of the bridge.','Im Graben westlich der Brücke liegt ein Boden aus Holz.']),()=>loose('#a98f6c',WOOD,()=>{k.box(frame(-13.6,-21.4,0),8.4,9.4,-15.4,-14.2);for(let i=0;i<14;i++)k.box(frame(-18+i*.68,-21.4,0),8.4,.05,-14.2,-14.17)}))
}

function lower(k,m,r,{strip,drum,win,slit,gun,door,cliff},ground){
  const {loose}=m
  k.using({...story(['Lower wall','Untere Mauer'],['A second, lower ring of irregular terraces lies around the castle. It was laid out for guns.','Ein zweiter, niedrigerer Ring aus unregelmäßigen Terrassen umgibt die Burg. Er war für Geschütze angelegt.']),kind:RUBBLE,ink:'#c0b295'},()=>{
    const S=[[-19.6,35,-10.2],[-23.4,34,-10],[-26.4,31,-9.4],[-28.4,27.4,-8.8]],T=[[9.6,22.4,-9.6],[5,25.4,-9.4],[0,28,-9.6],[-5,30,-9.8],[-10,32.2,-10],[-15,34.6,-10.2]],E=[[25.6,7.6,-14],[27.6,12,-12.4],[27,17.6,-12.2],[25.2,21.6,-12.2],[22,25.4,-12.2],[17,26.8,-12.2],[11,26.6,-12]],N=[[17.6,-26.2,-8.6],[23.4,-24.8,-9.6],[27,-22.4,-10.6],[29.4,-19.8,-11.4],[30.2,-13.8,-12.6],[27.6,-3,-13],[25.2,7.6,-13.4]]
    for(const l of [S,T,E,N])strip(l,1,{rag:.18,foot:-24,out:.1})
    for(const [l,i,u] of [[S,0,2],[S,2,2],[T,1,3],[T,3,3],[E,3,2],[E,4,3]])gun(face(l[i+1],l[i]),u,l[i][2]-3,.8,.12)
    drum(31.8,-17,2.2,-22,-11.4,{floor:-12.8,thick:.6,rag:.4});const [x,z]=[-17.5,36.4];drum(x,z,2.3,-23,-10,{floor:-11.6,thick:.7,out:.4,rag:.2});gun(side(x,z,2.3,190,2),1,-13.4,.7,.05);gun(side(x,z,2.3,260,2),1,-13.4,.7,.05)
    strip([[-31,24.6,-14],[-41,24,-14.2],[-54,30,-14.4],[-60,15.4,-14.4]],.9,{rag:.15,foot:-22});strip([[-60.6,15,-14.2],[-61,-4,-14],[-52,-9,-12.6],[-39,-9.6,-10.4]],1,{rag:.25,foot:-20})
    drum(-52.4,-7.6,2.4,-19,-10.6,{floor:-12,thick:.6,rag:.5});door(face([-52,-8],[-39,-8.6]),9,-14.8,1.1,2,'rect',.06,.2)
  })
  k.using({...story(['Casemates','Kasematten'],['Low vaulted chambers with roofs of stone slabs stand at the foot of the towers. Guns in them could sweep the ditch.','Niedrige gewölbte Kammern mit Dächern aus Steinplatten stehen am Fuß der Türme. Geschütze darin konnten den Graben bestreichen.']),kind:RUBBLE,ink:'#c8b795'},()=>{
    const a=pos([[-33,19],[-33.4,22],[-32.6,25],[-30.4,27],[-28,27.4],[-27.4,16.4],[-29.8,16]]);k.solid(a,-22,-9.4,{out:.4});const top=[-29.2,21.4];k.using({ink:LAUZE,kind:SLATE},()=>{const o=pos(grow(a,.3));for(let i=0;i<o.length;i++){const p=o[i],q=o[(i+1)%o.length];k.tri([q[0],-9.4,q[1]],[p[0],-9.4,p[1]],[top[0],-6.8,top[1]],[[0,0],[2,0],[1,2]])}k.lid(o,-9.4)});gun(side(-29.6,21.6,3.7,262,2),1,-13,.8,.4);win(side(-29.6,21.6,3.7,285,2),1,-12.4,.5,1.2,{cross:[0,0],o:.3})
    k.solid(round(-15.4,-15,3.2,28),-18,-11.4,{out:.3});k.using({ink:LAUZE,kind:SLATE},()=>k.cone(-15.4,-15,3.45,.3,-11.4,-9.2,28));for(const b of [300,30])gun(side(-15.4,-15,3.2,b,2),1,-14.2,.9,.05);win(side(-15.4,-15,3.2,330,2),1,-13.2,.6,1,{cross:[0,0]})
  })
}

function garden(k,m,t,p){
  const {loose}=m
  // Beds with hurdles and a fence on the southern terrace
  k.using(story(['Garden','Garten'],['Beds of herbs and vegetables between woven hurdles lie on the terrace below the rock.','Unterhalb des Felsens liegen auf der Terrasse Beete mit Kräutern und Gemüse zwischen Flechtzäunen.']),()=>{
    for(const [x,z,l,w] of [[-6.4,22.6,3,2],[-3,21.6,2.8,2],[-5.4,25.6,3,2],[-2,24.4,2.8,2]]){const f=frame(x,z,72);loose('#7d6a55',WOOD,()=>k.box(f,l,w,-12,-10.5));loose('#6d8a45',LEAVES,()=>k.box(f,l-.3,w-.3,-10.6,-10.2))}
    loose('#85745f',WOOD,()=>{const a=[-9.6,29.2],b=[2.4,23.8],n=40;for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;k.box(frame(x,z,70),.05,.1,-11.4,-9.9+.08*chance(x,z))}k.beam([a[0],-10.2,a[1]],[b[0],-10.2,b[1]],.06)})
  })
  for(const [x,z,h] of [[-12,-47,2],[2,31,3],[-6,34,3.4],[20,30,4],[25,28,4.6],[31,14,5],[-23,38,2.6]])p.tree(x,z,{h,kind:'bush',ink:['#6a7f42','#5c7540','#58703a'][Math.floor(k.roll()*3)]})
}

/** The church beside the castle; its outline and roofs are measured. */
function church(k,m,{door,slit}){
  const {loose}=m,P=(u,v)=>[-28.5+.94*u+.342*v,-62.5-.342*u+.94*v],STONES='#cdbf9f',ROOF='#8f6f5d'
  k.using({...story(['Church of Saint Michael','Kirche Sankt Michael'],['The chapel of the castle stands beside the barbican. It has been a listed monument since 1963.','Die Kapelle der Burg steht neben der Barbakane. Seit 1963 steht sie unter Denkmalschutz.']),kind:RUBBLE,ink:STONES},()=>{
    const hall=(u0,u1,v0,v1,a,b,ridge,mid=(v0+v1)/2)=>{
      const low=Math.min(a,b);k.solid(pos([P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)]),-9,low)
      const q=(u,v,y)=>at(P(u,v),y),both=(...c)=>{k.polygon(c);k.polygon([...c].reverse())};for(const u of [u0,u1])both(q(u,v0,low-.05),q(u,v1,low-.05),q(u,v1,b),q(u,mid,ridge),q(u,v0,a));for(const [v,y] of [[v0,a],[v1,b]])if(y>low)both(q(u0,v,low-.05),q(u1,v,low-.05),q(u1,v,y),q(u0,v,y))
      k.using({ink:ROOF,kind:TILES,loose:'roof'},()=>{const e=.35,s0=(ridge-a)/((mid-v0)||1),s1=(ridge-b)/((v1-mid)||1);if(mid-v0>.1)both(q(u0-e,v0-e,a-e*s0+.12),q(u1+e,v0-e,a-e*s0+.12),q(u1+e,mid,ridge+.12),q(u0-e,mid,ridge+.12));if(v1-mid>.1)both(q(u0-e,v1+e,b-e*s1+.12),q(u1+e,v1+e,b-e*s1+.12),q(u1+e,mid,ridge+.12),q(u0-e,mid,ridge+.12))})
    }
    hall(-9.2,9.6,-3.6,3.4,4,4,7.1);hall(-5.8,6.8,-8.8,-3.5,3.8,3.8,6);hall(-1.6,5.9,3.3,9.4,2.6,2.4,6);hall(-9.1,-1.7,3.3,8.2,3,.7,3,3.3)
    // The wall for the bells
    const w=pos([P(-4.4,-8),P(-3.3,-8),P(-3.3,-3.6),P(-4.4,-3.6)]),f=face(P(-4.4,-8),P(-4.4,-3.6));k.solid(w,3,9.4);k.solid(pos([P(-4.3,-6.8),P(-3.4,-6.8),P(-3.4,-4.8),P(-4.3,-4.8)]),9.3,10.2);for(const u of [1.3,3.1])door(f,u,6.7,.8,1.7,'round',0,.15)
    const s=face(P(-1.6,9.4),P(5.9,9.4)),l=face(P(-9.2,-3.6),P(-9.2,3.4));door(s,2.4,-4,1.2,2.2,'round',0,.25);slit(s,5.4,-1.4,.4,1.3);door(l,3.5,-3.6,1.5,2.7,'pointed',0,.3);slit(l,3.5,2.4,.5,1.6);const e=face(P(9.6,3.4),P(9.6,-3.6));slit(e,3.5,-.4,.6,2.2)
    loose('#4a4c4b',IRON,()=>{const [x,z]=[-20.6,-50.8];k.beam([x,-6,z],[x,2.4,z],.12);k.beam([x-.8,1.2,z],[x+.8,1.2,z],.1)})
  })
}

export const castle=surveyed({
  id:'bonaguil',name:['Château de Bonaguil','Burg Bonaguil'],place:['France','Frankreich'],spot:[1.01436,44.53818],zero:169,survey:250,office:'fr',woods:[250,.06],park:200,reach:250,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:clearOf(BARE),level:[[[[-39,-14],[-37,-26],[-22,-28],[-8.8,-28],[-8.8,-13],[-17,-10],[-18,0],[-20,14],[-30,16],[-40,2]],-15],[[[-8.8,-28],[19,-27.6],[24,-22],[17,-12],[-8.8,-13]],-11.2],[[[-17,-12],[19.4,-12.6],[17,20],[11.4,25],[9.4,21],[-1,18.6],[-12,21],[-20,16],[-20,0]],-14],[[[-27.6,16],[-19,16],[-12,20],[0,18],[9,20],[8,22.4],[0,26],[-15,32.4],[-22.6,32],[-26.6,27]],-11.2],[[[18,-12],[25,-10],[24,8],[25.6,12],[23.6,20],[17,24.6],[12.4,24.6],[15,18]],-13.2],[[[-13,-37],[-13,-52],[-6,-56],[1,-54],[10,-47],[9.6,-28],[-19,-28.6]],0]],
  look:{loose:true,wall:['#dccba8',6],trim:'#e6dcc6',windows:{wide:.9,high:1.4,every:3.6,story:2.9},parts:[]},
  soil:{uGrass:'#758f47',uDry:'#8d9a5c',uSoil:'#b09f7e',uRock:'#98938a',uTree:'#41592f',uPath:'#c4b797'},
  home:[[-8,-2,0],214,12,118],mini:{view:[[-8,0,-6],210,22,105],foot:-20},
  sights:[[['South-western front','Südwestfront'],[-9,-1,6],206,7,84],[['Keep like the bow of a ship','Wohnturm wie ein Schiffsbug'],[0,5,-4],62,6,56,undefined,[290,38]],[['Gate and bridge','Tor und Brücke'],[-9,3.4,-14],4,6,36],[['Great tower','Großer Turm'],[-27,-3,0],272,4,64],[['Barbican and ditch','Barbakane und Graben'],[-6,-5,-30],300,24,84],[['Living quarters and court','Wohnräume und Hof'],[-14,2,1],22,46,34],[['From above','Von oben'],[-4,0,-10],196,56,150]],
  stages:[[2026,['Today','Heute'],['A ruin with nearly all its walls: the pointed keep, four round corner towers and the great barbican.','Eine Ruine mit fast allen Mauern: der spitze Wohnturm, vier runde Ecktürme und die große Barbakane.']]],
  story:[['The castle stands on a rock above a narrow valley. It is first mentioned in 1271. Of that time the core of the keep is left.','Die Burg steht auf einem Felsen über einem engen Tal. 1271 wird sie zum ersten Mal erwähnt. Aus dieser Zeit blieb der Kern des Wohnturms.'],
    ['Between 1445 and 1482 the keep got its pointed form. Then Bérenger de Roquefeuil, who lived from 1448 to 1530, had walls, ditches and towers built for more than thirty years: a barbican, six towers and seven drawbridges. The castle was never attacked.','Zwischen 1445 und 1482 erhielt der Wohnturm seine spitze Form. Danach ließ Bérenger de Roquefeuil, der von 1448 bis 1530 lebte, mehr als dreißig Jahre lang Mauern, Gräben und Türme bauen: eine Barbakane, sechs Türme und sieben Zugbrücken. Angegriffen wurde die Burg nie.'],
    ['In the 18th century Marguerite de Fumel made it comfortable to live in. In the Revolution it lost its roofs and floors. The town of Fumel bought the ruin in 1860, the keep was repaired from 1882 to 1896, and since 1914 the castle has been a listed monument.','Im 18. Jahrhundert richtete Marguerite de Fumel sie wohnlich ein. In der Revolution verlor sie Dächer und Decken. 1860 kaufte die Stadt Fumel die Ruine, von 1882 bis 1896 wurde der Wohnturm ausgebessert, und seit 1914 steht die Burg unter Denkmalschutz.']],
  about:['The ground and the place, width and height of keep, towers and walls come from the laser survey of the French mapping agency. The outline and roofs of the church are measured too, but its walls are drawn without photographs. Windows, corbels, merlons, gates and the broken tops of the walls are drawn by hand after photographs. Estimated are the windows on the far sides, the feet of the walls, the floors inside the ruins and the shape of the rock, which is simplified. Rooms are not shown.','Gelände sowie Ort, Breite und Höhe von Wohnturm, Türmen und Mauern stammen aus der Laservermessung des französischen Kartenamts. Auch Umriss und Dächer der Kirche sind gemessen, ihre Wände aber ohne Fotografien gezeichnet. Fenster, Kragsteine, Zinnen, Tore und die gebrochenen Mauerkronen sind nach Fotografien von Hand gezeichnet. Geschätzt sind die Fenster auf den abgewandten Seiten, die Mauerfüße, die Böden in den Ruinen und die Form des Felsens, die vereinfacht ist. Innenräume sind nicht dargestellt.'],
  bare:BARE,more,
  sources:[['Ministère de la Culture, POP: Château de Bonaguil (French)','https://pop.culture.gouv.fr/notice/merimee/PA00084226'],['Routard: Château de Bonaguil (French)','https://www.routard.com/fr/guide/france/aquitaine-bordelais-landes/lot-et-garonne/chateau-de-bonaguil'],['Monumentum: Château de Bonaguil (French)','https://monumentum.fr/monument-historique/pa00084226/saint-front-sur-lemance-chateau-de-bonaguil']]
})
