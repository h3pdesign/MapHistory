import {inValley} from './valley.js'
import town from './towns/rheinfels.js'
import {face,facesOf,mason,side} from './facade.js'
import {roofer,turned} from './roofs.js'
import {arc,CLOTH,DARK,grow,EARTH,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD} from './kit.js'

// A ruin: every wall drawn by hand with its broken top at the height the survey found there, its openings after photographs.
const STONE='#ab9d88',BROWN='#a38d73',LIGHT='#c9bda6',ROOF='#5f6064',WHITE='#e9e4d8',GREEN='#6d7b45'
const story=(name,text)=>({item:{name,text}})
const TOWER=turned([[42.1,5.9],[37.6,1.6],[43.4,-3.2],[47.6,1.4]]),BATTERY=turned([[-5.4,.6],[2,1],[6,4],[20,6],[32.4,-2.4],[37.6,3.6],[28,11],[14,17],[4.4,20.8],[3,23],[-17,24],[-17,16],[-11,9]])
function draw(k,ground){
  const m=mason(k,{stone:STONE,trim:LIGHT,roof:ROOF,metal:'#3e4247'}),{block,loose}=m,R=roofer(k,m,{ink:ROOF,edge:LIGHT})
  let seed=11;const roll=()=>(seed=(seed*16807)%2147483647)/2147483647
  const dress=(f,list)=>m.dress(f.part(0,f.long,.04),list),hole=(a,b,more)=>({n:1,w:a,h:b,kind:'rect',over:false,sill:false,deep:0,bars:null,...more})
  /**
   * A wall of a ruin along [x, z, top]. holes: [part of the path, way from its start, sill, width, height, round?] open right through;
   * rough: how much the top is broken; slits: [every, sill, height] on the left side of the path.
   */
  const ruin=(path,{thick=1.1,holes=[],rough=.5,foot,ink=STONE,sunk=1.4,slits,dark}={})=>k.using({ink,kind:RUBBLE},()=>path.slice(1).forEach((b,i)=>{
    const a=path[i],f=face(a,b),L=f.long,e=thick*.35,s=u=>u-L/2,low=u=>(foot??Math.min(ground(...f.at(u,1)),ground(...f.at(u,-1)),ground(...f.at(u))))-sunk,top=u=>a[2]+(b[2]-a[2])*Math.max(0,Math.min(1,u/L)),n=Math.max(1,Math.ceil(L/4)),edge=[]
    for(let j=0;j<=n;j++){const u=-e+(L+2*e)*j/n;edge.push([s(u),low(Math.max(0,Math.min(L,u)))])}
    const p=Math.max(1,Math.round(L/1.3));let last=0;for(let j=p;j>=0;j--){const u=-e+(L+2*e)*j/p,h=rough?(roll()-.5)*rough*(j%p?1:.3):0;if(j<p)edge.push([s(u+(L+2*e)/p*.02),top(u+1)+last]);edge.push([s(u),top(u)+h]);last=h}
    const own=holes.filter(h=>h[0]===i).map(([,u,y,w,h,round])=>[[s(u-w/2),y],[s(u+w/2),y],...round?Array.from({length:7},(_,j)=>{const t=j/6*Math.PI;return [s(u+Math.cos(t)*w/2),y+h-w*.32+Math.sin(t)*w*.32]}):[[s(u+w/2),y+h],[s(u-w/2),y+h]]])
    k.plate(f.frame(L/2,-thick/2),edge.filter((q,j)=>{const r=edge[(j+1)%edge.length];return Math.hypot(q[0]-r[0],q[1]-r[1])>.03}),own,thick)
    if(dark)loose('#2c2723',DARK,()=>{for(const [,u,y,w,h] of holes.filter(h=>h[0]===i)){const [g,v]=dark>0?[f,u]:[face(b,a).part(0,L,thick),L-u];k.polygon([[v-w/2,y],[v+w/2,y],[v+w/2,y+h],[v-w/2,y+h]].map(([q,t])=>{const [x,z]=g.at(q,-.45);return [x,t,z]}))}})
    if(slits)for(const g of [f,face(b,a).part(0,L,thick)])loose('#2c2723',DARK,()=>{const c=Math.floor(L/slits[0]);for(let j=0;j<c;j++){const u=(j+.5)*L/c;block(g,u-.11,u+.11,slits[1],slits[1]+slits[2],.03)}})
  }))
  const row=(f,u0,u1,y,every=.75,out=.3)=>k.using({ink:STONE,kind:PLAIN},()=>{const n=Math.round((u1-u0)/every);for(let i=0;i<=n;i++)block(f,u0+i*(u1-u0)/n-.13,u0+i*(u1-u0)/n+.13,y-.4,y,out,-.05,.05);block(f,u0-.1,u1+.1,y,y+.22,out+.04)})
  const flag=(x,z,y,h,ink='#e3cf5a')=>{loose('#d9d9d6',PLAIN,()=>k.cone(x,z,.07,.05,y,y+h,6));loose(ink,CLOTH,()=>k.solid(turned([[x+.05,z],[x+.9,z+.35],[x+.88,z+.4],[x+.05,z+.05]]),y+h*.5,y+h-.1))}

  /* ---- The Darmstadt building at the northern point ---- */
  k.using(story(['Darmstadt building','Darmstädter Bau'],['The great house over the northern point of the rock. Its walls still stand almost to the roof, with the corbels of a walk under the top floor.','Das große Haus über der Nordspitze des Felsens. Seine Mauern stehen noch fast bis zum Dach, mit den Konsolen eines Umgangs unter dem obersten Geschoss.']),()=>{
    ruin([[-36,-77,61.4],[-45.6,-63.5,61.2]],{thick:1.5,rough:.25,foot:42,dark:1,holes:[[0,3.2,58.6,.95,1.2,1],[0,6.9,58.4,1.05,1.5,1],[0,12.6,58.5,1.2,1.3,1],[0,6.7,54.6,.95,1.25],[0,9.2,53.4,.75,2],[0,12.2,54.8,.75,1.4],[0,3.1,50.1,.6,1.4],[0,4,50.1,.6,1.4],[0,6.6,50.1,.6,1.4],[0,7.5,50.1,.6,1.4],[0,12,50,.8,1.6],[0,5.3,47.1,.16,1.6]]})
    row(face([-36,-77],[-45.6,-63.5]),.2,16.4,58)
    ruin([[-45.6,-63.5,61.2],[-40.4,-60,60.6]],{thick:1.3,foot:42,holes:[[0,3,58,.9,1.3,1],[0,3,53.5,.8,1.4]]});row(face([-45.6,-63.5],[-40.4,-60]),.2,6,58)
    ruin([[-10,-61.6,61],[-17,-66,60.8],[-26.3,-71.3,61],[-36,-77,61.4]],{thick:1.5,foot:35,rough:.35,holes:[...[1.8,4.4,6.9].flatMap(u=>[[0,u,57.4,1.1,1.9,1],[0,u,52,1.05,1.8,1]]),...[1.6,4.4,7.2,9.6].flatMap(u=>[[1,u,57.4,1.1,1.9,1],[1,u,52,1.05,1.8,1]]),...[1.8,4.6,7.4,9.8].flatMap(u=>[[2,u,57.6,1,1.7,1],[2,u,52.4,.95,1.6]])]});row(face([-10,-61.6],[-36,-77]),.3,29.8,56.6)
    k.using({ink:STONE,kind:RUBBLE},()=>{k.solid(arc(-10.4,-61.4,1.7,0,360,18),35,60.6,{openings:[[60,57.6],[130,57.6],[0,57.6],[60,50],[130,46]].flatMap(([b,y])=>{const f=side(-10.4,-61.4,1.7,b,1.4);return [[f.at(.7),y,'rect',.5,1.1,.4]]})});R.crest(arc(-10.4,-61.4,1.7,0,360,18),60.6,{breast:.3,high:.6,merlon:.8,gap:.7,thick:.4})})
    ruin([[-21.6,-53.4,62.6],[-15.6,-57.4,60.8],[-10,-61.4,61]],{thick:1.5,foot:43,holes:[[0,2,57.6,1.1,1.9,1],[0,5,57.6,1.1,1.9,1],[0,3.5,52.4,1,1.7],[1,2,57.6,1.1,1.9,1],[1,4.6,57.6,1.1,1.9,1],[1,3.2,52.4,1,1.7]]})
    ruin([[-39.6,-71,60.8],[-35,-68,56],[-30.6,-65,61],[-25,-58.2,61]],{foot:44,holes:[[2,3,56.6,1,2,1],[2,6,56.6,1,2,1],[2,4.4,51,1.1,2.2,1],[1,2.4,51.5,1,1.8]]});ruin([[-30.6,-65,60],[-26.4,-71,58.4]],{foot:44,holes:[[0,3.4,52,1.1,2.4,1]]});ruin([[-25,-58.2,60.4],[-21.8,-62.4,54],[-18.4,-66,59.6]],{foot:44});ruin([[-26.4,-56,57.4],[-21.6,-53.4,62.4]],{foot:46,holes:[[0,2.6,49.4,1.2,2.4,1]]})
    k.using({ink:STONE,kind:RUBBLE},()=>{k.solid(arc(-34.4,-63.8,2.1,0,360,20),44,60.4);loose('#35302b',DARK,()=>k.lid(arc(-34.4,-63.8,1.4,0,360,16),60.45));for(const b of [140,200])dress(side(-34.4,-63.8,2.12,b),[[55,[1],hole(.6,1.1)],[49,[1],hole(.8,2)]])});ruin([[-40.4,-60,58],[-36,-61.6,55],[-32.6,-62.6,60]],{foot:45})
    loose('#5c5a57',PAVING,()=>k.lid(turned([[-35.4,-75.6],[-11,-61],[-21.2,-54.6],[-25.4,-57],[-31,-64],[-38.6,-70.4]]),48.6))
  })

  /* ---- The wing of tall windows on the side of the Rhine ---- */
  k.using(story(['Wing with tall windows','Flügel mit den hohen Fenstern'],['A row of tall windows is left of the living rooms above the Rhine, two floors one over the other.','Von den Wohnräumen über dem Rhein ist eine Reihe hoher Fenster geblieben, zwei Geschosse übereinander.']),()=>{
    ruin([[-7,-27,66.2],[-13.6,-39,66],[-18.6,-47.8,66.2]],{thick:1.5,rough:.3,foot:44,ink:LIGHT,holes:[...[2,4.8,7.6,10.4,12.6].flatMap((u,i)=>[[0,u,61.4,1.25,2.8,1],...i%2?[[0,u,56,1.2,2.1,1]]:[]]),...[1.4,4,6.6,9].flatMap((u,i)=>[[1,u,61.4,1.2,2.8,1],...i%2?[[1,u,56,1.2,2.1,1]]:[]])]})
    ruin([[-18.6,-47.8,66],[-20,-50,58],[-26.6,-53,56.6]],{thick:1.6,foot:46,holes:[[1,3.4,49.6,1.3,2.4,1]]});ruin([[-7,-27,66.2],[-11.6,-21.8,65.6],[-14,-19,60.8],[-18,-14.8,55.8],[-21.4,-11.2,54.6]],{thick:2,foot:45,rough:.4,ink:STONE,holes:[[0,3.4,61.6,1.2,2.6,1],[0,3.4,56,1.1,2,1],[2,2.6,52.2,1.2,2,1]]})
    ruin([[-28.6,-46.4,54.4],[-24.8,-38.8,55.6],[-22.6,-34,57],[-19,-27.8,55.6]],{thick:1.5,rough:1.3,holes:[[1,2.6,51.4,1.1,2,1]]});ruin([[-34.8,-51.4,52.4],[-31.8,-48,54],[-28.4,-44.6,54.4]],{thick:1.6,rough:1.4});ruin([[-31.8,-48,53.6],[-27,-51.4,53]],{rough:1.4});ruin([[-19,-27.8,55],[-13,-33,54]],{rough:1.2});ruin([[-29,-27.4,53.6],[-25.6,-30.6,54],[-23,-27.2,53.4]],{rough:.9,thick:.8})
  })

  /* ---- The west wall with the round tower ---- */
  k.using(story(['West wall and round tower','Westmauer und Rundturm'],['A straight wall more than nine metres high closes the inner castle to the west. The small round tower at its corner held a stair.','Eine gerade, über neun Meter hohe Mauer schließt die Kernburg nach Westen ab. Der kleine Rundturm an ihrer Ecke nahm eine Treppe auf.']),()=>{
    const W=[[-40.6,-60,59],[-45,-51.4,59],[-53.2,-35.6,56.4]];ruin(W,{thick:2,rough:.35,foot:42,ink:BROWN,dark:1,holes:[[0,7.4,49.8,1.1,1.7,1],[1,1.9,52.4,1.8,1.6,1],[1,5.4,52.8,.9,2.2],[1,5.4,49,.9,3],[1,8.4,53.2,.8,1.1],[1,13.6,53.6,.9,1.1],[1,11.8,50.6,.5,.6]]});row(face([-40.6,-60],[-53.2,-35.6]),.4,26.6,55.2)
    const [x,z]=[-53.6,-34.4];k.using({ink:BROWN,kind:RUBBLE},()=>{k.solid(arc(x,z,2.5,0,360,24),42,64);R.crest(arc(x,z,2.5,0,360,24),63.9,{breast:.2,high:.45,merlon:1.4,gap:1.1,thick:.7})});loose('#35302b',DARK,()=>k.lid(arc(x,z,1.7,0,360,18),64.06));for(const [b,y] of [[300,61.4],[250,58],[340,56],[100,60],[180,57.6]])dress(side(x,z,2.52,b),[[y,[1],hole(.55,1)]])
    ruin([[-52,-33,61.8],[-40,-25.8,61.6],[-34.4,-22,59.6],[-29,-18.4,55]],{thick:2,rough:.4,ink:BROWN,holes:[[0,6,53.4,1.2,2.2,1],[1,3,53.6,1.2,2.2,1]]});ruin([[-29,-18.4,54.8],[-21.4,-11.2,54.6]],{thick:2.2,ink:STONE})
    ruin([[-54.6,-32,60],[-58,-27.6,57.6],[-62,-23.8,57.4],[-66.4,-28.6,51.4]],{thick:1.5,rough:1.1,ink:BROWN,holes:[[0,3,51,1.2,2,1]]});ruin([[-58,-27.6,55],[-52,-22,51.6],[-49.4,-26.6,55]],{rough:1.2,ink:BROWN});ruin([[-66.4,-28.6,51.6],[-67.6,-31.4,49]],{thick:2.4,rough:1.4,ink:BROWN})
  })

  /* ---- The clock tower and the walk below it ---- */
  k.using(story(['Clock tower','Uhrturm'],['The gate tower at the highest place of the castle. The way to the inner castle runs through its arch.','Der Torturm an der höchsten Stelle der Burg. Durch seinen Bogen führt der Weg zur Kernburg.']),()=>{
    k.using({ink:STONE,kind:RUBBLE},()=>{k.solid(TOWER,38,70.4,{out:.1});R.crest(TOWER,70.35,{breast:1.05,high:0,merlon:9,gap:.01,thick:.6})});loose('#8d877b',PAVING,()=>k.lid(grow(TOWER,-.5),70.5))
    const f=facesOf(TOWER);for(const g of f)dress(g,[[67.6,[g.long*.28,g.long*.74],hole(.5,1)],[63.3,[g.long*.3,g.long*.7],hole(.65,.75)],[60,[g.long*.3,g.long*.7],hole(.65,.75)],[56.8,[g.long*.3,g.long*.7],hole(.75,.75)]]);for(const g of f)if(g.n[0]*g.n[1]>0)loose('#2c2723',DARK,()=>{const p=(u,y)=>{const [x,z]=g.at(u,.03);return [x,y,z]},c=g.long/2,y=ground(...g.at(c,1));k.polygon([p(c-1.35,y),p(c+1.35,y),...Array.from({length:9},(_,i)=>{const t=i/8*Math.PI;return p(c+Math.cos(t)*1.35,y+2.6+Math.sin(t)*1.1)})])})
    for(const [x,z,i] of [[41.6,4.6,'#c33d35'],[39.6,2.4,'#e8e6e0'],[44.6,2.8,'#4a6fa5']])flag(x,z,70.5,6,i)
    ruin([[7,-17,55.7],[18,-9,55.6],[25,-5.6,55.7],[31.4,-2.4,56.4]],{thick:1.4,rough:.3,foot:44,holes:[[0,4,51.6,1,1.6,1],[1,4,51.6,1,1.6,1]]});ruin([[47.6,1.4,52],[52,4,46],[56,8,45]],{thick:1.2,rough:.5});ruin([[43.4,-3.2,49],[47.6,-7,43.6],[51,-3.6,43],[47.6,1.4,48]],{rough:.6})
  })

  /* ---- The high battery ---- */
  k.using(story(['High battery','Hohe Batterie'],['The strongest work of the fortress stands towards the hill: a mass of walls for guns, high over the ditch.','Das stärkste Werk der Festung steht zum Berg hin: eine Masse von Mauern für Geschütze, hoch über dem Graben.']),()=>{
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(BATTERY,34,57.6));loose(GREEN,EARTH,()=>k.lid(grow(BATTERY,-1.4),57.68))
    ruin([[-11,9,58.4],[-5.4,.6,58.2],[2,1,59.4],[6,4,60.9],[20,6,60.8],[32.4,-2.4,62.6]],{thick:1.3,rough:.35,foot:46,ink:STONE});ruin([[-17,24,57.8],[-17,16,58.6],[-11,9,58.6]],{thick:1.2,rough:.5,foot:40});ruin([[3,23,58.4],[-8,23.6,57.4],[-17,24,58.2]],{thick:1.2,rough:.7,foot:35})
    const top=[[4.4,20.8],[14,17],[28,11],[37.6,5.4]],in_=[[3.4,18],[13,14],[26.8,8],[35.6,2.6]],mass=turned([...top,...[...in_].reverse()]);k.using({ink:STONE,kind:RUBBLE},()=>k.solid(mass,40,63.4));loose('#8d877b',PAVING,()=>k.lid(mass,63.45))
    for(const line of [top,in_])loose('#6a5647',WOOD,()=>{for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2),p=(t,y)=>[a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t];for(const y of [63.9,64.45])k.beam(p(0,y),p(1,y),.09);for(let j=0;j<=n;j++)k.beam(p(j/n,63.4),p(j/n,64.5),.11)}});for(let i=0;i<7;i++){const t=i/6*3,j=Math.min(2,Math.floor(t)),q=t-j;flag(in_[j][0]+(in_[j+1][0]-in_[j][0])*q,in_[j][1]+(in_[j+1][1]-in_[j][1])*q,63.4,5.4)}
    // The hall under a lean-to roof on the side of the ditch.
    const hall=turned([[14.3,17.4],[28.2,11.6],[37.8,6.4],[41.4,12.6],[31.2,18.5],[14.9,27.9]]);k.using({ink:STONE,kind:RUBBLE},()=>k.solid(hall,34,53.6));k.using({ink:ROOF,kind:SLATE},()=>{const H=(p,y)=>[p[0],y,p[1]],A=[[13.8,17],[28,11],[37.8,5.2]],B=[[14.6,28.6],[31.5,19.1],[42,12.8]];for(let i=0;i<2;i++)R.up([H(A[i],62.6),H(A[i+1],62.6),H(B[i+1],53.4),H(B[i],53.4)]);for(const [a,b] of [[A[0],B[0]],[A[2],B[2]]]){k.polygon([H(a,53),H(b,53),H(b,53.4),H(a,62.6)]);k.polygon([H(a,62.6),H(b,53.4),H(b,53),H(a,53)])}})
    const f=face([14.9,27.9],[31.2,18.5]),g=face([31.2,18.5],[41.4,12.6]);for(const [h,us] of [[f,[2.4,5.8,9.2,12.6,16]],[g,[2.2,5.4,8.6]]])dress(h,[[50.6,us,hole(.8,1.2,{frame:[LIGHT,.12]})],[46.4,us,hole(.8,1.2,{frame:[LIGHT,.12]})]]);for(const [h,us] of [[f,[4,9,14]],[g,[3.6,8]]])for(const u of us)R.dormer(h,u,57.4,[53.4,62.6,10.6],{w:.8,h:.8,deep:2,ink:'#5a5450'})
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(turned([[4.4,20.8],[14.3,17.4],[14.9,27.9],[8.4,30]]),33,58));ruin([[8.4,30,58],[7.8,36,53.6],[7.4,48,51.4]],{thick:1.2,rough:.4,foot:35,slits:[3,48.6,1.4]});ruin([[4,30,57],[4.2,36,53.6],[4.6,47,51.4]],{thick:1.2,rough:.4,foot:35,slits:[3,48.6,1.4]});k.using({ink:STONE,kind:RUBBLE},()=>k.solid(turned([[4,30],[4.2,36],[4.6,47.4],[7.4,48.2],[7.8,36],[8.4,30]]),34,50.6))
  })

  /* ---- The south-west side with the outworks ---- */
  k.using(story(['Outworks','Außenwerke'],['Walls with loopholes and small batteries lie in rows below the castle, built when it had become a fortress of the landgraves of Hesse.','Mauern mit Schießscharten und kleine Batterien liegen in Reihen unter der Burg, gebaut, als sie Festung der Landgrafen von Hessen war.']),()=>{
    ruin([[-43.4,-12.6,52.2],[-38,-8.4,52],[-32,-3.4,51.4]],{thick:1.3,rough:.9,holes:[[0,3,49.4,.9,1.5,1],[1,3.6,49.4,.9,1.5,1]]});ruin([[-30.6,-2.2,56],[-27.6,1.6,57.4]],{thick:2,rough:1.2});ruin([[-24,2.6,51],[-20.4,7.4,50],[-19.4,15.4,50.4]],{thick:1.5,rough:.7});ruin([[-27.6,9.4,49.6],[-29.6,20,46],[-24.4,27,49.6]],{thick:1.4,rough:.8});ruin([[-17,24,50],[-20.4,29.6,49.8],[-24.4,27,49.6]],{thick:1.6,rough:.7,holes:[[0,3.2,42,1.6,3,1]]});ruin([[-27.6,9.4,49.4],[-20.4,7.4,49.6]],{thick:1.2,rough:.6})
    ruin([[-94.6,-13,43.6],[-90.4,-15.6,44.4],[-80,-4,40.4],[-67,6,38.6],[-58,11,38.4],[-49,14,40],[-43.6,9.8,44.6]],{thick:1.1,rough:.4,slits:[2.6,36.4,1.1]});ruin([[-90,-9,41],[-83,-2.6,40.6],[-80,-6,41]],{thick:1,rough:.5});ruin([[-43.6,9.8,44.4],[-35,14.6,41],[-29,18,42]],{thick:1,rough:.5})
    ruin([[-72,-37,41.4],[-83,-26.6,42.4],[-94.6,-13,43.4]],{thick:1.3,rough:.5,slits:[2.8,39.4,1.3]})
    // The casemates under the northern point, two rows of loopholes.
    ruin([[-50.6,-62,46.4],[-46.6,-72,46.4],[-40.6,-88.4,46],[-28.4,-79.6,45.8]],{thick:1.6,rough:.2,ink:LIGHT,slits:[2.7,43.6,1.7]});ruin([[-54,-62,41],[-49.6,-73,41],[-41.6,-93,40],[-24.6,-81,39]],{thick:1.1,rough:.2,ink:LIGHT})
    for(const [ring,y] of [[[[-50.4,-62],[-46.4,-72],[-40.4,-88],[-28.8,-79.6],[-36,-77.4],[-45.8,-63.4]],45],[[[-54,-62],[-49.6,-73],[-41.6,-92.4],[-24.8,-81],[-28.8,-79.6],[-40.4,-88],[-50.4,-62]],40.2]]){k.using({ink:LIGHT,kind:RUBBLE},()=>k.solid(turned(ring),32,y));loose(GREEN,EARTH,()=>k.lid(turned(ring),y+.04))}
    const q=arc(-62.6,-81,4.4,190,450,14).map(([x,z])=>[x,z,40.4+(x>-62?0:.4)]);ruin([[-57,-73.6,39.6],...q.slice().reverse(),[-66,-72.6,39]].slice(1,-1),{thick:1.5,rough:.4,foot:30})
    ruin([[-19,-51,53],[-14,-43.6,49],[-9,-37,46.6],[0,-31,48.4],[7,-27.6,52.6]],{thick:1.3,rough:.5});ruin([[-8.6,-20,55],[2,-24.4,53],[10.4,-26.4,52.8]],{thick:1.4,rough:.6});ruin([[7,-17,55.6],[7,-22,53.6],[10.4,-26.4,52.8]],{thick:1.2,rough:.5})
    for(const path of [[[-9,-60,43.2],[0,-49,43.2],[10,-38,43.2],[13.6,-32,43]],[[28,-39,38.6],[40,-25,37.4],[55,-8,38]],[[-22,-83,36],[-2,-70,33],[5,-62,33.4],[13.6,-47,34]]])R.rampart(path.map(([x,z,y])=>[x,z,y-1.2]),ground,{ink:STONE,thick:1.2,merlon:[1.9,1.7,1.5]});ruin([[10.4,-26.4,50],[13.6,-32,43]],{thick:1.6});ruin([[13.6,-32,43],[28,-39,38]],{rough:.8});ruin([[10.4,-26.4,45],[24,-18.6,43.6],[40,-6.6,43.4],[45,-6,43.4]],{thick:1,rough:.4})
  })
  /* ---- The bridge over the ditch and the slate house with the white gable ---- */
  k.using(story(['Bridge over the ditch','Brücke über den Halsgraben'],['The ditch cut deep into the rock parts the castle from the hill.','Der tief in den Fels geschnittene Halsgraben trennt die Burg vom Berg.']),()=>{
    const f=face([10,51],[-4,72]),L=f.long;loose('#7a6552',WOOD,()=>{block(f,0,L,43.9,44.3,1.3,-1.3);for(const o of [-1.25,1.25]){const p=(u,y)=>{const [x,z]=f.at(u,o);return [x,y,z]};for(const y of [44.8,45.35])k.beam(p(0,y),p(L,y),.09);for(let u=0;u<=L;u+=1.7)k.beam(p(u,44.2),p(u,45.4),.11)}});k.using({ink:STONE,kind:RUBBLE},()=>{for(const u of [7,14,20])block(f,u-.6,u+.6,Math.min(ground(...f.at(u)),40)-1,43.9,1.2,-1.2)})
    const h=face([41.9,15.8],[49,11.3]);k.using({ink:WHITE,kind:PLASTER},()=>block(h,.1,8.2,46,52.4,.06));dress(h.part(0,h.long,.04),[[49.8,[1.4,4.2,7],hole(.8,1.2,{frame:[LIGHT,.1]})]])
  })
}
const skip=[[5,-6],[43,1.5],[35,13],[22,20],[-26,-64],[-18,-60],[-33,-72],[-16,12]].map(([x,z])=>[x,z,{skip:true}])
export const castle=inValley(town,{river:-42.3},{
  id:'rheinfels',name:['Rheinfels Castle','Burg Rheinfels'],place:['Germany','Deutschland'],spot:[7.705,50.1541],zero:110,survey:180,office:'rp',park:110,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:['#d8cfbd',PLASTER],trim:LIGHT,roof:[ROOF,SLATE],chimneys:false,finial:0,parts:[...skip,[67,45,{wall:['#b3a48b',RUBBLE]}],[38,56,{wall:['#b3a48b',RUBBLE]}],[46,12,{wall:[WHITE,PLASTER]}],[14,47,{wall:['#8d8474',PLASTER]}]]},
  clear:(x,z)=>x>-56&&x<62&&z>-82&&z<34&&!(x>14&&z<-20)&&!(x>30&&z<-8)||x>-96&&x<-40&&z>-34&&z<16||x>-68&&x<-54&&z>-90&&z<-72||x>-30&&x<30&&z>30&&z<72,mini:{view:[[-16,52,-28],130,28,240],foot:26},
  soil:{uGrass:'#5a693b',uDry:'#747649',uSoil:'#84765f',uRock:'#8d8375',uTree:'#465a30',uPath:'#b9ae99',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:STONE,kind:RUBBLE},()=>draw(k,ground)),
  about:['Heights, ground and the houses of today come from the official 3D survey. The walls of the ruin are drawn by hand along the aerial picture, each to the height measured there, with openings after photographs from the air and from the valley, to about half a metre. The rooms and passages under the ground are not shown, and small remains are left out.','Höhen, Gelände und die heutigen Häuser stammen aus der amtlichen 3D-Vermessung. Die Mauern der Ruine sind von Hand nach dem Luftbild gezeichnet, jede bis zur dort gemessenen Höhe, mit Öffnungen nach Fotografien aus der Luft und aus dem Tal, auf etwa einen halben Meter genau. Unterirdische Räume und Gänge fehlen, kleine Mauerreste sind weggelassen.'],
  stages:[[2025,['Today','Heute'],['The ruin of the largest castle on the Middle Rhine.','Die Ruine der größten Burg am Mittelrhein.']]],
  home:[[-14,50,-26],140,28,210],
  sights:[[['From the Rhine','Vom Rhein'],[-4,50,-26],62,6,190],[['Darmstadt building','Darmstädter Bau'],[-34,53,-64],318,14,95],[['Tall windows','Hohe Fenster'],[-16,58,-38],250,14,70],[['Clock tower and battery','Uhrturm und Batterie'],[28,56,4],325,14,95],[['From the ditch','Vom Halsgraben'],[8,50,20],195,14,110],[['From above','Von oben'],[-14,48,-24],180,58,220]],
  story:[['Count Diether V of Katzenelnbogen built the castle from 1245 above Sankt Goar, to collect the toll on the Rhine. A league of towns besieged it in vain in 1255. It became the seat of the counts, and from 1479 of the landgraves of Hesse, who made it a palace and then a fortress.','Graf Diether V. von Katzenelnbogen baute die Burg ab 1245 über Sankt Goar, um den Rheinzoll zu erheben. Ein Städtebund belagerte sie 1255 vergeblich. Sie wurde Sitz der Grafen und kam 1479 an die Landgrafen von Hessen, die sie zum Schloss und dann zur Festung ausbauten.'],
    ['In 1692 the garrison held out against the army of Louis XIV. In 1794 the fortress was handed to the French without a fight; in 1796 and 1797 they blew it up, and its stones went into other works. The town of Sankt Goar has owned the ruin since 1925.','1692 hielt die Besatzung dem Heer Ludwigs XIV. stand. 1794 wurde die Festung kampflos den Franzosen übergeben; 1796 und 1797 sprengten sie sie, und ihre Steine wurden anderswo verbaut. Seit 1925 gehört die Ruine der Stadt Sankt Goar.']],
  sources:[['Burgenwelt: Burg Rheinfels','https://www.burgenwelt.org/deutschland/rheinfels/burgenwelt-rheinfels-deutschland.pdf'],['Regionalgeschichte.net: Rheinfels','https://www.regionalgeschichte.net/fileadmin/Superportal/Bibliothek/sammlungen/Ortslexikon/RheinfelsHOL.pdf'],['Rheinfels Castle: history','https://www.burg-rheinfels.org/en/rheinfels-castle-history']]
})
