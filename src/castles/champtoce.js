import {surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round} from './valois.js'
import {chance,ruins} from './ruin.js'
import {CLOTH,IRON,LEAVES,PLAIN,RUBBLE} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. x runs to the east, z to the south.
// 0 is 29 m above the sea, the level of the court. The road in the south lies 5 to 9 m lower, the marsh in the north 14 m.
const STONE='#a49b8b',TRIM='#ddd3be',OLD='#968c7c',WARM='#a08a6b',GRASS='#7f8a55',DARK='#37322b',IVY='#526b38'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-38,-34],[-24,-40],[-12,-37],[6,-34],[24,-24],[38,-14],[44,-2],[44,20],[34,34],[20,40],[-12,42],[-36,32],[-40,8]]]
const story=(name,text)=>({item:{name,text}}),spot=(f,u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]}
const on=(x,z)=>(q,a)=>[x+Math.sin(a/57.29578)*q,z-Math.cos(a/57.29578)*q]

function more(k,ground,p){k.using({ink:STONE,kind:RUBBLE},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:'#5e646c'}),r=ruins(k,ground),kit={k,m,p,ground,r,...tools(k,m,r)}
  split(kit);spur(kit);south(kit);west(kit);gate(kit);house(kit);edges(kit);road(kit)
})}

function tools(k,m,r){
  const {loose,block}=m
  /** The wall of a round tower with straight places at the windows: [bearing, sill, width, height, kind, back]. */
  const drum=(x,z,q,thick,foot,top,list=[],opt={})=>{
    const P=on(x,z),half=w=>Math.asin((w+.5)/2/(q-thick))*57.29578,most={};for(const [b,,w] of list)most[b]=Math.max(most[b]||0,w);const flat=Object.entries(most).map(([b,w])=>[+b,0,w]).map(([b,,w])=>[(b-half(w)+360)%360,(b+half(w))%360]),inside=a=>flat.some(([u,v])=>u<v?a>u-1.5&&a<v+1.5:a>u-1.5||a<v+1.5),turn=[]
    for(let a=0;a<360;a+=10)if(!inside(a))turn.push(a)
    turn.push(...flat.flat());turn.sort((a,b)=>a-b)
    r.wall(turn.map(a=>P(q,a)),top,{step:1.4,foot,inner:[turn.map(a=>P(q-thick,a))],...opt,windows:list.map(([b,y,w,h,kind='rect',back])=>[...P(q*Math.cos(half(most[b])/57.3),b),y,w,h,kind,...back?[back,.9]:[]])})
  }
  /** Ivy on a face: a ragged patch. */
  const ivy=(f,u,y,w,h,out=.14)=>loose(chance(u,y)>0?IVY:'#62763d',LEAVES,()=>{const n=12,q=Array.from({length:n},(_,i)=>{const a=i/n*6.2832,e=1+.28*chance(u+i,y,3);return [u+Math.cos(a)*w/2*e,y+h/2+Math.sin(a)*h/2*e]}),c=spot(f,u,out+.22,y+h/2);for(let i=0;i<n;i++){const s=q[i],t=q[(i+1)%n];k.tri(spot(f,s[0],-.02,s[1]),spot(f,t[0],-.02,t[1]),c,[s,t,[u,y+h/2]])}})
  /** Pale stones in a broken row across a face. */
  const row=(f,y,u0,u1,h=.42)=>loose(TRIM,PLAIN,()=>{for(let u=u0,i=0;u<u1-.2;i++){const l=.5+.3*(1+chance(u,y,2));if(chance(u,y,i)>-.75)block(f,u,Math.min(u1,u+l-.04),y+.03*chance(u,y,4),y+h+.03*chance(u,y,5),.045);u+=l}})
  const teeth=(f,u,way,y0,y1)=>loose(TRIM,PLAIN,()=>{for(let y=y0,i=0;y<y1-.2;y+=.42,i++){const l=i%2?.3:.55+.12*chance(u,y);if(chance(u+i,y)>-.8)block(f,way>0?u:u-l,way>0?u+l:u,y,y+.4,.04)}})
  const holes=(f,ys,step=2.6,from=.8)=>loose('#3d362d',PLAIN,()=>ys.forEach((y,i)=>{for(let u=from+(i%2)*step*.45;u<f.long-.4;u+=step)block(f,u,u+.17,y,y+.18,.02)}))
  const bush=(x,z,y,q,h,ink=IVY)=>loose(ink,LEAVES,()=>{k.cone(x,z,q*.7,q,y-.3,y+h*.45,8);k.cone(x,z,q,q*.25,y+h*.45,y+h,8)})
  return {drum,ivy,row,teeth,holes,bush}
}

