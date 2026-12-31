import {inValley} from './valley.js'
import text from './towns/ahrensburg.js'
import {townOf} from './town.js'
import {lakes} from './nordic.js'
import {axes,wings} from './wings.js'
import {carpenter,F,spot} from './timber.js'
import {arc,ASHLAR,GLASS,PAVING,PLAIN,PLASTER,SLATE,TILES,WATER,within,WOOD} from './kit.js'

// Drawn by hand after photographs from the ground; plan after OpenStreetMap, x to the east and z to the south. Widths come from straight views of the
// fronts, heights from a camera solved on a photograph with that plan. Heights are metres over the top of the granite foot.
const WHITE='#f1f0eb',GREY='#8d8a80',SASH='#8f9ba6',ROOF='#b05a3f',COPPER='#7b9084',DARK='#4a524e',IRON='#2c2d2f',GRANITE='#a08d82',GOLD='#d0a03a',STONE='#aba491',WATERS=-3
const P=(a,b)=>[a*.866+b*.5-.07,-a*.5+b*.866-.13],T=axes(P)
/** Half the width of the house, half its depth, middles of the corner towers, half a gable, height of its band, of the valleys and of the ridges. */
const A=12.05,B=10.35,TA=12.85,TB=11.55,R=2.62,BAY=8.05,BAND=15.4,DALE=14.75,RIDGE=19.3
/** Storeys: sill and height of the windows. */
const ROWS=[[1.75,2.45],[6.35,2.5],[11.05,2.45]],MOAT=[[-18.5,17.9],[21.7,17.4],[21.1,-19.4],[-19,-19]]

