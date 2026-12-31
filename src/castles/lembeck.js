import {inValley} from './valley.js'
import text from './towns/lembeck.js'
import {townOf} from './town.js'
import {lakes} from './nordic.js'
import {axes,wings} from './wings.js'
import {carpenter,F,spot} from './timber.js'
import {ASHLAR,BRICK,FIELD,GLASS,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,TURF,WATER,within,WOOD} from './kit.js'

// Drawn by hand after photographs. Plan and heights were solved together from five aerial photographs, with the outer bailey of OpenStreetMap as
// their scale. x to the east, z to the south; heights are metres over the water of the moat. The main castle and the outer bailey stand at slightly different angles.
const STONE='#a99a7d',PALE='#cfc2a2',CREAM='#d9cfb4',SASH='#eeebe2',ROOF='#5f6066',BROWN='#5d5352',LEAD='#7d8996',OLD='#6d6a63',DARK='#4b545e',BRICKS='#8a6656',GROUND=1.4,PLAN=1.12
const turned=(c,s)=>(a,b)=>[b*c-a*s,-b*s-a*c],Q=turned(.99756,.06976),R=turned(.99828,.05861),M=axes(Q),V=axes(R)
/** Main castle: eaves, ridge, where the ridge lies. */
const EAVE=13.1,TOP=22.1,MID=.4,LOW=5.5,HIGH=11.6
const joined=([a,b])=>{if(!b)return a;let best=[1e9];a.forEach((p,i)=>b.forEach((q,j)=>{const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<best[0])best=[d,i,j]}));const [,i,j]=best;return [...a.slice(0,i+1),...b.slice(j),...b.slice(0,j+1),...a.slice(i)]}
const town=townOf(text),moat=town.rivers.find(r=>r.length>2),[ISLE,OVER]=moat.slice(1).sort((a,b)=>Math.min(...a.map(p=>p[0]))-Math.min(...b.map(p=>p[0])))
/** The outer bailey ends at its walls: the map's outline of the east wing reaches a little farther. */
const YARD=OVER.map(([x,z])=>{const b=x*.99828-z*.05861,a=-x*.05861-z*.99828;return b>96.4&&b<99?R(a,96.4):[x,z]})
const shore=lakes([moat[0],...town.rivers.filter(r=>r!==moat).map(joined)],{water:0,deep:1.5,bank:4}),blend=(a,b,t)=>{t=Math.max(0,Math.min(1,t));return a+(b-a)*t*t*(3-2*t)}
/** Flat land; farther out the satellite's heights count, less the crowns of the trees. */
const land=(x,z,n)=>{if(within(ISLE,x,z)||within(YARD,x,z))return PLAN;const d=Math.hypot(x-30,z);return shore(x,z,blend(1.3,Math.max(1.3,Math.min(5,n-4)),(d-130)/140))}
/** Lawns of the park, free of wood. */
const LAWN=[[-58,-86],[-120,-82],[-160,-78],[-182,-50],[-180,30],[-166,70],[-152,98],[-118,112],[-90,118],[-52,100],[-50,-60]]