/** The tall round tower, torn open from top to bottom. */
function split({k,m,r,bush}){
  const {loose,block}=m,x=23.2,z=30.3,R=3.75,Q=2.2,B=150,H=.62,P=on(x,z)
  k.using(story(['Split tower','Gespaltener Turm'],['The tall round tower is torn open over almost its whole height. Bands of white limestone, called tuffeau, ran around it as an ornament of the 16th century.','Der hohe Rundturm ist fast auf ganzer Höhe aufgerissen. Bänder aus weißem Kalkstein, Tuffeau genannt, umzogen ihn als Schmuck des 16. Jahrhunderts.']),()=>{
    k.solid(round(x,z,R,40),-10,-3.4);k.cone(x,z,R+.75,R+.02,-10,-3.6,40)
    // Rings of stone, each with the gap it has at its height: [bearing, half of its width in metres].
    const widthAt=y=>y>8.9?.5:y>5?.62+(8.9-y)*.12:y>0?1.05+.12*Math.sin(y*2):1+.1*y
    const layer=(y0,y1,gaps)=>{
      if(!gaps.length){k.solid(round(x,z,R,40),y0,y1,{holes:[round(x,z,Q,28)]});return}
      const g=gaps.map(([b,l,q=l])=>[b-Math.asin(Math.min(.99,l/R))*57.3,b+Math.asin(Math.min(.99,q/R))*57.3]).sort((a,b)=>a[0]-b[0])
      g.forEach(([,from],i)=>{const to=g[(i+1)%g.length][0]+(i===g.length-1?360:0),n=Math.max(3,Math.round((to-from)/10)),a=Array.from({length:n+1},(_,j)=>from+(to-from)*j/n);k.solid([...a.map(e=>P(R,e)),...a.reverse().map(e=>P(Q,e))],y0,y1)})
    }
    for(let y=-3.4,i=0;y<12-.01;y+=H,i++){const Y=Math.min(12,y+H),w=widthAt(y+.3),j=y>8.9?0:.3,gaps=[[B,w+j*chance(i,3),w+j*chance(i,8)]];if(y>-.9&&y<.6)gaps.push([318,.35+.15*chance(i,5)]);if(y>4&&y<5.6)gaps.push([325,.3+.12*chance(i,6)]);layer(y,Y,gaps)}
    layer(12,13.05,[]);layer(13.05,14.55,[[B,.55],[B+180,.5]]);k.using({ink:'#8f8b62'},()=>{layer(14.55,15.3,[]);for(let i=0;i<20;i++){const f=side(x,z,R-.05,i*18,1.1);if(chance(i,2)>-.5)block(f,.05,1,15.25,15.42+.12*chance(i,4),.02,-.9)}})
    // Bands of white stone, broken off at the gap; frames of the windows that stood above each other in it.
    loose(TRIM,PLAIN,()=>{for(const [y,h] of [[13.35,.22],[12.35,.42],[8.35,.42],[7.2,.4],[3.05,.4],[1.95,.36],[-.6,.2]])for(let a=0;a<360;a+=9){const b=(a-B+540)%360-180;if(Math.abs(b)<(y>12.9?10:21)&&y<13.5||chance(a,y)<-.86)continue;const f=side(x,z,R-.015,a,.6);block(f,0,.6,y+.03*chance(a,y,2),y+h,.055)}
      const f=side(x,z,R-.06,B,2.6);for(const q of [-1,1])for(let y=8.9,i=0;y<14.6;y+=.42,i++){if(y>12&&y<13)continue;const l=i%2?.3:.52,u=1.3+q*(.52+l/2);block(f,u-l/2,u+l/2,y,y+.4,.1)}block(f,.45,2.15,12,12.4,.12);block(f,.5,2.1,14.5,14.8,.12);block(f,.7,1.9,10.4,10.6,-.4,-.9)})
    // Broken stone in the cleft, darker inside.
    k.using({ink:'#6f6352'},()=>{k.lid(round(x,z,Q+.05,24),-3.36)});loose('#3d362d',PLAIN,()=>{for(let i=0;i<46;i++){const a=(i*67)%360,y=-2+(i*3.7%14);if(Math.abs((a-B+540)%360-180)<26)continue;const f=side(x,z,R,a,.5);block(f,.16,.34,y,y+.18,.02)}})
    loose(TRIM,PLAIN,()=>{const f=side(x,z,R-.02,72,.9);block(f,.1,.8,8.8,10.2,.34);block(f,.2,.7,8.2,8.8,.2)});bush(22,37.4,-7,1.6,4.6)
  })
}

