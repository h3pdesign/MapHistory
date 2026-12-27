import {pave,surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {blend,clearOf,round,shade,turned,valois} from './valois.js'
import {area,ASHLAR,DARK,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {chance} from './ruin.js'

// Drawn by hand after photographs. 0 is the court, 50 m above the sea. No laser has flown here: the plan is that of OpenStreetMap and the
// aerial picture, and three photographs from the river were solved over it for the heights.
const STONE='#c3b9a5',COURT='#cfc6b4',SCHIST='#aba08d',DIM='#8f8778',TRIM='#d8cfbc',GOLD='#d3c29c',SLATES='#747a80',LEAD='#868c91',RED='#8e3a38',ROCK='#6f695e',GREEN='#5f7440',HEDGE='#5b6f3a'
const BARE=[[[-37,-33],[-25,-36],[-14,-48],[4,-50],[28,-58],[44,-56],[48,-42],[64,-26],[71,-10],[76,62],[66,76],[54,76],[26,36],[-12,8],[-37,-22]],[[-114,-2],[-104,4],[-86,-42],[-96,-48]],[[27,-181],[38,-181],[38,-169],[27,-169]]]
const T=turned(0,0,135.5),{P,F}=T
// No tree right before the eye of the first view, on the other bank of the river.
const VIEW=(x,z)=>Math.hypot(x+62,z-95)<42
// The wing in its own axes: u to the south-east, v to the river. Round towers: [u, v, radius, eaves, tip].
const WEST=[-40.4,1.3,5.7,15.5,28.8],MID=[-3.2,4.6,4.8,14.4,26.4],EAST=[37.4,1.6,5.4,16,29.6]
const CA=[36.3,-9.7],CB=[-18.9,-5.8],CC=[-37.6,-8.6],RA=[-35.6,5.2],RB=[-22.4,7.3],RC=[-8.2,6.7],RD=[1.6,6.1],RE=[32,4.7]
const EAVES=7.1,RIDGE=15.9,LOW=5.9
const line=(a,b)=>u=>a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]),court=u=>u>CB[0]?line(CB,CA)(u):line(CC,CB)(u),river=u=>u<RB[0]?line(RA,RB)(u):u<-3?line(RB,RC)(u):line(RD,RE)(u)
// The ridge bends with the house.
const top=u=>u<-19?-1.9+(u+37.6)*.13:.4-(u+19)*.05
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r
// Walls of the terraces, the outside on the left hand.
const NORTH=[[-24.5,-31.3],[-11.9,-35.4],[-13.9,-37.7],[-14,-41.7],[-12.9,-44.7],[-9.8,-46.6],[-5.9,-47],[-3,-46.1],[-.7,-43.8],[2.6,-44.3],[2.4,-46.9],[4.7,-49.5],[8.3,-51.2],[11.4,-50.7],[14.1,-49.3],[15.6,-46.8],[16.4,-43.8],[31,-47.6]],EASTERN=[[40,-44.2],[50.1,-39.6],[61.8,-24.2],[68.5,-11],[69.2,36.3],[70.3,44.5],[73.9,62.7],[67,72.6]]
const BASTION=[[67,72.6],[63.6,72.5],[59.8,73.2],[59.2,73.9],[58.3,74.1],[57.6,73.9],[57,73.1],[55.6,67.4],[54.4,62.2],[53,62.9],[51.2,63.1],[50.4,62.2],[49.4,60.1],[49.1,56.8],[49.8,55.6],[50.3,55.3],[54.5,54.9],[52.5,49.1],[48.2,49.6],[46.2,49.2],[42.5,47.5],[39.4,45.5],[37.5,43.3],[36.5,41.2],[35.8,37.8],[34.4,37.7],[29.1,32.3]]
const WESTERN=[[-34.6,-30.2],[-37.7,-31.7],[-46.4,-44],[-47.5,-52],[-54,-57.5],[-64.3,-64.6],[-66.9,-68.6],[-67.6,-79],[-69.4,-92.3]]
const LEVEL=[[-24,-31],[-12,-35],[-14,-42],[-9.8,-46],[-3,-45.6],[2.6,-44],[4.7,-49],[11.4,-50],[16.4,-43.6],[31,-47],[40,-44],[50,-39.4],[61.6,-24],[68.2,-11],[69,36.3],[73.5,62.7],[67,72.2],[58,73.6],[54.6,62],[50.6,61.6],[49.6,56.4],[54.6,55],[52.6,48.8],[46.2,48.8],[39.6,45.2],[36,37.6],P(38,4),P(-38,0)]

function more(k,ground,p,data){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#5a5f62'}),o=valois(k,m,{stone:COURT,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o,ground)
  wing(k,m,o,t);front(k,m,o,t);riverside(k,m,o,t);towers(k,m,o,t);prison(k,m,o,t);terraces(k,m,o,t,p);garden(k,m,o,t,p);beyond(k,m,o,t);roofs(k,o,data)
  const beds=[[[5.6,-35.2],[23.6,-40.2],[36,-36.2],[20.6,-18.8]],[[47.6,-34.4],[60,-20.6],[38,1],[28,-9.4]],round(54.8,29.6,10.4,8,22.5)]
  pave(data,[P(-37,-8),P(36,-9),[29,33],[36.5,40],[53,48],[55,60],[59,72],[67,72],[73,62],[69,36],[68.4,14],[56,8],[40,2],[62,-18],[61,-23],[49,-39],[41,-43],[24,-41.5],[3,-36],[0,-44],[-7,-46],[-12,-42],[-11,-34],[-23,-31]],(x,z)=>beds.some(r=>within(r,x,z)))
})}