function more(k,ground,p){
  const m=carpenter(k,{stone:PALE,trim:PALE,roof:ROOF,bar:SASH}),{loose,block,arch,sheds,figure}=m
  const {item,solid,wall,plane,shaped,bell,vane}=wings(k,m,Q,{wall:STONE,trim:PALE,tile:ROOF,slate:DARK,copper:LEAD,casement:SASH,door:'#8a5a34',chimney:BRICKS,kind:RUBBLE})
  const side=(a,b,out)=>{let f=F(a,b);if(f.n[0]*(out[0]-a[0])+f.n[1]*(out[1]-a[1])<0)f=F(b,a);return f}
  const lid=(q,y,ink,kind,low=.5)=>k.using({ink,kind,loose:true},()=>k.solid(q,y-low,y,{under:false}))
  const up=(P,a,b,y)=>{const [x,z]=P(a,b);return [x,y,z]}
  /** A window with a cross of stone, white casements and small panes. blind: closed with white boards. */
  const cross=(f,c,y,h,{w=1.35,n=2,at=.56,rim=.15,blind=0,ink=SASH,deep=.28}={})=>{const a=c-w/2,b=c+w/2,s=w/n
    loose(PALE,PLAIN,()=>{if(rim){for(const t of [a-rim,b])block(f,t,t+rim,y,y+h,.04);block(f,a-rim,b+rim,y+h,y+h+rim*1.2,.05);block(f,a-rim-.04,b+rim+.04,y-.13,y,.1)}for(let i=1;i<n;i++)block(f,a+s*i-.065,a+s*i+.065,y,y+h,-.03,-deep);if(at)block(f,a,b,y+h*at-.06,y+h*at+.06,-.04,-deep)})
    loose(ink,PLAIN,()=>{for(let i=0;i<n;i++){const l=a+s*i+.03,r=a+s*(i+1)-.03;for(const t of [l,r-.07])block(f,t,t+.07,y,y+h,-.12,-deep);if(h>1.4)for(const g of [.28,.78])k.quad(spot(f,l,-.17,y+h*g-.02),spot(f,r,-.17,y+h*g-.02),spot(f,r,-.17,y+h*g+.02),spot(f,l,-.17,y+h*g+.02))}for(const t of [0,h-.08])block(f,a,b,y+t,y+t+.08,-.12,-deep);if(blind)block(f,a,b,y+h*(1-blind),y+h,-.1,-.16)})
    return [f.at(c),y,'rect',w,h,deep,'pane']}
  const hole=(f,c,y=2.3,w=.5,h=.6)=>{loose(PALE,PLAIN,()=>block(f,c-w/2-.12,c+w/2+.12,y-.1,y,.05));return [f.at(c),y,'rect',w,h,.35,'dark']}
  const strip=(f,y,{o=.09,h=.16,ink=PALE,a=0,b=f.long}={})=>loose(ink,PLAIN,()=>block(f,a-o*.6,b+o*.6,y,y+h,o))
  /** Iron anchors: short upright bars. */
  const irons=(f,list,y,h=.75)=>loose('#3b3732',PLAIN,()=>{for(const c of list)block(f,c-.03,c+.03,y,y+h,.05)})
  /** Rings of eight corners for hoods: half the width, how much of each corner is cut (0 a square, .29 an even octagon), height. */
  const hood=(P,a,b,list,ink,kind=PLAIN)=>{const ring=([r,c])=>{const t=r*(1-2*c);return [[r,-t],[r,t],[t,r],[-t,r],[-r,t],[-r,-t],[-t,-r],[t,-r]].map(([u,v])=>P(a+u,b+v))}
    k.using({ink,kind,loose:'roof'},()=>{for(let i=1;i<list.length;i++){const A=ring(list[i-1]),B=ring(list[i]),y=list[i-1][2],h=list[i][2];for(let j=0;j<8;j++){const n=(j+1)%8;k.quad([B[j][0],h,B[j][1]],[B[n][0],h,B[n][1]],[A[n][0],y,A[n][1]],[A[j][0],y,A[j][1]])}}})
    return ring}
  /** Standing seams along the edges of a hood. */
  const seams=(P,a,b,list,ink)=>loose(ink,PLAIN,()=>{const ring=([r,c])=>{const t=r*(1-2*c);return [[r,-t],[r,t],[t,r],[-t,r],[-r,t],[-r,-t],[-t,-r],[t,-r],[r,0],[0,r],[-r,0],[0,-r]].map(([u,v])=>P(a+u,b+v))};for(let i=1;i<list.length;i++){const A=ring(list[i-1]),B=ring(list[i]);for(let j=0;j<12;j++)k.beam([A[j][0],list[i-1][2]+.02,A[j][1]],[B[j][0],list[i][2]+.02,B[j][1]],.07,.07)}})
  /** A small dormer of lead with a pointed roof on a slope that starts at the height low above the line of f and rises by `rise` a metre. */
  const gaub=(f,c,y,{low=EAVE,rise=1.02,w=.62,h=.62,ink=LEAD,pane='dark',tip=.5}={})=>{
    const i=-(y-low)/rise,at=(a,d,t)=>spot(f,c+a,i+d,y+t),back=t=>-t/rise-.06,q=w/2
    loose(ink,PLAIN,()=>{k.polygon([at(-q,0,-.12),at(q,0,-.12),at(q,0,h),at(0,0,h+tip),at(-q,0,h)]);for(const s of [-1,1]){const l=[at(s*q,0,-.1),at(s*q,back(h),h),at(s*q,0,h)];k.polygon(s>0?l:l.reverse());const r=[at(s*(q+.1),.12,h-.08),at(s*(q+.1),back(h-.08),h-.08),at(0,back(h+tip),h+tip+.04),at(0,.12,h+tip+.04)];k.quad(...s>0?r:r.reverse())}})
    loose(pane==='dark'?'#23272b':SASH,PLAIN,()=>k.quad(at(-q*.72,.02,.05),at(q*.72,.02,.05),at(q*.72,.02,h-.02),at(-q*.72,.02,h-.02)));if(pane!=='dark')loose('#39424a',GLASS,()=>{for(const s of [-1,1])for(const g of [0,1])k.quad(at(s*q*.36-q*.28,.035,.1+g*(h-.12)/2),at(s*q*.36+q*.28,.035,.1+g*(h-.12)/2),at(s*q*.36+q*.28,.035,g?h-.07:h/2-.02),at(s*q*.36-q*.28,.035,g?h-.07:h/2-.02))})}
  /** A chimney of brick with a spread head under a slab. */
  const stack=(P,a,b,y0,y,u,v,ink=BRICKS,kind=BRICK)=>{const box=(e,d=e)=>[P(a-u-e,b-v-d),P(a+u+e,b-v-d),P(a+u+e,b+v+d),P(a-u-e,b+v+d)];solid(ink,kind,box(0),y0,y-.35);loose(ink,kind,()=>{k.solid(box(.09),y-1.15,y-1);k.solid(box(.08),y-.62,y-.45);k.solid(box(.17),y-.45,y-.18)});loose('#4d4a49',PLAIN,()=>k.solid(box(.26),y-.18,y-.04))}
  /** Creepers on a wall, from a to b and up to y. */
  const ivy=(f,a,b,y,ink='#55732f')=>k.using({ink,kind:LEAVES,loose:true},()=>{for(let v=GROUND;v<y;v+=.75)for(let u=a;u<b-.2;u+=.8){const t=k.roll()*.22,e=v>y-1.6?.25:0;if(u-a<e*2&&k.roll()<.5)continue;const [x,z]=f.at(Math.min(b-.35,u+.35),.16+t);k.cone(x,z,.34,.55,v-.1,v+.36,6);k.cone(x,z,.55,.2,v+.36,v+.86,6,{over:true})}})
  const lamp=(x,z,y=GROUND)=>{loose('#23282b',PLAIN,()=>{k.cone(x,z,.09,.04,y,y+2.5,6);k.cone(x,z,.12,.2,y+2.5,y+2.56,6);k.cone(x,z,.24,.05,y+3,y+3.25,6)});loose('#e7e2cf',PLAIN,()=>k.cone(x,z,.13,.18,y+2.56,y+3,6))}

  item(['Front of the main castle','Front des Hauptschlosses'],['Behind sixteen windows on each floor lie rooms from many centuries: the medieval house was rebuilt from 1674. A statue stands in the niche above the gate.','Hinter sechzehn Fenstern je Geschoss liegen Räume aus vielen Jahrhunderten: Das mittelalterliche Haus wurde ab 1674 umgebaut. In der Nische über dem Tor steht eine Figur.'],front)
  item(['Court side','Hofseite'],['Creepers, a small bay and patches of brick show how often this wall was changed.','Kletterpflanzen, ein kleiner Erker und Flicken aus Backstein zeigen, wie oft diese Wand verändert wurde.'],court)
  item(['Corner towers','Ecktürme'],['Two square towers step out into the moat. Their hoods of lead swell like onions and carry open lanterns.','Zwei viereckige Türme treten in den Graben vor. Ihre Hauben aus Blei schwellen zwiebelförmig an und tragen offene Laternen.'],()=>{tower(-45.05,-1);tower(26.4,1)})
  item(['Chapel tower','Kapellenturm'],['The plastered tower stands in the water beside the north wing. It was restored from 1829.','Der verputzte Turm steht neben dem Nordflügel im Wasser. Er wurde ab 1829 erneuert.'],chapel)
  item(['North wing','Nordflügel'],['The great hall in this wing was designed by Johann Conrad Schlaun, the best known builder of baroque Westphalia.','Den großen Saal in diesem Flügel entwarf Johann Conrad Schlaun, der bekannteste Baumeister des westfälischen Barock.'],north)
  item(['Gatehouse','Torhaus'],['The way in leads through this tower, across two moats and straight on through the main castle into the park. The mansard roof dates from 1741.','Der Weg führt durch diesen Turm, über zwei Gräben und geradeaus durch das Hauptschloss in den Park. Das Mansarddach stammt von 1741.'],gatehouse)
  item(['Outer bailey','Vorburg'],['The bailey was finished by 1692. Its north wing with two towers burned down in 1887; only a terrace at the corner is left.','Die Vorburg war bis 1692 vollendet. Ihr Nordflügel mit zwei Türmen brannte 1887 ab; nur eine Terrasse an der Ecke ist geblieben.'],bailey)
  item(['Bridges and piers','Brücken und Torpfeiler'],['Tall piers of sandstone with figures and urns guard the outer bridge.','Hohe Pfeiler aus Sandstein mit Figuren und Vasen bewachen die äußere Brücke.'],bridges)
  islands();park()

  function roof(){
    const e=EAVE,r=TOP,A=-42.9,Z=24.8,x=9.15,y=-8.05,N=17.6,S=-36.2
    plane([[A,x,e],[Z,x,e],[N,MID,r],[S,MID,r]]);plane([[A,y,e],[A,x,e],[S,MID,r]]);plane([[A,y,e],[10.4,y,e],[N,MID,r],[S,MID,r]])
    plane([[Z,x,e],[Z,-26.2,e],[N,-20,r],[N,MID,r]]);plane([[10.4,y,e],[10.4,-26.2,e],[N,-20,r],[N,MID,r]]);plane([[Z,-26.2,e],[10.4,-26.2,e],[N,-20,r]])
    loose('#8d9298',PLAIN,()=>{const l=[[S,MID,r,N,MID,r],[N,MID,r,N,-20,r],[A,x,e,S,MID,r],[A,y,e,S,MID,r],[Z,x,e,N,MID,r],[Z,-26.2,e,N,-20,r],[10.4,-26.2,e,N,-20,r],[10.4,y,e,N,MID,r]];for(const [a,b,h,c,d,i] of l)k.beam(up(Q,a,b,h+.03),up(Q,c,d,i+.03),.26,.14)})
    loose('#56605f',PLAIN,()=>{for(const [a,b,c,d] of [[A,x,Z,x],[A,y,10.4,y],[Z,x,Z,-26.2],[A,x,A,y],[Z,-26.2,10.4,-26.2],[10.4,y,10.4,-20]])k.beam(up(Q,a,b,e-.05),up(Q,c,d,e-.05),.2,.16)})
    stack(Q,-31.8,MID+.5,20.4,25.1,1,.55);stack(Q,-17.4,MID,20.5,25.1,.6,.55);stack(Q,3.9,MID,20.5,25.1,.6,.55);stack(Q,17.4,MID,20.5,25.6,.95,.6);stack(Q,17.7,-19.7,20.4,25.4,.75,.75)
    // The bell in its little turret.
    const a=-9.4,b=MID;solid(LEAD,PLAIN,[Q(a-.55,b-.55),Q(a+.55,b-.55),Q(a+.55,b+.55),Q(a-.55,b+.55)],21,22.75);hood(Q,a,b,[[.68,.1,22.75],[.6,.2,22.95]],LEAD);loose(LEAD,PLAIN,()=>{for(const u of [-.42,.42])for(const v of [-.42,.42]){const [x,z]=Q(a+u,b+v);k.cone(x,z,.1,.1,22.9,24.4,6)}});hood(Q,a,b,[[.42,.2,24.35],[.72,.2,24.4],[.6,.25,24.62],[.5,.28,24.95],[.22,.29,25.25],[.05,.29,25.7]],LEAD);bell(Q(a,b),[[.26,23.5],[.2,23.62],[.14,23.9],[.03,24]],'#8a7442',9);vane(Q(a,b),25.8,1)
  }
  function front(){
    const f=M.W('s',-42.4,24.4,8.7),x=s=>f.of(-s),list=[37.6,34.3,29.7,26.3,22.2,18.6,14.7,11.6,7.2,4,.8,-2.2,-6.4,-9.1,-14.1,-18.4],ops=[]
    for(const [i,s] of list.entries()){ops.push(cross(f,x(s),10.45,2.3));ops.push(cross(f,x(s),6.15,2.6,{blind:i===2||i===6?1:0,w:i===2||i===6?1.55:1.35}))}
    for(const s of [30.2,22.8,4.2,-2.4,-9.4])ops.push(hole(f,x(s)));ops.push([f.at(x(9.4)),GROUND,'round',2.7,3.45,5,'dark'])
    wall(f,-2,EAVE+.1,ops);strip(f,EAVE-.2,{h:.22,o:.2});irons(f,list.flatMap(s=>[x(s)-1.05,x(s)+1.05]).filter((_,i)=>i%3!==1),9.15);roof()
    // The portal: a rusticated foot with the arch, a middle storey with the niche, a gable of scrolls with the arms.
    const c=x(9.4),l=c-4.15,r=c+4.15;loose(PALE,ASHLAR,()=>{for(const s of [-1,1])for(let i=0;i<8;i++){const y=GROUND+i*.46,o=i%2?.2:.26;block(f,c+s*3.55-.6,c+s*3.55+.6,y,y+.43,o);block(f,s<0?c-2.95:c+1.5,s<0?c-1.5:c+2.95,y,y+.43,.14)}arch(f,c,GROUND,GROUND+2.1,1.35,.45,.22,14);block(f,l,r,5.05,5.35,.2)
      block(f,l-.15,r+.15,5.35,5.55,.42);block(f,l-.02,r+.02,5.55,5.95,.24);for(const s of [-1,1]){for(const q of [3.75,1.1])block(f,c+s*q-.28,c+s*q+.28,5.95,8.9,.2);block(f,c+s*3.75-.35,c+s*3.75+.35,8.75,8.95,.27)}block(f,l,r,8.9,9.1,.24);block(f,l-.2,r+.2,9.1,9.3,.46);for(const [a,b] of [[-3.45,-1.35],[1.35,3.45]])block(f,c+a,c+b,5.95,6.12,.1)})
    loose(PALE,PLAIN,()=>{for(const s of [-1,1]){for(let i=0;i<8;i++){const t=i/8,u=(i+1)/8,y=q=>9.42+1.75*q*q*(3-2*q);k.beam(spot(f,c+s*4.2*(1-t)+s*.55*t,.18,y(t)),spot(f,c+s*4.2*(1-u)+s*.55*u,.18,y(u)),.34,.22)}const [a,b]=f.at(c+s*4.1,.2);k.cone(a,b,.22,.28,9.3,9.55,8);k.cone(a,b,.28,.05,9.55,10,8)}k.polygon([[-3.7,9.35],[3.7,9.35],[2.4,9.95],[1.2,10.9],[0,11.3],[-1.2,10.9],[-2.4,9.95]].map(([a,y])=>spot(f,c+a,.1,y)));block(f,c-.75,c+.75,11.55,12.35,.12);block(f,c-.6,c+.6,11.68,12.22,.16)})
    loose('#b8a988',PLAIN,()=>{for(const s of [-1,1]){k.polygon(Array.from({length:10},(_,i)=>spot(f,c+s*.62+Math.cos(i*.6283)*.42,.2,10.05+Math.sin(i*.6283)*.55)));for(let i=0;i<5;i++)k.beam(spot(f,c+s*(1.2+i*.32),.2,9.6+(i%2)*.12),spot(f,c+s*(1.45+i*.32),.22,10.2-i*.1),.13,.1)}block(f,c-.55,c+.55,10.65,10.85,.24);for(let i=-2;i<3;i++)block(f,c+i*.22-.05,c+i*.22+.05,10.85,11.1,.22)})
    // Statue in its niche.
    loose('#4c4338',PLAIN,()=>{const q=[[-.52,6.2]];for(let i=0;i<=8;i++){const a=Math.PI*(1-i/8);q.push([Math.cos(a)*.52,8+Math.sin(a)*.52])}q.push([.52,6.2]);k.polygon(q.map(([a,y])=>spot(f,c+a,.03,y)).reverse())});const [sx,sz]=f.at(c,.16);loose('#c6b997',PLAIN,()=>{k.cone(sx,sz,.28,.3,6.1,6.3,8);k.cone(sx,sz,.24,.17,6.3,7.2,9);k.cone(sx,sz,.17,.22,7.2,7.65,9);k.cone(sx,sz,.22,.07,7.65,7.82,9);k.cone(sx,sz,.12,.13,7.82,8,8);k.cone(sx,sz,.13,.03,8,8.12,8);k.beam(spot(f,c-.2,.2,7.6),spot(f,c-.12,.42,7.25),.09,.09);k.beam(spot(f,c+.2,.2,7.6),spot(f,c+.24,.36,7.2),.09,.09)})
    // Two sloping props of rubble in the water.
    for(const s of [-12.6,-16.4]){const u=x(s),q=[[0,-1],[0,5.1],[2.5,.4],[2.5,-1]],P0=(e,[o,y])=>spot(f,u+e,o,y);k.using({ink:STONE,kind:FIELD},()=>{for(const e of [-.55,.55]){const l=q.map(v=>P0(e,v));k.polygon(e>0?l.reverse():l)}for(let i=1;i<3;i++)k.quad(P0(-.55,q[i+1]),P0(.55,q[i+1]),P0(.55,q[i]),P0(-.55,q[i]))})}
    const e=M.W('s',-42.9,24.8,9.15),g=s=>e.of(-s);for(const s of [37.1,28.1,18.6,14.1,9.5,4.9,-1.3,-7.7,-19])gaub(e,g(s),14.55);for(const s of [33.2,21.5,9.4,-2,-14.8])gaub(e,g(s),19.4)
  }
  function court(){
    const f=M.W('n',-42.4,10.6,-7.6),x=s=>f.of(-s),up1=[-9.7,-5.8,-.5,3.4,9.2,15.1,20.3,24.3,28.8],ops=up1.map(s=>cross(f,x(s),10.45,2.25))
    for(const s of [-.5,3.4,9.2,15.1,24.3,28.8])ops.push(cross(f,x(s),6.05,2.3));for(const s of [-9.5,-5.1])ops.push(cross(f,x(s),5.5,2.5,{ink:'#a5483f'}));for(const s of [24.1,28.8])ops.push(cross(f,x(s),2.45,1.1,{at:0,n:3,w:1.5}));ops.push(cross(f,x(15.1),3.9,.85,{w:.9,at:0,n:2}),cross(f,x(20.3),2.45,1.1,{at:0,n:2}))
    ops.push([f.at(x(-7.3)),4.6,'rect',1.35,2.9,.25,'dark'],[f.at(x(-1.5)),GROUND,'round',2.5,3,.6,'pane'],[f.at(x(9.2)),GROUND,'round',2.6,3.2,5,'dark'],[f.at(x(2.9)),GROUND,'rect',1.2,2.4,.35,'dark'])
    wall(f,.4,EAVE+.1,ops,'#c2ad82');strip(f,EAVE-.2,{h:.22,o:.18});const s0=M.W('w',-7.6,8.7,-42.4);wall(s0,-2,EAVE+.1,[cross(s0,s0.of(-3.6),10.45,2.3),cross(s0,s0.of(-3.6),6.05,2.3)]);strip(s0,EAVE-.2,{h:.22,o:.2})
    irons(f,[-3.4,1.4,5.6,7.1,11.4,13,17.2,18.5,22.4,26.4,31,33.5].map(x),9.1)
    // Patches where brick took the place of stone.
    k.using({ink:'#c8a994',kind:BRICK,loose:true},()=>{for(const [a,b,y,h] of [[-3.3,-1.35,4.6,12.8],[.35,1.3,5.2,12.2],[-1.35,.35,8.7,10.2],[31.6,32.9,9.3,11.6],[18.95,21.6,3.6,5.1]])block(f,x(a),x(b),y,h,.025)})
    // White door above the steps, with a landing and a balustrade.
    const d=x(-7.3);loose(SASH,WOOD,()=>{block(f,d-.62,d+.62,4.6,7.4,-.05,-.2);block(f,d-.05,d+.05,4.6,7.4,-.02,-.2)});loose(PALE,PLAIN,()=>{for(const s of [-1,1])block(f,d+s*.8-.12,d+s*.8+.12,4.6,7.6,.08);block(f,d-1,d+1,7.6,7.85,.16)})
    const land=[Q(3.9,-7.6),Q(10.6,-7.6),Q(10.6,-20.8),Q(3.9,-20.8)];lid([Q(4.3,-7.6),Q(10.5,-7.6),Q(10.5,-13.6),Q(4.3,-13.6)],4.55,'#a89c86',PAVING,4);lid([Q(4.3,-13.6),Q(10.5,-13.6),Q(10.5,-20.8),Q(4.3,-20.8)],2.9,'#a89c86',PAVING,3)
    loose('#9d937f',ASHLAR,()=>{for(let i=0;i<18;i++){const a=4.3-(i+1)*.32,b=4.3-i*.32;k.solid([Q(a,-8),Q(b,-8),Q(b,-11),Q(a,-11)],GROUND-.3,4.55-(i+1)*.17,{under:false})}});loose(PALE,PLAIN,()=>{for(const b of [-8.1,-11]){k.beam(up(Q,4.3,b,5.5),up(Q,-1.5,b,2.45),.2,.14);for(let i=0;i<=10;i++){const a=4.3-i*.58,[X,Z]=Q(a,b),y=4.5-i*.305;k.cone(X,Z,.09,.09,y,y+.95,6)}for(const [a,y] of [[4.3,4.5],[-1.6,GROUND]]){const [X,Z]=Q(a,b);k.solid([[X-.2,Z-.2],[X+.2,Z-.2],[X+.2,Z+.2],[X-.2,Z+.2]].reverse(),y,y+1.25)}}k.beam(up(Q,4.3,-11,5.5),up(Q,4.3,-13.6,5.5),.2,.14)})
    // Glazed arch in brown wood, the passage and its two neighbours with broken gables.
    const g=x(-1.5);loose('#8a5231',WOOD,()=>{for(const t of [-1.2,-.62,.62,1.2])block(f,g+t-.06,g+t+.06,GROUND,3.6,-.1,-.55);for(const y of [GROUND,3.25])block(f,g-1.2,g+1.2,y,y+.14,-.1,-.55);block(f,g-.05,g+.05,GROUND,4.3,-.1,-.55)});loose('#a4684f',BRICK,()=>arch(f,g,GROUND,GROUND+1.75,1.25,.28,.05,12))
    loose(PALE,ASHLAR,()=>{const c=x(9.2);arch(f,c,GROUND,GROUND+1.9,1.3,.4,.12,14);for(const s of [-1,1])block(f,c+s*1.5-.2,c+s*1.5+.2,GROUND,3.3,.12);for(const s of [2.9,15.4]){const c=x(s);for(const e of [-1,1])block(f,c+e*1.15-.2,c+e*1.15+.2,GROUND,4.75,.14);block(f,c-1.45,c+1.45,4.75,5,.24);for(const e of [-1,1])k.beam(spot(f,c+e*1.6,.2,5.05),spot(f,c+e*.3,.2,5.7),.3,.16)}});loose('#6d4a2c',WOOD,()=>block(f,x(2.9)-.6,x(2.9)+.6,GROUND,3.8,-.12,-.25))
    // The bay with its roof of lead.
    const b=x(20.25),q=1.3;k.using({ink:'#bf9b7c',kind:BRICK,loose:true},()=>block(f,b-q,b+q,5.05,5.75,1.15));loose(PALE,PLAIN,()=>{block(f,b-q-.08,b+q+.08,4.92,5.08,1.25);for(const t of [-q,q])block(f,b+t-.1,b+t+.1,4.2,4.95,.7)
      for(const t of [-q+.09,-.43,.43,q-.09])block(f,b+t-.08,b+t+.08,5.75,8.35,1.15,.95);for(const y of [5.75,7.2,8.2])block(f,b-q,b+q,y,y+.14,1.15,.95);for(const s of [-1,1])for(const o of [.08,1.05])block(f,b+s*(q-.07)-.07,b+s*(q-.07)+.07,5.75,8.35,o+.1,o-.08);block(f,b-q-.12,b+q+.12,8.35,8.5,1.3)});loose('#3a454c',GLASS,()=>{k.quad(spot(f,b-q,1.02,5.8),spot(f,b+q,1.02,5.8),spot(f,b+q,1.02,8.3),spot(f,b-q,1.02,8.3));for(const s of [-1,1]){const l=[spot(f,b+s*(q-.03),0,5.8),spot(f,b+s*(q-.03),1.05,5.8),spot(f,b+s*(q-.03),1.05,8.3),spot(f,b+s*(q-.03),0,8.3)];k.quad(...s<0?l:l.reverse())}})
    loose(LEAD,PLAIN,()=>{const w=q+.2,o=1.38,t=spot(f,b,.05,10.05),a=spot(f,b-w,o,8.5),c=spot(f,b+w,o,8.5);k.polygon([a,c,t]);k.polygon([spot(f,b-w,0,8.5),a,t]);k.polygon([c,spot(f,b+w,0,8.5),t])})
    // A long roof of lead over the café's terrace.
    loose('#87909a',PLAIN,()=>{k.quad(spot(f,x(32),2,3.75),spot(f,x(40.3),2,3.75),spot(f,x(40.3),.02,4.45),spot(f,x(32),.02,4.45));k.beam(spot(f,x(32),2,3.7),spot(f,x(40.3),2,3.7),.1,.16);for(let i=0;i<5;i++)k.beam(spot(f,x(32.1+i*2.02),1.9,GROUND),spot(f,x(32.1+i*2.02),1.9,3.7),.1,.1)})
    ivy(f,x(5.9),x(8),11.6);ivy(f,x(10.7),x(13.6),11.2);ivy(f,x(17.1),x(19),4.4,'#5e6d38');ivy(f,x(21.6),x(23),4.2,'#5e6d38');ivy(f,x(25.3),x(27.6),4.4,'#5e6d38');ivy(f,x(40.6),x(42.4),12.3)
    const e=M.W('n',-42.9,10.4,-8.05),g1=s=>e.of(-s);gaub(e,g1(7.5),14.2,{rise:1.06,w:1.7,h:1.75,tip:1.35,pane:'glass'});for(const s of [13.9,27.7])gaub(e,g1(s),14.4,{rise:1.06,w:.85,h:.8});for(const s of [14,17.3])gaub(e,g1(s),17.5,{rise:1.06,w:.8,h:.95})
    loose('#4c5253',PLAIN,()=>{for(const s of [-3.55,22.2]){block(f,x(s)-.05,x(s)+.05,GROUND,EAVE,.14,.03)}})
  }
  function north(){
    const w=M.W('n',10.6,24.4,-25.8),e=M.W('e',-25.8,8.7,24.4),s=M.W('w',-25.8,-7.6,10.6),x=q=>w.of(-q)
    wall(w,-2,EAVE+.1,[cross(w,x(-21.3),10.3,2.4,{w:1.45}),cross(w,x(-21.3),5.2,2.5,{w:1.45})]);strip(w,EAVE-.2,{h:.22,o:.18});wall(s,-1,EAVE+.1,[-10.4,-13.8,-17.2].flatMap(b=>[cross(s,s.of(b),10.4,2.3),cross(s,s.of(b),5.6,2.4)]));strip(s,EAVE-.2,{h:.2,o:.16})
    wall(e,-2,EAVE+.1,[-23,-18.8,-14.6,-10.4,-6.2,-2,1.6].flatMap((b,i)=>[cross(e,e.of(b),10.45,2.3),cross(e,e.of(b),6.05,2.5),hole(e,e.of(b)+(i%2?.4:-.4))]));strip(e,EAVE-.2,{h:.22,o:.18});irons(e,[-21,-16.7,-12.5,-8.3,-4,0].map(b=>e.of(b)),9.1)
    // The plastered shaft between wing and chapel tower.
    k.using({ink:'#b9b2a2',kind:PLASTER},()=>k.solid([Q(12.05,-26.05),Q(13.7,-26.05),Q(13.7,-25.4),Q(12.05,-25.4)],-2,EAVE-.1))
    const g=M.W('n',10.4,24.8,-26.2);for(const q of [-19.6,-15.9])gaub(g,g.of(-q),14.5,{rise:1.45,w:.95,h:.95,pane:'glass'});const h=M.W('e',-26.2,9.15,24.8);for(const b of [-12.4,-3.9])gaub(h,h.of(b),15,{rise:1.25,w:1.5,h:1.05,tip:.7,pane:'glass'})
  }
  function chapel(){
    const a0=3.95,a1=12.05,b0=-29.3,b1=-20.8,W=(s,...o)=>M.W(s,...o),n=W('n',a0,a1,b0),s=W('w',b0,b1,a0),e=W('e',b0,b1,a1),r=W('s',a0,a1,b1),x=q=>n.of(-q)
    const put=(f,ops)=>{k.using({ink:CREAM,kind:PLASTER},()=>k.solid([f.at(0,-.45),f.at(f.long,-.45),f.at(f.long),f.at(0)].reverse(),-2,-1.9));wall(f,-2,EAVE,ops,CREAM,PLASTER);strip(f,9.25,{o:.1,h:.14,ink:'#c9bea0'});strip(f,2.7,{o:.12,h:.14,ink:'#c9bea0'});strip(f,EAVE-.25,{o:.22,h:.25,ink:'#c9bea0'});irons(f,[1.1,3,5.2,7.2],9.45,.5)}
    put(n,[cross(n,x(-10.2),10.1,1.45,{w:1.25,at:.5}),cross(n,x(-5.4),10.1,1.45,{w:1.25,at:.5}),cross(n,x(-9.1),1.65,.95,{w:.9,at:.5})]);put(s,[cross(s,s.of(-24.6),5,3,{w:1.7,n:3,at:.5}),cross(s,s.of(-23.6),1.7,1,{w:.7,n:1,at:0})]);put(e,[]);put(r,[])
    const list=[[4.75,.01,EAVE-.02],[4.2,.02,13.6],[3.65,.03,14.4],[3.3,.04,15.4],[3.15,.05,16.5],[3.1,.06,17.6],[2.85,.07,18.4],[2.3,.08,19],[1.55,.1,19.4],[1.35,.14,19.9],[1.55,.18,20.45],[1.5,.2,20.9],[1.12,.22,21.5],[.95,.25,22],[.9,.27,23.5]];hood(Q,8,-25.05,list,OLD);seams(Q,8,-25.05,list.slice(0,10),'#5f5c56');hood(Q,8,-25.05,[[.95,.27,23.45],[1.35,.27,23.5],[1.3,.27,23.65],[.7,.28,24.6],[.08,.29,26.1]],OLD);vane(Q(8,-25.05),26.2,1.5)
  }
  function tower(a,s){
    const r=4.55,b=7.45,box=(q,y0,y1,ink,kind)=>solid(ink,kind,[Q(a-q,b-q),Q(a+q,b-q),Q(a+q,b+q),Q(a-q,b+q)],y0,y1),L=[M.W('s',a-r,a+r,b+r),M.W('n',a-r,a+r,b-r),M.W(s>0?'e':'w',b-r,b+r,a+s*r),M.W(s>0?'w':'e',b-r,b+r,a-s*r)]
    L.forEach((f,i)=>{const c=f.long/2,free=i===0||i===2||i===1;if(i===3){wall(f,-2,EAVE,[]);return}
      const list=i===2?[2.5,6.6]:[c];wall(f,2.9,EAVE,free?list.flatMap(u=>i===2?[cross(f,u,10,2.35,{w:.7,n:1,blind:1}),cross(f,u,5.3,2.6,{w:.75,n:1,blind:.52,at:.48})]:[cross(f,u,10,2.35),cross(f,u,5.3,2.6)]):[])
      strip(f,8.35,{h:.18,o:.12});irons(f,[1,2.9,c+1.6,c+3.3],8.6,.8);strip(f,EAVE-.3,{o:.28,h:.3,ink:'#6d675c'})})
    box(r+.14,-2,2.9,'#bdb196',ASHLAR);loose(PALE,PLAIN,()=>k.solid([Q(a-r-.2,b-r-.2),Q(a+r+.2,b-r-.2),Q(a+r+.2,b+r+.2),Q(a-r-.2,b+r+.2)],2.85,3.02))
    const list=[[5.05,.01,EAVE-.02],[4.45,.06,13.55],[3.85,.14,14.2],[3.42,.2,14.95],[3.4,.23,15.25],[3.62,.25,15.9],[3.7,.26,16.7],[3.6,.27,17.6],[3.2,.28,18.7],[2.5,.28,19.6],[1.75,.29,20.2],[1.5,.29,20.45]];hood(Q,a,b,list,LEAD);seams(Q,a,b,list.slice(0,11),'#6f7b88')
    // Open lantern, its hood, the ball and the needle.
    hood(Q,a,b,[[1.5,.29,20.4],[1.75,.29,20.5],[1.75,.29,20.75],[1.45,.29,20.85]],'#6a7683');const ring=(q,o=0)=>Array.from({length:8},(_,i)=>{const t=(i+.5)*Math.PI/4+o;return Q(a+Math.cos(t)*q,b+Math.sin(t)*q)});loose(LEAD,PLAIN,()=>{const q=ring(1.32),t=(u,v,w)=>[u[0]+(v[0]-u[0])*w,u[1]+(v[1]-u[1])*w];q.forEach((c,i)=>{const n=q[(i+1)%8];k.cone(...c,.15,.15,20.8,23,6);const [u,v,w]=[t(c,n,.12),t(c,n,.5),t(c,n,.88)];k.beam([u[0],22.45,u[1]],[v[0],22.85,v[1]],.12,.14);k.beam([v[0],22.85,v[1]],[w[0],22.45,w[1]],.12,.14)})});loose(SASH,PLAIN,()=>{const q=ring(1.28);q.forEach((c,i)=>{const n=q[(i+1)%8];k.beam([c[0],21.6,c[1]],[n[0],21.6,n[1]],.07,.07);for(const w of [.25,.5,.75])k.beam([c[0]+(n[0]-c[0])*w,20.85,c[1]+(n[1]-c[1])*w],[c[0]+(n[0]-c[0])*w,21.6,c[1]+(n[1]-c[1])*w],.05,.05)})});solid(LEAD,PLAIN,ring(1.45),22.9,23.1)
    hood(Q,a,b,[[1.4,.29,23.05],[1.75,.29,23.12],[1.72,.29,23.3],[1.25,.29,23.7],[1.05,.29,24.3],[.72,.29,24.85],[.62,.29,25]],LEAD);hood(Q,a,b,[[.62,.29,25],[.95,.29,25.35],[1.02,.29,25.75],[.88,.29,26.15],[.5,.29,26.45],[.42,.29,26.6],[.52,.29,26.7],[.4,.29,26.95],[.06,.29,30.4]],LEAD);vane(Q(a,b),30.6,1.6)
    // Chimney clad in slate on the outer side.
    const u=a+s*(r-.75),v=4.9;solid('#7c838b',SLATE,[Q(u-.6,v-.5),Q(u+.6,v-.5),Q(u+.6,v+.5),Q(u-.6,v+.5)],EAVE,20.9);loose('#5b5550',PLAIN,()=>{const c=q=>[Q(u-.6-q,v-.5-q),Q(u+.6+q,v-.5-q),Q(u+.6+q,v+.5+q),Q(u-.6-q,v+.5+q)];k.solid(c(.14),20.7,20.95);k.solid(c(.05),20.95,21.35);k.solid(c(.2),21.35,21.5);for(const e of [-.45,.45])for(const o of [-.35,.35]){const [x,z]=Q(u+e,v+o);k.cone(x,z,.12,.12,21.5,21.75,5)}})
    const o=M.W('s',a-5.05,a+5.05,b+5.05);gaub(o,5.05,13.75,{rise:1.1,w:.8,h:.75,ink:DARK});const i=M.W('n',a-5.05,a+5.05,b-5.05);gaub(i,5.05,13.75,{rise:1.1,w:.8,h:.75,ink:DARK})
  }

  function gatehouse(){
    const a0=-15.8,a1=-5,b0=90.4,b1=100.85,E=14.05,mid=[-10.4,95.6],e=V.W('s',a0,a1,b1),w=V.W('n',a0,a1,b0),n=V.W('e',b0,b1,a1),s=V.W('w',b0,b1,a0),x=q=>e.of(-q),u=q=>w.of(-q),c=x(10.5),d=u(9.6)
    wall(e,-2,E,[...[13,8.1].flatMap(q=>[cross(e,x(q),11.4,.95,{w:1.45,at:0,n:3}),cross(e,x(q),6.75,1.8,{w:1.15})]),[e.at(c),1.2,'round',3.1,3.75,5.1,'dark']])
    wall(w,-2,E,[cross(w,d,11.75,1,{w:1.2,at:0,n:2}),cross(w,d,7.5,2.1,{w:1.35}),[w.at(d),GROUND,'round',3.3,4.05,5.1,'dark']],'#c5af83')
    for(const f of [n,s])wall(f,-2,E,[cross(f,f.of(98.8),11.5,.95,{w:1.1,at:0}),cross(f,f.of(98.8),6.75,1.7,{w:1})]);for(const f of [e,w,n,s]){strip(f,9.95,{o:.12});strip(f,E-.3,{o:.25,h:.3});irons(f,[1.1,3.6,6.6,9.6],10.2,.6)}
    loose('#a9674c',BRICK,()=>{for(const q of [13,8.1])block(e,x(q)-.8,x(q)+.8,8.62,8.95,.03);block(e,c-1.1,c+1.1,8.3,8.95,.03)})
    // Gate portal: piers, cornice, a broken gable with the arms.
    loose(PALE,ASHLAR,()=>{for(const t of [-1,1]){for(let i=0;i<9;i++)block(e,c+t*2.1-.42,c+t*2.1+.42,1.2+i*.5,1.2+i*.5+.47,i%2?.2:.27);block(e,c+t*1.75-.2,c+t*1.75+.2,1.2,3.4,.1);block(w,d+t*2.05-.3,d+t*2.05+.3,GROUND,6,.2)}arch(e,c,1.2,3.4,1.55,.4,.18,14);block(e,c-2.6,c+2.6,5.7,5.95,.24);block(e,c-2.75,c+2.75,5.95,6.15,.45);arch(w,d,GROUND,3.8,1.65,.35,.14,14);block(w,d-2.35,d+2.35,5.75,6.05,.24)});loose(LEAD,PLAIN,()=>k.quad(spot(w,d-2.6,.7,6.05),spot(w,d+2.6,.7,6.05),spot(w,d+2.6,.02,6.5),spot(w,d-2.6,.02,6.5)))
    loose(PALE,PLAIN,()=>{for(const t of [-1,1]){k.beam(spot(e,c+t*2.65,.25,6.25),spot(e,c+t*.95,.25,7.15),.42,.2);const [X,Z]=e.at(c+t*2.5,.2);k.cone(X,Z,.2,.26,6.2,6.45,8);k.cone(X,Z,.26,.05,6.45,6.9,8)}k.polygon(Array.from({length:12},(_,i)=>spot(e,c+Math.cos(i*.5236)*.72,.2,7.15+Math.sin(i*.5236)*.85)));block(e,c-.55,c+.55,8,8.2,.26);for(let i=-2;i<3;i++)block(e,c+i*.24-.06,c+i*.24+.06,8.2,8.45,.22)});loose('#a89a7a',PLAIN,()=>{for(const t of [-1,1])k.polygon(Array.from({length:9},(_,i)=>spot(e,c+t*.3+Math.cos(i*.698)*.26,.24,7.1+Math.sin(i*.698)*.42)))})
    // Mansard roof with its two dormers, the clock towards the court.
    const lower=[[5.75,.01,E-.02],[5.4,.01,14.5],[5.05,.01,15.3],[4.5,.01,17.15]];hood(R,...mid,lower,LEAD);hood(R,...mid,[[4.5,.01,17.12],[4.72,.01,17.15],[4.7,.01,17.28],[.75,.01,20.6]],'#87939f');seams(R,...mid,lower,'#6f7b88');stack(R,...mid,20.2,22.4,.68,.68,LEAD,SLATE)
    const o=V.W('s',a0-.35,a1+.35,b1+.4);for(const q of [12.75,8.35])gaub(o,o.of(-q),14.6,{rise:2.35,w:1.15,h:1.6,tip:.65,pane:'glass'});const h=V.W('n',a0-.35,a1+.35,b0-.4),t=h.of(-9.2),at=(a,y,i=-.35)=>spot(h,t+a,i,y);loose('#f0eee8',PLAIN,()=>{block(h,t-2.55,t+2.55,14.75,16.05,-.35,-1.5)});loose('#2b3138',PLAIN,()=>{for(const e of [-1.75,1.75])for(const y of [14.85,15.4]){const i=y>15?1:-1;k.polygon([at(e-.62,15.4,-.33),at(e+.62,15.4,-.33),at(e,15.4+i*.02,-.33)].concat([]));k.polygon(i>0?[at(e-.62,15.95,-.33),at(e,15.42,-.33),at(e+.62,15.95,-.33)]:[at(e-.62,14.85,-.33),at(e+.62,14.85,-.33),at(e,15.38,-.33)])}k.polygon(Array.from({length:14},(_,i)=>at(Math.cos(i*.4488)*.6,15.4+Math.sin(i*.4488)*.6,-.31)))});loose('#f0eee8',PLAIN,()=>k.polygon(Array.from({length:14},(_,i)=>at(Math.cos(i*.4488)*.52,15.4+Math.sin(i*.4488)*.52,-.29))));loose('#2b3138',PLAIN,()=>{k.beam(at(0,15.4,-.27),at(.02,15.82,-.27),.05,.05);k.beam(at(0,15.4,-.27),at(-.28,15.3,-.27),.06,.05)});loose(LEAD,PLAIN,()=>k.quad(at(-2.8,16.02,-.1),at(2.8,16.02,-.1),at(2.8,16.6,-1.3),at(-2.8,16.6,-1.3)))
  }
  /** Low roof between two eaves over a wing that runs along a (or, turned, along b). */
  function bailey(){
    const T=(l,ink=BROWN)=>plane(l,ink,TILES,R),cap=(a,b,h,c,d,i)=>loose('#4c4445',PLAIN,()=>k.beam(up(R,a,b,h+.03),up(R,c,d,i+.03),.26,.14)),e0=96.7,w0=89.7,mid=93.2,O=e0+.35,I=w0-.35
    const low=(f,c,o)=>cross(f,c,2.05,1.55,{w:1.15,...o}),SHUT='#2f343a',door=(f,c,{h=2.25,w=1.05}={})=>{loose(PALE,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(w/2+.09)-.09,c+s*(w/2+.09)+.09,GROUND,GROUND+h,.05);block(f,c-w/2-.18,c+w/2+.18,GROUND+h,GROUND+h+.18,.06)});loose('#efece4',PLAIN,()=>block(f,c-w/2,c+w/2,GROUND,GROUND+h,-.06,-.2));const y=GROUND+h/2,p=(a,t)=>spot(f,c+a,-.05,y+t);loose(SHUT,PLAIN,()=>{k.polygon([p(-w/2,-h/2),p(w/2,-h/2),p(0,0)]);k.polygon([p(-w/2,h/2),p(0,0),p(w/2,h/2)])});return [f.at(c),GROUND,'rect',w,h,.22,'dark']}
    const shed=(f,list,o={})=>sheds(f,LOW,HIGH,3.85,list,{w:1.15,h:.95,ink:'#6b5d5b',wall:SASH,...o})
    // South half and north half of the east wing.
    const Eo=V.W('s',-54.5,-15.8,e0),En=V.W('s',-5,33.6,e0),Wo=V.W('n',-54.5,-15.8,w0),Wn=V.W('n',-5,33.6,w0)
    wall(Eo,-2,LOW,[52.8,48.8,45,41.3,37.5,33.6,29.6,25.8,21.8,18].map(s=>low(Eo,Eo.of(-s))));wall(En,-2,LOW,[2.3,-1.1,-4.6,-8,-11.9,-15.6,-19.6,-23.4,-27.3,-31.1].map(s=>low(En,En.of(-s))))
    wall(Wo,.8,LOW,[...[17.5,21.2,24.6,40.1].map(s=>low(Wo,Wo.of(-s),{w:1.2})),...[28.4,32.5,43.4].map(s=>door(Wo,Wo.of(-s)))],'#c2ad82');wall(Wn,.8,LOW,[...[-6.8,-10.7,-15,-28.5].map(s=>low(Wn,Wn.of(-s),{w:1.2})),...[1.9,-3,-19.8,-23.6].map(s=>door(Wn,Wn.of(-s)))],'#c2ad82');for(const f of [Eo,En,Wo,Wn])strip(f,LOW-.22,{h:.22,o:.16,ink:'#8a7d68'})
    const eo=V.W('s',-54.5,-15.8,O),en=V.W('s',-5,33.6,O),wo=V.W('n',-54.5,-15.8,I),wn=V.W('n',-5,33.6,I);shed(eo,[50.3,42.9,37.4,31.8,25.6,19].map(s=>[eo.of(-s),6.5]));shed(en,[2.1,-3,-11,-17.3,-22.5,-28.9].map(s=>[en.of(-s),6.5]));shed(wo,[17.8,21.9,26.2,36.7,43.1,47.6].map(s=>[wo.of(-s),6.5]));shed(wn,[2.2,-6.2,-10.7,-19.8,-23.2,-26,-30.8].map(s=>[wn.of(-s),6.5]));for(const [f,s] of [[wo,31.9],[wn,-14.7]])gaub(f,f.of(-s),6.1,{low:LOW,rise:1.58,w:1.35,h:1.35,tip:.75,pane:'glass'})
    T([[-15.8,O,LOW],[-15.8,mid,HIGH],[-58,mid,HIGH],[-58,O,LOW]]);T([[-15.8,I,LOW],[-15.8,mid,HIGH],[-55.6,mid,HIGH],[-49.4,I,LOW]]);cap(-15.8,mid,HIGH,-56,mid,HIGH)
    T([[-5,O,LOW],[-5,mid,HIGH],[36.9,mid,HIGH],[33.3,O,LOW]]);cap(-5,mid,HIGH,40,mid,HIGH)
    // North corner under a hipped roof of its own.
    const a0=33.6,a1=44.1,b1=101.2;for(const f of [V.W('s',a0,a1,b1),V.W('w',e0,b1,a0),V.W('e',89.9,b1,a1)]){wall(f,-2,LOW,f.long>9?[hole(f,f.long/2,3.4,.45,.8)]:[]);strip(f,LOW-.22,{h:.22,o:.16,ink:'#8a7d68'})}const bk=V.W('n',a0,a1,w0);wall(bk,.8,LOW,[low(bk,5)]);T([[a0-.35,b1+.35,LOW],[a1+.35,b1+.35,LOW],[40,mid,HIGH],[36.9,mid,HIGH]]);T([[a0-.35,b1+.35,LOW],[36.9,mid,HIGH],[a0-.35,O,LOW+.1]]);T([[a1+.35,b1+.35,LOW],[a1+.35,I,LOW],[40,mid,HIGH]]);T([[-5,I,LOW],[-5,mid,HIGH],[40,mid,HIGH],[a1+.35,I,LOW]]);cap(a0-.35,b1+.35,LOW,36.9,mid,HIGH);cap(a1+.35,b1+.35,LOW,40,mid,HIGH);cap(a1+.35,I,LOW,40,mid,HIGH)
    // South wing.
    const Cn=V.W('e',37.5,w0,-49.7),Cs=V.W('w',37.5,90.7,-61.5),Cw=V.W('n',-61.5,-49.7,37.5),GREY='#66645f';wall(Cn,.8,LOW,[...[47,54,61,68,75,82].map(b=>low(Cn,Cn.of(b))),...[50.4,64.4,78.6].map(b=>door(Cn,Cn.of(b)))],'#bba67c');wall(Cs,.6,LOW,[...[45,49,53.5,62,66.5,75,79.5,84].map(b=>low(Cs,Cs.of(b))),...[57.8,70.8].map(b=>door(Cs,Cs.of(b)))],'#c2ad82');wall(Cw,-2,LOW,[low(Cw,Cw.of(-52))]);for(const f of [Cn,Cs])strip(f,LOW-.22,{h:.22,o:.16,ink:'#8a7d68'})
    T([[-49.35,37.2,LOW],[-49.35,I,LOW],[-55.6,mid,HIGH],[-55.6,42,HIGH]],GREY);T([[-61.85,37.2,LOW],[-61.85,92,LOW],[-55.6,mid,HIGH],[-55.6,42,HIGH]],GREY);T([[-49.35,37.2,LOW],[-61.85,37.2,LOW],[-55.6,42,HIGH]],GREY);cap(-55.6,42,HIGH,-55.6,mid,HIGH);cap(-49.35,I,LOW,-55.6,mid,HIGH);cap(-49.35,37.2,LOW,-55.6,42,HIGH)
    const cn=V.W('e',37.2,I,-49.35),cs=V.W('w',37.2,92,-61.85);sheds(cn,LOW,HIGH,6.25,[43.6,50,57.1,63.7,70.3,75.9].map(b=>[cn.of(b),6.9]),{w:1.5,h:.8,ink:'#8b9094',wall:SASH});sheds(cs,LOW,HIGH,6.25,Array.from({length:11},(_,i)=>[cs.of(47.5+i*3.35),6.9]),{w:.8,h:.95,ink:'#8b9094',wall:SASH});gaub(cs,cs.of(86.8),6.6,{low:LOW,rise:.97,w:1.5,h:1.3,tip:.7,ink:GREY,pane:'glass'})
    for(const [a,b] of [[-47.4,mid],[-32.8,mid],[-20.5,mid],[6.3,mid],[13.6,mid],[22.1,mid],[29.8,mid]])stack(R,a,b,11.2,12.4,.3,.3);for(const b of [52.5,60.5,83])stack(R,-54.4,b,10.4,13,.42,.42)
    // Two corner towers under tall hoods of lead.
    for(const [a,b] of [[-59.9,95.95],[-59.7,36.1]]){const r=5.35,L=[V.W('s',a-r,a+r,b+r),V.W('n',a-r,a+r,b-r),V.W('w',b-r,b+r,a-r),V.W('e',b-r,b+r,a+r)];L.forEach((f,i)=>{const c=f.long/2,east=b>90;wall(f,-2,LOW+.1,east?(i===0?[hole(f,c,3.5,.45,.7)]:i===2?[low(f,c)]:[]):i===1||i===2?[cross(f,c,2.1,2,{w:1.15})]:[]);strip(f,LOW-.2,{h:.28,o:.24,ink:'#8a7d68'})})
      const l=[[r+.45,.01,LOW+.08],[5.05,.01,6.15],[4.35,.01,7.1],[3.65,.01,8.2],[3,.02,9.5],[2.55,.03,10.7]];hood(R,a,b,l,'#8593a1');seams(R,a,b,l,'#74818f');hood(R,a,b,[[2.55,.03,10.68],[2.72,.03,10.75],[2.72,.03,10.95],[2.35,.03,11.05]],LEAD);solid('#6d7883',SLATE,[[-2.3,-2.3],[2.3,-2.3],[2.3,2.3],[-2.3,2.3]].map(([u,v])=>R(a+u,b+v)),11,15.3)
      const t=[[2.35,.03,15.25],[2.85,.03,15.3],[2.6,.06,15.65],[2.15,.13,16.2],[1.98,.18,16.8],[1.9,.22,17.5],[1.6,.25,18.2],[1.05,.28,18.75],[.42,.29,19.05]];hood(R,a,b,t,LEAD);seams(R,a,b,t.slice(1),'#6f7b88');hood(R,a,b,[[.42,.29,19.05],[.3,.29,19.3],[.48,.29,19.6],[.42,.29,19.95],[.2,.29,20.15],[.26,.29,20.3],[.04,.29,23.4]],LEAD);vane(R(a,b),23.6,1.1);const f=V.W(b>90?'s':'n',a-r-.45,a+r+.45,b>90?b+r+.45:b-r-.45);gaub(f,f.long/2,6.9,{low:LOW,rise:1.35,w:.7,h:.7,ink:DARK})}
  }
  /** A bridge from one end [a, b] to the other with parapets and arches. */
  function span(P,a,b,half,{y=1.6,arches=3,rail=.95,ink='#b9a37f',deck='#b48e66'}={}){
    const [p,q]=[P(...a),P(...b)],l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-d[1],d[0]],at=(t,s)=>[p[0]+d[0]*t+n[0]*s,p[1]+d[1]*t+n[1]*s],step=l/arches
    lid([at(0,-half),at(l,-half),at(l,half),at(0,half)],y,deck,PAVING,.35);for(const s of [-1,1]){const f=side(at(0,s*(half+.35)),at(l,s*(half+.35)),at(l/2,s*50)),r=side(at(0,s*half),at(l,s*half),at(l/2,-s*50));wall(f,-2,y+rail,Array.from({length:arches},(_,i)=>[f.at(step*(i+.5)),-1.5,'round',step-1.3,2.6,half+.3,'dark']),ink,ASHLAR);wall(r,y,y+rail,[],ink,ASHLAR);loose(PALE,PLAIN,()=>{k.beam([...at(-.05,s*(half+.17))].toSpliced(1,0,y+rail+.08),[...at(l+.05,s*(half+.17))].toSpliced(1,0,y+rail+.08),.5,.16)})}
    return at
  }
  function bridges(){
    // Between the two islands and out to the farm.
    const at=span(Q,[-9.35,8.7],[-8.3,35.3],1.85,{arches:4});const out=span(R,[-10.4,100.85],[-10,123.3],2.1,{y:1.2,arches:3,ink:'#a9775c',deck:'#a09a90'})
    lid([R(-22.5,122.9),R(2.3,122.9),R(3.5,131),R(-24,131)],1.15,'#a89f90',PAVING,2.6);lid([R(-12.2,89),R(-8.7,89),R(-8.7,101.2),R(-12.2,101.2)],1.33,'#a09a90',PAVING,.3)
    const pier=(a,b,w,y,ink=PALE)=>{const c=q=>[R(a-w-q,b-w-q),R(a+w+q,b-w-q),R(a+w+q,b+w+q),R(a-w-q,b+w+q)];loose(ink,ASHLAR,()=>{for(let i=0;i*.55<y-1.6;i++)k.solid(c(i%2?0:.05),1.1+i*.55,Math.min(y-.4,1.1+i*.55+.52))});loose(PALE,PLAIN,()=>{k.solid(c(.12),y-.4,y-.2);k.solid(c(.24),y-.2,y)});return R(a,b)}
    for(const s of [-1,1]){const a=-10.1+s*3.05,[x,z]=pier(a,123.9,.78,7);if(figure)figure(x,z,7,1.7);else loose('#c6b997',PLAIN,()=>{k.cone(x,z,.36,.38,7,7.25,8);k.cone(x,z,.3,.2,7.25,8.1,8);k.cone(x,z,.2,.27,8.1,8.55,8);k.cone(x,z,.27,.08,8.55,8.7,8);k.cone(x,z,.15,.15,8.7,8.95,8);k.cone(x,z,.15,.03,8.95,9.08,8)})
      const [u,v]=pier(-10.1+s*6.6,124.3,.6,5.6);loose('#c6b997',PLAIN,()=>{k.cone(u,v,.32,.18,5.6,5.8,9);k.cone(u,v,.18,.46,5.8,6.25,9);k.cone(u,v,.46,.42,6.25,6.7,9);k.cone(u,v,.5,.12,6.7,6.95,9);k.cone(u,v,.12,.03,6.95,7.2,7)})
      const f=side(R(-10.1+s*3.65,124.1),R(-10.1+s*6.1,124.3),R(-10.1+s*5,170)),g=side(R(-10.1+s*3.65,123.8),R(-10.1+s*6.1,124),R(-10.1+s*5,80));for(const w of [f,g])wall(w,1,4.2,[[w.at(w.long/2),1.9,'round',1.1,1.9,.18,'dark']],PALE,ASHLAR);loose(PALE,PLAIN,()=>k.beam([...R(-10.1+s*3.6,123.95)].toSpliced(1,0,4.25),[...R(-10.1+s*6.1,124.15)].toSpliced(1,0,4.25),.7,.22))
      for(let i=0;i<5;i++){const [q,r]=R(-10.1+s*(7.6+i*.62),124.3);loose(PALE,PLAIN,()=>{k.cone(q,r,.12,.17,1.2,1.6,7);k.cone(q,r,.17,.08,1.6,2.1,7)})}loose(PALE,PLAIN,()=>k.beam([...R(-10.1+s*7.2,124.3)].toSpliced(1,0,2.2),[...R(-10.1+s*10.6,124.3)].toSpliced(1,0,2.2),.36,.2));const [bx,bz]=pier(-10.1+s*10.9,124.3,.3,2.6);loose('#4a4c48',PLAIN,()=>{k.cone(bx,bz,.06,.3,2.6,2.85,9);k.cone(bx,bz,.3,.05,2.85,3.15,9)})}
    // To the park, between two brick piers with trophies.
    span((x,z)=>[x,z],[-41.6,9.7],[-34.6,9.4],1.55,{y:1.5,arches:1,rail:.75,ink:'#a9775c',deck:'#b9ab93'});for(const [x,z,h] of [[-34.6,11.9,4.4],[-34.9,7,4.4],[-38,12,2.6],[-38.3,7.2,2.6]]){const c=q=>[[x-.5-q,z-.5-q],[x-.5-q,z+.5+q],[x+.5+q,z+.5+q],[x+.5+q,z-.5-q]];loose('#a4664d',BRICK,()=>k.solid(c(0),-.6,h));loose(PALE,PLAIN,()=>{k.solid(c(.03),h*.45,h*.45+.2);k.solid(c(.16),h,h+.22);if(h>4){k.cone(x,z,.4,.45,h+.22,h+.6,7);k.cone(x-.12,z,.36,.2,h+.6,h+1.15,7);k.cone(x-.15,z+.05,.19,.2,h+1.15,h+1.4,7);k.cone(x-.15,z+.05,.2,.04,h+1.4,h+1.6,7);k.beam([x+.25,h+.6,z-.2],[x+.05,h+1.35,z-.35],.12,.12)}else{k.cone(x,z,.18,.3,h+.22,h+.45,8);k.cone(x,z,.3,.05,h+.45,h+.8,8)}})}
  }
  function islands(){
    k.using({ink:'#5c6340',kind:WATER,loose:true},()=>{})
    solid('#a08468',FIELD,ISLE,-1.6,1.2);lid(ISLE,GROUND,'#b9aa92',PAVING,.25)
    solid('#97876b',FIELD,YARD,-1.6,.95);lid(YARD,GROUND-.12,'#7f9a4f',TURF,.2)
    const flat=(q,ink,kind=PAVING,y=GROUND-.06)=>lid(q,y,ink,kind,.05),road=(l,w,ink='#b7ae9f',y=GROUND-.05)=>{for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/d*w/2,(b[0]-a[0])/d*w/2],e=[(b[0]-a[0])/d*w*.18,(b[1]-a[1])/d*w*.18];flat([[a[0]-n[0]-e[0],a[1]-n[1]-e[1]],[b[0]-n[0]+e[0],b[1]-n[1]+e[1]],[b[0]+n[0]+e[0],b[1]+n[1]+e[1]],[a[0]+n[0]-e[0],a[1]+n[1]-e[1]]].reverse(),ink,PAVING,y+i*.002)}}
    // Ways of the outer bailey round two lawns.
    road([[35.2,6.6],[90,3.9]],4.4,'#aca79f',GROUND-.03);road([[40.5,6.4],[41,22],[42.4,31],[46.5,38.5],[52,41.6],[86.6,39.6]],3.4,'#b5a58c');road([[86.6,46],[86.2,20],[85,0],[83.8,-32]],5.4,'#b5a58c');road([[40.5,6.4],[39.8,-14],[41.6,-23],[46.5,-28.8],[82,-31]],3.4,'#b5a58c');road([[46.5,45.6],[86,43.4]],5,'#b5a58c');road([[44.6,-28.7],[36,-41.5]],2.6,'#b5a58c')
    // Low wall towards the main castle and the terrace that is left of the burnt wing.
    const parapet=(a,b,h=.9,ink='#a89a80')=>{for(const s of [-1,1]){const f=side(a,b,[a[0]+s*1e3*(b[1]-a[1]),a[1]-s*1e3*(b[0]-a[0])]);wall(F(f.at(0,.22),f.at(f.long,.22)),-1.4,GROUND+h,[],ink,FIELD)}loose(PALE,PLAIN,()=>k.beam([a[0],GROUND+h+.05,a[1]],[b[0],GROUND+h+.05,b[1]],.62,.14))}
    for(const [a,b] of [[[37.2,49],[35.7,28.6]],[[35.6,26.2],[35.1,9.2]],[[34.7,4],[33.3,-12.9]],[[33.1,-15.2],[31.7,-34.9]]])parapet(a,b)
    const deck=[[28.2,-45.8],[28.7,-34.9],[38.9,-35.4],[38.4,-46.3]];solid('#ab9b7e',FIELD,deck,-1.6,1.9);lid(deck,2.05,'#c0b299',PAVING,.2);for(let i=0;i<4;i++){const a=deck[i],b=deck[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/1.5),t=q=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q];if(i===2)continue;parapet(a,b,1.1);loose('#ab9b7e',ASHLAR,()=>{for(let j=0;j<n;j++){const [x,z]=t((j+.5)/n);k.solid([[x-.38,z-.38],[x-.38,z+.38],[x+.38,z+.38],[x+.38,z-.38]],2.4,3.15)}})}
    // Court of the main castle: hedges, tubs and the brick wall around it.
    const hedge=(a,b,w=.9,h=1)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/d*w/2,(b[0]-a[0])/d*w/2];k.using({ink:'#4f6630',kind:LEAVES,loose:true},()=>k.solid([[a[0]-n[0],a[1]-n[1]],[b[0]-n[0],b[1]-n[1]],[b[0]+n[0],b[1]+n[1]],[a[0]+n[0],a[1]+n[1]]].reverse(),GROUND-.1,GROUND+h))}
    flat([Q(-41.5,-11),Q(-25,-11),Q(-25,-15.5),Q(-41.5,-15.5)].reverse(),'#8f8c88',PAVING,GROUND+.02);flat([Q(-41.5,-21),Q(-25,-21),Q(-25,-26.5),Q(-41.5,-26.5)].reverse(),'#8f8c88',PAVING,GROUND+.02)
    hedge([-25.1,24.1],[-19.5,23.7]);hedge([-14.4,23.2],[-9.8,22.8]);hedge([-9.9,46],[-9.4,25],.8,.9);const rim=ISLE.filter(([x,z])=>x<-20&&z>17).sort((a,b)=>a[1]-b[1]);loose('#a4664d',BRICK,()=>{for(let i=1;i<rim.length;i++){const [a,b]=[rim[i-1],rim[i]];k.beam([a[0]+.3,GROUND+.3,a[1]],[b[0]+.3,GROUND+.3,b[1]],.4,.8)}})
    for(const [x,z] of [[-15,28],[-14.6,33],[-14.3,38],[-21,28.4],[-20.6,33.4],[-20.3,38.4]]){loose('#efece2',PLAIN,()=>k.cone(x,z,.4,.5,GROUND,GROUND+.8,4));p.tree(x,z,{y:GROUND+.5,h:2.6,ink:'#5c7a3a',kind:'round'})}
    for(const [x,z] of [[-19,17],[-20,3.4],[51,9.6],[50.6,1.4],[76,8.6],[75.6,.4]])lamp(x,z)
    for(const [x,z] of [[50.5,11.6],[49.8,1.1],[75.9,10.6],[75,-.3]]){loose('#6a6f6d',PLAIN,()=>{for(const a of [-.8,.8])for(const b of [-.8,.8])k.beam([x+a,GROUND,z+b],[x+a,GROUND+2.3,z+b],.08,.08)});loose('#d8dcdc',PLAIN,()=>k.solid([[x-1.2,z-1.2],[x-1.2,z+1.2],[x+1.2,z+1.2],[x+1.2,z-1.2]],GROUND+2.3,GROUND+2.45))}
    const t=(x,z,h,ink,kind='round')=>p.tree(x,z,{y:PLAN,h,ink,kind});for(const [x,z,h,ink] of [[51,33.5,8,'#6d8f34'],[62,34,8.5,'#6d8f34'],[72,33,8,'#7e9a3a'],[84,25.5,4,'#8aa53c'],[47,-20,11,'#8fa43a'],[44,-41,14,'#6f4a4a'],[60,-42,5,'#7f9a40'],[56,-52,7,'#55702f'],[76,-41,5,'#8c8a3c'],[78,-53,8,'#a5a03e'],[82,-51,7,'#93983c'],[-27,43.5,6,'#c0b02e'],[-19,46.5,5,'#97a03a'],[-11,45.5,7,'#c3b433'],[-33,33,3.5,'#8a9a3a'],[-29.5,24,3,'#6d8a34']])t(x,z,h,ink)
    k.using({ink:'#7d4f86',kind:LEAVES,loose:true},()=>{for(let i=0;i<34;i++){const s=i<17,z=s?11.5+i*1.85:-12+(i-17)*-1.15+13.6,x=38.6+(z-9)*.045+k.roll()*.8;if(Math.abs(z-6.6)<3.2)continue;k.cone(x,z,.55,.75,PLAN,PLAN+.5,6);k.cone(x,z,.75,.25,PLAN+.5,PLAN+1,6)}})
    for(const [x,z,a,c] of [[60,6,90,'#7a4a3c'],[62,5.4,90,'#46607a'],[-24,12,250,'#6a7a42'],[-22,20,120,'#8a3d34'],[108,2.4,270,'#b08a3a'],[-60,8,90,'#5a5f70']])p.person(x,z,a,{coat:c,y:x<-50||x>100?undefined:GROUND+.02})
  }
  function park(){
    const y=(x,z)=>ground(x,z)+.05,r=k.roll,way=(l,w,ink='#c3b6a2')=>k.using({ink,kind:PAVING,loose:true},()=>{for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(d/8)),s=[-(b[1]-a[1])/d*w/2,(b[0]-a[0])/d*w/2],at=(j,e)=>{const t=(j===0?-.6:j===n?d+.6:d*j/n)/d,x=a[0]+(b[0]-a[0])*t+s[0]*e,z=a[1]+(b[1]-a[1])*t+s[1]*e;return [x,y(x,z)+i*.002,z]};for(let j=0;j<n;j++)k.quad(at(j,1),at(j+1,1),at(j+1,-1),at(j,-1))}})
    // Paths of the park as the aerial photographs show them.
    way([[-168,15],[-67,10.3]],2.8,'#d0bfa4');way([[-41.4,9.7],[-52,10],[-64,10]],4.2);for(const l of [[[-52,10],[-60,16],[-68,24],[-70,33]],[[-52,10],[-60,3],[-68,-1],[-71,-5],[-77,-15]]])way(l,3.2);way([[-70,33],[-68,52],[-67,68],[-68,77],[-74,87],[-88,108],[-95,111],[-108,108],[-124,102],[-145,91],[-151,82],[-154,60],[-158,38],[-170,17]],2.6);way([[-70,33],[-87,47],[-99,55],[-107,58],[-130,60]],2.2,'#cdb48e');way([[-77,-15],[-100,-30],[-113,-34],[-135,-31],[-143,-26],[-153,-20],[-163,-7],[-166,4],[-168,15]],2.4,'#d3b98f');way([[-77,-15],[-75,-32],[-76,-59],[-73,-68],[-58,-74]],3);way([[-167,2],[-171,-26],[-172,-43],[-170,-60],[-163,-69],[-151,-74]],2.4,'#d3a868')
    k.using({ink:'#4d4030',kind:WATER,loose:true},()=>k.solid([[-104,-66],[-108,-71],[-105,-78],[-95,-82],[-86,-79],[-84,-72],[-91,-67]].reverse(),y(-95,-74)-.2,y(-95,-74)+.02,{under:false}))
    // The white tent on the lawn.
    const [cx,cz]=[-87,78],h=y(cx,cz);loose('#f4f3ef',PLAIN,()=>{for(let i=0;i<6;i++){const p1=(j,q)=>[cx+Math.cos(j*Math.PI/6+.52)*q,cz+Math.sin(j*Math.PI/6+.52)*q],A=p1(i*2,9),B=p1(i*2+1,4.2),C=p1(i*2-1,4.2),top=[cx,h+5.2,cz];for(const [u,v] of [[[A[0],h+.4,A[1]],[B[0],h+2.4,B[1]]],[[C[0],h+2.4,C[1]],[A[0],h+.4,A[1]]]]){k.polygon([top,v,u]);k.polygon([top,u,v])}}})
    const wood=['#4d6635','#5c7340','#435b2f','#677c46'],t=(x,z,q,ink=wood[Math.floor(r()*4)],kind='round')=>!shore.wet(x,z)&&p.tree(x,z,{h:q,ink,kind})
    for(const [x,z,q,ink] of [[-146,72,15,'#a7a865'],[-138,64,17,'#a7a865'],[-131,75,14,'#a7a865'],[-112,48,15,'#7d8b4a'],[-122,56,14,'#c4bfa2'],[-164,49,14],[-168,36,15],[-90,34,14,'#8f9a35'],[-80,36,14,'#8f9a35'],[-141,49,11,'#8a7c62'],[-79,57,7],[-88,69,9,'#6c7a3c'],[-118,-30,18,'#a9a77a'],[-126,-24,15,'#a9a77a'],[-139,-43,17,'#59683c'],[-116,-46,13],[-171,-27,15,'#7d9a34'],[-83,-29,15,'#8d8a55'],[-91,-20,9,'#b3b238'],[-142,-69,11,'#7d9a34'],[-139,-81,14,'#9a9a3c'],[-119,-71,7,'#4d6a50'],[-136,-28,8,'#b3b238'],[-143,-21,6,'#6a3c46'],[-111,-70,6,'#a89a5a'],[-68,-83,10],[-60,-87,11,'#a3a83a'],[-68,109,14,'#8a6a5a'],[-68,97,13,'#a07a50'],[-69,123,14],[-82,115,8,'#a9a13c'],[-99,123,14],[-140,114,13],[-155,110,15],[-154,128,16],[-127,126,14],[-65,-6,4,'#d69a22'],[-57,-68,13,'#8d7a5a'],[-51,-74,12],[-12,-84,11],[28,-84,14,'#7d9a34'],[42,-78,12],[60,-82,13,'#a3a83a'],[84,-82,12],[104,-80,12,'#a3a83a'],[-40,112,9,'#8a6a5a'],[-18,116,11,'#a9a13c'],[92,97,11],[113,97,10,'#a9a13c']])t(x,z,q,ink)
    for(const [x,z,q] of [[116,17.5,14],[117,-7.5,13.5]])t(x,z,q,'#34502c','cone');for(let i=0;i<13;i++)for(const e of [0,1])t(139+e*9,-18-i*7.4,9.5,'#a3ad4e')
    for(let i=0;i<40;i++){const [x,z]=[-44+i*4.4,108-i*.9+r()*3];if(x<120)t(x,z,3+r()*2,'#7a7a44')}
    // The wood around park and fields.
    for(let x=-226;x<228;x+=10)for(let z=-226;z<228;z+=10){const u=x+r()*8,v=z+r()*8;if(town.woods.some(([a])=>within(a,u,v))&&!within(LAWN,u,v)&&!(u>-60&&v>-95&&v<140))t(u,v,14+r()*8)}
  }
}
const at=(s,b,y)=>{const [x,z]=Q(-s,b);return [x,y,z]}
export const castle=inValley(text,{river:0,ink:'#5b6440',ground:'#74904b',near:230,walls:['#9d6a56','#94604d','#a87c64','#a3705a'],roofs:[['#5f5a58',TILES],['#6b5a52',TILES],['#a8573f',TILES],['#5a5a5d',SLATE]]},{
  id:'lembeck',name:['Lembeck Castle','Schloss Lembeck'],place:['Dorsten, North Rhine-Westphalia','Dorsten, Nordrhein-Westfalen'],spot:[6.9992,51.7433],near:230,zero:46,office:'ie',park:150,reach:210,
  look:{wall:[STONE,FIELD],trim:PALE,roof:[ROOF,TILES],finial:0,loose:true,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  sun:[135,38],level:[[[[-900,-900],[900,-900],[900,900],[-900,900]],land]],clear:(x,z)=>x>-60&&x<130&&z>-70&&z<104,mini:{view:[[40,0,0],105,24,190],foot:-6},table:[35,0,85,95],more,
  about:['Plan and heights were solved together from five aerial photographs, to about half a metre; the bailey of OpenStreetMap gave the scale. Windows and doors follow photographs of the fronts. Estimated are the windows on the north side and on the garden side of the south wing, the arches of the bridges, the figures and arms, and the ground, for no open survey of it was at hand.','Plan und Höhen wurden gemeinsam aus fünf Luftbildern berechnet, auf etwa einen halben Meter genau; den Maßstab gab die Vorburg aus OpenStreetMap. Fenster und Türen folgen Fotografien der Fronten. Geschätzt sind die Fenster der Nordseite und der Gartenseite des Südflügels, die Bögen der Brücken, Figuren und Wappen sowie das Gelände, für das keine offene Vermessung vorlag.'],
  stages:[[2025,['Today','Heute'],['A moated castle of the baroque age with museum, hotel and park, still owned by the Merveldt family.','Ein barockes Wasserschloss mit Museum, Hotel und Park, noch im Besitz der Familie Merveldt.']]],
  home:[[42,4,4],112,22,175],
  sights:[[['Main front','Hauptfront'],at(9.4,9,9),94,9,62],[['Portal','Portal'],at(9.4,8.7,7),94,5,20],[['Garden side','Gartenseite'],at(10,-8,8),262,18,72],[['Chapel tower','Kapellenturm'],at(-9,-25,11),283,8,42],[['Onion hood','Zwiebelhaube'],at(-26.4,7.5,20),60,6,30],[['Gatehouse','Torhaus'],[98,9,4.5],93,7,46],[['Outer bailey','Vorburg'],[72,5,28],215,26,95],[['Whole castle from above','Ganzes Schloss von oben'],[25,0,8],93,62,215],[['Park','Park'],[-60,2,10],92,24,190]],
  story:[
    ['The lords of Lembeck are named since 1177. Their castle on two islands grew in the Middle Ages and opened its gates to the bishops of Münster in 1390.','Die Herren von Lembeck sind seit 1177 genannt. Ihre Burg auf zwei Inseln wuchs im Mittelalter und stand ab 1390 den Bischöfen von Münster offen.'],
    ['Dietrich Conrad Adolf von Westerholt rebuilt it from 1674. Everything lies on one line: farm, gatehouse, outer bailey, main castle and park. By 1692 the bailey was done.','Dietrich Conrad Adolf von Westerholt baute sie ab 1674 um. Alles liegt auf einer Linie: Wirtschaftshof, Torhaus, Vorburg, Hauptschloss und Park. Bis 1692 war die Vorburg fertig.'],
    ['In 1708 the castle came to the Merveldt family. Johann Conrad Schlaun designed the great hall in the north wing for them.','1708 kam das Schloss an die Familie Merveldt. Johann Conrad Schlaun entwarf für sie den großen Saal im Nordflügel.'],
    ['Fire took one wing of the outer bailey in 1887. Since 1954 visitors can see the rooms of the main castle.','1887 verbrannte ein Flügel der Vorburg. Seit 1954 können Besucher die Räume des Hauptschlosses sehen.']],
  sources:[['Europäisches Burgeninstitut (EBIDAT): Lembeck','https://www.ms-visucom.de/cgi-bin/ebidat.pl?id=3281'],['Alle Burgen: Lembeck','https://www.alleburgen.de/bd.php?id=20439']]
})