/** The southern wall with the high broken gable that stood against a house. */
function spur({k,m,r,row,teeth,holes,bush}){
  k.using(story(['Broken wall of the lodgings','Mauerrest des Wohnbaus'],['This wall once closed a building at the southern edge of the court. Windows still open in it, high above the ground.','Diese Mauer schloss einst ein Gebäude am Südrand des Hofes ab. Hoch über dem Boden stehen darin noch Fenster offen.']),()=>{
    const a=[7.9,31.9],b=[12.1,24.7],w=face([7.2,31.5],[11.4,24.4]),e=face([12.8,25.1],[9.2,32.2])
    r.wall([[6.2,32.1],[9.6,32.2],[12.9,25.2],[11.3,24.4],[8.3,29.4],[6.2,30.2]],[[6.3,31,8.4],[7,31,12.6],[8.2,31.4,14.9],[9.4,29.6,14.2],[10.1,28.4,11],[10.6,27.2,9.2],[11.4,26,7.6],[12,24.8,2.4]],{rag:1.1,step:.55,foot:-7,seed:4,windows:[[9.1,29.3,9.9,.8,1.9],[10.7,26.9,1.3,1.1,1.8,'round']]})
    const s=face([6.2,32.1],[9.6,32.2]);row(s,8.2,.8,3.3);row(s,3.2,0,3.3);row(s,2.6,0,3.3);teeth(s,3.36,-1,3.6,13.6);row(e,8.2,2.2,6);row(e,3.1,1,6.8);teeth(e,7.8,-1,3,13);holes(s,[5,6.6,10,11.8],1.3,.5);holes(e,[4.4,6,11],1.9,1.4)
    m.loose(TRIM,PLAIN,()=>{const f=side(0,0,0,0,1);m.block(e,3.2,4.4,1.2,3.4,.02)})
  })
}

function south({k,m,r,drum,row,holes,bush,ivy}){
  k.using(story(['South wall and tower','Südmauer mit Turm'],['The walls follow the edge of the rock. They were raised in the 13th century and fitted for guns in the 15th under the Dukes of Brittany: wide openings sit above the old arrow slits.','Die Mauern folgen dem Rand des Felsens. Sie entstanden im 13. Jahrhundert und wurden im 15. unter den Herzögen der Bretagne für Geschütze eingerichtet: Über den alten Pfeilscharten sitzen breite Öffnungen.']),()=>{
    r.wall([[-9,30.2],[6.4,30],[6.4,32.2],[-9,32.8]],[[-8,31.5,6],[0,31.3,5.8],[4,31,5.7],[6.3,31,7.6]],{rag:.3,step:1.5,foot:-7,seed:11});const f=face([-8,32.8],[6.4,32.2]);holes(f,[-1.4,1.2,3.6],2.6,1.2);row(f,2.9,9,14.2);ivy(f,3,3.4,3.4,2.4);ivy(f,7.6,4.4,2.6,1.4)
    r.wall([[9.4,30.2],[13,30.3],[17.2,30],[20,29.4],[20,31.6],[17,31.9],[9.4,32.2]],[[10,31,.6],[13,31,.2],[15,31,-1.2],[17,31,1.2],[19,31,3]],{rag:.5,step:1,foot:-8,seed:12,windows:[[17.9,31.8,-2.6,.35,1.2,'rect','dark']]})
    // Great tower in the middle of the south side.
    const x=-12.2,z=34.3;drum(x,z,4.25,1.7,-3.4,[[-12,30,7.4],[-9,34,6.2],[-12,38,6.2],[-16,34,6]],[[186,3.6,1.25,1.1,'segment'],[112,3.4,1.15,1,'segment'],[186,-.6,.22,1.9,'rect','dark'],[112,-.4,.22,1.7,'rect','dark']],{rag:.28,seed:13})
    k.cone(x,z,5.7,4.28,-9,-1,36);k.solid(round(x,z,2.7,20),-6,1.2,{top:[GRASS,CLOTH]});for(const b of [186,112]){const f=side(x,z,4.2,b,2);m.loose(OLD,PLAIN,()=>m.arch(f,1,b>150?4.45:4.2,b>150?4.45:4.2,.75,.3,.06,8,20,160))}m.loose(TRIM,PLAIN,()=>{for(const b of [186,112]){const f=side(x,z,4.24,b+(b>150?4:6),1.2);m.block(f,.3,.75,-1.4,-.7,.08)}});k.using({ink:OLD},()=>r.wall([[-14.8,31.4],[-13.4,31],[-13.2,32],[-14.6,32.4]],7.6,{rag:.3,step:.6,foot:5,seed:14}))
    // The wall to the west, higher, and the stumps of two more towers.
    r.wall([[-28.8,23.4],[-27,22.4],[-23.6,26.4],[-17,29],[-14.8,30.6],[-16,32.6],[-20,31.4],[-25.2,29]],[[-28,23,6],[-26,25,6.3],[-24,27.4,8.3],[-21,29,10.3],[-17,30.5,10.5],[-15.4,31.4,9.4]],{rag:.8,step:1,foot:-7,seed:15});const g=face([-25.2,29],[-16,32.6]);holes(g,[-2,1,4,7],2.3,1)
  })
  const stump=(x,z,q,top,foot,seed,s)=>{k.using(s,()=>{drum(x,z,q,1.3,foot,top,[],{rag:.45,seed});k.cone(x,z,q+.7,q+.05,foot-3,foot+3,30);k.solid(round(x,z,q-1.1,20),foot,top-.35,{top:[GRASS,CLOTH]});for(let i=0;i<4;i++){const a=i*1.7+seed;bush(x+Math.sin(a)*q*.55,z-Math.cos(a)*q*.55,top-.4,.6+.2*chance(i,seed),.9,i%2?IVY:'#76803f')}})}
  const low=story(['Stump of a tower','Turmstumpf'],['Several round towers of the ring survive only as low stumps, overgrown with grass and ivy.','Von mehreren Rundtürmen des Mauerrings stehen nur noch niedrige Stümpfe, von Gras und Efeu überwachsen.'])
  stump(6.4,34.6,3.7,-1.2,-6,1,low);stump(-30.2,27.2,4.1,1.7,-5,2,low);stump(-33.9,8.7,4.3,3.5,-4,3,low);stump(37.3,18.2,3.9,-3.9,-9,4,low)
}