function tools(k,m,o,ground){
  const {loose,block}=m,spot=(f,u,y,out)=>{const [x,z]=f.at(u,out);return [x,y,z]}
  /** A window of n lights under stone bars, its wooden frame red. */
  function win(f,u,y,w,h,{n=2,cross=[.62],rim=.17,panes=3,ink=TRIM,deep=.36,sill=true}={}){
    const post=.15,one=(w-(n-1)*post)/n,open=m.lights(f,u,y,{n,w:one,h,gap:post,over:false,kind:'rect',deep,back:'pane',sill,ink,frame:rim?[ink,rim]:undefined,bars:panes?[2,panes,'#7d5350']:undefined})
    loose(ink,PLAIN,()=>{for(const t of cross)block(f,u-w/2,u+w/2,y+h*t-post/2,y+h*t+post/2,-.05,-deep+.05)})
    loose(RED,WOOD,()=>{for(let i=0;i<n;i++){const a=u-w/2+i*(one+post),b=a+one,e=.07;for(const [q,s] of [[a,a+e],[b-e,b]])k.quad(spot(f,q,y,.06-deep),spot(f,s,y,.06-deep),spot(f,s,y+h,.06-deep),spot(f,q,y+h,.06-deep));for(const v of [0,...cross,1]){const q=Math.max(y,Math.min(y+h-e,y+h*v+(v===0||v===1?0:post/2)));k.quad(spot(f,a,q,.065-deep),spot(f,b,q,.065-deep),spot(f,b,q+e,.065-deep),spot(f,a,q+e,.065-deep))}}})
    return open
  }
  /** Lines of stone on a face: [[u, y], ...]. */
  const trace=(f,list,out=.05,w=.08,h=w)=>{for(let i=0;i<list.length-1;i++){const [a,b]=[list[i],list[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/l*h/2,y=(b[0]-a[0])/l*h/2,q=(c,s,d)=>spot(f,c[0]+x*s,c[1]+y*s,out+d*w/2);k.quad(q(a,-1,1),q(b,-1,1),q(b,1,1),q(a,1,1));k.quad(q(a,1,1),q(b,1,1),q(b,1,-1),q(a,1,-1));k.quad(q(a,-1,-1),q(b,-1,-1),q(b,-1,1),q(a,-1,1))}}
  /** A curved hood that ends in a flower, over an opening w wide whose arch springs at y. */
  function ogee(f,u,y,w,{h=w*.72,ink=TRIM,tip=.5,out=.1}={}){
    const c=[[1,0],[.97,.24],[.82,.46],[.55,.64],[.28,.78],[.1,.94],[0,1.12]]
    loose(ink,PLAIN,()=>{for(const s of [-1,1]){trace(f,c.map(([a,b])=>[u+s*a*w/2,y+b*h]),out,.17,.15);block(f,u+s*w/2-.13,u+s*w/2+.13,y-.24,y+.06,.2);for(const [a,b] of [[.9,.5],[.45,.8]])block(f,u+s*a*w/2-.09,u+s*a*w/2+.09,y+b*h,y+b*h+.18,.2)}
      const [x,z]=f.at(u,out);k.cone(x,z,.07,.07,y+h*1.05,y+h*1.12+tip,5);k.cone(x,z,.07,.2,y+h*1.12+tip*.3,y+h*1.12+tip*.55,6);k.cone(x,z,.2,.05,y+h*1.12+tip*.55,y+h*1.12+tip*.9,6)})
  }
  /** A tall point with rows of leaves. */
  const thorn=(x,y,z,h,r=.13,ink=TRIM)=>loose(ink,PLAIN,()=>{k.cone(x,z,r,.03,y,y+h,5);const n=Math.max(2,Math.round(h/.42));for(let i=0;i<n;i++){const a=y+h*(.12+.8*i/n),q=r*(2.1-1.1*i/n);k.cone(x,z,q*.4,q,a,a+.13,5);k.cone(x,z,q,q*.35,a+.13,a+.22,5)}})
  /** A door of red wood under a hood. */
  function door(f,u,y,w,h){ogee(f,u,y+h-w*.35,w+.5,{tip:.8});return [[f.at(u),y,'round',w,h,.3,'pane']]}
  const leaf=(f,u,y,w,h)=>loose(RED,WOOD,()=>{const r=w/2;k.polygon([[-r,0],[r,0],...Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI)*r,h-r+Math.sin(i/8*Math.PI)*r])].map(([a,b])=>spot(f,u+a,y+b,-.22)));for(const a of [-.02])k.quad(spot(f,u+a,y,-.2),spot(f,u-a,y,-.2),spot(f,u-a,y+h-.1,-.2),spot(f,u+a,y+h-.1,-.2))})
  /** A wall along a line, the outside on its left. */
  const wall=(path,foot,y,{thick=.8,ink=SCHIST,kind=RUBBLE,cope=true}={})=>{const l=k.lengthOf(path,false);k.using({ink,kind},()=>k.band(path,0,l,-thick,0,foot,y,{closed:false}));if(cope)loose(DIM,PLAIN,()=>k.band(path,0,l,-thick-.06,.07,y,y+.12,{closed:false}))}
  /** Bare rock before the foot of a wall: from the height `high` down to the ground `reach` metres away. */
  function cliff(path,high,reach,{low=ground,step=1.5,ink=[ROCK,'#7b7466','#645f56']}={}){
    const l=k.lengthOf(path,false),n=Math.max(1,Math.round(l/step)),dots=[];let i=0,far=0
    for(let j=0;j<=n;j++){const s=l*j/n;let e=Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1]);while(s>far+e+1e-6&&i<path.length-2){far+=e;i++;e=Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1])}const t=(s-far)/e;dots.push([path[i][0]+(path[i+1][0]-path[i][0])*t,path[i][1]+(path[i+1][1]-path[i][1])*t])}
    const N=dots.map((q,j)=>{const a=dots[Math.max(0,j-1)],b=dots[Math.min(n,j+1)],e=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/e,-(b[0]-a[0])/e]}),rows=[[-.05,0],[.3,.12],[.48,.42],[.72,.74],[1,1.02]]
    const w=(j,r)=>{const [a,b]=rows[r],q=dots[j],c=reach*a+(r&&r<4?.55*chance(j>>1,r,2)+.3*chance(j,r,5):0),g=low(q[0]+N[j][0]*reach,q[1]+N[j][1]*reach)-.4;return [q[0]+N[j][0]*c,high+(g-high)*b+(r&&r<4?.5*chance(j,r,7):0),q[1]+N[j][1]*c]}
    const tint=(j,r)=>shade(ink[0],ink[1+(j>>2)%(ink.length-1)],.5+.45*chance(j>>1,r>>1,4)+.12*chance(j,r,9)),X=(j,r)=>[w(j,r),tint(j,r)]
    for(let j=0;j<n;j++)for(let r=0;r<4;r++)k.using({ink:ink[0],kind:PLAIN,loose:true},()=>{const Q=[X(j+1,r+1),X(j,r+1),X(j,r),X(j+1,r)];blend(k,Q.map(q=>q[0]),Q.map(q=>q[1]))})
  }
  /** A chimney of stone across the house (l along u), with a crown of small arches. */
  function flue(u,v,y0,y1,{l=1.4,w=1,crown=true}={}){
    const g=T.box(u-l/2,v-w/2,u+l/2,v+w/2),e=(d)=>T.box(u-l/2-d,v-w/2-d,u+l/2+d,v+w/2+d)
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(g,y0,y1));loose(TRIM,PLAIN,()=>{k.solid(e(.08),y1-1.5,y1-1.38);k.solid(e(.16),y1-.75,y1-.55);if(!crown){k.solid(e(.14),y1-.1,y1+.14);return}k.solid(e(.1),y1-.02,y1+.1);for(const f of [[0,1],[1,2],[2,3],[3,0]].map(([a,b])=>face(e(.05)[a],e(.05)[b]))){const n=Math.max(2,Math.round(f.long/.42));for(let i=0;i<n;i++)k.beam(at(f.at(f.long*i/n),y1-.02),at(f.at(f.long*(i+1)/n),y1+.5),.06);trace(f,[[0,y1+.5],[f.long,y1+.5]],0,.1)}for(const q of e(.05))k.cone(q[0],q[1],.09,.02,y1,y1+1,5)})
    loose('#35332f',PLAIN,()=>k.solid(T.box(u-l/2+.15,v-w/2+.15,u+l/2-.15,v+w/2-.15),y1-.1,y1+.04))
  }
  return {win,trace,ogee,thorn,door,leaf,wall,cliff,flue,spot}
}

/** The body of the house and its great roof. */
function wing(k,m,o,{flue,win}){
  const {loose}=m
  k.using(story(['Main house','Haupthaus'],['The long house of the Rohan family stands between the three towers. It was rebuilt between 1490 and 1510. The family still lives in it.','Das lange Wohnhaus der Familie Rohan steht zwischen den drei Türmen. Es wurde zwischen 1490 und 1510 neu gebaut. Die Familie wohnt noch heute darin.']),()=>{
    const inner=u=>court(u)+1.1
    // Roofs in two halves, each with the bend of the plan; the court side starts behind the balustrade.
    const gaps=[[-29.4,-26.6],[-22.6,-19.2],[-13.95,-10.45],[8,11.4],[16.45,19.75],[24.15,27.25]],us=[-37.6,CB[0],RB[0],-8.2,1.6,36.3,...gaps.flat()].sort((a,b)=>a-b),C=(u,y=EAVES-.05)=>at(P(u,court(u)+.35),y),R=u=>at(P(u,top(u)),RIDGE),V=(u,y=LOW)=>at(P(u,river(Math.max(-35.6,Math.min(32,u)))+.85),y-.15)
    k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<us.length-1;i++){const a=us[i],b=us[i+1];o.up(C(a),C(b),R(b),R(a));
      // The river side flattens towards its eaves.
      const q=u=>{const s=R(u),e=V(u),t=.66;return [s[0]+(e[0]-s[0])*t,RIDGE-(RIDGE-LOW)*.8,s[2]+(e[2]-s[2])*t]};o.up(R(a),R(b),q(b),q(a));const back=gaps.some(([s,e])=>a>s-.01&&b<e+.01),W=u=>back?V(u).map((v,i)=>v+(q(u)[i]-v)*.5):V(u);o.up(q(a),q(b),W(b),W(a));const down=[q(a),q(b),W(b),W(a)].map(([x,y,c])=>[x,y-.2,c]);k.polygon(down);k.polygon(down.reverse());if(!back){const e=[W(a),W(b)];k.quad(...[e[0],e[1]].map(([x,y,c])=>[x,y-.2,c]),e[1],e[0])}}})
    loose(LEAD,PLAIN,()=>{for(let i=0;i<us.length-1;i++)k.beam(R(us[i]),R(us[i+1]),.34,.24)})
    // Walls behind the fronts, and the two gables.
    // Windows of the plain river wall, [u, foot, width, height, lights, bars].
    const low=[[-27.7,-.4,.8,2.2,1,[.34,.68]],[-21.2,-.3,1.5,2.1,2,[.66]],[-12.4,-.2,1.5,2.1,2,[.66]],[-33.3,-3.4,.95,.7,2,[]],[-27.7,-2.9,.7,.5,1,[]],[-24.4,-2.8,.35,.5,1,[]],[-21.1,-2.8,.65,.45,1,[]],[9,0,1.3,2,2,[.66]],[17.3,.1,1.35,2,2,[.66]],[24.9,.1,1.35,2,2,[.66]],[2.5,.4,.75,1,2,[]],[4.6,.5,.75,1,2,[]],[9.2,-2.6,.85,.8,2,[]],[20.1,-2.5,.6,.5,1,[]]].flatMap(([u,y,w,h,n,cross])=>{const [a,b]=u<RB[0]?[RA,RB]:u<-3?[RB,RC]:[RD,RE],f=F(...a,...b);return win(f,(u-a[0])*f.long/(b[0]-a[0]),y,w,h,{n,cross,panes:h>1.5?2:0,sill:h>1.5})})
    const body=[[36.3,inner(36.3)],[CB[0],inner(CB[0])],[-37.6,inner(-37.6)],[-37.2,3],RA,RB,RC,[-3,7],RD,RE,[36.3,2]].map(q=>P(...q));k.using({ink:SCHIST,kind:RUBBLE},()=>k.solid(pos(body),-10,LOW-.2,{openings:low}))
    k.using({ink:SCHIST,kind:RUBBLE},()=>{for(const [u,s] of [[36.3,1],[-37.6,-1]]){
      const f=s>0?F(u,2.6,u,court(u)):F(u,court(u),u,2.6),mid=s>0?2.6-top(u):top(u)-court(u),L=f.long,Y=s>0?[[0,RIDGE-(2.6-top(u))*1.02],[L,EAVES]]:[[0,EAVES],[L,RIDGE-(2.6-top(u))*1.02]],edge=[[0,-2],[L,-2],[L,Y[1][1]+.25],[mid,RIDGE+.35],[0,Y[0][1]+.25]]
      k.plate(f.frame(L/2,-.4),edge.map(([a,b])=>[a-L/2,b]),[],.8);loose(TRIM,ASHLAR,()=>{const a=f.at(0,-.35),b=f.at(mid,-.35),c=f.at(L,-.35);k.beam(at(a,Y[0][1]+.4),at(b,RIDGE+.5),.95,.26);k.beam(at(b,RIDGE+.5),at(c,Y[1][1]+.4),.95,.26)})
      const q=s>0?[[L-3.6,6.6,.7,1.1],[L-3.2,2,.8,1.4]]:[[3.6,8.6,.7,1.2],[3.4,3.4,.9,1.6]];for(const [a,y,w,h] of q){loose(TRIM,PLAIN,()=>m.block(f,a-w/2-.16,a+w/2+.16,y-.16,y+h+.16,.05));loose('#3b444b',GLASS,()=>m.block(f,a-w/2,a+w/2,y,y+h,.07));loose(RED,WOOD,()=>{m.block(f,a-.04,a+.04,y,y+h,.09);m.block(f,a-w/2,a+w/2,y+h*.55,y+h*.55+.07,.09)})}
    }})
    flue(35.6,-5.4,8,18.6,{l:1.1,w:1.7});flue(31.2,-5.6,9.5,19.3,{l:1.1,w:1.2});flue(22.9,-4.4,10.5,18.8,{l:1.6,w:1.1,crown:false});flue(7,-4.2,10.8,19.2,{l:.8,w:2});flue(-5.6,-2.6,12.4,18.7,{l:1.3,w:1.2,crown:false});flue(-24.4,-.6,13.4,19.3,{l:2.9,w:1.2});flue(-29.6,-1.6,13,19.2,{l:1.6,w:1.2});flue(-37,-3.2,11.4,18.8,{l:1.1,w:1.7})
  })
}

