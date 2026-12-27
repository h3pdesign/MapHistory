import {caps} from './caps.js'
import {face,facesOf,mason} from './facade.js'
import {fronts} from './fronts.js'
import {ASHLAR,DARK,EARTH,GLASS,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,TILES,within,WOOD} from './kit.js'
import {onPaving,surveyed} from './survey.js'
import {edge} from './wards.js'

// Places are [metres to the east, metres to the north] of 46.69452 N, 11.14484 E; level 0 is 600 m above the sea, the court lies at 43.
// Roofs, walls and ground follow the laser survey of South Tyrol of half a metre. Windows were measured in ten photographs, whose
// cameras were solved from the corners of those roofs.
const R=([u,v])=>[u,-v]
const STONE='#b5ab97',GREY='#a49b8a',CREAM='#d9c8a5',WASH='#d6c8a9',CLIFF='#bcb09a',PALE='#cfc3aa',COPE='#beb5a2',RIM='#d6ccb7',WHITE='#ece8dd',BARS='#6f4a3b',RED='#a8584a',OAK='#6d543d',DARKER='#4a3c34'
const ROOF='#574740',KEEP='#8d6552',LIGHT='#b18a6d',RUST='#8c4a38',COAL='#4f4a48'
/** The ground inside the walls, and below the houses, where the survey only guesses. */
const COURT=[[-4.6,-1],[-1.6,10],[4,17],[9.5,10.5],[11,4],[11,-15],[13,-16],[6,-19],[5.8,-36.6],[-5.5,-35.6],[-8,-30],[-7.5,-24],[-6.5,-14]].map(R)
const HALL=[[-17,-46.8],[14.1,-51.2],[17,-50.5],[19,-48],[18.6,-44.5],[13.4,-43.3],[13.9,-20.8],[6.2,-19.2],[6.2,-36.8],[-14.3,-35.4]].map(R)
const CORE=[[-2.2,28.4],[4.9,37.8],[14,30.6],[24,24],[30.4,24.8],[24.2,12.3],[18.4,3.2],[15.2,6.8],[11.4,8],[9.6,13],[7.4,20.9]].map(R)
/** Lawns and vineyards before the castle in the west and south. */
const OPEN=[[-118,60],[-30,55],[-26,28],[-31,-4],[-40,-46],[-20,-66],[24,-68],[24,-98],[-118,-98]].map(R)
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){
  const m=mason(k,{stone:STONE,trim:RIM,roof:ROOF,metal:'#4b4a48'}),{block,loose,arch,lights}=m,{cap}=caps(k,m),{P,on,ccw,plate,flue,town}=fronts(k,m,cap,{rim:RIM,roof:ROOF,flue:'#b9a78c'}),{roll}=k
  const ring=r=>ccw(r.map(R)),F=(a,b)=>face(R(a),R(b)),V=(u,v,y)=>[u,-v,y],ROUGH={ink:STONE,kind:RUBBLE}
  // Two modern halls with flat pale roofs, below the palace and beside it.
  const halls=[],hall=(x,z)=>x>-25&&x<35&&z>54&&z<100||x>18&&x<45&&z>8&&z<45
  for(const [kind,[r]] of data.around?.areas||[])if(kind>9){const mid=[0,1].map(i=>r.reduce((a,q)=>a+q[i]/r.length,0)),y=ground(...mid);if(hall(...mid)){halls.push(r);k.using({ink:'#6b6054',kind:WOOD,loose:true},()=>k.solid(ccw(r),y-3,y+2.9,{under:false,top:['#dcdcd6',PLAIN]}))}}
  town(data,ground,(r,x,z)=>Math.hypot(x,z)<52||hall(x,z),[-55,10,75],{walls:['#e9e2d3','#e4d8c0','#ddd2bd'],roofs:['#8f5f49','#7d5747','#a06b50']})
  const body=(r,y0,y1,openings=[],{ink=STONE,kind=RUBBLE,...o}={})=>k.using({ink,kind},()=>k.solid(ring(r),y0,y1,{openings,under:false,...o}))
  /** Openings on a face: [from its left end, foot, width, height, kind]. */
  const holes=(f,list)=>list.map(([u,y,w,h,kind='rect',back='dark'])=>[f.at(u),y,kind,w,h,back==='pane'?.3:.55,back])
  /** A window with light reveals and red-brown bars. */
  const framed=(f,u,y,w,h,{kind='rect',e=.16,bars=[2,3],ink=RIM}={})=>{
    loose(ink,PLAIN,()=>{const a=u-w/2,b=u+w/2,o=.035;if(kind==='rect'){block(f,a-e,b+e,y+h,y+h+e,o);block(f,a-e,a,y,y+h,o);block(f,b,b+e,y,y+h,o)}else arch(f,u,y,y+h-w/2,w/2,e,o,8);block(f,a-e,b+e,y-e,y,o+.05)})
    loose(BARS,WOOD,()=>{const t=y+h-(kind==='rect'?0:w*.2);for(let i=1;i<bars[0];i++)plate(f,u-w/2+w*i/bars[0]-.035,u-w/2+w*i/bars[0]+.035,y,t,-.2);for(let i=1;i<bars[1];i++)plate(f,u-w/2,u+w/2,y+h*.95*i/bars[1]-.025,y+h*.95*i/bars[1]+.025,-.19)})
    return [f.at(u),y,kind,w,h,.3,'dark']}
  /** Round-arched lights between white columns, as the palace has them on every side. */
  const arcade=(f,u,y,h,n,w=.5,gap=.24)=>lights(f,u,y,{n,w,h,gap,over:'bare',ink:'#cfc5b0',shaft:WHITE,deep:.6,back:'dark'})
  /** A wall: [east, north, top] along its outer face, the outside on the right hand; rag: how far its top is broken. */
  function wall(path,{t=1,deep=2,ink=STONE,cope=COPE,rag=0,foot,every=6}={}){
    const q=path.map(([u,v])=>R([u,v])),f=q.slice(1).map((b,i)=>face(q[i],b)),mix=(a,b,s)=>a.map((c,j)=>c+(b[j]-c)*s),back=q.map((c,i)=>{const a=f[Math.max(0,i-1)].n,b=f[Math.min(f.length-1,i)].n,d=t/Math.max(.35,1+a[0]*b[0]+a[1]*b[1]);return [c[0]-(a[0]+b[0])*d,c[1]-(a[1]+b[1])*d]})
    f.forEach((g,i)=>{
      const n=Math.max(1,Math.round(g.long/(rag?1.5:every))),jag=Array.from({length:n+1},()=>rag?(roll()-.5)*rag:0),cut=j=>{const s=j/n,o=mix(q[i],q[i+1],s),e=mix(back[i],back[i+1],s),y=path[i][2]+(path[i+1][2]-path[i][2])*s+(j&&j<n?jag[j]:0),b=foot??Math.min(ground(...o),ground(...e),ground(...g.at(s*g.long,1.2)))-deep;return [[o[0],b,o[1]],[o[0],y,o[1]],[e[0],y,e[1]],[e[0],b,e[1]]]}
      k.using({ink,kind:RUBBLE},()=>{for(let j=0;j<n;j++){const a=cut(j),b=cut(j+1);k.quad(a[0],b[0],b[1],a[1]);k.quad(a[1],b[1],b[2],a[2]);k.quad(b[3],a[3],a[2],b[2]);if(!j&&!i)k.quad(a[3],a[0],a[1],a[2]);if(j===n-1&&i===f.length-1)k.quad(b[0],b[3],b[2],b[1])}})
      if(cope&&!rag)loose(cope,RUBBLE,()=>{const y=s=>path[i][2]+(path[i+1][2]-path[i][2])*s/g.long,c=(s,o,h)=>P(g,s,y(s)+h,o),b=g.long;k.quad(c(0,.08,-.05),c(b,.08,-.05),c(b,.08,.13),c(0,.08,.13));k.quad(c(0,.08,.13),c(b,.08,.13),c(b,-t-.08,.13),c(0,-t-.08,.13));k.quad(c(b,-t-.08,-.05),c(0,-t-.08,-.05),c(0,-t-.08,.13),c(b,-t-.08,.13))})
    })
  }
  const merlons=(f,y0,h,list,t=.7,ink=STONE)=>{for(const [a,b] of list)k.using({ink,kind:RUBBLE},()=>k.solid([f.at(a),f.at(b),f.at(b,-t),f.at(a,-t)],y0-.1,y0+h))}
  /** Tiles laid in relief: a roof of [east, north, height] corners. */
  const roofed=(faces,base,{ink=ROOF,over=.5,skirt}={})=>{
    // An upright gable needs no eaves.
    const up=faces.flatMap(([a,b,c,d])=>{if(d)return [];const [u,v]=[b,c].map(q=>q.map((e,i)=>e-a[i])),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];return Math.abs(n[2])<.35*Math.hypot(...n)?[a,b,c].map((q,i,l)=>q.map((e,j)=>(e+l[(i+1)%3][j])/2)):[]})
    cap(faces.map(f=>f.map(q=>V(...q))),base,{ink,over,bare:(x,z)=>up.some(q=>Math.hypot(q[0]-x,q[1]+z)<.2),skirt:skirt||{ink:DARKER,kind:WOOD}})}
  /** A shed dormer on a roof that falls along `out`: the middle of its front, width, foot and head of the front, depth. */
  const shed=([u,v],[a,b],w,y0,y1,deep,ink=ROOF)=>{const l=Math.hypot(a,b),n=[a/l,b/l],s=[-n[1],n[0]],q=(i,o,y)=>[u+s[0]*i+n[0]*o,y,-(v+s[1]*i+n[1]*o)],h=w/2
    loose(OAK,WOOD,()=>{k.quad(q(-h,0,y0),q(h,0,y0),q(h,0,y1),q(-h,0,y1));for(const i of [-1,1]){const t=[q(i*h,0,y0),q(i*h,0,y1),q(i*h,-deep,y1+deep*.32)];k.polygon(i<0?[t[1],t[0],t[2]]:t);k.polygon(i<0?t:[t[1],t[0],t[2]])}})
    loose('#2d2723',DARK,()=>k.quad(q(-h+.12,.03,y0+.15),q(h-.12,.03,y0+.15),q(h-.12,.03,y1-.12),q(-h+.12,.03,y1-.12)))
    loose(ink,TILES,()=>{const e=h+.15,c=[q(-e,.3,y1-.06),q(e,.3,y1-.06),q(e,-deep-.1,y1+deep*.33+.05),q(-e,-deep-.1,y1+deep*.33+.05)];k.quad(...c);k.quad(c[1],c[0],c[3],c[2])})}
  const spot=(c,r,b)=>[c[0]+Math.sin(b/57.2958)*r,c[1]+Math.cos(b/57.2958)*r]
  const beams=(f,rows)=>loose('#4d443a',DARK,()=>{for(const [a,b,y,step] of rows)for(let u=a;u<b;u+=step*(.8+roll()*.4))plate(f,u,u+.16,y+roll()*.12,y+.18+roll()*.12,.02)})

  /* ---- Keep ---- */
  k.using(story(['Keep','Bergfried'],['Work on the keep began in 1138 or 1139, but it stayed unfinished for centuries. In 1904 it was raised from the third floor upwards after plans by Otto Piper.','Mit dem Bergfried begann man 1138 oder 1139, doch er blieb jahrhundertelang unvollendet. 1904 wurde er vom dritten Geschoss an nach Plänen von Otto Piper aufgemauert.']),()=>{
    const T=[[-2.5,28.5],[7.6,20.9],[14.4,30.7],[4.9,38.2]],SW=F(T[0],T[1]),SE=F(T[1],T[2]),NE=F(T[2],T[3]),NW=F(T[3],T[0]),top=[2.8,6,9.2].map(u=>[u,74.8,1.3,1.6])
    body(T,36,76.9,[...holes(SW,[...top,[5.4,69.3,1,1.5,'round'],[8,64.7,.8,1.3,'round'],[6.5,61,.25,1.1],[3.3,55.2,.95,1.7,'round','door']]),...holes(SE,[...top,[4.7,69.2,.95,1.5,'round']]),...holes(NW,[...top,[7.3,70,.25,1.3],[7.3,65,.25,1.1]]),...holes(NE,[...top,[6.2,60.2,.25,1]])],{ink:'#aca28e'})
    const e=[V(-2.5,28.5,77),V(7.6,20.9,77),V(14.4,30.7,77),V(4.9,38.2,77)],a=V(5.87,29.67,84.1);cap(e.map((q,i)=>[q,e[(i+1)%4],a]),76.8,{ink:KEEP,over:.75,skirt:{ink:DARKER,kind:WOOD}})
    loose('#3f3e3d',PLAIN,()=>{k.cone(a[0],a[1],.09,.03,83.8,86,6);k.cone(a[0],a[1],.05,.17,84.5,84.7,8);k.cone(a[0],a[1],.17,.05,84.7,84.9,8);k.beam([a[0]-.5,85.5,a[1]],[a[0]+.6,85.5,a[1]],.05,.2)})
    for(const f of [SW,SE,NE,NW])beams(f,[[1.2,f.long-1,72.6,2.6],[1.4,f.long-1,67.4,2.6],[1,f.long-1,62.6,2.9],[1.6,f.long-1,58,2.9]])
    // The modern stair of steel to the raised door.
    loose('#8a3f33',PLAIN,()=>{block(SW,1.9,5,54.6,54.85,1.6);for(const u of [1.95,3.4,4.9])k.beam(P(SW,u,54.8,1.55),P(SW,u,55.9,1.55),.06);k.beam(P(SW,1.9,55.9,1.55),P(SW,5,55.9,1.55),.07);k.beam(P(SW,5,54.7,1.55),P(SW,11.4,50.5,1.55),.12,.3);k.beam(P(SW,5,54.7,.5),P(SW,11.4,50.5,.5),.12,.3);k.beam(P(SW,5,55.9,1.55),P(SW,11.4,51.6,1.55),.07);for(let i=0;i<14;i++)block(SW,5+i*.46,5.44+i*.46,54.5-i*.3,54.56-i*.3,1.5,.5)
      for(const u of [2,4.8])k.beam(P(SW,u,49.4,1.4),P(SW,u,54.7,1.4),.14)})
    wall([[7.4,38.4,51.6],[4.4,40.8,52.4],[-.6,34.6,53.8],[-4.2,29.6,53.4],[-3.4,26.8,51]].reverse(),{t:1.2,rag:.7,cope:null,ink:GREY,foot:36})})

  /* ---- Mushaus with its stepped gable, and the tower of the inner court ---- */
  k.using(story(['Mushaus','Mushaus'],['The Mushaus, a hall for meals, was built around 1170. Remains of painted plaster cling to its stepped gable. Parts of it were pulled down around 1620.','Das Mushaus, ein Speisesaal, entstand um 1170. An seinem Treppengiebel haften Reste von bemaltem Putz. Teile wurden um 1620 abgetragen.']),()=>{
    const M=[[7.6,20.9],[16.8,11.5],[24.4,24.2],[14.6,30.8]],G=F(M[1],M[2]),N=F(M[2],M[3]),C=F(M[0],M[1])
    const slits=[.8,3.9,7.2,10.4,13.3].map(u=>[u,56.3,.24,.75])
    body(M,40,56.9,[...holes(G,slits),...holes(N,[[5.2,55.2,.75,.8],[6.5,52.4,.8,.9],[11,53,.3,.7]]),framed(N,1.3,54.9,.7,1),...[3.2,6.2,9.2].map(u=>framed(C,u,51.2,1,2.1,{kind:'round',ink:RED})),...holes(C,[[2.6,55.5,.9,.8],[5.4,55.5,.9,.8]])],{ink:CREAM,kind:PLASTER})
    // The gable, in steps.
    const st=[[0,59.8],[1.35,60.8],[2.7,61.6],[4.1,62.3],[5.5,62.9],[6.4,63.3],[8,62.7],[9.3,61.8],[10.5,60.8],[11.8,59.7],[13.1,58.6],[14.8,57.8]]
    k.using({ink:CREAM,kind:PLASTER},()=>st.forEach(([u,y],i)=>{const b=st[i+1]?.[0]??G.long;if(b>u)k.solid([G.at(u),G.at(b),G.at(b,-.65),G.at(u,-.65)],56.8,y,{openings:i===5?holes(G,[[7,59.3,.7,1]]):[],under:false})}))
    loose('#b9735a',TILES,()=>st.forEach(([u,y],i)=>{const b=st[i+1]?.[0]??G.long;if(b>u)block(G,u-.08,b+.08,y,y+.16,.12,-.78)}))
    const r0=[20.2,18.17,62],r1=[10.6,25.6,62],e0=57.2,e1=57;const g0=[16.4,11.9,e0],g1=[24,24.45,e1];cap([[[7.6,20.9,e0],g0,r0,r1],[g1,[14.6,30.8,e1],r1,r0],[[14.6,30.8,e1],[7.6,20.9,e0],r1],[g0,g1,r0]].map(f=>f.map(q=>V(...q))),56.8,{ink:'#6d5348',over:.45,skirt:ROUGH,bare:(x,z)=>Math.hypot(x-20.2,z+18.17)<1})
    for(const u of [2.7,7]){const [x,z]=N.at(u,-2.2);shed([x,-z],[N.n[0],-N.n[1]],1.1,58.4,59.3,2.4,'#6d5348')}
    // Painted plaster that is left on the gable.
    loose('#c9b48c',PLASTER,()=>{for(const [u,y,w,h] of [[4.6,57.6,3.2,1.6],[9.8,58,2.6,1.4],[7.2,54,3,1.6],[2.4,53.6,2.4,1.4],[11.6,54,2.4,1.5]]){const q=Array.from({length:9},(_,i)=>{const a=i*.698,e=.3+roll()*.3;return P(G,u+Math.cos(a)*w*e,y+Math.sin(a)*h*e,.025)});k.polygon(q)}})
    // The tower beside it.
    const T=[[11,8],[15.4,6.4],[16.7,11.4],[11.3,13.2]],s=F(T[0],T[1]),e=F(T[1],T[2]),w=F(T[3],T[0])
    body(T,38,59,[...holes(e,[[1.4,57.6,.8,.95],[3.6,57.6,.8,.95],[4.2,56,.24,.8]]),framed(e,2.6,55,.9,1.5),...holes(s,[[1.2,57.6,.8,.95],[3.2,57.6,.8,.95]]),...arcade(s,2.3,55.4,1.3,2,.42),...holes(w,[[1.4,57.6,.8,.95],[3.8,57.6,.8,.95]]),framed(w,2.7,53.4,.9,1.6,{kind:'round',ink:RED})],{ink:PALE})
    const a=[14.02,10.17,63.4],q=T.map(c=>[...c,59.1]);roofed(q.map((c,i)=>[c,q[(i+1)%4],a]),58.95,{ink:'#6d5348',over:.55})})

  /* ---- Outer walk around the inner castle ---- */
  k.using(story(['Inner castle above the ravine','Kernburg über der Schlucht'],['East of the inner castle the ground falls away in steep slopes of old glacier debris. A wall with a dark roof runs along the edge.','Östlich der Kernburg fällt das Gelände in steilen Hängen aus altem Gletscherschutt ab. Eine Mauer mit dunklem Dach folgt der Kante.']),()=>{
    const O=[[18.6,2.7],[24.6,12],[31,24.8],[20.4,33.2],[11.4,39.8]],I=[[15.4,6.4],[16.8,11.5],[24.4,24.2],[14.4,30.7],[4.9,38.2]],E=F(O[1],O[2]),N=F(O[2],O[3]),a=[49.9,49.8,49.9,49.9,50.2],b=[52,52.4,52.2,52.1,51.6]
    body([...O,[6.8,39.2],...[...I].reverse()],36,49.7,[...holes(E,[[4,46.4,.4,.7],[9.4,46.6,.4,.7]]),...holes(N,Array.from({length:6},(_,i)=>[1.6+i*2.1,48.4,1.7,.95]))],{ink:CLIFF})
    roofed([...O.slice(1).map((o,i)=>[[...O[i],a[i]],[...o,a[i+1]],[...I[i+1],b[i+1]],[...I[i],b[i]]]),[[...O[4],a[4]],[6.8,39.2,50.8],[...I[4],b[4]]]],49.6,{ink:COAL,over:.5})
    loose(OAK,WOOD,()=>{for(let i=0;i<7;i++)block(N,.45+i*2.1,.7+i*2.1,48.3,49.5,.06)})
    // The cliff of old glacier debris below: pale, in upright ribs, wider towards its foot.
    const cliff=O.slice(0,4).flatMap((o,i,l)=>{const q=l[i+1];if(!q)return [[o]];const n=Math.round(Math.hypot(q[0]-o[0],q[1]-o[1])/1.6);return Array.from({length:n},(_,j)=>[[0,1].map(c=>o[c]+(q[c]-o[c])*j/n)])})
    const rows=[44,41,37.5,34,30,26,21,16],grid=cliff.map(([q],i)=>{const a=cliff[Math.max(0,i-1)][0],b=cliff[Math.min(cliff.length-1,i+1)][0],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,(a[0]-b[0])/l],rib=roll()*.9;return rows.map((y,j)=>{const d=j?.2+rib*Math.min(1,j/3)+j*.4+roll()*.35:-.1;return [q[0]+n[0]*d,y+(j?roll()*1.4:rib),-(q[1]+n[1]*d)]})})
    const steep=(i,j)=>{const g=(a,b)=>grid[Math.max(0,Math.min(grid.length-1,a))][Math.max(0,Math.min(rows.length-1,b))],[a,b,c,d]=[g(i-1,j),g(i+1,j),g(i,j+1),g(i,j-1)],u=b.map((v,n)=>v-a[n]),v=d.map((v,n)=>v-c[n]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);return n.map(q=>q/l)}
    k.using({ink:CLIFF,kind:EARTH},()=>{for(let i=1;i<grid.length;i++)for(let j=1;j<rows.length;j++)for(const t of [[[i-1,j],[i,j],[i,j-1]],[[i-1,j],[i,j-1],[i-1,j-1]]])k.tri(...t.map(([a,b])=>grid[a][b]),t.map(([a,b])=>[a*1.6,-b*4]),t.map(q=>steep(...q)))})})

  /* ---- Kitchen court and the long range to the west ---- */
  k.using(story(['Service buildings','Wirtschaftsgebäude'],['Stables, stores and kitchens stand along the ring wall in the west. They go back to about 1200, the time of Count Albert III.','Ställe, Lager und Küche stehen im Westen an der Ringmauer. Sie gehen auf die Zeit um 1200 unter Graf Albert III. zurück.']),()=>{
    const A=[-19,1.5],B=[-7.2,-3.2],C=[1.3,19.4],D=[-8.6,27],E_=[-2.7,27.8],w=F(D,A),e=F(B,C),s=F(A,B),r0=[-13,-.9,49.8],r1=[-3.6,21.5,49.8],y=47.5
    body([A,B,C,E_,D],28,47.4,[...holes(w,[[2.2,46,1.1,.8],[4.6,46,1.1,.8],[9,41.6,.5,.7],[17,44,.5,.7],[22,41,.5,.6],[24.6,44.4,.6,.7]]),...holes(e,[[4,42.9,1.2,2.2,'round','door'],[11.4,43.2,1.1,2.1,'round','door']]),framed(e,1.8,44.4,.8,.9),framed(e,7.4,44.6,.9,1),framed(e,9.4,44.6,.9,1),...holes(s,[[8,45.4,.7,.8]])],{ink:STONE})
    roofed([[[...D,y],[...A,y],r0,r1],[[...B,y],[...C,y],r1,r0],[[...A,y],[...B,y],r0],[[...C,y],[...E_,y+1.2],r1],[[...E_,y+1.2],[...D,y],r1]],47.3,{ink:LIGHT,over:.5});flue(-7.6,-11.4,48.4,50.6,.7,22,'#a87a60')
    // Roof of steel and glass over the kitchen.
    const K=[[-2.4,11.2],[2.8,16.8],[6.4,20.8],[-2.2,27.4]];body(K,40,48.9,[],{ink:RUST,kind:PLAIN});loose('#39464f',GLASS,()=>k.lid(ring([[-3,20.6],[-1.6,21.6],[3.6,17.9],[2.4,16.6]]),48.96));loose('#74392c',PLAIN,()=>{for(const [a,b] of [[[-3.2,20.4],[2.5,16.4]],[[-1.4,21.8],[3.8,18]]])k.beam([a[0],49,-a[1]],[b[0],49,-b[1]],.2,.3)})
    const c=F([-2.8,10.6],[4.4,18.4]);k.using(ROUGH,()=>k.solid([c.at(0),c.at(c.long),c.at(c.long,-.7),c.at(0,-.7)],40,50,{openings:holes(c,[[4,43.2,1.3,2.4,'round','door'],[7.6,44.8,.8,1]]),under:false}));merlons(c,50,1,[[0,1.1],[1.9,3],[3.8,4.9],[5.7,6.8],[7.6,8.7],[9.4,10.6]])
    const H=[[5.2,10.2],[9.4,9.4],[9.6,13.8],[5.8,14.8]],hs=F(H[0],H[1]);body(H,40,48.6,[...holes(hs,[[1.1,43.8,1,2,'round','door']]),framed(hs,3,45.2,.7,.9)],{ink:PALE});roofed([[[...H[0],48.7],[...H[1],48.7],[9.6,11.6,50.2],[5.5,12.4,50.2]],[[...H[2],48.7],[...H[3],48.7],[5.5,12.4,50.2],[9.6,11.6,50.2]],[[...H[1],48.7],[...H[2],48.7],[9.6,11.6,50.2]],[[...H[3],48.7],[...H[0],48.7],[5.5,12.4,50.2]]],48.5,{ink:LIGHT,over:.35})
    // The two lower houses towards the gate.
    const S=[[-26.8,-18.6],[-16.2,-22.8],[-9.4,-4.6],[-20.4,-1]],sw=F(S[3],S[0]),se=F(S[1],S[2]),t0=[-22.1,-20.8,45.95],t1=[-14.9,-3.3,45.95];body(S,24,43.7,[...holes(sw,[[4,40.4,.5,.6],[9.4,38.4,.5,.6],[14.3,40.4,.45,.6]]),...holes(se,[[4,40.6,1.6,2.2,'round','door'],[9,41.4,.8,.9],[13.4,41.8,.8,.9]])]);roofed([[[...S[3],43.8],[...S[0],43.8],t0,t1],[[...S[1],43.8],[...S[2],43.8],t1,t0],[[...S[0],43.8],[...S[1],43.8],t0],[[...S[2],43.8],[...S[3],43.8],t1]],43.6,{ink:'#7a5b4d',over:.45})
    const L=[[-31,-31.3],[-24,-35.6],[-17,-22.6],[-27.3,-19.6]],lw=F(L[3],L[0]),ls=F(L[0],L[1]),le=F(L[1],L[2]),u0=[-27.7,-33.3,42],u1=[-22.2,-21.2,42];body(L,24,40.2,[...holes(lw,[[1.9,37.5,.42,.55],[2.9,37.5,.42,.55],[6.9,37.4,.42,.55],[4.4,39,7.6,1.05]]),...holes(ls,[[3,37.2,.5,.6]]),...holes(le,[[5,36,1.3,2,'round','door'],[10,37.6,.6,.7]])]);roofed([[[...L[3],40.3],[...L[0],40.3],u0,u1],[[...L[1],40.3],[...L[2],40.3],u1,u0],[[...L[0],40.3],[...L[1],40.3],u0],[[...L[2],40.3],[...L[3],40.3],u1]],40.1,{ink:'#6c5147',over:.5})
    loose(OAK,WOOD,()=>{for(let i=0;i<19;i++)plate(lw,.75+i*.39,1.08+i*.39,39.02,40,-.3);const [a,b]=[P(ls,.1,40.4,.03),P(ls,ls.long-.1,40.4,.03)],t=P(ls,ls.long/2,41.9,.03);k.polygon([a,b,t])})
    // Buttresses on the terrace.
    k.using(ROUGH,()=>{block(sw,18.2,19.8,24,40.6,.15,-.3,2.6);block(sw,9,10.6,24,38,.1,-.3,1.8)})})

  /* ---- Palace ---- */
  const c=[15.2,-47.2],round=[195,184,172,160,148,136,124,112,100,88,76,64,52,40,28,14,-1,-14,-23].map(b=>spot(c,4.3,b)),SWc=[-17.3,-47],Sj=[14.1,-51.35],Ej=[13.52,-43.24],NE=[14,-20.6],NW=[6,-18.9],IN=[6,-36.9],WN=[-14.5,-35.3]
  const south=F(SWc,Sj),east=F(Ej,NE),north=F(NE,NW),west=F(NW,IN),court=F(IN,WN),end=F(WN,SWc)
  k.using(story(['Palace','Palas'],['The great palace with its hall was begun in 1138 or 1139. Its round arches on white columns are Romanesque. Meinhard II raised the building by a storey around 1290.','Der große Palas mit seinem Saal wurde 1138 oder 1139 begonnen. Die Rundbögen auf weißen Säulen sind romanisch. Meinhard II. erhöhte den Bau um 1290 um ein Geschoss.']),()=>{
    const y=54.1,arc=[Sj,...round.slice(1,-1),Ej]
    // Windows of the round end, by bearing.
    const curved=[[40,51.2,.5,1.6],[52,46.6,.42,.9,'round'],[64,42,.42,.9,'round'],[112,49.4,.45,1.1,'round'],[124,45,.45,.9,'round'],[136,41.2,.45,1.4,'round'],[160,46,.8,1.9,'round'],[172,50.4,.75,1.7,'round']].map(([b,h,w,l,kind='rect'])=>[R(spot(c,4.3*Math.cos(6/57.3),b-6)),h,kind,w,l,.5,'dark'])
    k.using({ink:WASH,kind:PLASTER},()=>k.solid(ring([SWc,...arc,NE,NW,IN,WN]),30,y,{under:false,openings:[
      ...[3.85,7.4,11.8,14.7,18.7].map(u=>framed(south,u,50.5,1.25,1.4)),framed(south,20.9,49.9,.7,1.6,{kind:'round',ink:RED}),...arcade(south,6.35,46.2,1.5,2),...arcade(south,11.9,46.2,1.5,3),...arcade(south,17.4,46.2,1.5,2),
      ...holes(south,[[7.6,42.5,.25,.9],[11.4,43.3,.25,.7],[13.3,42.9,.25,.8],[16,42.6,.25,.8],[24,50.3,.7,.7],[26.3,49.9,.7,2.6,'round','pane'],[28.5,49.9,.7,2.6,'round','pane'],[24.4,47,.5,1.2,'round'],[28.4,47,.5,1.2,'round'],[26.3,44.3,.6,.7]]),
      ...[8.6,12.1,14.2,17.3].map(u=>framed(east,u-1.64,51.8,1.4,1.65)),framed(east,.46,52.8,.7,.8),...[3.5,8,11.2,15.1,18.4].flatMap(u=>arcade(east,u-1.64,48.3,1.45,2,.45)),...holes(east,[[1.7,45.5,.8,.9],[7.2,45,.8,1.1],[11.2,45,.8,1.1],[15.3,45,.8,1.1],[13.1,46,.3,.35],[2.1,42.4,.6,.7],[7.4,42.2,.6,.7],[9.1,42.4,.25,.7],[10.9,42.4,.25,.7]]),
      framed(north,6.3,52.6,.75,1.35,{kind:'round'}),framed(north,6.5,46.8,.7,1.2,{kind:'round'}),...holes(north,[[4.4,47,1.05,1.9,'round','door']]),
      framed(west,3.3,52.4,1,1.3,{bars:[2,2],ink:WHITE}),framed(west,3.2,49.2,1,1.15,{bars:[2,2],ink:WHITE}),...arcade(west,8.4,52.4,1.45,3,.42),...arcade(west,13.8,52.4,1.45,3,.42),...arcade(west,7.8,49,1.35,2,.45),...arcade(west,11.3,49,1.35,2,.45),...arcade(west,14.3,49,1.35,2,.45),framed(west,2.9,46,.8,1.4,{kind:'round'}),...holes(west,[[8.6,45.6,.9,1.3,'round'],[16.6,46.4,1,2,'round','door'],[11.6,42.6,1.1,1.9,'round','door']]),
      ...holes(court,[[2.2,51.5,.8,1.7,'round'],[3.4,43.4,1,1.8,'round','door']]),framed(court,10,50.7,1.6,1.5),...arcade(court,4.9,47,1.3,2),...arcade(court,9.8,47,1.3,2),framed(end,6.2,50.6,1.35,1.4),...arcade(end,5,46.3,1.5,3),...holes(end,[[10.4,46,.25,1],[10.4,52,.3,1.4]]),...curved]}))
    const A=[-10.43,-41.88,62.5],B=[4.5,-43.9,62.3],Q=[8.7,-45.9,60.5],AP=[15.2,-48,59.4],T=[9.65,-23.76,60.93],h=([u,v],z=54.5)=>[u,v,z],edgeOf=arc.map(q=>h(q,54.3))
    const sw=h(SWc,54.3),nw=h(WN,54.6),vi=h(IN,54.9),n1=h(NW,54.8),n2=h(NE,54.5),ej=edgeOf.at(-1),sj=edgeOf[0]
    roofed([[sw,nw,A],[nw,vi,Q,B,A],[vi,n1,T,Q],[n1,n2,T],[n2,ej,Q,T],[ej,AP,Q],...edgeOf.slice(1).map((q,i)=>[edgeOf[i],q,AP]),[sj,sw,A,B,Q,AP]],54,{over:.55,skirt:{ink:WASH,kind:PLASTER}})
    k.using({ink:ROOF,kind:TILES},()=>k.cone(c[0],-c[1],4.92,4.1,53.62,54.75,30))
    // Dormers on the great roof, chimney on the eastern one.
    for(const x of [-9,-3.6,1.6]){shed([x,-36.9-.14*(x+4)],[.14,1],1.35,55.4,56.5,2);shed([x,-47.4-.13*(x+4)],[-.13,-1],1.3,56.1,57.1,1.9)}shed([-14.2,-41.2],[-1,.18],1.3,56.2,57.2,1.8);for(const v of [-26.6,-31.5,-37])shed([12.4,v],[1,-.03],1.1,56.4,57.3,1.6)
    flue(11.2,24.8,57.4,60.6,.62,92,'#b59f84')
    // Holes of the scaffold, iron anchors, pipes.
    beams(south,[[1.4,22,49.2,2.4],[1.4,22,45.2,2.4],[7,22,41.6,2.7]]);beams(east,[[1,21,51,2.5],[1,21,47.2,2.5],[2,20,44.2,2.8]]);beams(end,[[1,11,49.4,2.4],[1,9,45.2,2.4]]);beams(west,[[1.4,16.6,51.6,2.5],[5,16.6,48.2,2.5]])
    loose('#5a4a40',PLAIN,()=>{for(const [f,u] of [[south,21.7],[south,30.8],[east,.25],[west,.3],[end,.25],[court,court.long-.3]]){const y0=ground(...f.at(u,.4));k.beam(P(f,u,y0,.1),P(f,u,54.3,.1),.12)}for(const f of [south,east,west,court,end])for(let u=.1;u<f.long-.1;u+=6)k.beam(P(f,u,54.22,.62),P(f,Math.min(f.long,u+6),54.22,.62),.14,.12)})
    // Rough stone batters at the foot.
    k.using(ROUGH,()=>{block(south,0,5.8,30,43.9,.1,-.4,2.2);block(end,8.4,end.long,30,43.6,.1,-.4,1.6);block(east,0,east.long,28,41.8,.12,-.3,1.5);block(west,3.9,5.2,40,47.4,.05,-.2,1.7)})
    // Porch and stair before the northern door.
    loose(OAK,WOOD,()=>{for(const u of [3.3,5.5])k.beam(P(north,u,46.9,1.5),P(north,u,49.1,1.5),.16)});loose(ROOF,TILES,()=>{const q=(u,o,y)=>P(north,u,y,o);k.quad(q(3,1.9,49),q(5.8,1.9,49),q(5.8,0,50),q(3,0,50));k.quad(q(5.8,1.8,48.9),q(3,1.8,48.9),q(3,0,49.9),q(5.8,0,49.9))})
    k.using({ink:PALE,kind:RUBBLE},()=>{block(north,3,5.8,40,46.95,1.8);for(let i=0;i<9;i++)block(north,5.8+i*.36,6.16+i*.36,40,46.6-i*.36,1.8)})})

  k.using(story(['Chapel of Saint Pancras','Kapelle St. Pankratius'],['The castle chapel has two storeys and a round end. Its carved marble portals date from about 1140, its wall paintings from the 1330s and 1340s.','Die Burgkapelle hat zwei Geschosse und einen runden Chor. Ihre Marmorportale mit Reliefs stammen von etwa 1140, die Wandmalereien aus den 1330er und 1340er Jahren.']),()=>{
    // Bell turret with four small gables.
    const s=1.05,u=23.6,sq=[south.at(u-s,.15),south.at(u+s,.15),south.at(u+s,-1.95),south.at(u-s,-1.95)],f=facesOf(sq);k.using({ink:WHITE,kind:PLASTER},()=>k.solid(sq,53.4,58.4,{under:false,openings:f.map(g=>[g.at(1.05),56.2,'round',.8,1.6,.4,'dark'])}))
    const mid=sq.reduce((a,q)=>[a[0]+q[0]/4,a[1]+q[1]/4],[0,0]),tip=[mid[0],64.3,mid[1]],q=sq.map(a=>[a[0],58.4,a[1]]),g=f.map(e=>P(e,1.05,59.9,0))
    k.using({ink:WHITE,kind:PLASTER},()=>f.forEach((_,i)=>k.polygon([q[i],q[(i+1)%4],g[i]])));k.using({ink:'#7a4538',kind:TILES},()=>f.forEach((_,i)=>{const l=g[(i+3)%4],r=g[i];k.polygon([q[i],r,tip]);k.polygon([q[i],tip,l])}));loose('#4b4a48',PLAIN,()=>{k.beam([tip[0],64.1,tip[2]],[tip[0],65.5,tip[2]],.06);k.beam([tip[0]-.3,65.1,tip[2]],[tip[0]+.3,65.1,tip[2]],.05)})
    // Blind niches around the chapel windows.
    loose(PALE,PLASTER,()=>{for(const u of [26.3,28.5])arch(south,u,49.7,52.15,.42,.22,.05,10);arch(south,24,51,51.6,.5,.18,.05,8);for(const u of [24.4,28.4])arch(south,u,46.9,47.95,.3,.16,.04,8)})
    loose(RED,PLAIN,()=>{const g=face(south.at(30.2),south.at(31.6));arch(g,.7,47,48.9,.55,.14,.06,8);for(let i=1;i<4;i++)plate(g,.15+i*.275-.04,.15+i*.275+.04,47,49.3,.05)});loose('#2c2724',DARK,()=>plate(face(south.at(30.2),south.at(31.6)),.15,1.25,47,49.3,.03))})

  /* ---- Bastion, covered wall walk and turret in the east ---- */
  k.using(story(['Eastern wall walk','Östlicher Wehrgang'],['A covered walk of wood links the inner castle with a rough stone bastion beside the palace. A small half-timbered turret stands at its end.','Ein gedeckter hölzerner Wehrgang verbindet die Kernburg mit einer Bastion aus rauem Stein neben dem Palas. An seinem Ende steht ein kleiner Fachwerkturm.']),()=>{
    const B=[[14,-24],[18.4,-18.2],[18.5,-15.7],[13.2,-15.2],[13.4,-20.4]];body(B,26,51,holes(F(B[0],B[1]),[[3,46.4,.3,.9]]).concat(holes(F(B[2],B[3]),[[2.4,46.6,.3,.9]])),{ink:GREY})
    for(const [a,b,l] of [[B[1],B[2],[[0,.9],[1.7,2.5]]],[B[2],B[3],[[0,1.3],[2.2,3.5],[4.3,5.3]]]])merlons(F(a,b),51,1.2,l,.8,GREY);const g=F(B[0],B[1]);k.using({ink:GREY,kind:RUBBLE},()=>{const q=(u,y,o)=>P(g,u,y,o),L=g.long;k.quad(q(0,50.9,0),q(L,50.9,0),q(L,52.2,0),q(0,53.6,0));k.quad(q(L,50.9,-.8),q(0,50.9,-.8),q(0,53.6,-.8),q(L,52.2,-.8));k.quad(q(0,53.6,0),q(L,52.2,0),q(L,52.2,-.8),q(0,53.6,-.8))})
    const W=[[13.1,-14.8],[13.3,-2.4],[14,6.8]],I=[[12.1,-14.8],[12.2,-2.4],[12.8,7]];body([...W,...[...I].reverse()],30,48.4,holes(F(W[0],W[1]),[[3.2,44.6,.5,.7],[8.4,44.8,.5,.7]]),{ink:PALE})
    for(const [a,b,y] of [[[12.4,-14.8],[12.6,-2.4],50.4],[[12.6,-2.4],[13.4,6.4],51.8]]){const f=F(a,b),l=f.long,q=(u,h,o)=>P(f,u,h,o)
      loose(OAK,WOOD,()=>{block(f,0,l,48.2,y-.25,1.1,1);block(f,0,l,48.2,48.4,1.1,-1.5);for(let u=.3;u<l;u+=1.7){k.beam(q(u,47.2,.75),q(u,48.3,1.1),.14);k.beam(q(u,48.3,-1.4),q(u,y-.2,-1.4),.14);k.beam(q(u,47.4,-.6),q(u,48.3,-1.4),.12)}for(const h of [48.75,49.1,49.4])k.beam(q(0,h,-1.4),q(l,h,-1.4),.07,.12)})
      loose(LIGHT,TILES,()=>{const r=(o,h)=>[q(0,h,o),q(l,h,o)],[a0,a1]=r(1.5,y-.35),[b0,b1]=r(-.2,y+.35),[c0,c1]=r(-1.85,y-.35);k.quad(a0,a1,b1,b0);k.quad(c1,c0,b0,b1)});loose(DARKER,WOOD,()=>{const r=(o,h)=>[q(0,h,o),q(l,h,o)],[a0,a1]=r(1.5,y-.45),[b0,b1]=r(-.2,y+.25),[c0,c1]=r(-1.85,y-.45);k.quad(a1,a0,b0,b1);k.quad(c0,c1,b1,b0)})}
    const T=[[9.9,-17.4],[12.8,-17.2],[12.7,-14.3],[9.8,-14.5]],f=facesOf(ring(T));body(T,38,48.2,[],{ink:PALE});k.using({ink:WHITE,kind:PLASTER},()=>k.solid(ring(T),48.2,51.7,{under:false,openings:f.map(e=>[e.at(1.45),49.5,'rect',.7,.9,.3,'dark'])}))
    loose(OAK,WOOD,()=>{for(const e of f){for(const y of [48.2,49.3,50.55,51.5])block(e,0,e.long,y,y+.17,.05);for(const u of [0,.92,1.82,e.long-.17])block(e,u,u+.17,48.2,51.6,.05);for(const [a,b] of [[.15,.9],[e.long-.15,e.long-.9]])k.beam(P(e,a,48.4,.02),P(e,b,49.3,.02),.1)}})
    const a=[11.3,-15.8,54.2],q=T.map(c=>[...c,51.8]);roofed(q.map((c,i)=>[c,q[(i+1)%4],a]),51.6,{ink:LIGHT,over:.5})})

  /* ---- Annex, gate and south-western wall ---- */
  k.using(story(['Annex','Anbau'],['A low building with a lean-to roof and round arches stands before the northern wall of the palace.','Ein niedriger Bau mit Pultdach und Rundbögen steht vor der Nordwand des Palas.']),()=>{
    const X=[[-11.4,-35.4],[-5.4,-36],[-5.2,-30.6],[-11,-30]],w=F(X[3],X[0]),n=F(X[2],X[3]),e=F(X[1],X[2]);body(X,36,48,[...arcade(w,2.2,45.8,1.6,2,.75,.3),...holes(n,[[3,42.2,1.6,2.4,'round','door']]),...arcade(n,3,45.8,1.4,3,.6),...holes(e,[[2.6,42.2,1.1,2,'round','door']])],{ink:PALE,kind:PLASTER})
    roofed([[[...X[2],48.1],[...X[3],48.1],[...X[0],50.4],[...X[1],50.4]]],47.9,{over:.5,skirt:{ink:PALE,kind:PLASTER}})})
  k.using(story(['Gate','Burgtor'],['The way in leads through a round arch of red sandstone under a small frieze. From here a steep wall with a cover of tiles climbs to the palace.','Der Zugang führt durch einen Rundbogen aus rotem Sandstein unter einem kleinen Fries. Von hier steigt eine steile Mauer mit Ziegeldeckung zum Palas auf.']),()=>{
    const A=[-26.4,-34.4],B=[-23.4,-39.9],f=F(A,B),b=F([-22.4,-39.2],[-25.3,-34]),u=3.1,r=1.2,lift=35.9,floor=33.3,un=q=>[q[0],-q[1]],bu=b.long-u+.15,fa=un(f.at(u-r)),fb=un(f.at(u+r)),ba=un(b.at(bu+r)),bb=un(b.at(bu-r))
    body([A,fa,ba,un(b.at(b.long))],26,41,[framed(f,1,38.4,.55,.7,{ink:RED})]);body([fb,B,un(b.at(0)),bb],26,41,[framed(f,5.3,38.4,.55,.7,{ink:RED})])
    const n=10,at=(g,m,i,s,o=0)=>{const a=i/n*Math.PI;return P(g,m+s*Math.cos(a)*r,lift+Math.sin(a)*r,o)},top=(g,m,i,s)=>P(g,m+s*Math.cos(i/n*Math.PI)*r,41,0)
    k.using(ROUGH,()=>{for(let i=0;i<n;i++){k.quad(at(f,u,i+1,1),at(f,u,i,1),top(f,u,i,1),top(f,u,i+1,1));k.quad(at(b,bu,i,-1),at(b,bu,i+1,-1),top(b,bu,i+1,-1),top(b,bu,i,-1));k.quad(at(f,u,i,1),at(f,u,i+1,1),at(b,bu,i+1,-1),at(b,bu,i,-1))}k.quad(P(f,u-r,41),P(f,u+r,41),P(b,bu-r,41),P(b,bu+r,41))})
    loose(PALE,PAVING,()=>k.quad(P(f,u-r,floor,.2),P(f,u+r,floor,.2),P(b,bu-r,34,.2),P(b,bu+r,34,.2)));loose(RED,ASHLAR,()=>{arch(f,u,floor-.4,lift,r+.01,.42,.09,12);arch(b,bu,floor-.2,lift,r+.01,.3,.05,12)});m.frieze(f,.2,f.long-.2,40.2,{every:.55,drop:.4,out:.14,top:.2,ink:RED});merlons(f,41,.9,[[0,1],[1.8,2.9],[3.8,4.9],[5.5,6.2]])
    // The steep wall, in steps under tiles.
    const S=[[-17.2,-46.9,52],[-18.7,-45.6,48.4],[-20.3,-44.2,46],[-21.8,-41.7,44],[-23.4,-39.9,42]].reverse();wall(S,{t:1.5,foot:26,cope:null});loose('#a8785c',TILES,()=>{for(let i=1;i<S.length;i++){const g=F(S[i-1],S[i]),n=5,l=g.long;for(let j=0;j<n;j++){const y=S[i-1][2]+(S[i][2]-S[i-1][2])*(j+1)/n;block(g,l*j/n,l*(j+1)/n+.05,y-1,y+.14,.2,-1.7)}}})
    // The outer gate, an arch with four merlons.
    const o=F([-37.6,-42.6],[-32.6,-46.8]),h=Math.min(ground(...o.at(1)),ground(...o.at(5.5))),q=(a,c,y0,y1)=>k.solid([o.at(a),o.at(c),o.at(c,-.9),o.at(a,-.9)],y0,y1),N=8,R0=1.5,L=h+2.6;k.using(ROUGH,()=>{q(0,1.75,h-3,h+5);q(4.75,o.long,h-3,h+5);q(1.75,4.75,L+R0+.02,h+5);for(let i=0;i<N;i++){const a=x=>x/N*Math.PI,pt=(x,oo)=>P(o,3.25+Math.cos(a(x))*R0,L+Math.sin(a(x))*R0,oo),tt=(x,oo)=>P(o,3.25+Math.cos(a(x))*R0,L+R0+.05,oo);k.quad(pt(i+1,0),pt(i,0),tt(i,0),tt(i+1,0));k.quad(pt(i,-.9),pt(i+1,-.9),tt(i+1,-.9),tt(i,-.9));k.quad(pt(i,0),pt(i+1,0),pt(i+1,-.9),pt(i,-.9))}});merlons(o,h+5,1,[[0,.95],[1.8,2.75],[3.7,4.65],[5.5,6.5]],.9);loose(COPE,ASHLAR,()=>arch(o,3.25,h-.3,L,R0,.3,.05,12))
    // Ticket hut of steel and wood.
    k.using({ink:'#7a5a44',kind:WOOD},()=>{const x=[-27.6,-41.4],y=ground(...R(x));k.solid(ring([x,[-25.6,-43.8],[-23.6,-42.2],[-25.4,-39.8]]),y-1,y+2.8)})})

  /* ---- Terraces around the castle ---- */
  k.using(story(['Terraces','Terrassen'],['Retaining walls hold the way to the gate and the gardens below the palace. Vines have grown on these slopes for centuries.','Stützmauern tragen den Weg zum Tor und die Gärten unter dem Palas. Auf diesen Hängen wächst seit Jahrhunderten Wein.']),()=>{
    wall([[-31.6,-3,31.9],[-34.5,-14,32.4],[-37.6,-26,32.6],[-39.6,-36,32.4],[-38.2,-42.4,32]],{t:.7,deep:2.5});k.using(ROUGH,()=>{const f=F([-34.5,-14],[-37.6,-26]);for(const u of [4,8.6])block(f,u-.6,u+.6,20,29.6,.05,-.2,1.8)})
    wall([[-31.5,-48,31.4],[-26.5,-56,32.6],[-20,-63.4,32.2],[-8,-67.6,32],[6,-68.6,31.8],[20,-66,31.8],[28.6,-60,31.8],[29.8,-46,31.8]],{t:.6,deep:2.5});wall([[-13,-52,34.4],[-4,-55,35.4],[8,-55.6,36],[17,-54.2,36],[21.6,-49.6,36],[21.4,-43,35.4],[19.6,-37,34.6]],{t:.6,deep:2.5})
  })

  // Vines in rows below the southern wall.
  loose('#6f8743',LEAVES,()=>{for(let v=-84;v>-150;v-=3.6)for(let u=-46+(v+84)*.3;u<44;u+=5){const a=[u,-v],b=[u+4.6,-v+.5],on=q=>[q[0],ground(...q)+.95,q[1]];if(halls.some(r=>[a,b].some(q=>within(r,...q)||edge(r,...q)<3)))continue;k.beam(on(a),on(b),.55,1.2)}})
  // Trees that stand free, then the steep woods in the east.
  for(const [u,v,h,kind,ink] of [[-23.5,-4.5,27,'fir','#3c5a40'],[-6.5,-13.5,10,'round','#6d8246'],[-10.5,-22.5,12,'crown','#8d9a45'],[6.6,5.4,9,'round','#6f8a48'],[.5,-7.5,6,'round','#7d9c48']])p.tree(u,-v,{kind,h,ink})
  const paved=data.around?.paved,near=[-3,0,3]
  for(let i=0,n=0;i<5200&&n<950;i++){
    const x=-115+roll()*235,z=95-roll()*200,slope=Math.hypot(ground(x+2,z)-ground(x-2,z),ground(x,z+2)-ground(x,z-2))/4
    if(clear(x,z)||within(OPEN,x,z)||slope<.3&&x<24||slope>2.2||paved&&near.some(a=>near.some(b=>onPaving(paved,x+a,z+b)))||data.around?.areas.some(([,[r]])=>within(r,x,z)))continue
    const low=roll()<.35,h=low?2+roll():Math.hypot(x-12,z)<55?3+roll()*4.5:5+roll()*7;n++;p.tree(x,z,{kind:low?'bush':'crown',h,ink:['#5b7038','#6f7f40','#4c6233','#7f8a4a','#586b3c'][Math.floor(roll()*5)]})
  }
  for(const [u,v] of [[0,-14],[1.6,-13],[-2,-25],[4,-28],[-1,-4],[3,2],[-20,-31],[-30,-40],[-34,-30],[-10,-57],[4,-58],[16,-57]])p.person(u,-v,ground(u,-v)+.03,{coat:['#8a5a4a','#4f6a86','#c0b49a','#5b6b50'][Math.floor(roll()*4)],turn:roll()*360})
}
const clear=(x,z)=>Math.hypot(x+23.5,z-4.5)<7||[COURT,HALL,CORE].some(r=>within(r,x,z)||edge(r,x,z)<2.5)||[[-31,-31.3],[-24,-35.6],[-7,-4],[-3,10],[7,21],[-3,29],[-9,27],[-20,1]].map(R).some((q,i,r)=>!i&&(within(r,x,z)||edge(r,x,z)<2))||within([[-28,-20],[-42,-30],[-50,-44],[-40,-56],[-26,-58],[-18,-62],[8,-67],[28,-59],[29,-45],[21,-40],[20,-50],[-18,-49]].map(R),x,z)