function more(k,ground,p){
  const m=carpenter(k,{stone:STONE,trim:GREY,roof:ROOF,bar:SASH}),{loose,block,arch}=m
  const {item,solid,wall,plane,ridge,bell,shaped}=wings(k,m,P,{wall:WHITE,trim:GREY,tile:ROOF,slate:DARK,copper:COPPER,casement:SASH,door:'#8496a8',chimney:'#a5563f',kind:PLASTER})
  /** The face between two places that looks towards the place `out`. */
  const side=(a,b,out)=>{let f=F(a,b);if(f.n[0]*(out[0]-a[0])+f.n[1]*(out[1]-a[1])<0)f=F(b,a);return f}
  const lid=(q,y,ink,kind,low=.5)=>k.using({ink,kind,loose:true},()=>k.solid(q,y-low,y,{under:false}))
  /** A window with blue-grey frame: n lights side by side, two casements one above the other. */
  const light=(f,c,[y,h],{w=1.85,n=3,sill=true}={})=>{const a=c-w/2,b=c+w/2,s=w/n
    loose(SASH,PLAIN,()=>{for(const [q,r] of [[a,a+.09],[b-.09,b],...Array.from({length:n-1},(_,i)=>[a+s*(i+1)-.055,a+s*(i+1)+.055])])block(f,q,r,y,y+h,-.03,-.16);for(const t of [0,h/2-.06,h-.09])block(f,a,b,y+t,y+t+(t?.12:.09),-.02,-.16);if(sill)block(f,a-.08,b+.08,y-.07,y,.07)})
    if(h>1.2)loose('#a9b3bb',PLAIN,()=>{for(const t of [.25,.75]){const g=y+h*t;k.quad(spot(f,a,-.1,g-.025),spot(f,b,-.1,g-.025),spot(f,b,-.1,g+.025),spot(f,a,-.1,g+.025))}})
    return [f.at(c),y,'rect',w,h,.18,'pane']}
  /** Wrought iron anchors that tie the walls to the beams: a rod with three leaves. */
  const anchors=(f,list,o=.05)=>loose(IRON,PLAIN,()=>{for(const [c,y] of list){block(f,c-.03,c+.03,y-.5,y+.12,o);for(const [a,t] of [[-.11,.08],[.11,.08],[0,.22]])block(f,c+a-.075,c+a+.075,y+t-.075,y+t+.075,o);block(f,c-.13,c+.13,y-.03,y+.02,o)}})
  const pipe=(f,c)=>loose(IRON,PLAIN,()=>{block(f,c-.07,c+.07,-1.8,14.3,.2,.04);block(f,c-.2,c+.2,14.3,14.8,.38);block(f,c-.26,c+.26,14.8,14.95,.45)})
  /** Foot of split granite in the water, with a rounded edge. */
  const foot=(f,holes=[])=>{wall(f,-4.4,-.16,holes.map(c=>[f.at(c),-1.15,'rect',.5,.62,.3,'dark']),GRANITE,ASHLAR);loose('#cfc9bb',PLAIN,()=>{for(const c of holes){for(const e of [-1,1])block(f,c+e*.32-.07,c+e*.32+.07,-1.28,-.4,.05);block(f,c-.39,c+.39,-1.28,-1.15,.06);block(f,c-.39,c+.39,-.53,-.4,.06);block(f,c-.03,c+.03,-1.15,-.53,-.1,-.16)}});loose('#8b766b',ASHLAR,()=>block(f,0,f.long,-.18,.02,.13))}
  /** Thin needle of stone on a gable. */
  const needle=(x,z,y,h=1)=>loose(GREY,PLAIN,()=>{k.cone(x,z,.2,.2,y,y+.16,4);k.cone(x,z,.14,.02,y+.16,y+h,4);k.cone(x,z,.02,.1,y+h*.55,y+h*.62,6);k.cone(x,z,.1,.02,y+h*.62,y+h*.7,6)})
  /** A flat round thing lying against a face: polygon with a rim. */
  const disc=(f,c,y,r,o,ink,n=14)=>loose(ink,PLAIN,()=>{const q=(i,d)=>spot(f,c+Math.cos(i*2*Math.PI/n)*r,d,y+Math.sin(i*2*Math.PI/n)*r);k.polygon(Array.from({length:n},(_,i)=>q(i,o)));for(let i=0;i<n;i++)k.quad(q(i,0),q(i+1,0),q(i+1,o),q(i,o))})

  item(['Entrance front','Eingangsfront'],['Behind the three gables stand three long houses side by side, each under a roof of its own. The arms above the door are those of Count Schimmelmann.','Hinter den drei Giebeln stehen drei lange Häuser nebeneinander, jedes unter einem eigenen Dach. Das Wappen über der Tür ist das der Grafen Schimmelmann.'],()=>gabled('n'))
  item(['Garden front','Gartenfront'],['A golden sundial hangs between the upper windows. It counts the hours from six in the morning to three in the afternoon.','Zwischen den oberen Fenstern hängt eine goldene Sonnenuhr. Sie zählt die Stunden von sechs Uhr früh bis drei Uhr nachmittags.'],()=>gabled('s'))
  item(['Long sides','Längsseiten'],['Six windows and a rain pipe: the plain sides show how simple the plan is. Iron anchors hold the walls to the floor beams.','Sechs Fenster und ein Regenrohr: Die schlichten Seiten zeigen, wie einfach der Plan ist. Eiserne Anker binden die Mauern an die Deckenbalken.'],flanks)
  item(['Corner towers','Ecktürme'],['Four slender towers with eight sides stand in the water. Each carries a lantern of copper and a knight on horseback as a weathervane. Keyhole slits in the foot recall a castle.','Vier schlanke achteckige Türme stehen im Wasser. Jeder trägt eine Laterne aus Kupfer und einen Ritter zu Pferd als Wetterfahne. Schlüsselscharten im Sockel erinnern an eine Burg.'],()=>{for(const a of [-1,1])for(const b of [-1,1])tower(a,b)})
  item(['Bridge with lions','Brücke mit Löwen'],['Two old lions of stone guard the way across the inner moat.','Zwei alte steinerne Löwen bewachen den Weg über den inneren Graben.'],entry)
  item(['Garden bridge','Gartensteg'],['A light footbridge leads from the garden room to the lawn.','Ein leichter Steg führt vom Gartensaal auf den Rasen.'],footbridge)

  park()

  function gabled(s){
    const e=s==='s',f=T.W(s,-A,A,e?B:-B),c0=f.long/2,x=u=>f.of(u),door=c0
    const two=[-BAY,-2.68,2.68,BAY],ops=[...two.flatMap(u=>ROWS.map(r=>light(f,x(u),r))),light(f,c0,ROWS[1])]
    ops.push(e?[f.at(door),.72,'rect',1.35,3.35,.3,'pane']:[f.at(door),.6,'round',1.45,2.75,.4,'dark'])
    wall(f,-.1,BAND+.05,ops);foot(f,[-BAY,-2.68,2.68,BAY].map(x));for(const u of [-4.3,4.3])pipe(f,x(u))
    loose(GREY,PLAIN,()=>block(f,0,f.long,BAND-.12,BAND+.1,.13))
    anchors(f,[[.75,14.1],[1.3,9.8],[1.3,5.05],[6,14.1],[6,9.7],[6,5.05],[9.75,13.9],[9.75,9.5],[9.75,5.05]].flatMap(([u,y])=>[[x(u),y],[x(-u),y]]))
    // The gables: scrolls at the foot, a step with a needle half way, a narrow top.
    const list=[[4,BAND+.1],[4,BAND+.55],[3.5,BAND+.58],[3,BAND+.85],[2.62,BAND+1.35],[2.36,BAND+2.05],[2.12,BAND+2.35],[1.78,BAND+2.5],[1.5,BAND+2.85],[1.22,BAND+3.4],[.86,BAND+3.75],[.58,BAND+4.25],[.48,BAND+4.75],[.48,BAND+5.15],[0,BAND+5.15]]
    for(const [i,u] of [-BAY,0,BAY].entries()){const c=x(u),small=i===1?[-.72,.72]:[0]
      shaped(f,list,{c,thick:.45,cope:.2,ops:small.map(d=>light(f,c+d,[BAND+.3,1.15],{w:.88,n:2,sill:false}))})
      for(const o of [-1,1]){disc(f,c+o*3.85,BAND+.42,.27,.16,GREY,12);const [X,Z]=f.at(c+o*2.22,-.22);needle(X,Z,BAND+2.3);anchors(f,[[c+o*1.95,BAND+1.6],[c+o*1.05,BAND+2.6]])}const [X,Z]=f.at(c,-.22);needle(X,Z,BAND+5.2,1.15)
      disc(f,c,BAND+3,.34,.07,GREY);disc(f,c,BAND+3,.25,.09,'#3a434a');loose(GREY,PLAIN,()=>{block(f,c-.02,c+.02,BAND+2.75,BAND+3.25,.12);block(f,c-.25,c+.25,BAND+2.98,BAND+3.02,.12)})}
    if(e){
      loose(SASH,PLAIN,()=>{for(const t of [-.68,.68])block(f,door+t-.09,door+t+.09,.72,4.15,.04,-.25);block(f,door-.05,door+.05,.72,3.35,-.05,-.28);for(const [y,h] of [[.72,.75],[2.35,.08],[3.3,.14],[4,.15]])block(f,door-.68,door+.68,y,y+h,-.04,-.27)});loose('#b7ab98',ASHLAR,()=>block(f,door-1,door+1,.5,.72,.4))
      // Sundial: a dark half shield, the sun of gold with its rays and the hours below.
      const y=13.2;loose('#5d5746',PLAIN,()=>{const q=[[-1,.35],[-1,-.45],[-.82,-.85],[-.45,-1.08],[0,-1.16],[.45,-1.08],[.82,-.85],[1,-.45],[1,.35]].map(([a,t])=>spot(f,c0+a,.08,y+t));k.polygon(q);for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];k.quad(a,[a[0]-f.n[0]*.08,a[1],a[2]-f.n[1]*.08],[b[0]-f.n[0]*.08,b[1],b[2]-f.n[1]*.08],b)}})
      loose(GOLD,PLAIN,()=>{for(let i=0;i<=16;i++){const a=Math.PI*(1+i/16),r=i%2?.62:.78,o=[Math.cos(a+.07)*.2,Math.sin(a+.07)*.2],n=[Math.cos(a-.07)*.2,Math.sin(a-.07)*.2];{const l=[spot(f,c0+n[0],.11,y+.2+n[1]),spot(f,c0+Math.cos(a)*r,.11,y+.2+Math.sin(a)*r),spot(f,c0+o[0],.11,y+.2+o[1])];k.polygon(l)}}for(let i=0;i<9;i++){const a=Math.PI*(1.1+i*.1);block(f,c0+Math.cos(a)*.86-.04,c0+Math.cos(a)*.86+.04,y-.12+Math.sin(a)*.86,y+.04+Math.sin(a)*.86,.11)}});disc(f,c0,y+.12,.21,.15,GOLD,12)
    }else{
      // Door under a round arch in a frame of sandstone; above it the arms with crown and two bearers.
      loose(STONE,ASHLAR,()=>{for(const t of [-1,1])block(f,door+t*.93-.2,door+t*.93+.2,.02,2.65,.14);block(f,door-1.2,door+1.2,3.55,4.05,.12);block(f,door-1.3,door+1.3,4.05,4.2,.24);arch(f,door,.6,2.62,.73,.32,.14,12);for(const t of [-1,1])block(f,door+t*1.08-.1,door+t*1.08+.1,2.65,3.55,.1)})
      loose('#8496a8',WOOD,()=>block(f,door-.72,door+.72,.6,2.6,-.12,-.3));loose('#9fb0c0',PLAIN,()=>{for(const t of [-1,1])for(const [a,b] of [[.75,1.25],[1.4,2.4]])block(f,door+t*.36-.24,door+t*.36+.24,a,b,-.08,-.14);for(let i=1;i<6;i++){const a=Math.PI*i/6;k.beam(spot(f,door,-.15,2.62),spot(f,door+Math.cos(a)*.7,-.15,2.62+Math.sin(a)*.7),.05,.05)}block(f,door-.72,door+.72,2.55,2.66,-.06,-.3)})
      const y=12.1;loose('#b5b3ac',PLAIN,()=>{k.polygon([[-.8,-.1],[.8,-.1],[.8,.7],[.5,1.15],[-.5,1.15],[-.8,.7]].map(([a,t])=>spot(f,c0+a,.09,y+t)));block(f,c0-.9,c0+.9,y-.2,y-.06,.22)});loose('#efe9da',PLAIN,()=>k.polygon(Array.from({length:12},(_,i)=>spot(f,c0+Math.cos(i*.5236)*.36,.12,y+.42+Math.sin(i*.5236)*.46))))
      for(const [a,b,t,u,ink] of [[-.24,0,.42,.72,'#b0353a'],[0,.24,.42,.72,'#3a5a9a'],[-.24,0,.12,.42,'#3a5a9a'],[0,.24,.12,.42,'#b0353a'],[-.09,.09,.3,.56,GOLD]])loose(ink,PLAIN,()=>block(f,c0+a,c0+b,y+t,y+u,ink===GOLD?.17:.15));loose(GOLD,PLAIN,()=>{block(f,c0-.38,c0+.38,y+.92,y+1.06,.22);for(let i=-3;i<4;i++)block(f,c0+i*.11-.04,c0+i*.11+.04,y+1.06,y+1.3-Math.abs(i)*.03,.2)})
      loose('#dcc3a6',PLAIN,()=>{for(const t of [-1,1]){const q=(a,h)=>spot(f,c0+t*a,.17,y+h);k.beam(q(.58,-.06),q(.56,.34),.1,.1);k.beam(q(.68,-.06),q(.6,.34),.1,.1);k.beam(q(.58,.32),q(.57,.68),.17,.12);k.beam(q(.57,.7),q(.57,.84),.11,.11);k.beam(q(.55,.62),q(.36,.82),.06,.06);k.beam(q(.64,.62),q(.72,.36),.06,.06)}})
    }
  }

  function flanks(){
    for(const s of ['e','w']){const o=s==='e'?1:-1,f=T.W(s,-B,B,o*A),q=[-4.97,4.97].map(u=>f.of(u));wall(f,-.1,14.2,q.flatMap(c=>ROWS.map(r=>light(f,c,r))));foot(f,[-4.6,4.6].map(u=>f.of(u)));pipe(f,f.long/2)
      anchors(f,[2.55,7.75].flatMap(u=>[9.85,5].flatMap(y=>[[f.of(u),y],[f.of(-u),y]])));loose(IRON,PLAIN,()=>{for(let i=0;i<7;i++)block(f,f.long/2-7.2+i*2.4-.025,f.long/2-7.2+i*2.4+.025,13.45,13.8,.04);block(f,0,f.long,14.02,14.14,.42);block(f,0,f.long,13.9,14.04,.2)})}
    // Three steep roofs side by side; rain runs off in the two valleys between them.
    const b=B-.42,four=(x,y,u,v)=>plane([[x,-b,y],[x,b,y],[u,b,v],[u,-b,v]],ROOF,TILES)
    for(const e of [-1,1]){four(e*(A+.4),14.08,e*BAY,RIDGE);four(e*BAY,RIDGE,e*4.05,DALE);four(0,RIDGE,e*4.05,DALE)}
    for(const a of [-BAY,0,BAY])loose('#a04e37',TILES,()=>k.beam([...P(a,-b)].toSpliced(1,0,RIDGE),[...P(a,b)].toSpliced(1,0,RIDGE),.32,.2));loose('#7d8286',PLAIN,()=>{for(const e of [-1,1])k.beam([...P(e*4.05,-b)].toSpliced(1,0,DALE+.04),[...P(e*4.05,b)].toSpliced(1,0,DALE+.04),.5,.12)})
    for(const a of [-BAY-.4,BAY+.4]){const q=[[a-.45,-.45],[a+.45,-.45],[a+.45,.45],[a-.45,.45]].map(v=>P(...v)),r=[[a-.55,-.55],[a+.55,-.55],[a+.55,.55],[a-.55,.55]].map(v=>P(...v));solid('#a5563f',PLASTER,q,18,20.2);loose('#8c4632',PLAIN,()=>k.solid(r,19.95,20.2))}
  }

  function tower(sa,sb){
    const mid=P(sa*TA,sb*TB),ring=r=>Array.from({length:8},(_,i)=>{const t=(i+.5)*Math.PI/4;return P(sa*TA+Math.cos(t)*r,sb*TB+Math.sin(t)*r)})
    const faces=r=>{const q=ring(r);return q.map((a,i)=>{const b=q[(i+1)%8],f=F(a,b),x=f.n[0]*(a[0]-mid[0])+f.n[1]*(a[1]-mid[1])>0?f:F(b,a);const t=(i+1)*Math.PI/4;x.dir=[Math.cos(t)*sa,Math.sin(t)*sb];return x})}
    const inner=f=>f.dir[0]<-.1&&f.dir[1]<-.1,slant=f=>Math.abs(f.dir[0])>.5&&Math.abs(f.dir[1])>.5
    for(const f of faces(R)){if(inner(f))continue;const c=f.long/2
      wall(f,1.6,18.3,slant(f)?[...ROWS.map(r=>light(f,c,r,{w:1.02,n:2})),light(f,c,[15.95,1.85],{w:1.02,n:2})]:[]);anchors(f,[5.05,9.7,14.55].flatMap(y=>slant(f)?[[c,y]]:[[c-.55,y],[c+.55,y]]))
      loose(GREY,PLAIN,()=>{block(f,-.05,f.long+.05,BAND-.12,BAND+.1,.13);block(f,-.06,f.long+.06,1.52,1.7,.16)})}
    for(const f of faces(R+.1)){if(inner(f))continue;const c=f.long/2;wall(f,-.05,1.6);foot(f);loose('#c9c3b5',PLAIN,()=>block(f,c-.27,c+.27,-1.35,-.65,.04));loose('#1d1c1b',PLAIN,()=>{block(f,c-.05,c+.05,-1.2,-.95,.06);block(f,c-.12,c+.12,-.98,-.78,.06)})}
    /** Copper laid over eight sides from a list of half widths and heights. */
    const cone=(list,ink)=>k.using({ink,kind:PLAIN,loose:'roof'},()=>{for(let i=1;i<list.length;i++){const a=ring(list[i-1][0]),b=ring(list[i][0]),y=list[i-1][1],h=list[i][1];for(let j=0;j<8;j++){const n=(j+1)%8,q=[[a[j][0],y,a[j][1]],[a[n][0],y,a[n][1]],[b[n][0],h,b[n][1]],[b[j][0],h,b[j][1]]];k.quad(...q.reverse())}}})
    k.using({ink:'#4b4f4a',kind:PLAIN,loose:true},()=>{k.solid(ring(R+.42),18.3,18.45);k.solid(ring(R+.55),18.45,18.6)})
    cone([[R+.5,18.6],[R+.12,18.95],[R+.08,19.5],[R-.25,20.05],[1.75,20.5],[1.5,20.75]],COPPER);cone([[1.45,20.7],[1.4,21.25]],DARK);loose('#97aea2',PLAIN,()=>{const q=ring(R+.13),r=ring(R-.21);for(let j=0;j<8;j++){k.beam([q[j][0],19,q[j][1]],[r[j][0],20.08,r[j][1]],.07,.07);const s=ring(1.78)[j];k.beam([r[j][0],20.08,r[j][1]],[s[0],20.52,s[1]],.07,.07)}})
    k.using({ink:DARK,kind:PLAIN,loose:true},()=>{k.solid(ring(1.72),21.2,21.42);k.solid(ring(1.5),23,23.18);k.solid(ring(1.78),23.18,23.36)});loose('#6f8a7e',PLAIN,()=>{const q=ring(1.3);for(let j=0;j<8;j++){const [x,z]=q[j],n=q[(j+1)%8];k.cone(x,z,.15,.12,21.4,22.8,6);k.cone(x,z,.12,.2,22.75,23,6);const u=t=>[x+(n[0]-x)*t,z+(n[1]-z)*t],[a,b,c]=[u(.18),u(.5),u(.82)];k.beam([a[0],22.6,a[1]],[b[0],22.95,b[1]],.1,.1);k.beam([b[0],22.95,b[1]],[c[0],22.6,c[1]],.1,.1)}})
    cone([[1.7,23.34],[1.42,23.6],[1.4,24],[1.12,24.45],[.6,24.8],[.26,25.1],[.12,25.75]],COPPER);bell(mid,[[.05,25.7],[.24,25.85],[.27,26.15],[.2,26.4],[.05,26.45],[.04,27.9]],IRON,9)
    // Curls of iron and the knight with his banner.
    const [x,z]=mid,t=(u,y)=>[x+u*.94,y,z+u*.34];loose(IRON,PLAIN,()=>{for(const e of [-1,1])for(const [a,b,c,d] of [[.02,26.7,.26,26.85],[.26,26.85,.26,27.1],[.26,27.1,.05,27.15]])k.beam(t(e*a,b),t(e*c,d),.04,.04)})
    loose('#86ab9a',PLAIN,()=>{for(const [a,b,c,d,w] of [[-.36,28,.3,28.06,.26],[.26,28.05,.5,28.38,.17],[.46,28.4,.68,28.3,.13],[-.3,27.95,-.5,27.72,.09],[.22,27.95,.56,27.85,.08],[.56,27.85,.6,27.7,.06],[-.38,28.05,-.62,27.9,.08],[-.05,28.1,-.05,28.5,.2],[-.05,28.5,-.05,28.68,.13],[.02,28.35,.18,28.95,.04],[.18,28.95,.45,28.88,.12]])k.beam(t(a,b),t(c,d),.05,w)})
  }

  function lion(a,b,turn){
    const [x,z]=P(a,b),c=Math.cos(turn),s=Math.sin(turn),q=(u,y,v)=>[x+u*c-v*s,y,z+u*s+v*c],G=.08,box=(u,v,o=0)=>[[-u,-v],[u,-v],[u,v],[-u,v]].map(([i,j])=>{const r=q(i+o,0,j);return [r[0],r[2]]})
    loose('#c2bcae',ASHLAR,()=>{k.solid(box(1.15,.62),G-.3,G+.22);k.solid(box(1.02,.5),G+.2,G+1.2);k.solid(box(1.16,.64),G+1.2,G+1.38);k.solid(box(.98,.44),G+1.38,G+1.5)})
    const y=G+1.5,egg=(u,t,v,r,h)=>{const o=q(u,0,v),l=[[.35,-1],[.8,-.62],[1,0],[.8,.62],[.35,1]];for(let i=1;i<5;i++)k.cone(o[0],o[2],l[i-1][0]*r,l[i][0]*r,y+t+l[i-1][1]*h,y+t+l[i][1]*h,9,{under:i===1,over:i===4})}
    // Reclining, head up, one paw on a ball.
    loose('#8f8a76',PLAIN,()=>{for(const [u,t,v,r,h] of [[-.62,.3,.02,.36,.3],[-.3,.33,0,.34,.31],[.02,.38,0,.35,.35],[.3,.48,0,.38,.46],[.42,.78,0,.36,.33],[.62,.84,0,.25,.25],[.82,.76,0,.17,.14],[-.62,.2,.3,.27,.2],[-.34,.1,.4,.14,.1],[.95,.1,.24,.13,.1],[.9,.1,-.26,.13,.1],[.44,1.08,.2,.08,.1],[.44,1.08,-.2,.08,.1]])egg(u,t,v,r,h)
      for(const e of [-1,1])k.beam(q(.25,y+.14,e*.24),q(.92,y+.1,e*.25),.2,.2);k.beam(q(-.92,y+.14,-.05),q(-.4,y+.08,-.38),.08,.08)});loose('#a59f88',PLAIN,()=>egg(.86,.14,0,.15,.14))
  }

  function entry(){
    const far=-19.7,d=.2,g=.08,Q=(a,b)=>P(a,b);lid([Q(-2.05,-B),Q(2.05,-B),Q(2.9,far-.3),Q(-2.9,far-.3)],d,'#a69f94',PAVING,.45);lid([Q(-1.1,-B),Q(1.1,-B),Q(1.1,-B-.4),Q(-1.1,-B-.4)],d+.36,STONE,ASHLAR,.4);lid([Q(-1.3,-B),Q(1.3,-B),Q(1.3,-B-.8),Q(-1.3,-B-.8)],d+.18,STONE,ASHLAR,.3)
    for(const e of [-1,1]){const a=P(e*2.1,-B),b=P(e*3.05,far),b0=P(e*2.45,far),a0=P(e*1.7,-B),f=side(a,b,P(e*30,-15)),r=side(a0,b0,P(-e*30,-15)),near=Math.hypot(f.at(0)[0]-a[0],f.at(0)[1]-a[1])<.1,u=t=>near?t:f.long-t,ops=[1.9,4.5,7.1].map(t=>[f.at(u(t)),-3.6,'round',1.75,2.9,2.1,'dark'])
      wall(f,-4.2,1.35,ops,WHITE);loose(GREY,PLAIN,()=>{for(const t of [1.9,4.5,7.1])arch(f,u(t),-3.6,-1.58,.88,.2,.05,10)});wall(r,0,1.35,[],WHITE);loose('#a59a8c',ASHLAR,()=>k.solid([a,b,b0,a0],1.35,1.5));const end=side(b,b0,P(0,-60));wall(end,-1,1.35,[],WHITE)
      const pot=(x,z,y,s)=>{loose('#3f4144',PLAIN,()=>k.cone(x,z,.26*s,.42*s,y,y+.75*s,10));loose('#5f7a3a',PLAIN,()=>k.cone(x,z,.42*s,.3*s,y+.74*s,y+1.05*s,9));loose(e>0?'#d9b83c':'#d8a04a',PLAIN,()=>k.cone(x,z,.28*s,.1*s,y+1*s,y+1.2*s,7))};pot(...P(e*7.1,-20.6),g,1);const w=P(e*2.4,-15.6);loose('#6b6f70',PLAIN,()=>k.beam([P(e*1.98,-13)[0],1.62,P(e*1.98,-13)[1]],[P(e*2.12,-15)[0],1.62,P(e*2.12,-15)[1]],.32,.26));loose('#d9b83c',PLAIN,()=>k.beam([P(e*1.98,-13)[0],1.8,P(e*1.98,-13)[1]],[P(e*2.12,-15)[0],1.8,P(e*2.12,-15)[1]],.24,.16))
      lion(e*4.55,-21.2,Math.atan2(-.866,-.5))}
    lid([Q(-7.6,-19.8),Q(7.6,-19.8),Q(7.6,-26),Q(3,-29.5),Q(-3,-29.5),Q(-7.6,-26)],g,'#b9b1a6',PAVING,.6)
    for(const [a,b,t,c] of [[-.6,-23,150,'#46607a'],[.5,-23.5,150,'#8a3d34'],[.8,-15,330,'#6a7a42'],[-5.6,-25,60,'#b08a3a']])p.person(...P(a,b),t,{coat:c,y:b>-19?d+.01:g+.01})
  }

  function park(){
    k.using({ink:'#46584e',kind:WATER,loose:true},()=>k.solid(RING,WATERS-.3,WATERS,{under:false}))
    const r=k.roll,wood=['#4d6635','#5c7340','#435b2f','#677c46'],free=(x,z)=>ground(x,z)>WATERS+.5&&!within(KEEP,x,z)&&!houses(x,z),t=(x,z,h,ink=wood[Math.floor(r()*4)],kind='round')=>free(x,z)&&p.tree(x,z,{h,ink,kind})
    // Rows of limes along the outer moat, as they stand on the map.
    for(const row of [[[-48.7,-2.8],[-15.7,56.4]],[[-59.8,-11.2],[-93.2,-69.8],[-89.6,-78.7],[-9.9,-124.6],[-1.7,-122.6],[26.4,-66.1]],[[34.2,-50.3],[58.7,13.2]]])for(let i=1;i<row.length;i++){const [a,b]=[row[i-1],row[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=0;d<l;d+=6.5)t(a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l,14+r()*3,'#5f7a3c')}
    for(const [x,z,h,ink] of [[1,-54.8,17],[-50.9,-52,16],[-37.2,-7.6,18,'#5c403b'],[-18.4,19.2,9],[-30,14,8],[-36,-36,10,'#435b2f'],[-24,-46,8,'#435b2f']])t(x,z,h,ink)
    // The wood beyond the water.
    for(let x=-228;x<229;x+=9)for(let z=-228;z<229;z+=9){const u=x+r()*7,v=z+r()*7;if(town.woods.some(([a])=>within(a,u,v)))t(u,v,13+r()*8)}
  }
  function footbridge(){
    const n=8,end=18.9,Y=b=>.62-.55*((b-B)/(end-B))**2,S=(a,b,y)=>{const [x,z]=P(a,b);return [x,y,z]},at=i=>B+.3+(end-B-.3)*i/n
    for(let i=0;i<n;i++){const [a,b]=[at(i),at(i+1)];loose('#7b6f60',WOOD,()=>k.beam(S(0,a,Y(a)),S(0,b,Y(b)),1.7,.1));loose('#8b959b',PLAIN,()=>{for(const e of [-1,1]){k.beam(S(e*.85,a,Y(a)-.1),S(e*.85,b,Y(b)-.1),.1,.22);for(const h of [.4,.72,1.05])k.beam(S(e*.9,a,Y(a)+h),S(e*.9,b,Y(b)+h),.05,.05);k.beam(S(e*.9,a,Y(a)),S(e*.9,a,Y(a)+1.05),.06,.06);if(i===n-1)k.beam(S(e*.9,b,Y(b)),S(e*.9,b,Y(b)+1.05),.06,.06)}})}
    loose('#8b959b',PLAIN,()=>{for(const e of [-1,1])k.beam(S(e*.7,B,-1.1),S(e*.7,B+2.6,Y(B+2.6)-.2),.1,.1)});p.person(...P(1,24),200,{coat:'#5a5f70'})
  }
}