/** The court front: ten dormers, each different, with balustrades between them. */
const DORMERS=[33.2,28.1,19,11.4,4.1,-2.6,-11.6,-20.8,-26.7,-31.4],SLIM=[4,8]
const LETTERS={A:[[[0,0],[.42,1],[.84,0]],[[.2,.42],[.64,.42]]],P:[[[.1,0],[.1,1],[.6,.98],[.74,.76],[.58,.5],[.1,.46]]],L:[[[.12,1],[.12,0],[.76,.04]]],U:[[[.1,1],[.12,.2],[.42,0],[.72,.2],[.74,1]]],S:[[[.72,.86],[.4,1],[.12,.78],[.62,.36],[.62,.12],[.36,0],[.08,.14]]]}
function front(k,m,o,{win,trace,ogee,thorn,door,leaf,spot}){
  const {loose,block}=m,facing=u=>u>CB[0]?F(...CA,...CB):F(...CB,...CC),along=(u,east=u>CB[0])=>east?Math.hypot(CA[0]-u,CA[1]-court(u)):Math.hypot(CB[0]-u,CB[1]-court(u))
  k.using({...story(['Court front','Hoffront'],['The front to the court is Flamboyant Gothic, cut in granite. Ten dormers of two storeys rise from it, and the pattern of the balustrade changes from one to the next. In one field the letters read A PLUS.','Die Hoffront ist im Flamboyantstil in Granit gehauen. Aus ihr steigen zehn zweigeschossige Gauben auf, und das Muster der Brüstung wechselt von einer zur nächsten. In einem Feld stehen die Buchstaben A PLUS.']),ink:COURT,kind:ASHLAR},()=>{
    const slab=(f,a,b,y0,y1,openings=[],d=1.2)=>k.solid([f.at(a),f.at(b),f.at(b,-d),f.at(a,-d)],y0,y1,{openings})
    const wide=i=>SLIM.includes(i)?1.18:1.42
    // Wall between the dormers. The two slim dormers only begin above the doors.
    const cuts=[];let last=36.3;for(const [i,u] of DORMERS.entries())if(i!==4){cuts.push([last,u+wide(i)]);last=u-wide(i)}cuts.push([last,-37.6])
    const doors=[[5.45,0],[2.75,0],[-8.4,0]]
    for(const [a,b] of cuts)for(const [c,d] of a>CB[0]&&b<CB[0]?[[a,CB[0]],[CB[0],b]]:[[a,b]]){
      const f=facing((c+d)/2),A=along(c,c+d>2*CB[0]),B=along(d,c+d>2*CB[0]),mine=doors.filter(([u])=>u<c&&u>d),open=mine.flatMap(([u])=>door(f,along(u),.35,1.5,2.5))
      if(c>4.1&&d<4.1){for(const u of [5.45,2.75]){open.push(...win(f,along(u),4.1,.95,1.55,{cross:[.58],panes:2}));ogee(f,along(u),5.72,1.35,{h:.6,tip:.25})}slab(f,A,B,-1,6.35,open);const e=along(4.1),q=wide(4);slab(f,A,e-q,6.3,EAVES);slab(f,e+q,B,6.3,EAVES)}
      else slab(f,A,B,-1,EAVES,open)
      for(const [u] of mine)leaf(f,along(u),.35,1.5,2.5)
      loose('#b7ad9a',PLAIN,()=>{block(f,A,B,-.8,.22,.16);block(f,A,B,.22,.34,.1)});loose('#2e2a25',DARK,()=>{const n=Math.floor((B-A)/2.4);for(let i=0;i<n;i++){const u=A+(i+.5)*(B-A)/n;if(!mine.some(([q])=>Math.abs(along(q)-u)<1.2))block(f,u-.24,u+.24,-.02,.2,.175)}})
    }
    for(const [i,u] of DORMERS.entries())dormer(i,u,wide(i))
    // Balustrades on a moulded cornice between the dormers.
    const ends=[36.3,...DORMERS.flatMap((u,i)=>[u+wide(i)+.12,u-wide(i)-.12]),-37.6]
    for(let i=0;i<ends.length;i+=2)rail(i/2,ends[i],ends[i+1])

    function dormer(i,u,w){
      const f=facing(u),c=along(u),slim=i===4||i===8,y0=i===4?6.3:-1,Y=12.4,open=[]
      if(slim){if(i===8){open.push(...door(f,c,.35,1.2,2.4),...win(f,c,4.2,.62,1.05,{n:1,cross:[],panes:2}),...win(f,c,6.3,.62,1.05,{n:1,cross:[],panes:2}),...win(f,c,8.4,.7,.95,{n:1,cross:[],panes:2}));ogee(f,c,5.3,1,{h:.45,tip:.2});ogee(f,c,7.4,1,{h:.45,tip:.2})}else open.push(...win(f,c,7.2,1.15,1.7,{cross:[.55],panes:2}))
        open.push(...win(f,c,10.45,1.05,1.5,{cross:[.55],panes:2}))}
      else{if(i===0){open.push([f.at(c),.35,'rect',1.4,2.7,.35,'door'],...win(f,c,3.2,1.4,.75,{cross:[],panes:0,sill:false}));ogee(f,c,3.95,2,{h:1,tip:.6})}else{open.push(...win(f,c,.75,1.55,3.15,{cross:[.7]}));ogee(f,c,3.85,2.05,{h:1.05,tip:.45})}
        open.push(...win(f,c,5.6,1.6,2.9,{cross:[.34,.68]}),...win(f,c,10.45,1.55,1.5,{cross:[.55],panes:2}))}
      slab(f,c-w,c+w,y0,Y,open,1.25);if(i===8)leaf(f,c,.35,1.2,2.4);if(y0<0)loose('#b7ad9a',PLAIN,()=>block(f,c-w,c+w,-.8,.22,.16))
      // Slated body that runs back into the roof.
      k.using({ink:SLATES,kind:SLATE},()=>k.solid([f.at(c-w+.08,-1.2),f.at(c+w-.08,-1.2),f.at(c+w-.08,-4.6),f.at(c-w+.08,-4.6)],6.6,Y-.3));o.hip([f.at(c-w,-.35),f.at(c-w,-5.2),f.at(c+w,-5.2),f.at(c+w,-.35)],f.at(c,-.35),f.at(c,-5.9),Y-.35,15.1,{over:.12,gables:[1,1],ridge:LEAD})
      const G=15.6;m.gable(face(f.at(c-w),f.at(c+w)),Y-.02,G,{thick:.45,cope:TRIM,copeWide:.2})
      // Piers at both sides, with points, and flying ribs to the gable.
      for(const s of [-1,1]){const a=c+s*(w-.02);loose(TRIM,PLAIN,()=>{block(f,a-.17,a+.17,6.6,9.2,.32);block(f,a-.14,a+.14,9.2,12.2,.24);block(f,a-.12,a+.12,12.2,14.1,.18,-.2);for(const y of [9.1,10.35,12.15])block(f,a-.21,a+.21,y,y+.14,.36);const q=[[a,13.6],[c+s*w*.72,13.9],[c+s*w*.42,14.6]];trace(f,q,.08,.1)
          for(let j=1;j<5;j++){const e=j/5;block(f,c+s*w*(1-e)-.1,c+s*w*(1-e)+.1,Y+(G-Y)*e+.16,Y+(G-Y)*e+.42,.18,-.1)}});const [x,z]=f.at(a,.02);thorn(x,14,z,2.5,.13)}
      const [x,z]=f.at(c,-.15);thorn(x,G,z,2.2,.17)
      // Hood moulds, the carved field between the windows and the flowers in the gable.
      const h=slim?.75:1.02;loose(GOLD,PLAIN,()=>{block(f,c-h,c+h,Y-.36,Y-.22,.12);for(const s of [-1,1])block(f,c+s*h-.06,c+s*h+.06,Y-.7,Y-.3,.12);const [a,b]=i===8?[9.55,10.15]:i===4?[9.15,10.15]:[8.95,10.15];block(f,c-w+.22,c+w-.22,a,b,.03);k.using({ink:'#efe6d0'},()=>field(f,c-w+.24,c+w-.24,a+.05,b-.05,i))})
      loose(TRIM,PLAIN,()=>{block(f,c-w+.2,c+w-.2,10.15,10.28,.14);for(const [y,q] of [[12.75,.22],[13.6,.17]]){block(f,c-q,c+q,y,y+q*1.7,.12,-.1,.02);block(f,c-q*1.6,c+q*1.6,y+q*.5,y+q*.95,.09)}if(i%3===0)trace(f,[[c-w*.5,12.6],[c,14.6],[c+w*.5,12.6]],.05,.08);if(i%3===1)trace(f,[[c-w*.55,12.55],[c-w*.2,13.3],[c,14.3],[c+w*.2,13.3],[c+w*.55,12.55]],.05,.08)})
    }
    /** One of the patterns, in small lines of stone. */
    function field(f,a,b,y0,y1,i){
      const h=y1-y0,n=Math.max(1,Math.round((b-a)/h/(i%2?1:.8))),e=(b-a)/n,q=(j,...l)=>trace(f,l.map(([u,v])=>[a+(j+u)*e,y0+v*h]),.05,.07)
      for(let j=0;j<n;j++){
        const kind=i%5
        if(kind===0){q(j,[0,0],[.5,1],[1,0]);q(j,[0,1],[.5,0],[1,1])}
        else if(kind===1){q(j,...Array.from({length:9},(_,s)=>[.5+.46*Math.cos(s*Math.PI/4),.5+.46*Math.sin(s*Math.PI/4)]));q(j,[.5,.06],[.5,.94]);q(j,[.08,.5],[.92,.5])}
        else if(kind===2){q(j,[0,0],[.12,.45],[.5,.55],[.88,.68],[1,1]);q(j,[1,0],[.88,.32],[.5,.45],[.12,.6],[0,1])}
        else if(kind===3){q(j,[.02,0],[.06,.55],[.5,1],[.94,.55],[.98,0]);q(j,[.5,0],[.5,.6]);q(j,[0,1],[.26,.62]);q(j,[1,1],[.74,.62])}
        else{q(j,[.5,0],[.5,1]);q(j,[.12,.75],[.3,.95],[.5,.55],[.7,.95],[.88,.75]);q(j,[.2,0],[.5,.42],[.8,0])}
      }
    }
    function rail(i,u0,u1){
      if(u0>CB[0]&&u1<CB[0]){rail(i,u0,CB[0]);rail(i,CB[0],u1);return}
      const f=facing((u0+u1)/2),A=along(u0,u0+u1>2*CB[0]),B=along(u1,u0+u1>2*CB[0]),L=B-A
      loose(TRIM,PLAIN,()=>{block(f,A,B,6.35,6.62,.2,-.1,.05);block(f,A,B,6.62,6.86,.38,-.1,.24);block(f,A,B,6.86,7.12,.5,-.1,.42);block(f,A,B,8.05,8.24,.5,.26);const n=Math.max(1,Math.round(L/.62));for(let j=0;j<n;j++){const u=A+(j+.5)*L/n;block(f,u-.15,u+.15,8.24,8.36,.46,.3);block(f,u-.2,u+.2,8.36,8.52,.48,.28)}})
      const g=f.part(0,f.long,.4),lay=(a,b)=>loose(TRIM,PLAIN,()=>block(g,a,b,7.12,8.06,.09,-.09));for(const u of [A+.1,B-.1])lay(u-.1,u+.1)
      if(i===5){loose(TRIM,PLAIN,()=>{const word='APLUS',e=(L-.5)/word.length;for(const [j,c] of [...word].entries()){for(const s of LETTERS[c])trace(g,s.map(([a,b])=>[A+.3+(j+a*.94)*e,7.17+b*.84]),0,.15,.13)}});return}
      const n=Math.max(1,Math.round(L/2.6));for(let j=1;j<n;j++)lay(A+L*j/n-.07,A+L*j/n+.07);loose(TRIM,PLAIN,()=>{for(let j=0;j<n;j++)field(f.part(0,f.long,.35),A+.12+L*j/n,A-.12+L*(j+1)/n,7.14,8.04,i)})
      // A slim shaft and a beast as a spout in the middle of each field.
      if(L>2.2){const u=A+L/2,[x,z]=f.at(u,.1);loose(TRIM,PLAIN,()=>{k.cone(x,z,.13,.13,1.1,6.3,6);for(const y of [1,3.7,6.2])k.cone(x,z,.16,.22,y,y+.2,6);k.beam(spot(f,u,6.65,.2),spot(f,u,6.95,1.25),.3,.34);k.beam(spot(f,u,7,1.1),spot(f,u,7.05,1.5),.22,.24)})}
    }
  })
}