export const castle=surveyed({
  id:'tyrol',office:'bz',survey:50,name:['Tyrol Castle','Schloss Tirol'],place:['South Tyrol, Italy','Südtirol, Italien'],spot:[11.14484,46.69452],zero:600,seed:23,reach:130,farthest:1500,
  field:[0,0,260,260],shade:[0,0,110],soil:{uGrass:'#69863f',uDry:'#8b9550',uSoil:'#9a8b70',uRock:'#b3a68d',uTree:'#4a6436'},sun:[205,44],air:['#6f9fd2','#dde6ea'],
  stages:[[1138,['Castle of the counts, from 1138','Burg der Grafen, ab 1138'],['The palace, the chapel and the keep were begun in 1138 or 1139. The model shows the castle as it stands today, with the keep raised in 1904.','Palas, Kapelle und Bergfried wurden 1138 oder 1139 begonnen. Das Modell zeigt die Burg, wie sie heute steht, mit dem 1904 erhöhten Bergfried.']]],
  home:[[2,50,0],140,9,132],mini:{view:[[0,48,6],150,22,170],foot:14},
  sights:[
    [['From the north-east','Von Nordosten'],[2,52,2],38,14,115],[['Palace and chapel from the south','Palas und Kapelle von Süden'],[0,48,45],184,4,62],[['From the west','Von Westen'],[-8,46,8],275,12,105],
    [['Court with keep and Mushaus','Hof mit Bergfried und Mushaus'],[5,54,-6],206,14,58],[['Gate','Burgtor'],[-25,37,38],244,7,21],[['Eastern wall walk','Östlicher Wehrgang'],[13,47,8],78,14,48],[['Round end of the chapel','Rundung der Kapelle'],[13,48,42],118,2,46]
  ],
  themes:[['3',['High Middle Ages','Hochmittelalter']],['î',['Habsburg Empire','Habsburgerreich']]],
  story:[
    ['The first castle of stone was built here around 1100. In 1138 or 1139 its lords began the great palace, the chapel and the keep. In 1141 they are first named as counts of Tyrol, after this castle.','Die erste Burg aus Stein entstand hier um 1100. 1138 oder 1139 begannen ihre Herren den großen Palas, die Kapelle und den Bergfried. 1141 werden sie erstmals als Grafen von Tirol genannt, nach dieser Burg.'],
    ['Their line died out with Albert III in 1253. Meinhard II joined their lands into one country and raised the palace and the chapel by a storey around 1290. After a fire in 1302 much had to be repaired.','Ihr Geschlecht starb 1253 mit Albert III. aus. Meinhard II. fügte ihre Länder zu einem Land zusammen und erhöhte um 1290 Palas und Kapelle um ein Geschoss. Nach einem Brand 1302 musste vieles erneuert werden.'],
    ['In 1347 Margaret of Tyrol held the castle against King Charles IV. In 1363 she gave the land to the Habsburgs, and in 1420 Duke Frederick IV moved the seat of the country to Innsbruck.','1347 hielt Margarete von Tirol die Burg gegen König Karl IV. 1363 übergab sie das Land den Habsburgern, und 1420 verlegte Herzog Friedrich IV. den Sitz des Landes nach Innsbruck.'],
    ['The castle decayed and was sold at auction in 1807. In 1816 the town of Meran gave it to Emperor Francis I. It was restored from 1882 to 1914, and the keep was raised in 1904. Since 1974 it belongs to the province of South Tyrol, and since 2003 it holds the museum of its history.','Die Burg verfiel und wurde 1807 versteigert. 1816 schenkte die Stadt Meran sie Kaiser Franz I. Von 1882 bis 1914 wurde sie erneuert, 1904 der Bergfried erhöht. Seit 1974 gehört sie dem Land Südtirol, seit 2003 ist hier das Museum für seine Geschichte.']],
  look:{wall:[PALE]},level:[[COURT,(x,z,y)=>Math.min(y+(43.2+Math.max(0,-z)*.03-Math.max(0,z-22)*.09-y)*Math.min(1,edge(COURT,x,z)/2.5),45)],[HALL,34],[CORE,40]],clear,more,woods:[1100,.2],
  about:['The ground, all roofs and walls follow the official laser survey of South Tyrol of half a metre. Windows, arches and timber were measured in ten photographs from the air and the ground, mostly to within 0.3 metres. The inner court beside the keep and the insides of the outer walls are simplified, and many trees are placed freely. The model does not show the rooms.','Gelände, Dächer und Mauern folgen der amtlichen Laservermessung Südtirols von einem halben Meter. Fenster, Bögen und Holzwerk wurden in zehn Fotografien aus der Luft und vom Boden gemessen, meist auf 0,3 Meter genau. Der innere Hof am Bergfried und die Innenseiten der äußeren Mauern sind vereinfacht, viele Bäume frei gesetzt. Die Räume zeigt das Modell nicht.'],
  sources:[['South Tyrolean Museum of History: Tyrol Castle','https://www.schlosstirol.it/landesmuseum-suedtirol/kernburg/'],['Burgenwelt: Schloss Tirol','https://www.burgenwelt.org/italien/tirol/object.php'],['University of Innsbruck: research on Tyrol Castle','https://www.uibk.ac.at/de/archaeologien/institut/team/emeritiim-ruhestand/stadler-harald/forschungspuls-schloss-tirol/projektbeschreibung/']]
})
