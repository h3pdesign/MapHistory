import {face,facesOf,mason} from './facade.js'
import {caps} from './caps.js'
import {fronts} from './fronts.js'
import {ASHLAR,CLOTH,EARTH,IRON,PLAIN,PLASTER,ROCK,RUBBLE,TILES,within,WOOD} from './kit.js'
import {manor} from './manor.js'
import {between,chance,ruins} from './ruin.js'
import {surveyed} from './survey.js'
import {edge,wards} from './wards.js'

// Liebenstein Castle above Bad Liebenstein in metres around 10.36186 E, 50.81778 N; level 0 is 450 m above the sea, the threshold lies at 12.2.
// The outline comes from the state's aerial picture (pixels of 20 cm), the lost outer walls from an old ground plan laid over it, heights and
// windows from photographs of the four sides. Places are written in the grid of the state's maps and turned by one degree to the true north.
const P=([x,z,...y])=>[x-.0184*z,z+.0184*x,...y],ring=list=>list.map(P)
const STONE='#bcb29d',PALE='#d2c9b5',QUOIN='#c9bfa9',RED='#ad7767',DARK='#aba18d',OAK='#6b5846',GREY='#a39d90',TILE='#9a5f48',TURF='#6f7d43'
// The palas, from its northern tip against the clock: north-west side, two short sides in the west, south-west, gate side, east, north.
const PALAS=ring([[10.5,-11.3],[4.9,-8.2],[.2,-1.9],[-3.7,1.9],[-3.9,5],[1.75,15.75],[9.6,11.2],[11.3,7.4],[15.8,1.3],[16.4,-10]])
const WARD=ring([[10.6,-11.6,9.6],[12.4,-15.6,9.8],[24.4,-26,9.2],[32.4,-15.4,11.4],[28,-4,13.4],[22.3,14.8,13.2],[19.2,20.4,13]])
const SHELL=ring([[2.4,30.3],[5.4,32.5],[7.4,33.3],[9.2,33],[10.5,31.8],[12.2,29]]),PLACE=ring([[-9,4],[-2,-9],[9,-16],[24,-28],[35,-16],[30,2],[22,24],[10,36],[0,35],[-7,18]])
const TODAY={span:[1676,1e4]},THEN={span:[1360,1567]}
const story=(name,text)=>({item:{name,text}}),mix=(a,b,t)=>a+(b-a)*t,soft=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
/** The ring moved inwards, each side by its own distance. */
const inset=(r,by)=>r.map((q,i)=>{const n=r.length,f=face(r[(i+n-1)%n],q),g=face(q,r[(i+1)%n]),a=by[(i+n-1)%n],b=by[i],[ax,az]=f.at(0,-a),[bx,bz]=g.at(0,-b),d=f.d[0]*g.d[1]-f.d[1]*g.d[0],t=((bx-ax)*g.d[1]-(bz-az)*g.d[0])/d;return [ax+f.d[0]*t,az+f.d[1]*t]})
const COURT=inset(PALAS,[1.3,1.3,1.5,1.6,1.9,1.8,1.5,1.5,1.3,1.4]),SKIN=inset(PALAS,PALAS.map(()=>.5))
/** Where the rock ends on the walls and how far it stands out at its foot: [side of the palas, metres along it, height, reach]. */
const CLIFF=[[0,0,11.6,3.6],[0,3,12.4,5.4],[0,6,12.6,6.4],[1,2.5,11.4,6],[1,4,7.6,3],[1,6.5,7.4,2.6],[1,7.8,13,4.6],[2,2,15.2,6.6],[2,5,15,7],[3,1.5,14.6,6.8],[4,1,14.4,6.4],[4,4,13.4,5.6],[4,8,12.5,4],[4,11,11.8,3],[5,1,10.6,2.2],[5,5,9.4,1.4],[5,8.6,9.6,1.6],[6,2,10,1.8],[7,1,10.2,2],[7,6,10.6,2.4],[8,3,10.4,2.4],[8,9,10.8,2.6],[9,3,11,3]]