/** The river front: a plain wall, a walk on corbels closed later, and six dormers. */
function riverside(k,m,o,{win,ogee,thorn,cliff,spot}){
  const {loose,block}=m
  k.using({...story(['River front','Flussfront'],['Towards the Oust the castle kept the look of a fortress. The walk on corbels was closed and given windows and dormers.','Zum Oust hin blieb das Aussehen einer Festung erhalten. Der Wehrgang auf Kragsteinen wurde geschlossen und bekam Fenster und Gauben.']),ink:STONE,kind:ASHLAR},()=>{
    const parts=[[RA,RB],[RB,RC],[RD,RE]].map(([a,b])=>({a:a[0],b:b[0],f:F(...a,...b),g:F(...a,...b)})),of=u=>parts.find(q=>u>=q.a-.01&&u<=q.b+.01),s=u=>{const q=of(u);return (u-q.a)*q.f.long/(q.b-q.a)}
    const small=[[-33.4,4.5,1,1.3,2],[-30.3,4.55,.55,1,1],[-24.8,4.6,.5,.9,1],[-17.9,4.6,.6,1,1],[-15.2,4.6,.6,.95,1],[-9.2,4.6,.5,.9,1],[2.9,4.4,.8,1.3,2],[5.1,4.4,.8,1.3,2],[7,4.7,.25,.7,1],[12.8,4.75,.6,.8,1],[14.6,4.75,.5,.8,1],[20.7,4.75,.45,.75,1],[22.8,4.75,.45,.75,1]]
    const gabled=[[-28,1.4,[[4.6,2.2,1.15,2,[.55]],[8.75,1.5,1.1,2,[.5]]],13.4],[-20.9,1.7,[[4.8,2.7,1.6,2,[.34,.68]],[9.4,1.1,.75,1,[]]],13.9],[-12.2,1.75,[[4.8,2.7,1.6,2,[.34,.68]],[9.6,1.1,.75,1,[]]],13.6],[9.7,1.7,[[4.75,2.9,1.55,2,[.34,.68]],[9.3,1.15,.75,1,[]]],12.9],[18.1,1.65,[[4.8,2.8,1.5,2,[.34,.68]],[9.1,1.15,.75,1,[]]],12.9],[25.7,1.55,[[4.85,2.8,1.45,2,[.34,.68]],[9.1,1.1,.75,1,[]]],12.4]]
    for(const {a,b,f} of parts){
      const g=f.part(0,f.long,.55),mine=gabled.filter(q=>q[0]>a&&q[0]<b),L=f.long,open=small.filter(q=>q[0]>a&&q[0]<b)
      let from=0;for(const e of [...mine,null]){const to=e?s(e[0])-e[1]:L;k.solid([g.at(from),g.at(to),g.at(to,-1),g.at(from,-1)],3,LOW-.05,{openings:open.filter(q=>s(q[0])>from+.3&&s(q[0])<to-.3).flatMap(q=>win(g,s(q[0]),q[1],q[2],q[3],{n:q[4],cross:q[4]>1?[.55]:[],panes:2,sill:false}))});if(e)from=s(e[0])+e[1]}
      for(const [u,w,list,apex] of mine){const c=s(u),Y=9.7;k.solid([g.at(c-w),g.at(c+w),g.at(c+w,-1),g.at(c-w,-1)],3,Y,{openings:list.flatMap(([y,h,ww,n,cross],i)=>y+h<Y-.1?win(g,c,y,ww,h,{n,cross,panes:2}):[])})
        const high=list.find(q=>q[0]+q[1]>=Y-.1);m.gable(face(g.at(c-w),g.at(c+w)),Y-.02,apex,{thick:.5,cope:TRIM,copeWide:.18})
        if(high){const [y,h,ww,n]=high;loose(TRIM,PLAIN,()=>block(g,c-ww/2-.15,c+ww/2+.15,y-.12,y+h+.14,.06));loose('#3b444b',GLASS,()=>block(g,c-ww/2,c+ww/2,y,y+h,.08));loose(RED,WOOD,()=>{for(const q of [-ww/2,ww/2-.07,...n>1?[-.04]:[]])block(g,c+q,c+q+.07,y,y+h,.1);block(g,c-ww/2,c+ww/2,y+h*.5,y+h*.5+.07,.1)})}
        k.using({ink:STONE,kind:ASHLAR},()=>k.solid([g.at(c-w+.02,-.9),g.at(c+w-.02,-.9),g.at(c+w-.02,-4.4),g.at(c-w+.02,-4.4)],5.2,Y-.1));o.hip([g.at(c-w,-.3),g.at(c-w,-5),g.at(c+w,-5),g.at(c+w,-.3)],g.at(c,-.3),g.at(c,-5.6),Y-.1,apex-.35,{over:.14,gables:[1,1],ridge:LEAD})
        for(const q of [-1,1]){const [x,z]=g.at(c+q*w,.02);loose(TRIM,PLAIN,()=>block(g,c+q*w-.12,c+q*w+.12,9.2,10.4,.14));thorn(x,10.3,z,1.9,.1)}const [x,z]=g.at(c,-.2);thorn(x,apex,z,1.3,.14);for(const [y,h,ww] of list)if(y<9.2)ogee(g,c,y+h+.18,ww*.7,{h:.35,tip:.3})}
      // Corbels, the ledge at the foot, spouts and seams in the masonry.
      loose(TRIM,PLAIN,()=>{const n=Math.round(L/1.02);for(let i=0;i<n;i++){const u=(i+.5)*L/n;block(f,u-.19,u+.19,2,2.4,.24,-.1,.08);block(f,u-.19,u+.19,2.4,2.8,.44,-.1,.28);block(f,u-.19,u+.19,2.8,3.05,.56)}block(f,0,L,-8.15,-7.95,.14)});loose('#2e2a25',DARK,()=>{const n=Math.round(L/1.02);for(let i=1;i<n;i++){const u=i*L/n;block(f,u-.3,u+.3,2.94,3,.45)}})
      k.using({ink:SCHIST,kind:RUBBLE},()=>k.solid([f.at(0,.12),f.at(L,.12),f.at(L,-1.5),f.at(0,-1.5)],-12,-8.1,{out:.35}))
      const q=[...[f.at(L,.3),f.at(0,.3)]].reverse();cliff([q[1],q[0]],-9.4,3.4,{ink:['#66704a','#6f695c','#5b6440']})
    }
    for(const u of [-27.1,-11.4,10.4]){const f=of(u).f,c=s(u);loose(DIM,PLAIN,()=>k.beam(spot(f,c,-1.2,-.1),spot(f,c,-1.35,1.1),.3,.3))}
    // Small red dormers of wood on the roof.
    for(const u of [-32,-17.3,3,5.4,13.8,22]){const f=of(u).f,c=s(u),y=8.9,out=-2.5;loose(RED,WOOD,()=>{block(f,c-.5,c+.5,y-.4,y+1,out,out-1.6);k.polygon([[-.62,y+.95],[.62,y+.95],[0,y+1.75]].map(([a,b])=>spot(f,c+a,b,out+.02)))});loose('#3b444b',GLASS,()=>block(f,c-.3,c+.3,y,y+.9,out+.04,out-.1));o.hip([f.at(c-.6,out+.1),f.at(c-.6,out-2.4),f.at(c+.6,out-2.4),f.at(c+.6,out+.1)],f.at(c,out+.1),f.at(c,out-2.4),y+.95,y+1.8,{over:.08,gables:[1,1],ridge:SLATES})}
  })
}