const town=townOf(text),built=town.houses.map(h=>{const r=h.rings[0];return [Math.min(...r.map(p=>p[0]))-3,Math.max(...r.map(p=>p[0]))+3,Math.min(...r.map(p=>p[1]))-3,Math.max(...r.map(p=>p[1]))+3]}),houses=(x,z)=>built.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d),joined=([a,b])=>{if(!b)return a;let best=[1e9];a.forEach((p,i)=>b.forEach((q,j)=>{const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<best[0])best=[d,i,j]}));const [,i,j]=best;return [...a.slice(0,i+1),...b.slice(j),...b.slice(0,j+1),...a.slice(i)]}
/** Shores of the outer moat and of the ponds, and the square inner moat close around the house. */
const RING=MOAT.map(q=>P(...q)),shore=lakes(town.rivers.map(joined),{water:WATERS,deep:1.6,bank:6}),ditch=lakes([RING],{water:WATERS,deep:1.4,bank:3})
const KEEP=[[-23,24],[25,24],[25,-31],[-23,-31]].map(q=>P(...q)),ISLE=town.rivers.find(r=>r.length>1)[1],blend=(a,b,t)=>{t=Math.max(0,Math.min(1,t));return a+(b-a)*t*t*(3-2*t)}
/** The island is a flat lawn; outside the satellite's heights count, less the crowns of the trees. */
function land(x,z,n){
  const d=Math.hypot(x,z),far=Math.max(WATERS+1.2,Math.min(4,n-3)),h=within(ISLE,x,z)?-.1:blend(-.1,far,(d-70)/120)
  return d<45?ditch(x,z,h):shore(x,z,h)
}
const at=(x,z,y)=>[x,y,z]
export const castle=inValley(text,{river:WATERS,ink:'#46584e',ground:'#6d8a49',near:230,roofs:[['#a8573f',TILES],['#96503e',TILES],['#7c5548',TILES],['#b0654a',TILES],['#5a5a5d',SLATE]]},{
  id:'ahrensburg',name:['Ahrensburg Palace','Schloss Ahrensburg'],place:['Ahrensburg, Schleswig-Holstein','Ahrensburg, Schleswig-Holstein'],spot:[10.24037,53.68018],near:230,zero:39,office:'ie',park:150,reach:210,
  look:{wall:[WHITE,PLASTER],trim:GREY,roof:[ROOF,TILES],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  sun:[195,40],level:[[[[-900,-900],[900,-900],[900,900],[-900,900]],land]],clear:(x,z)=>within(KEEP,x,z),mini:{view:[at(0,0,8),175,20,96],foot:-6},table:[0,0,44,175],more,
  about:['The ground plan follows OpenStreetMap. Widths were read from straight photographs of the fronts, heights from a camera solved on a photograph, to about half a metre; the lanterns may be a metre higher or lower. The west side is drawn like the east side. Estimated are the roofs between the gables, the details of arms and lions, and the ground, for no open survey of it was at hand.','Der Grundriss folgt OpenStreetMap. Breiten stammen aus geraden Fotografien der Fronten, Höhen aus einer Fotografie mit berechneter Kamera, auf etwa einen halben Meter genau; die Laternen können einen Meter höher oder niedriger sein. Die Westseite ist wie die Ostseite gezeichnet. Geschätzt sind die Dächer zwischen den Giebeln, Einzelheiten von Wappen und Löwen sowie das Gelände, für das keine offene Vermessung vorlag.'],
  stages:[[2025,['Today','Heute'],['A moated house of the late Renaissance, now a museum of the life of Holstein’s nobles.','Ein Wasserschloss der späten Renaissance, heute Museum adliger Wohnkultur in Holstein.']]],
  home:[at(0,0,9),178,13,72],
  sights:[[['Garden front','Gartenfront'],at(5,9,10),150,6,44],[['Sundial and gables','Sonnenuhr und Giebel'],at(5,9,15),150,4,20],[['Entrance with lions','Eingang mit Löwen'],at(-6,-10,8),330,8,44],[['Coat of arms','Wappen'],at(-5.2,-9.2,12.4),330,2,9],[['Lantern and knight','Laterne und Ritter'],at(16.8,3.5,23),110,4,18],[['Granite foot','Granitsockel'],at(16.8,3.5,0),130,8,18],[['Park and town','Park und Stadt'],at(0,0,0),200,26,300]],
  story:[
    ['Peter Rantzau, a nobleman of Holstein, inherited the estate in 1569. His new house replaced the old castle of Arnesvelde, which stood at another place.','Peter Rantzau, ein Adliger aus Holstein, erbte das Gut 1569. Sein neues Haus ersetzte die alte Burg Arnesvelde, die an anderer Stelle stand.'],
    ['Three long houses stand side by side under one row of gables, with a slim tower at each corner. By 1595 the building was finished; its church followed close by.','Drei lange Häuser stehen nebeneinander hinter einer Reihe von Giebeln, an jeder Ecke ein schlanker Turm. Bis 1595 war der Bau vollendet; in der Nähe folgte die Kirche.'],
    ['In 1759 the merchant Heinrich Carl Schimmelmann bought house and land. Part of his fortune came from the trade in enslaved people and from sugar grown by them.','1759 kaufte der Kaufmann Heinrich Carl Schimmelmann Haus und Land. Ein Teil seines Vermögens stammte aus dem Handel mit versklavten Menschen und aus dem Zucker, den sie anbauten.'],
    ['His descendants gave the house up in the 1930s, and it became a museum. A foundation has run it since 2002.','Seine Nachkommen gaben das Haus in den 1930er Jahren auf, und es wurde Museum. Seit 2002 führt es eine Stiftung.']],
  sources:[['Stiftung Schloss Ahrensburg: Geschichte','https://www.schloss-ahrensburg.de/das-schloss/geschichte/'],['Burgenwelt: Schloss Ahrensburg','https://www.burgenwelt.org/deutschland/ahrendsburg/object.php'],['Alle Burgen: Ahrensburg','https://www.alleburgen.de/bd.php?id=27526']]
})