function more(k,ground,p,data){
  if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>!within(PLACE,x,z)&&edge(PLACE,x,z)>4)
  const m=mason(k,{stone:STONE,trim:PALE,roof:TILE}),{block,loose}=m,{cap}=caps(k,m),F=fronts(k,m,cap,{rim:null,flue:STONE,roof:TILE}),{lay,slopes}=manor(k,m,cap,F,{roof:TILE}),{roll}=k
  const {wall,line}=ruins(k,ground),{climb,point}=wards(k,ground,m,{wall:STONE,tile:TILE,roof:TILE,metal:'#5b5a55',body:STONE}),paint=(ink,kind,draw)=>k.using({ink,kind},draw)
  const V=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]},side=facesOf(PALAS)
  /** A pair of lights in a frame of pale ashlar with a post between them. */
  const cross=(f,u,y,w=1.55,h=1.25,post=true)=>{
    loose(PALE,PLAIN,()=>{for(const [a,b] of [[-w/2-.15,-w/2],[w/2,w/2+.15]])block(f,u+a,u+b,y,y+h,.05,-.4);block(f,u-w/2-.2,u+w/2+.2,y-.15,y,.07,-.4);block(f,u-w/2-.18,u+w/2+.18,y+h,y+h+.17,.05,-.4);if(post)block(f,u-.075,u+.075,y,y+h,-.04,-.26)})
    return [...f.at(u),y,w,h,'rect']
  }
  const hole=(f,u,y,w,h,kind='rect',...back)=>[...f.at(u),y,w,h,kind,...back]
  /** Corner stones, by turns long and short, of pale limestone and red sandstone. redTo: up to where most are red. */
  const quoins=(f,u,y0,y1,redTo=y0+4,to=1)=>{let i=0;for(let y=y0;y<y1-.2;i++){const h=.32+.1*chance(i,u,3),long=i%2?.72:.42,ink=chance(i,f.long,7)>(y<redTo?-.35:.75)?RED:chance(i,u,9)>0?QUOIN:STONE;loose(ink,ASHLAR,()=>block(f,to>0?u:u-long,to>0?u+long:u,y,y+h-.02,.035,-.05));y+=h}}

  /** Rough stones of all sizes that break up the courses of a wall. low, high: from where to where at u; free: whether a place is no window. */
  const rough=(f,low,high,free=()=>true,seed=0)=>{
    const tones=['#c3b9a4','#b0a691','#b9ac94','#c8bfab','#aba192','#b9a796'],many=Math.round(f.long*(high(f.long/2)-low(f.long/2))*1.7)
    for(let i=0;i<many;i++){
      const r=j=>chance(i,j,seed)*.5+.5,u=.35+r(1)*(f.long-.7),y=low(u)+r(2)*(high(u)-low(u)),w=.17+.2*r(3),h=.1+.13*r(4);if(f.long<1||!free(u,y))continue
      loose(tones[Math.floor(r(5)*6)],PLAIN,()=>k.polygon(Array.from({length:6},(_,j)=>{const a=j*1.047+.3*r(6)+.2,e=1+.22*chance(i,j,seed+8);return V(f,u+Math.cos(a)*w*e,y+Math.sin(a)*h*e,.022)})))
    }
  }
  /* ---- The rock ---- */
  k.using({...story(['The rock','Der Felsen'],['The hall stands on a reef of dolomite from the Zechstein Sea, about 255 million years old. Its walls fill the gap between two pinnacles of rock.','Der Wohnbau steht auf einem Riff aus Dolomit, das vor rund 255 Millionen Jahren im Zechsteinmeer wuchs. Seine Mauern füllen die Lücke zwischen zwei Felstürmen.']),ink:GREY,kind:ROCK,loose:true},()=>{
    const start=[0],n=230,rows=20;for(const f of side)start.push(start.at(-1)+f.long);const total=start.at(-1),spots=CLIFF.map(([i,u,y,o])=>[start[i]+u,y,o]),at=s=>{s=(s%total+total)%total;let i=0;while(i<9&&start[i+1]<s)i++;return side[i].at(s-start[i])}
    const read=s=>{const l=[[spots.at(-1)[0]-total,...spots.at(-1).slice(1)],...spots,[spots[0][0]+total,...spots[0].slice(1)]];let i=0;while(l[i+1][0]<s)i++;const t=soft(l[i][0],l[i+1][0],s);return [mix(l[i][1],l[i+1][1],t),mix(l[i][2],l[i+1][2],t)]}
    const grid=[];for(let i=0;i<=n;i++){
      const s=i%n/n*total,[x,z]=at(s),[a,b]=[at(s-2.4),at(s+2.4)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),o=[-(b[1]-a[1])/l,(b[0]-a[0])/l],[top,reach]=read(s),col=[]
      const low=ground(x+o[0]*reach,z+o[1]*reach)-1.1,c=i%n,lump=(w,h,q)=>{const m=Math.round(n/w),a=c/w,A=Math.floor(a),B=Math.floor(h),u=soft(0,1,a-A),v=soft(0,1,h-B),e=(p,r)=>chance((p%m+m)%m,r,q);return mix(mix(e(A,B),e(A+1,B),u),mix(e(A,B+1),e(A+1,B+1),u),v)}
      for(let j=0;j<=rows;j++){
        // Large blocks, beds that jut out one above the other, and rough edges.
        const v=j/rows,rough=Math.max(0,Math.sin(v*Math.PI))**.6*Math.min(1,reach/3),h=mix(low,top,v),bed=(h/1.9+lump(12,1,4)*1.6+9)%1,out=reach*(1-v)**1.1+(1.5*lump(11,h/3.4,1)+.75*lump(5,h/1.5,5)+.34*bed+.13*chance(c,j,9))*rough+.05
        col.push([x+o[0]*(j===rows?-.5:out),mix(low,top,Math.min(1,v+.014*chance(c,j,2)*rough))+(j===rows?.25+.3*chance(c,3):0),z+o[1]*(j===rows?-.5:out)])
      }
      grid.push(col)
    }
    const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),[light,grey,dim,moss]=['#c2baa8','#9c978b','#746f66','#64723c'].map(hex)
    const one=(...q)=>{const [a,b,c]=q.map(e=>grid[e[0]][e[1]]),s=b.map((w,i)=>w-a[i]),t=c.map((w,i)=>w-a[i]),ny=s[2]*t[0]-s[0]*t[2],lean=ny/(Math.hypot(s[1]*t[2]-s[2]*t[1],ny,s[0]*t[1]-s[1]*t[0])||1)
      k.tri(a,b,c,q.map(([i,j])=>{const g=chance(i%n,j,12)*.5+chance(Math.floor(i%n/7),Math.floor(j/3),13)*.5,green=soft(.4,.75,lean+.22*chance(Math.floor(i%n/6),Math.floor(j/2),14)+(j>rows*.72?.42:-.04)),e=(g>0?light:dim).map((w,h)=>mix(mix(grey[h],w,Math.abs(g)),moss[h],green*.92)),y=grid[i][j][1];return [i/n*total,y,'#'+e.map(w=>Math.round(w).toString(16).padStart(2,'0')).join('')]}))}
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const [a,b,c,d]=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];if((i+j)%2){one(a,b,c);one(a,c,d)}else{one(a,b,d);one(b,c,d)}}
    // Grass and bushes on the ledges.
    for(let i=0;i<n;i++){const [x,y,z]=grid[i][rows-3-i%3];if(y>10&&i<n*.62&&roll()<.42)p.tree(x+roll()-.5,z+roll()-.5,{y:y-.2,h:.4+roll()*.8,kind:'bush',ink:['#6f8044','#7d8a4a','#5d6e38'][i%3]})}
  })

  /* ---- The palas ---- */
  k.using({...story(['Palas','Palas'],['The massive hall and tower house of the lords of Stein. Windows with a stone post light two upper floors, and the walls still stand about nine metres above the threshold. The joints of pale and red corner stones in the middle of the walls show that it grew in several steps.','Der mächtige, turmartige Wohnbau der Herren von Stein. Fenster mit steinernem Pfosten belichten zwei Obergeschosse, und die Mauern ragen noch rund neun Meter über die Türschwelle. Fugen aus hellen und roten Ecksteinen mitten in den Wänden zeigen, dass er in mehreren Schritten wuchs.']),ink:STONE,kind:RUBBLE},()=>{
    const [n0,n1,w0,,sw,se,s1,e0,e1,no]=side
    const windows=[
      cross(n0,2.4,19.8),cross(n0,5.3,19.85),cross(n0,2.4,17),cross(n0,5.3,17.1),hole(n0,2.4,14.1,1.4,1.2,'rect','dark'),cross(n0,5.3,14.2),
      cross(n1,5.7,19.8),cross(n1,2.2,16.5,1.5,1.5,false),cross(n1,5.7,17,1.5,1.2,false),cross(n1,5.7,14.2,2,1.3),
      hole(w0,1.1,19.3,1.1,.9),cross(w0,3.9,19.5,.6,.95,false),hole(w0,2.7,15.7,.5,1.8),cross(w0,4.3,16.5,.62,1,false),
      cross(sw,1.9,19.8),cross(sw,7.7,19.75),cross(sw,1.7,17.05),cross(sw,7.6,17.05),hole(sw,6.3,14.4,.75,.8),
      cross(se,2.3,19.8),cross(se,2.3,17),cross(se,6.9,19.7),cross(se,7,17),hole(se,7,12.2,1.12,2.3,'round'),hole(se,7,15.1,.5,.5),
      cross(s1,2.1,17),cross(s1,2.1,13.7,1.4,1.2),cross(e0,3.6,19.6),cross(e0,3.6,16.9),cross(e1,3.2,19.6),cross(e1,3.2,16.9),cross(e1,7.8,19.6),cross(e1,7.8,16.9),
      cross(no,4.2,19.7,1.3),cross(no,4.2,16.9,1.3),hole(no,4.3,14.2,.5,.9)]
    const top=ring([[10.5,-11.3,21.3],[8,-10,21.8],[4.9,-8.2,22],[2.5,-5,21.9],[.2,-1.9,21.5],[-3.7,1.9,21.3],[-3.9,5,21.2],[-2,8.8,21.7],[0,12.5,21.8],[1.75,15.75,21.9],[4,14.4,21.7],[7,12.7,21.3],[9.6,11.2,21.6],[11.3,7.4,21.2],[15.8,1.3,21.4],[16.2,-4,21.6],[16.4,-10,21.3]])
    // The wall in two layers: outside the windows, inside the wide niches with shallow arches in which they stand, and some that never had one.
    const inner=facesOf(COURT),niche=windows.filter(w=>!w[6]&&w[3]>.9).map(([x,z,y,w,h,kind])=>kind==='round'?[x,z,12.2,1.7,2.7,'segment']:[x,z,y-.55,w+.65,h+1.05,'segment']),slot=windows.filter(w=>!w[6]&&w[3]<=.9)
    const blind=[[0,4,16.6,1,1.9],[0,8.2,16.5,.9,1.8],[8,5.4,16.5,1.5,2],[8,5.4,12.6,1.5,2.1],[9,1.6,16.6,1,1.8]].map(([i,u,y,w,h])=>[...inner[i].at(Math.min(u,inner[i].long-1)),y,w,h,'segment','stone',.6])
    const both=(top,o)=>{wall(PALAS,top,{...o,inner:[SKIN],foot:7,windows});wall(SKIN,top,{...o,inner:[COURT],foot:7,windows:[...niche,...slot,...blind]})}
    k.using(TODAY,()=>both(top,{rag:.42,step:.62}));k.using({span:[1100,1675]},()=>both(21.6,{rag:0,step:2}))
    // A blocked window, corner stones and the joints of the building stages.
    loose(PALE,PLAIN,()=>{block(sw,3.55,4.65,19.65,21,.04)});loose('#c9c1ae',PLASTER,()=>block(sw,3.85,4.35,19.95,20.65,.06))
    quoins(sw,0,14.8,20.9,17.4);quoins(sw,sw.long,12.2,21.2,16,-1);quoins(se,0,10.8,21.2,14.5);quoins(se,4.4,11.8,21,14.6);quoins(s1,0,10.6,17.4,16.2);quoins(e0,0,10.8,20.4,14);quoins(n1,n1.long,13.4,21,13,-1);quoins(w0,w0.long,15.4,20.8,18.6,-1);quoins(n0,0,12,20.8,13);quoins(no,no.long,12,20.8,13,-1);quoins(e1,e1.long,11,20.8,14,-1);quoins(no,0,11,20.8,14)
    const land=CLIFF.map(([i,u,y])=>[...side[i].at(u),y]),near=between(land);side.forEach((f,i)=>rough(f,u=>Math.min(17,near(...f.at(u))-.6),()=>20.7,(u,y)=>{const [x,z]=f.at(u);return windows.every(([a,b,c,w,h])=>Math.hypot(x-a,z-b)>w/2+.45||y<c-.4||y>c+h+.45)},i))
    // Around the door: an arch of worked stones and its iron gate, pushed open.
    loose(PALE,PLAIN,()=>{m.arch(se,7,12.2,13.94,.56,.3,.07);block(se,6.7,7.3,15.58,15.8,.05);block(se,6.7,7.3,14.92,15.1,.05)})
    k.using({...TODAY,ink:'#3b3a37',kind:IRON,loose:true},()=>{const g=face(se.at(6.5,-.5),se.at(6.1,-1.5));for(let i=0;i<=6;i++)k.beam(V(g,i*.17,12.25),V(g,i*.17,14.1),.035);for(const y of [12.4,13.9])k.beam(V(g,0,y),V(g,1.04,y),.05)})
    loose('#b8ae9a',ASHLAR,()=>{for(let i=0;i<3;i++)block(se,6.1,7.9,11.65+i*.18,11.83+i*.18,1.05-i*.35,-.2)})
  })

  /* ---- Inside ---- */
  k.using(story(['Inside the palas','Im Inneren des Palas'],['The floors are gone. Beside the entrance a thick wall parts a narrow chamber from the hall, and today a stair leads to a platform with a view over the Werra valley to the Rhön.','Die Decken fehlen. Neben dem Eingang trennt eine dicke Mauer eine schmale Kammer vom Saal. Heute führt eine Treppe zu einer Plattform mit Blick über das Werratal bis zur Rhön.']),()=>{
    paint(TURF,EARTH,()=>k.lid(COURT,12.15))
    k.using({ink:DARK,kind:RUBBLE},()=>{
      line(P([1.2,2.7]),P([5.7,8.6]),1.3,[[...P([1.2,2.7]),18.6],[...P([3.4,5.6]),17.6],[...P([5.7,8.6]),17.4]],{rag:.35,step:.9,foot:11,windows:[[...P([3.9,6.2]),12.2,1,2,'round']]})
      wall(ring([[-1.9,1.4],[-.1,3.7],[1.8,2.2],[.1,0]]),18.8,{rag:.3,step:.8,foot:11,inner:[ring([[-1,1.5],[0,2.8],[1,2],[.1,.8]])]})
      line(P([5.5,8.6]),P([2.6,10.9]),.6,17.3,{rag:.2,step:.9,foot:11})
    })
    k.using(TODAY,()=>{
      const deck=ring([[5.7,8.9],[2.9,11.2],[2.6,13],[8.4,9.9]]),f=facesOf(deck);loose(OAK,WOOD,()=>{k.solid(deck,17.35,17.5);for(const q of deck)k.beam([q[0],12,q[1]],[q[0],17.4,q[1]],.2);for(const g of [f[0],f[3]]){for(let u=0;u<=g.long+.01;u+=g.long/3)k.beam(V(g,u,17.4,-.08),V(g,u,18.5,-.08),.09);for(const y of [18,18.5])k.beam(V(g,0,y,-.08),V(g,g.long,y,-.08),.07)}})
      const a=P([12.4,3.4,12.15]),b=P([8.3,8.9,17.4]);loose(OAK,WOOD,()=>{const n=24,l=Math.hypot(b[0]-a[0],b[1]-a[1]),o=[(b[1]-a[1])/l*.5,-(b[0]-a[0])/l*.5],q=(t,s,y=0)=>[mix(a[0],b[0],t)+o[0]*s,mix(a[2],b[2],t)+y,mix(a[1],b[1],t)+o[1]*s];for(const s of [-1,1]){k.beam(q(0,s),q(1,s),.1,.24);k.beam(q(0,s,1),q(1,s,1),.07);for(const t of [0,.33,.66,1])k.beam(q(t,s),q(t,s,1),.08)}for(let i=1;i<n;i++)k.beam(q(i/n,-1,.08),q(i/n,1,.08),.24,.05)})
      // A shelter of corrugated iron on posts along the eastern wall.
      const r=facesOf(COURT)[7],R=(u,o,y)=>V(r,u,y,-o);loose('#6d6a66',PLAIN,()=>{k.quad(R(.2,2.6,14.3),R(r.long-.2,2.6,14.3),R(r.long-.2,0,15),R(.2,0,15));k.quad(R(.2,0,14.94),R(r.long-.2,0,14.94),R(r.long-.2,2.6,14.24),R(.2,2.6,14.24))});loose(OAK,WOOD,()=>{for(const u of [.4,r.long/2,r.long-.4]){k.beam(R(u,2.45,12),R(u,2.45,14.25),.16);k.beam(R(u,2.5,14.2),R(u,.1,14.85),.12)}})
      // Two flagpoles on the western wall.
      for(const [q,h,cloth] of [[[-1.6,.6],4.6,['#e9e6df','#b5403a']],[[-2.9,5.6],3.4,['#5b86b5','#e9e6df']]]){const [x,z]=P(q),y=21,w=1.6;loose('#d8d8d4',PLAIN,()=>k.cone(x,z,.05,.035,y-1,y+h,7));cloth.forEach((ink,i)=>loose(ink,CLOTH,()=>{for(let j=0;j<6;j++){const at=t=>[x+t*w*.82,z+t*w*.5+.09*Math.sin(t*7)],[a,b]=[at(j/6),at((j+1)/6)],t=y+h-.1-i*.48,c=[[a[0],t-.48,a[1]],[b[0],t-.5,b[1]],[b[0],t-.02,b[1]],[a[0],t,a[1]]];k.quad(...c);k.quad(...[...c].reverse())}}))}
      for(const [x,z] of [[10,-3],[12.5,-5]].map(P))p.person(x,z,roll()*360,{y:12.15,coat:roll()<.5?'#4f6a86':'#9a5a45'});const [x,z]=P([5,11]);p.person(x,z,210,{y:17.5,coat:'#7a8a56'})
    })
  })

  /* ---- Bridge ---- */
  k.using(story(['Bridge to the gate','Brücke zum Tor'],['A bridge on two arches crosses the gap before the door. Whoever wanted to enter had to pass it under the eyes of the defenders above.','Eine Brücke auf zwei Bögen überquert die Senke vor der Tür. Wer hineinwollte, musste sie unter den Augen der Verteidiger überqueren.']),()=>{
    const f=side[5],w=1.15,g=face(f.at(7,.1),f.at(7,9.6)),deck=u=>12.08-u*.05-Math.max(0,u-4)*.18,bow=(c,r,y,n=9)=>Array.from({length:n+1},(_,i)=>{const a=Math.PI*(1-i/n);return [c+Math.cos(a)*r,y+Math.sin(a)*r*1.05]})
    // One closed profile: along the foot with both arches, back along the deck.
    const foot=[[0,7.6],[.45,7.6],...bow(1.85,1.4,9.2),[3.25,7.6],[3.95,7.6],...bow(5.35,1.4,8.6),[6.75,7.6],[9.5,7.6]],edge_=[...foot,[9.5,deck(9.5)],[7,deck(7)],[4,deck(4)],[0,deck(0)]]
    k.using({ink:'#b9ad95',kind:RUBBLE},()=>k.plate(g.frame(0),edge_,[],w*2))
    loose(PALE,ASHLAR,()=>{for(const s of [-1,1])for(const [c,y] of [[1.85,9.2],[5.35,8.6]]){const h=s>0?face(g.at(9.5,-w),g.at(0,-w)):face(g.at(0,w),g.at(9.5,w));m.arch(h,s>0?9.5-c:c,y,y,1.4,.3,.04,10)}})
    k.using(TODAY,()=>loose(OAK,WOOD,()=>{for(const s of [-1,1]){for(let i=0;i<=6;i++){const u=.5+i*1.5;k.beam(V(g,u,deck(u)-.1,s*(w-.1)),V(g,u,deck(u)+1.05,s*(w-.1)),.11)}for(const y of [.55,1.05])for(const [a,b] of [[.5,4],[4,9.5]])k.beam(V(g,a,deck(a)+y,s*(w-.1)),V(g,b,deck(b)+y,s*(w-.1)),.09)}}))
    const [x,z]=g.at(6.2);k.using(TODAY,()=>p.person(x,z,320,{y:deck(6.2),coat:'#5a6f8c'}))
  })

  /* ---- Outer works ---- */
  k.using({...story(['Remains of the outer works','Rest der Vorwerke'],['A rounded piece of wall, about seven metres high, stands where the way comes up from the south. With the walls around the outer ward it guarded the approach to the bridge.','Ein gerundetes Mauerstück, etwa sieben Meter hoch, steht dort, wo der Weg von Süden heraufkommt. Zusammen mit den Mauern der Vorburg schützte es den Zugang zur Brücke.']),ink:STONE,kind:RUBBLE},()=>{
    const f=face(SHELL[0],SHELL[1]),both=SHELL.map((q,i)=>{const a=SHELL[Math.max(0,i-1)],b=SHELL[Math.min(5,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),r=[...SHELL.map((q,i)=>[q[0]+both[i][0]*.6,q[1]+both[i][1]*.6]),...SHELL.map((q,i)=>[q[0]-both[i][0]*.6,q[1]-both[i][1]*.6]).reverse()]
    const open=[hole(f,2.05,11.9,1.2,1.15),[...SHELL[3],12.6,.45,1.7,'rect']]
    k.using(TODAY,()=>wall(r,SHELL.map(([x,z],i)=>[x,z,[13.4,15.6,14.7,15.3,14.6,10.4][i]]),{rag:.45,step:.7,foot:5.5,windows:open}));k.using(THEN,()=>wall(r,16,{rag:0,step:2,foot:5.5,windows:open}))
    for(let i=0;i<5;i++){const g=face(r[i],r[i+1]);rough(g,()=>7,()=>[13.6,14.4,14.4,14.2,10][i],(u,y)=>open.every(([a,b,c,w,h])=>{const [x,z]=g.at(u);return Math.hypot(x-a,z-b)>w/2+1||y<c-.4||y>c+h+.4}),i+20)}
    k.using({...TODAY,loose:true,ink:PALE,kind:ASHLAR},()=>{const g=face(SHELL[2],SHELL[3]);for(const u of [.2,.9])block(g,u,u+.22,13.6,14.6,.66,.5)})
    k.using(TODAY,()=>{
      // Low courses mark the wall around the outer ward and an inner wall beside the way.
      for(let i=0;i<WARD.length-1;i++){const [a,b]=[WARD[i],WARD[i+1]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4);for(let j=0;j<n;j++){if(chance(i,j,6)<-.45)continue;const c=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)],[u,v]=[c(j/n),c((j+1)/n)];line(u,v,1.1,[[...u,ground(...u)+.45+.35*chance(i,j)],[...v,ground(...v)+.45+.35*chance(j,i)]],{rag:.3,step:.9,sink:1.2})}}
      const [a,b]=ring([[12.6,23],[8.8,27.4]]);line(a,b,.9,[[...a,ground(...a)+.7],[...b,ground(...b)+.5]],{rag:.3,step:.8,sink:1.2})
    })
  })
  k.using({...THEN,...story(['Outer ward','Vorburg'],['Curtain walls closed a narrow outer ward to the north and east. Their line follows an old ground plan and the edges of the terrace; height, battlements and gate are assumptions.','Ringmauern umschlossen im Norden und Osten eine schmale Vorburg. Ihr Verlauf folgt einem alten Grundriss und den Kanten der Terrasse; Höhe, Zinnen und Tor sind Annahmen.'])},()=>{
    climb([...WARD].reverse(),{thick:1.2,kind:RUBBLE});climb([[...SHELL[5],13],[...P([15.6,25.2]),13]],{thick:1.2});const gate=ring([[19.6,19.2],[14.8,24.6],[17.4,27],[22.2,21.6]]),g=facesOf(gate)
    paint(STONE,RUBBLE,()=>k.solid(gate,5.5,15.6,{openings:g.flatMap((h,i)=>h.long>5?[[h.at(h.long/2),8.6,'pointed',2.4,3.1,1.1,i===1||i===3?'door':'dark']]:[[h.at(h.long/2),13,'slit',.2,1.2,.8]])}));lay(slopes(gate,15.6,[[...P([18.5,23.1]),19.4]]),15.6,{over:.4,ink:TILE});const [x,z]=P([18.5,23.1]);point(x,19.2,z,1.2)
    // A shed against the wall of the ward and people of the household.
    const shed=ring([[23.4,-5],[20.2,4.6],[23.2,5.6],[26.4,-4]]),y=Math.min(...shed.map(q=>ground(...q)));loose(OAK,WOOD,()=>k.solid(shed,y-.6,y+2.6));lay(slopes(shed,y+2.6,ring([[24.4,-3],[22.2,3.6]]).map(q=>[...q,y+4.4])),y+2.6,{ink:'#8a6f52',over:.35})
    const [cx,cz]=P([20,11]);p.cart(cx,cz,20,ground(cx,cz));p.horse(...P([18.6,14.6]),200,{y:ground(...P([18.6,14.6]))});for(const [x,z] of [[17,18],[20,8],[21,-8],[25,-14]].map(P))p.person(x,z,roll()*360,{coat:['#8a6a48','#6f6a55','#8c4e3a'][Math.floor(roll()*3)],helmet:roll()<.4,spear:roll()<.4})
  })
  k.using({span:[1100,1675],...story(['Roof of the palas','Dach des Palas'],['A steep tiled roof over the whole hall is a possible picture: no view of the castle from before its fall is known to the makers of this model.','Ein steiles Ziegeldach über dem ganzen Wohnbau ist ein mögliches Bild: Eine Ansicht der Burg aus der Zeit vor ihrem Verfall ist uns nicht bekannt.'])},()=>{
    loose(PALE,ASHLAR,()=>side.forEach(f=>block(f,-.12,f.long+.12,21.45,21.75,.16)));lay(slopes(PALAS,21.75,[[...P([10.4,-3.6]),29.6],[...P([3.6,6.2]),29.6]]),21.75,{ink:TILE,over:.5})
    for(const q of [[10.4,-3.6],[3.6,6.2]]){const [x,z]=P(q);point(x,29.4,z,1.6)}F.flue(...P([9.6,1.4]),25,31.6,1.1,30);F.flue(...P([1.2,4]),24.5,30.8,1,30)
  })

  /* ---- Around ---- */
  k.using(TODAY,()=>{
    // Two old maples, a natural monument, shade the foot of the bridge.
    for(const [q,h,ink] of [[[17.6,28.4],19,'#4f6a33'],[[-2.4,26],11,'#6f8442']]){const [x,z]=P(q);p.tree(x,z,{h,ink,kind:'round'})}
    for(const [q,ink] of [[[4,20.6],'#b7b3a6'],[[11,38],'#8a7656']]){const [x,z]=P(q),y=ground(x,z);if(q[0]===4)loose('#48504c',PLAIN,()=>{k.cone(x,z,.05,.05,y,y+3,7);k.cone(x,z,.16,.16,y+3,y+3.35,6)});else loose(ink,WOOD,()=>{for(const s of [-.8,.8])k.beam([x+s,y,z],[x+s,y+2,z],.12);k.beam([x-.8,y+1.5,z],[x+.8,y+1.5,z],.06,.8);k.beam([x-1,y+2.1,z],[x+1,y+2.1,z],.5,.08)})}
    for(let i=0;i<90;i++){const a=roll()*6.283,d=15+roll()*22,[x,z]=P([6+Math.cos(a)*d,3+Math.sin(a)*d]);if(edge(PALAS,x,z)<5||edge(SHELL,x,z)<2.5||z>12&&x>-2&&roll()<.8)continue;p.tree(x,z,{kind:'bush',h:.5+roll()*1.3,ink:['#6c7c40','#5f7339','#7f8a4c'][i%3]})}
    for(const [x,z] of [[-7,35],[13,40],[14.4,41]].map(P))p.person(x,z,roll()*360,{coat:roll()<.5?'#4f6a86':'#9a5a45'})
  })
}