function towers(k,m,o,{thorn,cliff,spot,win}){
  const {loose,block}=m,bear=a=>T.bear(180-a)
  const tower=([u,v,r,eaves,tip],{rows=[],bands=[],flues=[],name})=>{
    const [x,z]=P(u,v),n=40
    k.using({ink:SCHIST,kind:RUBBLE},()=>{k.solid(round(x,z,r,n),-8,eaves);k.solid(round(x,z,r+.12,n),-11.5,-7.98,{out:.35})})
    loose('#cdc4b2',ASHLAR,()=>{for(const y of bands)k.band(round(x,z,r,n),0,999,-.05,.05,y,y+.16);k.band(round(x,z,r,n),0,999,-.05,.2,-8.1,-7.86);k.band(round(x,z,r,n),0,999,-.05,.2,eaves-.3,eaves)})
    for(const [a,y,w,h] of rows){const f=side(x,z,r-.02,bear(a),w+1),c=(w+1)/2;loose(TRIM,PLAIN,()=>block(f,c-w/2-.2,c+w/2+.2,y-.18,y+h+.2,.05));loose('#3b444b',GLASS,()=>block(f,c-w/2,c+w/2,y,y+h,.07));loose(TRIM,PLAIN,()=>{if(w>.75){block(f,c-.07,c+.07,y,y+h,.1);block(f,c-w/2,c+w/2,y+h*.5,y+h*.5+.13,.1)}});loose(RED,WOOD,()=>{for(const q of [c-w/2,c+w/2-.06])block(f,q,q+.06,y,y+h,.09);for(const q of [y,y+h-.06])block(f,c-w/2,c+w/2,q,q+.06,.09)})}
    const H=tip-1.6-eaves;o.bell(x,z,[[r+.5,eaves-.12],[r*.9,eaves+H*.12],[r*.68,eaves+H*.33],[.12,eaves+H]],{n:44});loose(LEAD,PLAIN,()=>{k.cone(x,z,.34,.12,tip-2.3,tip-1.2,8)});loose('#50565a',IRON,()=>{k.cone(x,z,.3,.3,tip-1.35,tip-1.2,8);k.cone(x,z,.06,.03,tip-1.3,tip+.3,5);k.cone(x,z,.05,.22,tip-.8,tip-.65,7);k.cone(x,z,.22,.05,tip-.65,tip-.5,7)})
    // Chimneys that rise out of the foot of the roof.
    for(const a of flues){const b=bear(a)*Math.PI/180,q=[x+Math.sin(b)*r*.82,z-Math.cos(b)*r*.82],g={x:q[0],z:q[1],ux:Math.sin(b),uz:-Math.cos(b),turn:bear(a)};k.using({ink:STONE,kind:ASHLAR},()=>k.box(g,.75,1,eaves,eaves+3.3));loose(TRIM,PLAIN,()=>k.box(g,.95,1.2,eaves+3.1,eaves+3.35))}
    // Its foot spreads out on the rock.
    const ring=round(x,z,r+.45,30,bear(0)).reverse(),half=ring.filter(([a,b])=>(a-x)*(P(0,1)[0]-P(0,0)[0])+(b-z)*(P(0,1)[1]-P(0,0)[1])>-r*.55)
    const start=half.findIndex((q,i)=>i&&Math.hypot(q[0]-half[i-1][0],q[1]-half[i-1][1])>2),arc=start>0?[...half.slice(start),...half.slice(0,start)]:half;cliff(arc,-10.6,2.5,{step:1.2,ink:['#7a7468','#867f71','#6c675c']})
    void name
  }
  const turret=(u,v,r,y0,y1,tip,pier)=>{const [x,z]=P(u,v);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(round(x,z,r,8,22),y0,y1));o.bell(x,z,[[r+.35,y1-.1],[r*.74,y1+(tip-y1)*.25],[.05,tip-.7]],{n:8});loose('#50565a',IRON,()=>{k.cone(x,z,.12,.03,tip-.9,tip+.2,5);k.cone(x,z,.15,.03,tip-.6,tip-.3,6)});void pier}
  k.using(story(['Western tower','Westlicher Turm'],['One of the towers of the fortress of Olivier de Clisson. Once there were nine; three of them line the river.','Einer der Türme der Festung von Olivier de Clisson. Einst waren es neun; drei davon stehen am Fluss.']),()=>{
    tower(WEST,{bands:[8.2,3.2,-1.9],flues:[-70,20,170],rows:[...[-50,36].flatMap(a=>[[a,13.4,.65,.95],[a,8.4,.95,1.6],[a,3.3,.95,1.5],[a,-1.8,.95,1.6]]),[-130,13.2,.65,1],[-128,8.7,1,1.7],[-128,4,1,1.7]]});turret(-35.1,1.7,1.35,-9,17.4,21.9)
  })
  k.using(story(['Middle tower','Mittlerer Turm'],['The slimmest of the three towers stands far out from the wall. A small stair turret leans against its back.','Der schmalste der drei Türme steht weit vor der Mauer. An seiner Rückseite lehnt ein kleines Treppentürmchen.']),()=>{
    tower(MID,{bands:[12,8.1,3.1,-1.7],flues:[-75,30],rows:[[-43,12.8,.6,.9],[-43,8.2,.95,1.4],[-43,3.5,.95,1.5],[-43,-1.5,.85,1.3],[50,8.2,.95,1.4],[50,3.5,.95,1.5]]});turret(1.7,.6,1.2,4,16.7,21.4)
  })
  k.using(story(['Eastern tower','Östlicher Turm'],['Beside this tower lay the way to the oldest part of the castle. A stair in a square pier leads up it and ends in a turret with eight sides.','Neben diesem Turm lag der Weg zum ältesten Teil der Burg. Eine Treppe in einem eckigen Pfeiler führt an ihm hinauf und endet in einem achteckigen Türmchen.']),()=>{
    tower(EAST,{bands:[13.6,9,3.6,-1.2],flues:[-60,45,165],rows:[...[-48,38].flatMap(a=>[[a,14,.65,.95],[a,9.2,.95,1.6],[a,4,1,1.7],[a,-.9,.8,1.3]])]})
    // The pier with the stair, its door and the steps up to it.
    const q=[[41.4,-3.6],[44.6,-2],[43.6,1.4],[40.4,.6]].map(c=>P(...c));k.using({ink:STONE,kind:RUBBLE},()=>k.solid(pos(q),-1,16.8));const wideFoot=[[41.2,-4.2],[45.5,-2.4],[44.6,2],[40.4,1.4]].map(c=>P(...c));k.solid(pos(wideFoot),-2,5);for(const f of [face(q[0],q[1]),face(q[1],q[2])].map(f=>{const c=f.at(f.long/2,.5),d=P(38,1);return Math.hypot(c[0]-d[0],c[1]-d[1])>Math.hypot(f.at(f.long/2)[0]-d[0],f.at(f.long/2)[1]-d[1])?f:face(f.at(f.long),f.at(0))}))for(const u of [.02,f.long-.02])m.quoins(f,u,5.2,16.6,{ink:TRIM,w:.6,h:.5,out:.04})
    turret(42.6,-1.2,1.55,16.6,20.9,25.2)
    let f=face(P(44.6,2),P(45.5,-2.4)),c=f.long/2;loose(TRIM,PLAIN,()=>m.arch(f,c,2.1,3.5,.62,.24,.1,8));loose(RED,WOOD,()=>k.polygon([[-.6,2.1],[.6,2.1],[.6,3.5],[.42,3.95],[0,4.2],[-.42,3.95],[-.6,3.5]].map(([a,b])=>spot(f,c+a,b,.05))))
    k.using({ink:SCHIST,kind:RUBBLE},()=>{k.stairs([...f.at(c,5.6),0],[...f.at(c,1.2),2.1],1.6,{solidTo:-1});k.solid(pos([f.at(c-1.1,1.3),f.at(c+1.1,1.3),f.at(c+1.1,0),f.at(c-1.1,0)]),-1,2.1)})
    // A lean-to of dressed stone between tower and gable, under slabs.
    const L=[[36.35,-7.3],[38.7,-7.3],[38.7,-3],[36.35,-3]].map(c=>P(...c)),Y=[7.3,7.3,9.4,9.4],W=at;k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(pos(L),-1,7.3);for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]]){const s=[W(L[a],7.25),W(L[b],7.25),W(L[b],Y[b]),W(L[a],Y[a])];k.polygon(s);k.polygon([...s].reverse())}});k.using({ink:DIM,kind:TILES},()=>{const s=L.map((c,i)=>W(c,Y[i]+.08));o.up(...s)});for(const [v,y] of [[-5.6,2.2],[-5.4,5]])loose('#2e2a25',DARK,()=>block(F(38.7,-3,38.7,-7.3),-v-3-.1,-v-3+.1,y,y+1.1,.03))
    // The low door in the foot of the tower.
    f=side(...P(37.4,1.6),5.42,T.bear(25),2.2);loose(TRIM,PLAIN,()=>block(f,.35,1.85,-.2,2,.08));loose(RED,WOOD,()=>block(f,.55,1.65,-.2,1.75,.1))
  })
}