function west({k,m,r,drum,row,holes,ivy,bush}){
  k.using(story(['West wall','Westmauer'],['The highest piece of the ring rises 15 metres above the court. Brackets under its crown carried a walk from which stones could be dropped.','Das höchste Stück des Mauerrings ragt 15 Meter über den Hof. Konsolen unter seiner Krone trugen einen Gang, von dem man Steine werfen konnte.']),()=>{
    r.wall([[-27.6,-24.4],[-25.2,-24.6],[-24.6,-20],[-26.2,-14.6],[-28,-9],[-28.6,-6.2],[-31.2,-6],[-30.6,-9.6],[-28.8,-15.4],[-27.2,-20.4]],[[-26,-24,14],[-26,-20,15.2],[-28,-14,15.5],[-29,-11.6,15.2],[-29.4,-9.8,12.2],[-29.8,-7,11.6],[-30,-6,10]],{rag:.3,step:1.4,foot:-3,seed:21})
    const f=face([-27.2,-20.4],[-30.6,-9.6]);m.loose(TRIM,PLAIN,()=>{for(let u=.4;u<f.long-1.2;u+=.8)for(let j=0;j<3;j++)m.block(f,u-.16,u+.16,14+j*.3,14.3+j*.3,.14+j*.12)});holes(f,[2,4.6,7.4,10.2,12.4],2.7,.9)
    // Round tower with a gun opening, a stub of its upper wall still upright.
    const x=-32.9,z=-8.3;drum(x,z,3.55,1.3,-3,[[-36,-8,9.8],[-33,-12,10.5],[-32,-5,10.2],[-30,-8,10.8]],[[292,7.2,1.1,1,'segment'],[232,7.2,1,1,'segment','dark'],[292,4,.25,1.3,'rect','dark']],{rag:.35,seed:22});k.cone(x,z,4.3,3.58,-6,0,32);k.solid(round(x,z,2.4,18),-3,6.9,{top:[GRASS,CLOTH]});r.wall([[-31.6,-6.4],[-30.2,-5.6],[-29.9,-6.8],[-31.2,-7.4]],12.4,{rag:.3,step:.5,foot:8,seed:23})
    const g=side(x,z,3.55,292,2.4);m.loose(TRIM,PLAIN,()=>{m.block(g,.2,.6,5.6,6.4,.05);m.block(g,1.8,2.2,7.2,7.9,.05);m.block(g,1.1,1.3,3.9,5.3,.06)});ivy(side(x,z,3.5,330,2.6),1.3,1,2.4,5)
    // The long lower wall to the south under ivy.
    r.wall([[-29.2,-6],[-29.3,8],[-28.2,19],[-26.8,23],[-29,23.8],[-30.4,19.6],[-31.6,8],[-31.6,-6]],[[-30.4,-5,9.6],[-30.4,-1,8.7],[-30.6,8,8.4],[-29.4,18,7.9],[-28.4,22,6.6]],{rag:.28,step:1.6,foot:-5,seed:24})
    const h=face([-31.6,-5],[-31.6,8]),i=face([-31.6,8],[-30.4,19.6]);for(const [q,u,y,w,t] of [[h,2.2,2.4,3.4,5],[h,6.8,4.6,3,3.4],[h,11,3.4,2.4,4],[i,2.4,4.2,3,3.4],[i,6.6,1,3.6,5.4],[i,10,2.4,2.4,4.4]])ivy(q,u,y,w,t);holes(i,[2.6,5.2],3,1.2);for(let n=0;n<9;n++)bush(-33.4-.7*(1+chance(n,2)),-4+n*3.3+(n>2?1.5:0),(n>1&&n<5?2:-2.4),1.2+.3*chance(n,3),2.4+chance(n,4),n%3?IVY:'#7b8344')
    const c=face([-28.2,19],[-29.3,8]),d=face([-29.3,8],[-29.2,-6]);holes(c,[3,5.4],2.8);holes(d,[3,5.4],2.8);ivy(d,8,3.6,3,3.6)
  })
}