export const castle=surveyed({
  id:'badliebenstein',office:'th',survey:220,usual:2026,name:['Bad Liebenstein Castle','Burg Bad Liebenstein'],place:['Bad Liebenstein, Thuringia','Bad Liebenstein, Thüringen'],spot:[10.36186,50.81778],zero:450,seed:23,reach:110,farthest:1100,
  field:[8,6,260,260],shade:[8,6,70],fields:0,soil:{uGrass:'#64793b',uDry:'#7f8647',uSoil:'#7d7057',uRock:'#7d7f58',uTree:'#3f5a31'},sun:[238,40],air:['#7ea9d3','#dde6ea'],
  stages:[[1560,['About 1560','Um 1560'],['A possible picture of the castle of the lords of Stein, a few years before it was taken. The walls of the hall are measured, the roof, the outer ward and its gate are reconstructed.','Ein mögliches Bild der Burg der Herren von Stein, wenige Jahre vor ihrer Eroberung. Die Mauern des Wohnbaus sind gemessen, Dach, Vorburg und Tor sind rekonstruiert.']],[2026,['Today','Heute'],['The high walls of the hall on their rock, the bridge and a piece of the outer works.','Die hohen Mauern des Wohnbaus auf ihrem Felsen, die Brücke und ein Stück der Vorwerke.']]],
  home:[[8,12.5,11],222,10,66],mini:{view:[[8,12,8],222,24,95],foot:-6},
  sights:[
    [['Bridge and gate','Brücke und Tor'],[9.5,13.5,14.5],112,12,17],[['Hall on the rock from the north-west','Palas auf dem Felsen von Nordwesten'],[4,13,-2],302,5,42],[['Remains of the outer works','Rest der Vorwerke'],[7,10.5,31],222,4,21],[['Inside the palas','Im Inneren des Palas'],[7,15,1],200,50,36],
    [['Castle from above','Burg von oben'],[10,8,4],215,58,95],[['With roof and outer ward, about 1560','Mit Dach und Vorburg, um 1560'],[12,14,8],213,13,78,1560]],
  story:[
    ['The castle was probably founded in the 12th or 13th century by the lords of Frankenstein. In 1353 it belonged to Landgrave Frederick the Strict of Thuringia, and in 1360 the lords of Stein received it as a fief.','Die Burg gründeten vermutlich im 12. oder 13. Jahrhundert die Herren von Frankenstein. 1353 gehörte sie Landgraf Friedrich dem Strengen von Thüringen, 1360 wurden die Herren von Stein mit ihr belehnt.'],
    ['During the Grumbach Feud the castle was taken in 1567 or 1568 and partly destroyed.','In den Grumbachschen Händeln wurde die Burg 1567 oder 1568 erobert und teilweise zerstört.'],
    ['The line of Stein died out with Raimund in 1673, and the dukes of Saxe-Gotha inherited its lands. In 1675 the castle was given up. The spa town below it bears its name to this day.','1673 starben die Herren von Stein mit Raimund aus, und die Herzöge von Sachsen-Gotha erbten ihren Besitz. 1675 wurde die Burg aufgegeben. Die Kurstadt zu ihren Füßen trägt bis heute ihren Namen.']],
  about:['The outline of the hall follows the official aerial picture. The hill was calculated from the height lines and the relief of the official maps, because the exact height files were not available; near the walls its heights were read in photographs, to about one metre. Windows, corner stones and rock follow photographs of the south-west, south-east and north-west sides. The windows of the east side, the rooms inside and the exact shape of the rock are estimates. The low walls of the outer ward follow an old ground plan; how much of them can be seen today is not certain. Roof, battlements and gate of about 1560 are reconstructed.','Der Umriss des Wohnbaus folgt dem amtlichen Luftbild. Der Berg wurde aus Höhenlinien und Relief der amtlichen Karten berechnet, weil die genauen Höhendaten nicht verfügbar waren; nahe den Mauern sind die Höhen aus Fotos abgelesen, auf etwa einen Meter genau. Fenster, Ecksteine und Fels folgen Fotos der Südwest-, Südost- und Nordwestseite. Die Fenster der Ostseite, die Räume im Inneren und die genaue Form des Felsens sind geschätzt. Die niedrigen Mauern der Vorburg folgen einem alten Grundriss; wie viel davon heute zu sehen ist, ist nicht sicher. Dach, Zinnen und Tor um 1560 sind rekonstruiert.'],
  sources:[['Burgenwelt: Liebenstein Castle (in German)','https://www.burgenwelt.org/deutschland/liebenstein_wak/object.php']],
  look:{wall:['#d9cdb4',PLASTER],roof:['#7a4a3c']},woods:[2600,.2],clear:(x,z)=>within(PLACE,x,z)||edge(PLACE,x,z)<4,more
})