/** The tower that stands alone. */
function prison(k,m,o,{spot}){
  const {loose,block}=m,X=36.4,Z=-49,R=6.1
  k.using({...story(['Prison Tower','Gefängnisturm'],['It has stood alone since the walls on both sides were pulled down. During the French Revolution it served as a prison.','Er steht allein, seit die Mauern zu beiden Seiten abgerissen wurden. In der Französischen Revolution diente er als Gefängnis.']),ink:SCHIST,kind:RUBBLE},()=>{
    // Round towards the ditch, flat towards the court.
    const a=[30.9,-45.4],b=[41.6,-43.1],f=face(a,b),c=f.at(f.long/2),n=f.n,back=round(X,Z,R,40).filter(([x,z])=>(x-c[0])*n[0]+(z-c[1])*n[1]<-1.6),s=back.findIndex((q,i)=>i&&Math.hypot(q[0]-back[i-1][0],q[1]-back[i-1][1])>2),arc=s>0?[...back.slice(s),...back.slice(0,s)]:back,E=22.5,ring=[a,b,...(Math.hypot(arc[0][0]-b[0],arc[0][1]-b[1])<Math.hypot(arc[0][0]-a[0],arc[0][1]-a[1])?arc:[...arc].reverse())]
    const open=[[f.at(5.2),.2,'rect',.85,2.1,.5,'dark'],[f.at(7.6),.2,'rect',.85,2.1,.5,'door'],[f.at(2.9),.9,'rect',.95,1.4,.4,'pane']];k.solid(pos(ring),-6.5,14.4,{openings:open});loose(TRIM,PLAIN,()=>{for(const [u,w,y,h] of [[5.2,.85,.2,2.1],[7.6,.85,.2,2.1],[2.9,.95,.9,1.4]]){block(f,u-w/2-.25,u+w/2+.25,y+h,y+h+.3,.06);for(const q of [-1,1])block(f,u+q*(w/2+.12)-.12,u+q*(w/2+.12)+.12,y,y+h,.05)}})
    const g=f.part(1.5,8.7,-.7),top=[g.at(0),g.at(g.long),...arc.map(([x,z])=>[X+(x-X)*.965,Z+(z-Z)*.965])];if(Math.hypot(arc[0][0]-b[0],arc[0][1]-b[1])>Math.hypot(arc[0][0]-a[0],arc[0][1]-a[1]))top.splice(2,arc.length,...arc.map(([x,z])=>[X+(x-X)*.965,Z+(z-Z)*.965]).reverse())
    k.solid(pos(top),14.35,E);loose(DIM,PLAIN,()=>k.band(pos(ring),0,999,-1,.08,14.3,14.45));for(const u of [.02,g.long-.02])m.quoins(g,u,14.5,E-.2,{ink:TRIM,w:.7,h:.5,out:.04})
    const cone=[[1.07,E-.15],[.82,E+2],[.6,E+4.6],[.02,E+10.4]].map(([q,y])=>pos(top).map(([x,z])=>[X+(x-X)*q,y,Z+(z-Z)*q]));k.using({ink:SLATES,kind:SLATE},()=>{for(let e=0;e<3;e++)for(let q=0,n=cone[e].length;q<n;q++)k.quad(cone[e][(q+1)%n],cone[e][q],cone[e+1][q],cone[e+1][(q+1)%n]);k.lid(pos(top).map(([x,z])=>[X+(x-X)*1.07,Z+(z-Z)*1.07]),E-.15,[],true)})
    loose('#50565a',IRON,()=>{k.cone(X,Z,.3,.05,E+10,E+11,7);k.cone(X,Z,.05,.03,E+10.9,E+12.2,5);k.cone(X,Z,.05,.2,E+11.4,E+11.6,6)});for(const q of [[-4.2,1.6],[4.3,.2]])k.using({ink:STONE,kind:ASHLAR},()=>k.box({x:X+q[0],z:Z+q[1],ux:1,uz:0,turn:90},.8,.9,E,E+4.6))
    loose(RED,WOOD,()=>block(face(b,top[2]).long>1?face(g.at(g.long),top[2]):g,.3,1,14.7,16.6,.05))
    for(const [e,y] of [[340,8],[20,14],[60,8],[300,16]]){const q=side(X,Z,R,e,1.4);loose('#2e2a25',DARK,()=>block(q,.6,.8,y,y+1.3,.05))}
    // Torn stones where the wall to the east began.
    k.using({ink:DIM,kind:RUBBLE},()=>{const e=[41.6,-43.6],w=[44,-42.6];for(let i=0;i<14;i++){const y=-1+i,h=(i<11?1.9:2.6-(i-10)*.6)+.35*chance(i,3);const d=[(w[0]-e[0])/2.6,(w[1]-e[1])/2.6];k.solid(pos([[e[0]-1.2,e[1]-.5],[e[0]+d[0]*h,e[1]+d[1]*h],[e[0]+d[0]*h+.9,e[1]+d[1]*h-2.3],[e[0],e[1]-2.8]]),y,y+1.02)}})
    void spot
  })
}