/** The gate between two towers in the north-west, with a footbridge over the ditch. */
function gate({k,m,r,drum,row,teeth,holes,bush}){
  const {loose,block}=m
  k.using(story(['Gatehouse','Torbau'],['The entrance stood between two round towers. A tall niche took up the raised bridge; above the passage one looks through an empty window into the sky.','Der Eingang lag zwischen zwei Rundtürmen. Eine hohe Nische nahm die hochgezogene Brücke auf; über der Durchfahrt blickt man durch ein leeres Fenster in den Himmel.']),()=>{
    const A=[-26.4,-30.6],B=[-18.9,-33.4],f=face(B,A),n=f.n,L=f.long,u=2.35,at=o=>(s)=>f.at(s,o)
    r.wall([f.at(0),f.at(L),f.at(L,-2.4),f.at(0,-2.4)],[[...f.at(0,-1),12],[...f.at(1.4,-1),12.8],[...f.at(L,-1),12.8]],{rag:.25,step:1,foot:-4,seed:31,windows:[[...f.at(u),.6,2.2,5.4,'round'],[...f.at(u),8.6,.75,2.5,'rect'],[...f.at(6.4),8.6,1.1,2.4,'segment']]})
    // The niche of pale stone around the passage.
    loose(TRIM,PLAIN,()=>{block(f,.15,u-1.45,.4,11.4,.45);block(f,u+1.45,u+2.05,.4,11.4,.45);m.arch(f,u,10.6,10.6,1.45,.6,.45,12);block(f,u-.62,u-.38,8.4,11.2,.03);block(f,u+.38,u+.62,8.4,11.2,.03);block(f,u-.9,u+.9,11.1,11.5,.03);for(const s of [.15,u+2.05])for(let y=.6,i=0;y<11;y+=.44,i++)if(i%2)block(f,s>1?s:s-.25,s>1?s+.3:s,y,y+.42,.3)})
    k.using({ink:OLD},()=>{for(const [a,b,o] of [[-.1,.2,.42],[u+2,L,.42]])r.wall([f.at(a,o),f.at(b,o),f.at(b,-.2),f.at(a,-.2)],12.7,{rag:.25,step:.9,foot:-4,seed:33+a,windows:a>1?[[...f.at(6.4,.42),8.6,1.1,2.4,'segment'],[...f.at(5.7,.42),4.5,.55,.8,'rect','dark']]:[]});for(const [a,b,y] of [[.8,1.7,12.6]])r.wall([f.at(a,-.4),f.at(b,-.4),f.at(b,-1.4),f.at(a,-1.4)],13.6,{rag:.3,step:.5,foot:12,seed:37})})
    loose('#58606a',IRON,()=>{for(let i=0;i<9;i++)k.beam(spot(f,u-1+i*.25,-1.6,.7),spot(f,u-1+i*.25,-1.6,3.1),.05);for(const y of [.8,2,3.1])k.beam(spot(f,u-1.05,-1.6,y),spot(f,u+1.05,-1.6,y),.06)});k.using({ink:'#6f6352'},()=>{const q=[f.at(u-1.15,-.9),f.at(u+1.15,-.9),f.at(u+1.15,-1.5),f.at(u-1.15,-1.5)];k.solid(q,3.2,4.9)})
    // Western tower: round outside, open to the court.
    const x=-27.6,z=-27.4,P=on(x,z);r.wall([...[348,330,310,290,270,250,232].map(a=>P(3.5,a)),[-28.6,-23.6],[-26,-23.8],P(1.4,200),...[232,270,300,330,350].map(a=>P(1.7,a)),[-25,-28],[-24.6,-30.4]].reverse(),[[-28,-30,12.8],[-30.6,-28,12.7],[-28,-24,12.6],[-26,-29,12.8]],{rag:.25,step:1.2,foot:-2,seed:32,windows:[[...P(3.5,318),5,.6,.8,'rect','dark']]});k.cone(x,z,4.3,3.55,-6,1.4,32);k.solid(round(x,z,2,16),-2,2.4,{top:[GRASS,CLOTH]});holes(side(x,z,3.52,290,2.6),[3,6,9],1.2,.4)
    // Eastern tower, cut down.
    drum(-16.4,-30.6,4.3,1.5,-3,[[-17,-34,6.7],[-12.4,-30,6.1],[-14,-27,5.2],[-19,-28,6.6]],[[330,2.2,1.2,1,'segment'],[50,2,1,.9,'segment','dark']],{rag:.3,seed:34});k.cone(-16.4,-30.6,5.2,4.33,-7,1.4,36);k.solid(round(-16.4,-30.6,2.9,18),-3,1.2,{top:[GRASS,CLOTH]});teeth(side(-16.4,-30.6,4.26,318,1.2),1.1,-1,.8,5);for(let i=0;i<5;i++)bush(-16.4+Math.sin(i*1.3)*3.3,-30.6-Math.cos(i*1.3)*3.3,6,.5,.9,i%2?IVY:'#76803f')
    r.wall([[-22.6,-29.6],[-19,-29.4],[-18.4,-26.4],[-22,-24.6],[-23,-25]],[[-22,-29,7.6],[-20,-27.6,6.8],[-22,-25,5.6]],{rag:.7,step:1,foot:-1,seed:35})
    // The footbridge of steel and planks.
    const s=f.at(u,.6),e=[-33.4,-45.4],l=Math.hypot(e[0]-s[0],e[1]-s[1]),d=[(e[0]-s[0])/l,(e[1]-s[1])/l],o=[-d[1],d[0]],w=(i,q,y)=>[s[0]+d[0]*i+o[0]*q,y,s[1]+d[1]*i+o[1]*q],flat=q=>q.map(([a,,b])=>[a,b])
    loose('#8b8272',PLAIN,()=>{for(let i=0;i<l-.2;i+=.5)k.solid(flat([w(i,-1.1),w(i+.44,-1.1),w(i+.44,1.1),w(i,1.1)]),.5,.6)});loose('#5f7a6c',IRON,()=>{for(const q of [-1.1,1.1]){k.beam(w(0,q,.35),w(l,q,.35),.22);for(const y of [1.1,1.6])k.beam(w(0,q,y),w(l,q,y),.06);for(let i=0;i<=8;i++)k.beam(w(l*i/8,q,.4),w(l*i/8,q,1.6),.07)}});k.solid(flat([w(l*.5-.5,-1.2),w(l*.5+.5,-1.2),w(l*.5+.5,1.2),w(l*.5-.5,1.2)]),-8,.3);k.solid(flat([w(l-.4,-1.4),w(l+1,-1.4),w(l+1,1.4),w(l-.4,1.4)]),-4,.5)
  })
}