function terraces(k,m,o,{wall,cliff},p){
  const {loose,block}=m
  k.using(story(['Terrace above the river','Terrasse über dem Fluss'],['Walls and stumps of towers hold the ground on the rock. The keep and part of the walls were pulled down in 1629 on the order of Richelieu.','Mauern und Turmstümpfe halten den Boden auf dem Felsen. Bergfried und Teile der Mauern wurden 1629 auf Befehl Richelieus abgerissen.']),()=>{
    wall(BASTION,-14,1,{ink:'#b8ab93',thick:1});wall(EASTERN,-9,.9);cliff(BASTION,-5.5,3.6,{step:1.7})
    p.banner(66,69,.2,{h:11,wide:2.6,high:1.7,ink:'#a8342f',mark:'disc',markInk:'#d6b23c',turn:60})
  })
  k.using(story(['Walls on the ditch','Mauern am Graben'],['These stumps of round towers belonged to the old ring of walls. Beyond them the ground falls to the ditch.','Diese Stümpfe runder Türme gehörten zum alten Mauerring. Dahinter fällt das Gelände zum Graben ab.']),()=>wall(NORTH,-9,.8))
  k.using(story(['Postern wall','Mauer an der Pforte'],['The lower wall climbs from the river gate towards the town. A small round tower with merlons guards its bend.','Die untere Mauer steigt vom Flusstor zur Stadt an. Ein kleiner Rundturm mit Zinnen sichert ihren Knick.']),()=>{
    wall(WESTERN,-16,.7,{ink:'#a79c87'});const [x,z]=[-66.3,-66.2];k.using({ink:'#b1a68f',kind:RUBBLE},()=>{k.solid(round(x,z,2.2,20),-15.5,4.4,{out:.7});k.parapet(pos(round(x,z,2.2,20)),4.4,{thick:.4,breast:.5,high:.7,merlon:.8,gap:.6,loops:false})});cliff([[-37.7,-31.7],[-46.4,-44],[-47.5,-52],[-54,-57.5],[-62.5,-63.4]].map(q=>q),-8.5,3.4,{step:1.8})
  })
  void block;void loose
}

/** Lawns within hedges, balls of box, the well and the drive. */
function garden(k,m,o,t,p){
  const {loose}=m,ball=(x,z,r)=>loose(HEDGE,LEAVES,()=>{const a=[[1,0],[.96,.34],[.76,.68],[.42,.92],[0,1.02]];for(let i=0;i<4;i++)k.cone(x,z,r*a[i][0],r*a[i+1][0],r*a[i][1],r*a[i+1][1],12,{under:false,over:false})})
  const bed=(ring)=>loose(HEDGE,LEAVES,()=>{const r=pos(ring);k.band(r,0,999,-.7,0,-.1,.6)})
  bed([[5.6,-35.2],[23.6,-40.2],[36,-36.2],[20.6,-18.8]]);bed([[47.6,-34.4],[60,-20.6],[38,1],[28,-9.4]])
  for(const [x,z] of [[37.8,-37.6],[47.8,-36.8],[31.8,-31],[42.4,-31.4],[37,-26.4],[26,-24.8],[53.8,-28.6],[60.6,-20.4],[62.8,-15.4],[52.4,-12.2],[57,-8.4],[45.8,-4.6],[50.4,-.8],[14.8,-39.6],[31,-39.8]])ball(x,z,1.15)
  for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;ball(54.8+Math.cos(a)*9.6,29.6+Math.sin(a)*9.6,1.15)}
  k.using(story(['Well','Brunnen'],['The round well in the court wears a canopy of wrought iron.','Der runde Brunnen im Hof trägt eine Haube aus Schmiedeeisen.']),()=>{
    const [x,z]=[27.6,-14];k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(pos(round(x,z,2.6,16)),-.6,.18);k.solid(pos(round(x,z,1.5,16)),0,1.1)});loose('#1f2322',DARK,()=>k.lid(round(x,z,1.15,16),1.12))
    loose('#34393a',IRON,()=>{for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/4,q=(r,y,s=a)=>[x+Math.cos(s)*r,y,z+Math.sin(s)*r];k.beam(q(1.6,1),q(1.5,3.6),.09);k.beam(q(1.5,3.6),q(1.5,3.6,b),.12,.36);k.beam(q(1.5,3.75),q(.7,4.5),.07);k.beam(q(.7,4.5),q(.16,5.6),.07);k.beam(q(1.5,3),q(1.2,3.5,a+.3),.05);k.cone(...[q(1.5,0)[0],q(1.5,0)[2]],.07,.02,3.7,4.2,4);k.beam(q(.2,5.6),q(.7,6),.06);k.beam(q(.7,6),q(.5,6.4),.06)}k.cone(x,z,.1,.02,5.4,7.2,5)})
  })
  p.tree(61,5,{h:30,kind:'fir',ink:'#34492f'});for(const [x,z,h] of [[4,-41,14],[-9,-61,14],[4,-69,14],[17,-54,12],[24,-56,12],[-47,-41,13],[-27,-42,9],[52,3,8],[66,8,9],[76,-2,12],[78,-12,13]])p.tree(x,z,{h,y:-5.2+(z>-40&&x<60?5:0),kind:'round'})
  for(const [u,v,h] of [[-30,10.6,3],[-26,10.4,3.4],[-22,11.2,3],[-12,10.6,3],[12,9,2.6],[17,8.6,2.8],[24,8.2,2.4]]){const [x,z]=P(u,v);p.tree(x,z,{h,kind:'bush',y:-14.6,ink:GREEN})}
}

/** The old height model shows the houses around with flat tops: here they get roofs of slate, hipped at both ends. */
function roofs(k,o,data){
  for(const b of data){
    if(b.skip||!b.foot[0])continue
    const tops=b.faces.filter(f=>f[0]===0).map(f=>f[1][0]),ys=tops.flat().map(q=>q[1]),y=Math.min(...ys);if(!tops.length||Math.max(...ys)-y>1.2)continue
    const ring=pos(b.foot[0]),size=Math.abs(area(ring));let best=null
    ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<2)return;const d=[(q[0]-p[0])/l,(q[1]-p[1])/l],a=ring.map(c=>c[0]*d[0]+c[1]*d[1]),e=ring.map(c=>-c[0]*d[1]+c[1]*d[0]),w=[Math.min(...a),Math.max(...a),Math.min(...e),Math.max(...e)],s=(w[1]-w[0])*(w[3]-w[2]);if(!best||s<best.s)best={s,d,w}})
    k.using({ink:['#6d747b','#757b80','#666d75'][Math.floor((chance(...ring[0])+1)*1.49)],kind:SLATE,loose:true},()=>{
      if(best&&size/best.s>.8){let {d,w:[a,c,e,g]}=best;const at_=(u,v)=>[u*d[0]-v*d[1],u*d[1]+v*d[0]],long=c-a>=g-e,W=Math.min(c-a,g-e),h=Math.min(5.5,W*.5),i=Math.min(W*.28,3),C=long?[at_(a,e),at_(c,e),at_(c,g),at_(a,g)]:[at_(c,e),at_(c,g),at_(a,g),at_(a,e)],r=long?at_(a+i,(e+g)/2):at_((a+c)/2,e+i),s=long?at_(c-i,(e+g)/2):at_((a+c)/2,g-i),q=y-.1,up=([x,z])=>[x,q,z],R=[r[0],q+h,r[1]],S=[s[0],q+h,s[1]];o.up(up(C[0]),up(C[1]),S,R);o.up(up(C[2]),up(C[3]),R,S);o.up(up(C[3]),up(C[0]),R);o.up(up(C[1]),up(C[2]),S)}
      else{const d=Math.min(2.2,Math.sqrt(size)*.16),low=grow(ring,-d);if(area(low)<=0||area(low)>size)return;const n=ring.length;for(let i=0;i<n;i++){const j=(i+1)%n;k.quad([ring[j][0],y,ring[j][1]],[ring[i][0],y,ring[i][1]],[low[i][0],y+d*1.05,low[i][1]],[low[j][0],y+d*1.05,low[j][1]])}k.lid(low,y+d*1.05)}
    })
  }
}