/** Remains of the lodgings in the east of the court. */
function house({k,m,r,row,teeth,bush,holes}){
  k.using({...story(['Remains of the great house','Reste des Wohnbaus'],['Walls of the lodgings stand at the eastern edge of the court. White frames of windows are still in place.','Am Ostrand des Hofes stehen Mauern des Wohnbaus. Weiße Fensterrahmen sitzen noch an ihrem Platz.']),ink:OLD},()=>{
    r.line([26,-13.6],[21.8,-6.4],1.5,[[26,-13.4,3.2],[24.6,-11.4,4.9],[23.4,-9.6,5.6],[22.2,-7.4,3.4]],{rag:.8,step:.9,foot:-5,seed:41,windows:[[24.4,-11,1.5,.9,1.8]]});r.line([32.4,-12.6],[30.4,-6],1.3,[[32.2,-12.2,3.6],[31.4,-10,5.3],[30.6,-7,4.4]],{rag:.7,step:.9,foot:-6,seed:42,windows:[[31.4,-9.4,1.2,.9,1.7]]})
    r.line([30.6,-6.2],[33.4,-3.8],1.1,3.4,{rag:.9,step:.7,foot:-4,seed:43});r.line([24.4,-8],[30,-7],1.2,[[25,-8,2.8],[29,-7.4,3.8]],{rag:.5,step:1,foot:-3,seed:44});r.wall([[19.4,-6.6],[21.6,-5.6],[22,-4],[19.8,-4.8]],[[20.4,-5.6,6.3]],{rag:.5,step:.6,foot:-1,seed:45})
    r.line([22,-3.4],[29.8,.2],1.5,[[22.6,-3,2.9],[26,-2,2.4],[29,-.4,3.8]],{rag:.7,step:.9,foot:-1,seed:46,windows:[[25.2,-2,.9,.8,1.1]]});r.wall([[31.4,-1.4],[33.6,-3.8],[36.2,-2.6],[36.6,1.2],[34.4,1.6]],[[33,-2.6,3.4],[36,0,2.8]],{rag:.6,step:.9,foot:-3,seed:47});r.wall([[22.2,12.6],[24.4,14],[25.2,15.6],[23.4,15.2]],3,{rag:.6,step:.7,foot:-1,seed:48})
    const f=face([33.1,-12.2],[31.2,-6]),g=face([26.7,-13.2],[22.5,-6]);for(const q of [f,face([25.3,-14],[21.1,-6.8])])for(const u of [2.5,4.1])teeth(q,u,u<3?-1:1,1.2,3.4);row(g,.8,1,7);for(const [x,z,y,q,h] of [[27,-10,1,1.3,2],[34,3,1.4,1.4,1.6],[29,5,1,1.2,1.4],[32,9,1.8,1.5,1.7],[24,18,0,1.1,1.6],[30,14,-1,1.4,1.6],[20,20,-.4,1,1.3]])bush(x,z,y,q,h,q>1.25?IVY:'#76803f')
  })
}