/** The bridge over the Oust and the belfry of the town. */
function beyond(k,m,o,{}){
  const {loose,block}=m
  k.using({...story(['Bridge of Sainte-Croix','Brücke Sainte-Croix'],['The road crosses the Oust here to the quarter of Sainte-Croix.','Hier führt die Straße über den Oust in den Stadtteil Sainte-Croix.']),ink:STONE,kind:RUBBLE},()=>{
    const a=[-107,-2.6],b=[-93.4,-39.4],f=face(b,a),L=f.long,W=7.4,Y=-14.2,n=3,arches=Array.from({length:n},(_,i)=>[L*(i+.5)/n,(L/n-2.6)/2])
    // Its two sides with their arches, the deck and the vaults.
    const edge=[[-.01,-22]];for(const [c,r] of arches){edge.push([c-r,-22]);for(let i=0;i<=12;i++){const t=Math.PI*(1-i/12);edge.push([c+Math.cos(t)*r,-19+Math.sin(t)*3.6])}edge.push([c+r,-22])}edge.push([L,-22],[L,Y],[0,Y])
    k.plate(f.frame(L/2,-W/2),edge.map(([u,y])=>[u-L/2,y]),[],W);loose('#8d8980',PAVING,()=>{const q=[f.at(-6,-.6),f.at(L+6,-.6),f.at(L+6,-W+.6),f.at(-6,-W+.6)];k.solid(q,Y-.6,Y+.06)})
    for(const s of [0,-W]){const g=f.part(0,L,s);loose(TRIM,PLAIN,()=>{block(g,0,L,Y-.1,Y+.15,.12,-.3);for(let i=0;i<=n;i++){const u=Math.min(L-.5,Math.max(0,L*i/n-.25));block(g,u,u+.5,Y,Y+1.2,.1,-.35)}});loose('#3f4a44',IRON,()=>{for(const y of [.35,1])k.beam(at(g.at(0,-.1),Y+y),at(g.at(L,-.1),Y+y),.07);for(let u=.5;u<L;u+=.7)k.beam(at(g.at(u,-.1),Y+.1),at(g.at(u,-.1),Y+1),.04)});loose('#b0527a',LEAVES,()=>{for(let i=0;i<n;i++)for(const t of [.3,.7])block(g,L*(i+t)/n-.6,L*(i+t)/n+.6,Y+.75,Y+1.2,.35,-.25)})
      for(let i=1;i<n;i++){const [x,z]=g.at(L*i/n,s?.2:-.2);k.cone(x,z,1.5,1.2,-22,-16.4,8)}}
  })
  k.using({...story(['Notre-Dame du Roncier','Notre-Dame du Roncier'],['The belfry of the basilica of Josselin.','Der Glockenturm der Basilika von Josselin.']),ink:'#bdb3a0',kind:ASHLAR},()=>{
    const [x,z]=[32.8,-174.8],g={x,z,ux:.99,uz:.1,turn:84};k.box(g,8.4,8.4,4,33);for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[x+i*4.1,z+j*4.1];k.box({...g,x:q[0],z:q[1]},1.7,1.7,4,34);k.cone(...q,.95,.05,34,41,8)}
    k.cone(x,z,3.5,.08,33,62,8);loose('#50565a',IRON,()=>k.beam([x,61,z],[x,65,z],.15));loose('#3d3a35',DARK,()=>{for(const [i,j] of [[0,1],[0,-1],[1,0],[-1,0]])for(const s of [-1.3,1.3]){const f=side(x,z,4.24,Math.atan2(i,-j)*57.2958+6,2);void f;block(f,1+s-.45,1+s+.45,20,30,.03)}})
  })
}

export const castle=surveyed({
  id:'josselin',name:['Josselin Castle','Schloss Josselin'],place:['Josselin, Brittany','Josselin, Bretagne'],spot:[-2.5474,47.95223],zero:50,survey:230,office:'fr',woods:[250,.12],park:150,reach:190,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:(x,z)=>clearOf(BARE)(x,z)||VIEW(x,z),level:[[LEVEL,-.05]],
  look:{loose:true,wall:['#d6cfc0',6],trim:'#d9d2c2',eaves:0,windows:{wide:.9,high:1.5,every:4.2,story:3},chimneys:false,parts:[]},
  soil:{uGrass:'#5d7640',uDry:'#7d8d50',uSoil:'#776c55',uRock:'#8a8275',uTree:'#3a5230',uPath:'#c0ad8c'},
  home:[[-6,2,4],212,7,118],mini:{view:[[-4,2,2],215,17,135],foot:-18},
  sights:[[['River front','Flussfront'],[-3,1,0],226,6,92],[['Court front','Hoffront'],[6,6,-4],42,9,52],[['Dormers','Gauben'],[...P(1.4,-6).slice(0,1),9.5,P(1.4,-6)[1]],45,3,24],[['Eastern tower','Östlicher Turm'],[29,8,22],90,7,46],[['Prison Tower','Gefängnisturm'],[36,11,-48],190,7,44],[['From above','Von oben'],[8,0,4],20,50,190]],
  more,
  about:['No laser survey of Josselin exists yet. The ground and the houses around come from older height models and maps of the French mapping agency, and the plan of the castle from OpenStreetMap and the aerial picture. The heights of walls, eaves, windows and roofs were measured in photographs laid over this plan, to about half a metre. Dormers, balustrades and windows are drawn by hand after photographs; the carving is simplified, and only the field with the letters A PLUS keeps its real pattern. Estimated are the backs of the Prison Tower and the terraces, the shape of the rock, the bridge and the spire of the basilica. The rooms are not shown.','Eine Laservermessung von Josselin gibt es noch nicht. Gelände und Häuser ringsum stammen aus älteren Höhenmodellen und Karten der französischen Landesvermessung, der Grundriss des Schlosses aus OpenStreetMap und dem Luftbild. Die Höhen von Mauern, Traufen, Fenstern und Dächern wurden in Fotografien gemessen, die über diesen Grundriss gelegt wurden, auf etwa einen halben Meter genau. Gauben, Brüstungen und Fenster sind nach Fotografien von Hand gezeichnet; das Bildwerk ist vereinfacht, nur das Feld mit den Buchstaben A PLUS behält sein echtes Muster. Geschätzt sind die Rückseite des Gefängnisturms und der Terrassen, die Form des Felsens, die Brücke und der Helm der Basilika. Das Innere ist nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['Three towers above the Oust, the house between them and the court with its garden.','Drei Türme über dem Oust, das Haus dazwischen und der Hof mit seinem Garten.']]],
  story:[['The viscount of Porhoët built a first castle on this rock above the Oust in the early 11th century; the Ministry of Culture gives the year 1008. Henry II of England destroyed it in 1168, and it was built again.','Der Vizegraf von Porhoët baute im frühen 11. Jahrhundert eine erste Burg auf diesem Felsen über dem Oust; das Kulturministerium nennt das Jahr 1008. Heinrich II. von England zerstörte sie 1168, danach wurde sie wieder aufgebaut.'],
    ['From 1370 Olivier de Clisson, Constable of France, made it a strong fortress with a keep and nine towers. When he died in 1407 it passed to his son-in-law, Alain VIII of Rohan. Between 1490 and 1510 the house was rebuilt, with its richly carved front to the court.','Ab 1370 machte Olivier de Clisson, Konnetabel von Frankreich, sie zu einer starken Festung mit Bergfried und neun Türmen. Als er 1407 starb, ging sie an seinen Schwiegersohn Alain VIII. von Rohan über. Zwischen 1490 und 1510 wurde das Wohnhaus mit seiner reich geschmückten Hoffront neu gebaut.'],
    ['In 1629, during the fight against the Huguenots, Richelieu had the keep and some of the towers pulled down. In the Revolution the lone tower was a prison, and later the castle stood empty until about 1850. Then Duke Josselin X of Rohan and his son Alain had it restored. The family still lives here.','1629, im Kampf gegen die Hugenotten, ließ Richelieu den Bergfried und einige Türme abreißen. In der Revolution war der einzelne Turm ein Gefängnis, und später stand das Schloss bis etwa 1850 leer. Dann ließen Herzog Josselin X. von Rohan und sein Sohn Alain es wiederherstellen. Die Familie wohnt noch heute hier.']],
  bare:BARE,
  sources:[['Château de Josselin: a castle with one thousand years of history','https://chateaudejosselin.com/en/castle'],['Ministère de la Culture: Château de Josselin (French)','https://pop.culture.gouv.fr/notice/merimee/PA00091310'],['Petites Cités de Caractère: Josselin (PDF, French)','https://petitescitesdecaractere.com/sites/default/files/josselin_2017.pdf']]
})