/** The wall that holds the ground in the east and north. */
function edges({k,r,ivy,bush,row}){
  k.using({...story(['Eastern edge','Ostrand'],['On this side only the foot of the ring wall is left; it holds the ground of the court above the ditch.','Auf dieser Seite blieb nur der Fuß der Ringmauer; er hält das Gelände des Hofes über dem Graben.']),ink:OLD},()=>{
    const path=[[26.4,27.6],[29.4,24.4],[33.2,20.6],[36.4,13.6],[37.2,7.4],[41.2,3.6],[41.6,-2],[38.2,-7],[33.6,-12.6]],top=[[26,28,-2],[29,24,-3],[33,20.6,-3],[36.4,13.6,-1],[37.2,7.4,-1.4],[41.4,3,-3.4],[41.6,-2,-2.4],[38,-7,-3.6],[33.6,-12,-3.4]]
    for(let i=0;i<path.length-1;i++)r.line(path[i],path[i+1],1.6,top,{rag:.55,step:1.2,foot:-10,seed:50+i});const north=[[25,-14.4],[21.4,-18],[17.4,-24],[10,-28.4],[2,-32.2],[-5,-33.4],[-11.6,-31]];for(let i=0;i<6;i++)r.line(north[i],north[i+1],1.4,[[24,-15,-2.6],[17,-24,-1.6],[10,-28,-.7],[2,-32,.2],[-6,-33.4,.5]],{rag:.6,step:1.3,foot:-9,seed:60+i})
    for(const [x,z,y] of [[28,26.6,-3],[34.8,17,-2.4],[37.6,9,-2.4],[40.8,.4,-3.4],[19,-22,-2],[6,-31,-.6],[-8,-33,-.4]])bush(x,z,y,1.5,2.2)
  })
}

/** The low wall along the road and the flags of the lords. */
function road({k,m,r,ground,bush}){
  k.using({ink:'#b5a68c'},()=>{const l=[[-42,25.4],[-33,29.6],[-20,36.8],[-8,41],[10,43],[22,41.6],[33,37],[41,30],[46.6,20.4]];for(let i=0;i<l.length-1;i++)r.line(l[i],l[i+1],.6,[[-42,25.4,-4.3],[-33,29.6,-5],[-20,36.8,-5.6],[-8,41,-6.5],[10,43,-7.2],[22,41.6,-8],[33,37,-8.8],[41,30,-9.3],[46.6,20.4,-9.4]],{rag:.08,step:2.4,foot:-12,seed:70+i})})
  for(const [x,z] of [[14.4,36.6],[17.6,37.2],[31.4,34.4],[35.6,30.4]]){const y=ground(x,z);m.loose('#e4e2da',IRON,()=>k.cone(x,z,.07,.05,y-.3,y+7.4,7))
    const two=(ink,a,b,c,d,o)=>m.loose(ink,CLOTH,()=>{const q=[[a,c],[b,c],[b,d],[a,d]].map(([u,v])=>[x+.1+u*.93,y+4.1+v-(u*.5),z+u*.3+o]);k.quad(...q);k.quad(...[...q].reverse())});two('#e0b53a',0,1.15,0,3,0);for(const o of [.025,-.025]){two('#39465f',.46,.7,0,3,o);two('#39465f',0,1.15,1.7,1.95,o)}}
  for(const [x,z,ink] of [[12,39.6,'#8c3a3f'],[21,39.4,'#8c3a3f'],[29.4,36.2,'#8c3a3f'],[0,38.6,IVY],[-24,33,IVY]])for(const [a,b,h] of [[0,0,.8],[1.2,.3,.6],[-1,.5,.7],[.4,-.9,.5]])bush(x+a,z+b,ground(x+a,z+b),.75,h,ink)
}

export const castle=surveyed({
  id:'champtoce',name:['Castle of Champtocé','Burg Champtocé'],place:['Champtocé-sur-Loire, France','Champtocé-sur-Loire, Frankreich'],spot:[-0.8612,47.4125],zero:29,survey:200,office:'fr',park:110,reach:200,themes:[['3',['High Middle Ages','Hochmittelalter']]],
  clear:clearOf(BARE),woods:[80,.2],
  look:{loose:true,wall:['#d9cfba',6],trim:'#ddd2bd',windows:{wide:1,high:1.4,every:7,story:3},parts:[]},
  more,
  about:['Ground and houses come from the laser survey of the French mapping agency, and so do the places and heights of all walls and towers. The split tower, the walls along the road, the west side and the gatehouse are drawn by hand after photographs. Only one photograph, against the light, shows the north-east; the walls of the great house and the edge of the rock on that side are estimated after the laser. The site is private and cannot be visited.','Gelände und Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage und Höhe aller Mauern und Türme. Der gespaltene Turm, die Mauern an der Straße, die Westseite und der Torbau sind von Hand nach Fotografien gezeichnet. Den Nordosten zeigt nur eine Fotografie im Gegenlicht; die Mauern des Wohnbaus und der Felsrand auf dieser Seite sind nach der Laservermessung geschätzt. Das Gelände ist privat und nicht zu besichtigen.'],
  stages:[[2026,['Today','Heute'],['The ruin above the road from Angers to Nantes.','Die Ruine über der Straße von Angers nach Nantes.']]],
  mini:{view:[[4,2,8],150,22,110],foot:-8},home:[[4,3,14],148,13,78],cover:[[8,4,24],145,6,56],
  sights:[[['Split tower','Gespaltener Turm'],[19,4,30],146,3,40],[['South tower','Südturm'],[-12,1,33],182,5,34],[['Gatehouse and footbridge','Torbau und Steg'],[-22,5,-30],334,6,32],[['West wall','Westmauer'],[-30,5,-6],278,10,48],[['Court','Hof'],[0,3,0],200,24,62],[['Remains of the great house','Reste des Wohnbaus'],[27,1.5,-6],236,14,34],[['From above','Von oben'],[2,0,0],170,52,130]],
  story:[['A first castle stood here in the 10th century. The ring of walls on the rock dates from the 13th; the Dukes of Brittany had it made ready for guns in the 15th, and bands of white stone were added in the 16th.','Eine erste Burg stand hier im 10. Jahrhundert. Der Mauerring auf dem Felsen stammt aus dem 13. Jahrhundert; im 15. ließen ihn die Herzöge der Bretagne für Geschütze herrichten, im 16. kamen Bänder aus weißem Stein hinzu.'],
    ['Gilles de Rais, lord of Champtocé, fought beside Joan of Arc and became marshal of France in 1429. In 1440 he was hanged in Nantes for the murder of children.','Gilles de Rais, Herr von Champtocé, kämpfte an der Seite der Jeanne d’Arc und wurde 1429 Marschall von Frankreich. 1440 wurde er in Nantes wegen Kindermordes gehängt.'],
    ['By the 18th century the castle was abandoned and partly pulled down. Its remains have been protected as a monument since 1926.','Im 18. Jahrhundert war die Burg verlassen und teilweise abgebrochen. Ihre Reste stehen seit 1926 unter Denkmalschutz.']],
  sources:[['French Ministry of Culture: Château de Gilles de Rays (PA00109016)','https://pop.culture.gouv.fr/notice/merimee/PA00109016'],['Anjou tourism: walking booklet of Champtocé','https://cdt49.media.tourinsoft.eu/upload/Livret-de-balade-Champtoce.pdf']]
})
