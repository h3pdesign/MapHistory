import {PAVED,SIDE,surveyed} from './survey.js'
import {carpenter,F,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {axes} from './axes.js'
import {ASHLAR,DARK,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,ROCK,SLATE,TILES,WATER,within} from './kit.js'

// Drawn by hand: plan and heights after the survey of Mecklenburg-Vorpommern, storeys and windows measured in aerial photographs. u runs
// along the front to the east, v from the palace over the square to the cascade in the south; heights are metres over 31.7, the square lies at 0.
const WALL='#e2d5b5',STONE='#d5c6a1',PALE='#ebe1c6',SHADE='#b9ab88',TILE='#b4603f',METAL='#8d9a97',COPPER='#9db3a6',BRONZE='#4f5a4c',ROCKS='#8c857a',SEA=-2.35,UPPER=-.4
const P=axes(0,0,-13.2),{L,W,at,box,own}=P,line=(...q)=>q.map(o=>L(...o))

const POOL=[[-36,118.6],[34,118.6],[37,122],[37,128.5],[-36,128.5]],CANAL=[[-37,130.5],[44,130.5],[50,137],[62,150],[74,152],[79,140],[79,92],[86,92],[87,142],[80,160],[63,180],[55,180],[66,162],[56,148],[44,139],[-37,139]]
const POND=[[-58,181],[-52,180],[-44,186],[-36,192],[-20,189],[0,186],[20,188.5],[34,192],[44,185],[53,180],[58,181],[47,190],[43,202],[44,216],[40,227],[30,236],[0,241],[-30,236],[-42,224],[-45,212],[-44,200],[-47,191]]
const wet=(u,v)=>[POOL,CANAL,POND].some(q=>within(q,u,v))
/** Gravel of the square and paths, lawns in the park: 1, 0, or as the aerial picture has it. */
function path(u,v,now){
  if(u>-49&&u<50&&v>-32&&v<14.5)return 1
  if(Math.hypot(u-1,v+31)<9&&v<-28)return 1
  if(v>-90&&v<=-32&&u>-54&&u<54)return Math.abs(u+44.5)<4.2||Math.abs(u-44.5)<4.2?1:0
  if(u>-50&&u<50&&v>14&&v<118)return 1
  if(v>139&&v<180&&u>-52&&u<48)return v<143?1:0
  return now
}

function more(k,ground,p,data){
  const paved=data.around?.paved;if(paved)for(let i=0;i<PAVED;i++)for(let j=0;j<PAVED;j++){const [a,b]=own(((j+.5)/PAVED-.5)*SIDE,((i+.5)/PAVED-.5)*SIDE);if(Math.abs(a)<56&&b>-92&&b<182)paved[i*PAVED+j]=path(a,b,paved[i*PAVED+j])}
  const m=carpenter(k,{stone:STONE,trim:STONE,roof:TILE,bar:'#f1efe6'}),{loose,block,arch,pane,figure}=m
  const S=scrollwork(k,m,ground,{wall:WALL,trim:STONE,tile:TILE,slate:METAL}),{u,item,wall,roof,up}=S,bare={under:false,over:false}
  const lit=(f,c,y,w,h,kind='rect',back='pane')=>pane(f,c,y,w,h,{kind,back,frame:0,deep:.4,bars:[2,Math.max(2,Math.round(h/.62))]})
  const rim=(f,c,y,w,h,t=.2)=>loose(STONE,PLAIN,()=>{block(f,c-w/2-t,c-w/2,y,y+h,.12);block(f,c+w/2,c+w/2+t,y,y+h,.12);block(f,c-w/2-t,c+w/2+t,y+h,y+h+t,.12);block(f,c-w/2-t-.12,c+w/2+t+.12,y-.24,y,.26)})
  const hood=(f,c,y,w)=>loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*(w/2-.2)-.14,c+s*(w/2-.2)+.14,y-.6,y,.3,-.05,.12);block(f,c-w/2-.05,c+w/2+.05,y,y+.16,.4);block(f,c-w/2-.15,c+w/2+.15,y+.16,y+.3,.52)})
  /** Garlands of cloth from two knobs. */
  const swag=(f,c,y,w,drop=.4)=>loose(SHADE,PLAIN,()=>{const n=6,q=i=>{const a=-1+2*i/n;return spot(f,c+a*w/2,.12,y-drop*(1-a*a))};for(let i=0;i<n;i++)k.beam(q(i),q(i+1),.16,.2);for(const s of [-1,1])block(f,c+s*w/2-.12,c+s*w/2+.12,y-.62,y+.14,.18)})
  const pilaster=(f,c,y0=4.75,y1=15.4,w=.86,o=.2)=>{loose(PALE,PLAIN,()=>{block(f,c-w/2,c+w/2,y0,y1,o);block(f,c-w/2-.12,c+w/2+.12,y0,y0+.5,o+.12);for(const s of [-.24,0,.24])block(f,c+s-.05,c+s+.05,y0+.8,y1-1.5,o+.05);block(f,c-w/2-.08,c+w/2+.08,y1-1.35,y1-1.2,o+.08);block(f,c-w/2-.2,c+w/2+.2,y1-.2,y1,o+.24)})
    loose(STONE,PLAIN,()=>{block(f,c-w/2-.04,c+w/2+.04,y1-1.2,y1-.2,o+.1,-.05,o+.02);for(const s of [-1,1]){block(f,c+s*(w/2-.02)-.17,c+s*(w/2-.02)+.17,y1-.62,y1-.2,o+.24);block(f,c+s*.2-.13,c+s*.2+.13,y1-1.1,y1-.65,o+.18)}})}
  const vase=(x,y,z,h=1.5)=>loose(PALE,PLAIN,()=>{k.cone(x,z,.3,.3,y,y+.25,6);k.cone(x,z,.14,.14,y+.25,y+.45,6,bare);k.cone(x,z,.18,.42,y+.45,y+h*.62,8,bare);k.cone(x,z,.42,.3,y+h*.62,y+h*.72,8,bare);k.cone(x,z,.34,.1,y+h*.72,y+h*.9,8,bare);k.cone(x,z,.12,.02,y+h*.9,y+h,6)})
  let turnOf=0
  /** What stands on the attic: a figure of the arts and sciences, or a vase. */
  const stand=(f,c,y,big,o=-.35)=>{const [x,z]=f.at(c,o);loose(STONE,PLAIN,()=>k.solid([f.at(c-.45,o+.42),f.at(c+.45,o+.42),f.at(c+.45,o-.42),f.at(c-.45,o-.42)],y-.05,y+.4));if(big)figure(x,y+.4,z,2.45,{ink:[PALE,STONE,'#cfc4a8'][turnOf%3],turn:f.turn+(turnOf%5-2)*9,arm:turnOf++%2===0,n:7});else vase(x,y+.4,z,1.6)}
  /** Entablature and attic of the wings. tops: places of figures (+) and vases. */
  const crown=(f,tops,{a=0,b=f.long,ends=[1,1],mezz=[]}={})=>{
    loose(STONE,PLAIN,()=>{block(f,a,b,15.4,15.62,.22);block(f,a-ends[0]*.4,b+ends[1]*.4,17.3,17.5,.42);block(f,a-ends[0]*.8,b+ends[1]*.8,17.5,17.8,.85);block(f,a-ends[0]*.9,b+ends[1]*.9,17.8,18.05,1)
      for(let c=a+.35;c<b-.2;c+=1.02)if(!mezz.some(q=>Math.abs(q-c)<.8))block(f,c-.14,c+.14,16.75,17.3,.5,0,.16);block(f,a,b,20.02,20.25,.2,-.75)})
    loose(PALE,PLAIN,()=>{block(f,a,b,18.05,18.4,.1);for(const c of tops)block(f,Math.abs(c)-.6,Math.abs(c)+.6,18.1,20.1,.12);const s=[a,...tops.map(Math.abs),b];for(let i=1;i<s.length;i++){const l=s[i]-s[i-1];if(l>2.6){block(f,s[i-1]+.95,s[i]-.95,18.6,18.72,.07);block(f,s[i-1]+.95,s[i]-.95,19.72,19.84,.07);block(f,s[i-1]+.95,s[i-1]+1.07,18.72,19.72,.07);block(f,s[i]-1.07,s[i]-.95,18.72,19.72,.07)}}})
    for(const c of tops)stand(f,Math.abs(c),20.25,c>0)
  }
  /** One stretch of a wing: axes of windows at cs, giant pilasters at ps; doors: axes with a tall opening below. */
  const stretch=(f,cs,ps,tops,{doors=[],ends,blind=false}={})=>{
    const ops=cs.flatMap(c=>[...lit(f,c,...doors.includes(c)?[.35,1.5,3.35]:[1,1.35,2.05]),...lit(f,c,5.25,1.45,3.5),...lit(f,c,10.35,1.45,3.4),...lit(f,c,15.95,1.15,1.05)])
    wall(f,20.1,ops,{ink:WALL});loose(STONE,ASHLAR,()=>{block(f,0,f.long,S.low(f),.75,.2);for(let y=.95,i=0;y<3.9;y+=.62,i++){const holes=cs.map(c=>[c-.95,c+.95]);let a=0;for(const [c,d] of [...holes,[f.long,f.long]]){if(c-a>.2)block(f,a,c,y,y+.5,.1);a=d}}})
    loose(STONE,PLAIN,()=>{block(f,-.1,f.long+.1,4.1,4.45,.3);block(f,0,f.long,4.45,4.75,.2)});loose(PALE,PLAIN,()=>block(f,0,f.long,9.4,9.52,.07))
    for(const c of cs){rim(f,c,5.25,1.45,3.5);hood(f,c,9.15,2.2);rim(f,c,10.35,1.45,3.4);swag(f,c,14.75,1.9);rim(f,c,15.95,1.15,1.05,.13);loose(SHADE,PLAIN,()=>{block(f,c-.75,c+.75,9.62,9.98,.1);block(f,c-.16,c+.16,13.75,14.25,.22)})}
    for(const c of ps)pilaster(f,c);crown(f,tops,{ends,mezz:cs})
  }
  const both=draw=>{for(const s of [-1,1])draw(s)},side=(s,d,a,b,c)=>d==='n'||d==='s'?W(d,Math.min(a*s,b*s),Math.max(a*s,b*s),c):W(s>0?d:d==='e'?'w':'e',a,b,c*s)

  const winged=['Wings with Kaplunger’s figures','Flügel mit Kaplungers Figuren'],told=['Rudolf Kaplunger from Bohemia carved forty figures for the attic, which stand for the arts and the sciences.','Der Böhme Rudolf Kaplunger schuf für die Attika vierzig Figuren, die für Künste und Wissenschaften stehen.']
  item(winged,told,()=>both(s=>{
    const mir=(f,q)=>q.map(c=>f.of(c*s)).sort((a,b)=>a-b),mix=(f,q)=>q.map(c=>f.of(Math.abs(c)*s)*(c>0?1:-1)).sort((a,b)=>Math.abs(a)-Math.abs(b))
    // Towards the square: six axes, then the end that stands forward with coupled pilasters.
    let f=side(s,'s',8.6,30.2,12.3);stretch(f,mir(f,[10.9,14.45,18,21.55,25.1,28.6]),mir(f,[9.2,12.7,16.2,19.8,23.3,26.9]),mix(f,[12.7,-16.2,19.8,-23.3,26.9]),{ends:[0,0]})
    f=side(s,'s',30.2,39.7,13.8);stretch(f,mir(f,[34.95]),mir(f,[30.8,32.1,37.8,39.1]),mix(f,[31,38.9]),{doors:[f.of(34.95*s)]})
    f=W(s>0?'w':'e',12.3,13.8,30.2*s);wall(f,20.1,[],{ink:WALL});crown(f,[],{ends:[0,0]})
    // The long side.
    f=side(s,'e',-20.2,13.8,39.7);{const v=[9.3,4.2,.5,-3.2,-6.9,-10.6,-15.7].map(f.of),q=[13.1,11.9,6.7,2.4,-1.4,-5,-8.7,-13.1,-18.3,-19.5].map(f.of);stretch(f,v.sort((a,b)=>a-b),q,[13,6.7,-2.4,-1.4,-5,8.7,-13.1,-19.4].map((o,i)=>f.of([13,6.7,2.4,-1.4,-5,-8.7,-13.1,-19.4][i])*(i%2?-1:1)))}
    // Garden side: the end of the side wing, its court side, the back of the front wing.
    f=side(s,'n',30.2,39.7,-20.2);stretch(f,mir(f,[34.95]),mir(f,[30.8,32.1,37.8,39.1]),mix(f,[31,38.9]))
    f=side(s,'w',-20.2,-5.3,30.2);stretch(f,[-16,-12.2,-8.4].map(f.of).sort((a,b)=>a-b),[-19.5,-14.1,-10.3,-6.2].map(f.of),[-14.1,-10.3].map((o,i)=>f.of(o)*(i?-1:1)),{ends:[0,0]})
    f=side(s,'n',8.6,30.2,-5.3);stretch(f,mir(f,[11.8,15.4,19,22.6,26.2]),mir(f,[9.6,13.6,17.2,20.8,24.4,28.4]),mix(f,[-13.6,17.2,-20.8,24.4]),{ends:[0,0]})
    // Low roofs behind the attic.
    const q=(a,b,y)=>at(a*s,b,y),slope=(...r)=>roof([r]);u({ink:METAL,kind:IRON,loose:'roof'},()=>{up([q(8.6,-4.6,18.7),q(39,-4.6,18.7),q(39,11.6,18.7),q(8.6,11.6,18.7)]);up([q(30.9,-19.5,18.7),q(39,-19.5,18.7),q(39,-4.6,18.7),q(30.9,-4.6,18.7)])})
    for(const [a,r,b,e] of [[-2.4,.2,2.2,33.6],[5.4,7.4,10.2,33.6]]){slope(q(8.6,a,18.8),q(e,a,18.8),q(e+2.6,r,21),q(8.6,r,21));slope(q(8.6,b,19),q(e,b,19),q(e+2.6,r,21),q(8.6,r,21))}
    slope(q(33.4,-17.8,18.8),q(33.4,10.6,18.8),q(36,8.6,21.2),q(36,-15.4,21.2));slope(q(38.6,-17.8,18.8),q(38.6,10.6,18.8),q(36,8.6,21.2),q(36,-15.4,21.2));slope(q(33.4,-17.8,18.8),q(38.6,-17.8,18.8),q(36,-15.4,21.2));slope(q(33.4,10.6,18.8),q(38.6,10.6,18.8),q(36,8.6,21.2))
    u({ink:'#7b8483',kind:IRON,loose:'roof'},()=>up([q(8.6,2.2,19.1),q(33.8,2.2,19.1),q(33.8,5.4,19.1),q(8.6,5.4,19.1)]));loose('#5b5a55',PLAIN,()=>{for(const [a,b] of [[14,8.4],[21,8.4],[28,8.4],[14,.9],[22.5,-.5],[34.7,-10],[34.7,-2]])k.beam(q(a-.4,b+.8,20.45),q(a+.4,b+.8,20.45),.5,.3)})
    loose('#a5644a',PLASTER,()=>{for(const [a,b] of [[12.5,.2],[24.8,.2],[31,7.4]])k.solid(box(...[(a-.5)*s,(a+.5)*s].sort((c,d)=>c-d),b-.4,b+.4),20,22.4)})
  }))

  // The middle house, a storey higher, with quoins, a bracketed cornice and an attic.
  const heart=['Middle house','Mittelbau'],heartText=['The middle house stands a storey above the wings. Behind its tall windows lies the Golden Hall, whose gilded ornaments are papier-mâché made in Ludwigslust.','Der Mittelbau überragt die Flügel um ein Geschoss. Hinter seinen hohen Fenstern liegt der Goldene Saal, dessen vergoldeter Schmuck aus Pappmaché in Ludwigslust gefertigt wurde.']
  const teeth=(f,ends=[1,1])=>{loose(STONE,PLAIN,()=>{block(f,0,f.long,21.4,21.65,.18);block(f,-ends[0]*.7,f.long+ends[1]*.7,23.2,23.45,.75);block(f,-ends[0]*1.05,f.long+ends[1]*1.05,23.45,24,1.1);for(let c=.4;c<f.long-.2;c+=.86)block(f,c-.15,c+.15,22.3,23.2,.62,0,.2);block(f,-.1,f.long+.1,24,24.4,.12,-.6);block(f,-ends[0]*.3,f.long+ends[1]*.3,27.9,28.2,.32,-.7);block(f,-ends[0]*.45,f.long+ends[1]*.45,28.2,28.5,.5,-.8)})}
  const quoin=(f,c,w,y0=4.8,y1=21.3)=>loose(PALE,PLAIN,()=>{for(let y=y0,i=0;y<y1-.4;y+=.72,i++){const e=i%2?.14:0;block(f,Math.max(0,c-w/2+e),Math.min(f.long,c+w/2-e),y,y+.6,.18)}})
  item(heart,heartText,()=>{
    for(const d of ['s','n']){
      const v=d==='s'?14.4:-18,f=W(d,-7.1,7.1,v),c3=[-3.95,0,3.95].map(q=>f.of(q)).sort((a,b)=>a-b),base=d==='s'
      wall(f,28.4,[...c3.flatMap((c,i)=>[...base?[...lit(f,c,.95,1.7,3.6,'round'),...lit(f,c,5.6,1.5,2.7)]:[...lit(f,c,.6,1.7,3.4),...lit(f,c,5.3,1.6,4.2,'round')],...lit(f,c,10.95,1.6,3.9,i===1?'round':'rect'),...lit(f,c,17,1.55,i===1?3.9:3.2,i===1?'round':'rect')])],{ink:WALL})
      for(const c of c3){if(c===c3[1]){rim(f,c,17,1.55,3.1);loose(STONE,PLAIN,()=>arch(f,c,17,20.12,.78,.24,.16,10))}else rim(f,c,17,1.55,3.2);swag(f,c,21.35,2.1,.5);rim(f,c,10.95,1.6,3.9);hood(f,c,15.2,2.5);loose(SHADE,PLAIN,()=>block(f,c-.9,c+.9,16.1,16.6,.12));if(!base){loose(STONE,PLAIN,()=>arch(f,c,5.3,8.7,.8,.24,.16,10))}}
      for(const c of [.65,5.1,9.1,13.55])quoin(f,c,c<1||c>13?1.25:.95);loose(STONE,PLAIN,()=>{block(f,-.1,f.long+.1,4.1,4.75,.28);block(f,0,f.long,9.9,10.25,.24);block(f,0,f.long,16,16.2,.14);block(f,0,f.long,S.low(f),.75,.2)});teeth(f)
      // Arms with a crown, weapons and flags on the attic.
      loose(STONE,PLAIN,()=>{block(f,1,f.long-1,24.9,25.05,.08);block(f,1,f.long-1,27.3,27.45,.08);const w=[[-1.5,28.4],[1.5,28.4],[1.7,29.6],[1.1,30.7],[-1.1,30.7],[-1.7,29.6]].map(([q,y])=>spot(f,7.1+q,-.1,y));k.polygon(w);k.polygon(w.map(([x,y,z])=>[x-f.n[0]*.5,y,z-f.n[1]*.5]).reverse());for(const s of [-1,1])for(const [a,b,y] of [[1.2,3.8,30.2],[1.2,3.4,29.2],[.9,2.9,31]])k.beam(spot(f,7.1+s*a,-.3,28.8),spot(f,7.1+s*b,-.3,y),.24,.34)})
      loose('#d2a53c',IRON,()=>{const [x,z]=f.at(7.1,-.3);k.cone(x,z,.6,.8,30.75,31.2,8);k.cone(x,z,.8,.2,31.2,31.8,8);k.cone(x,z,.12,.12,31.8,32.1,5)});loose(SHADE,PLAIN,()=>k.polygon(Array.from({length:10},(_,i)=>spot(f,7.1+Math.cos(i*Math.PI/5)*.8,.02,29.55+Math.sin(i*Math.PI/5)*.85))))
      for(const c of [.7,13.5])stand(f,c,28.5,true)
      // The corners step back twice.
      both(s=>{const v1=d==='s'?13.3:-16.9,g=W(d,Math.min(7.1*s,8.7*s),Math.max(7.1*s,8.7*s),v1);wall(g,28.4,[],{ink:WALL});quoin(g,.8,1.5,.9);teeth(g,[0,0]);const [a,b]=d==='s'?[13.3,14.4]:[-18,-16.9],e=W(s>0?'e':'w',a,b,7.1*s);wall(e,28.4,[],{ink:WALL});quoin(e,.55,1.1,.9);teeth(e,[0,0])})
    }
    both(s=>{const f=W(s>0?'e':'w',-16.9,13.3,8.7*s),q=[-14.3,-10.6,-7.4].map(f.of).sort((a,b)=>a-b),hi=[-14.3,-7.4,4,10].map(f.of);wall(f,28.4,[...q.flatMap(c=>[...lit(f,c,1,1.35,2.05),...lit(f,c,5.25,1.45,3.5),...lit(f,c,10.95,1.45,3.6),...lit(f,c,17,1.4,3)]),...hi.slice(2).flatMap(c=>lit(f,c,21.75-1.55,1.1,1.1))],{ink:WALL});for(const c of q){rim(f,c,5.25,1.45,3.5);hood(f,c,9.15,2.2);rim(f,c,10.95,1.45,3.6);rim(f,c,17,1.4,3)}teeth(f);for(const v of [-16.2,-12.4,-9,-6]){quoin(f,f.of(v),.9)}quoin(f,f.of(12.6),1.3,18.2)
      loose(PALE,PLAIN,()=>{for(let c=.8;c<f.long-4;c+=5.9){block(f,c,c+5.1,24.9,25.02,.07);block(f,c,c+5.1,27.3,27.42,.07);for(const e of [c,c+5])block(f,e,e+.1,24.9,27.4,.07)}});for(const v of [-15.9,-5,3,12.4])stand(f,f.of(v),28.5,v!==3)})
    // Flat roof of green copper.
    u({ink:COPPER,kind:IRON,loose:'roof'},()=>{const a=[[-8,-17],[8,-17],[8,13.6],[-8,13.6]],b=[[-1,-10],[1,-10],[1,6.6],[-1,6.6]];a.forEach((q,i)=>{const j=(i+1)%4;up([at(...q,28.1),at(...a[j],28.1),at(...b[j],29),at(...b[i],29)])});up(b.map(q=>at(...q,29)))})
    loose('#6d7a75',IRON,()=>{for(const [v,h] of [[-13,.7],[-8.6,.9],[-5,1.1],[5.4,1],[9.6,.7]])k.solid(box(-.8,.9,v-.6,v+.6),28.4,28.9+h);k.polygon([[-3.6,28.7],[3.6,28.7],[2.4,29.9],[0,30.7],[-2.4,29.9]].map(([a,y])=>at(a,.6,y)));k.polygon([[-3.6,28.7],[3.6,28.7],[2.4,29.9],[0,30.7],[-2.4,29.9]].map(([a,y])=>at(a,-.2,y)).reverse())})
  })
  item(['Portico','Portikus'],['Carriages drove up under the Doric columns. The balcony on top belongs to the rooms of the first floor.','Unter den dorischen Säulen fuhren die Kutschen vor. Der Altan darüber gehört zu den Räumen des ersten Stocks.'],()=>{
    const f=W('s',-7,7,18.9);u({ink:STONE,kind:PAVING},()=>{k.solid(box(-7.2,7.2,14.2,19.3),-1,.62);for(let i=1;i<4;i++)k.solid(box(-6.2-i*.1,6.2+i*.1,19.2,19.3+i*.42),-1,.62-i*.155)})
    // Ramps at both ends for the carriages.
    both(s=>u({ink:STONE,kind:PAVING},()=>{const q=(a,b,y)=>at(a*s,b,y);up([q(7.2,14.6,.62),q(7.2,19.2,.62),q(15.5,19.2,.04),q(15.5,14.6,.04)]);for(const [v,i] of [[19.2,0],[14.6,1]]){const r=[q(7.2,v,-.6),q(15.5,v,-.6),q(15.5,v,.04),q(7.2,v,.62)];k.polygon((s>0)===!i?r:r.reverse())}}))
    const col=(a,b)=>{const [x,z]=L(a,b);loose(PALE,PLAIN,()=>{k.cone(x,z,.72,.72,.62,.95,16);k.cone(x,z,.6,.5,.95,7.55,18,bare);k.cone(x,z,.55,.55,7.35,7.45,18);k.cone(x,z,.5,.72,7.55,7.85,18);k.solid(box(a-.78,a+.78,b-.78,b+.78),7.85,8.12)})}
    for(const a of [-6.1,-2.15,2.15,6.1])col(a,18.05);both(s=>col(6.1*s,15.1))
    u({ink:WALL,kind:PLASTER},()=>k.solid(box(-6.85,6.85,14.3,18.75),8.12,9.25));loose(STONE,PLAIN,()=>{for(const [g,n] of [[W('s',-6.85,6.85,18.75),14],[W('e',14.4,18.75,6.85),4],[W('w',14.4,18.75,-6.85),4]]){block(g,-.1,g.long+.1,8.55,8.65,.1);const e=g.long/n;for(let i=0;i<=n;i++){const c=Math.max(.2,Math.min(g.long-.2,i*e));for(const q of [-.14,0,.14])block(g,c+q-.05,c+q+.05,8.67,9.22,.1)}block(g,-.35,g.long+.35,9.25,9.42,.4);block(g,-.55,g.long+.55,9.42,9.7,.6);block(g,0,g.long,9.7,10.15,.02,-.4)}});k.using({ink:METAL,kind:IRON},()=>k.lid(box(-6.6,6.6,14.4,18.5),9.85))
    both(s=>{const [x,z]=L(9.4*s,19.4);loose('#2f3436',IRON,()=>{k.cone(x,z,.2,.12,0,.9,8);k.cone(x,z,.07,.06,.9,3.6,6)});loose('#e9e2c4',GLASS,()=>k.cone(x,z,.16,.3,3.6,4.2,4));loose('#2f3436',IRON,()=>k.cone(x,z,.36,.03,4.2,4.6,4))})
  })
  item(['Monument to Friedrich Franz I','Denkmal für Friedrich Franz I.'],['The first grand duke of Mecklenburg-Schwerin left Napoleon’s Confederation of the Rhine in March 1813. The monument was commissioned in 1863, fifty years after the victory over Napoleon.','Der erste Großherzog von Mecklenburg-Schwerin verließ im März 1813 Napoleons Rheinbund. Das Denkmal wurde 1863 in Auftrag gegeben, fünfzig Jahre nach dem Sieg über Napoleon.'],()=>{
    const [x,z]=L(.7,26.2);u({ink:'#a9a399',kind:PAVING},()=>k.solid(box(-7,8.4,19.9,33.6),-1,.05));u({ink:'#8b8078',kind:ASHLAR},()=>{k.solid(box(-1.6,3,23.9,28.5),0,.35);k.solid(box(-1,2.4,24.5,27.9),.35,.7);k.solid(box(-.3,1.7,25.2,27.2),.7,2.9)});loose('#9a8f86',PLAIN,()=>k.solid(box(-.5,1.9,25,27.4),2.9,3.15));figure(x,3.15,z,2.7,{ink:BRONZE,turn:166.8,arm:true,n:8})
    loose('#6a665f',IRON,()=>{for(const a of [-3.4,.7,4.8])for(const b of [22.1,26.2,30.3])if(a!==.7||b!==26.2){const [q,r]=L(a,b);k.cone(q,r,.16,.12,0,.8,6)}})
  })
  // Water: the cascade falls towards the palace, the great basin lies behind it.
  item(['Cascade','Kaskade'],['The water of the canal falls over a step 70 metres wide towards the palace. First of wood, it was rebuilt in granite in 1780. Kaplunger set the river gods Rögnitz and Stör in the middle.','Das Wasser des Kanals fällt auf 70 Metern Breite in Richtung Schloss über eine Stufe. Zuerst aus Holz, wurde sie 1780 in Granit erneuert. In die Mitte setzte Kaplunger die Flussgötter Rögnitz und Stör.'],()=>{
    k.using({ink:'#50656a',kind:WATER},()=>{for(const q of [CANAL,POND])k.lid(line(...q).reverse(),UPPER)})
    const f=W('n',-36,37,129.2);u({ink:ROCKS,kind:ROCK},()=>k.solid(box(-36,37,129.2,130.7),-4,-.3));loose('#b4c4c8',PLAIN,()=>block(f,0,73,-2.6,-.42,.06));loose('#e6eef0',PLAIN,()=>{for(let i=0;i<150;i++){const c=.3+i*.485,w=.12+((i*7)%5)*.05,h=-.36-((i*11)%4)*.12;if(Math.abs(c-36.5)>3)k.quad(...[[c,.14,-2.4],[c+w*1.3,.14,-2.4],[c+w,.09,h],[c,.09,h]].map(([a,o,y])=>spot(f,a,o,y)))}})
    u({ink:ROCKS,kind:ROCK,loose:true},()=>{for(let i=0;i<40;i++){const a=-34+i*1.78+((i*11)%5)*.3,b=125.4+((i*13)%7)*.5,h=.5+((i*5)%4)*.3,[x,z]=L(a,b);k.cone(x,z,.6+((i*3)%4)*.28,.16+((i*5)%3)*.16,-3.4,SEA+h*(.6+(i%3)*.3),5+i%3)}})
    // Two river gods on their rocks, an urn between them.
    u({ink:ROCKS,kind:ROCK},()=>{const [x,z]=L(.5,129.3);k.cone(x,z,3.6,2.6,-4,.35,9);k.cone(x,z,1.5,1,.35,1.3,7)});both(s=>{const [x,z]=L(.5+s*1.9,128.9);loose('#cfc8b6',PLAIN,()=>{for(const [o,h] of [[-.2,.5],[.2,.32]]){const q=(c,y)=>at(.5+s*c,128.8+o,y);k.beam(q(1.4,.7),q(2.25,.85+h),.34,.32);k.beam(q(2.25,.85+h),q(2.95,.5),.27,.26);k.beam(q(2.9,.48),q(3.25,.5),.2,.16)}k.beam(at(.5+s*.95,129.2,.62),at(.5+s*2.2,129,.62),.6,.4)});figure(...at(.5+s*1.15,129.1,.5),1.75,{ink:'#cfc8b6',turn:-13.2+s*24,arm:true,n:7})});vase(...at(.5,129.1,1.25),1.3)
    const w=W('s',-36,34,118.3);u({ink:'#a79d8b',kind:ASHLAR},()=>k.solid(box(-37,35,117.7,119.3),-4,.35));loose('#b9b09e',PLAIN,()=>block(w,-1.2,71.2,.35,.55,1.15,-.8));both(s=>{const [a,b]=s<0?[-38,-36.6]:[37,38.4];u({ink:'#a79d8b',kind:ASHLAR},()=>k.solid(box(a,b,117.7,130.7),-4,.2))})
    for(const a of [-37,35]){const [x,z]=L(a,118.2);u({ink:'#b9b09e'},()=>k.solid(box(a-.9,a+.9,117.3,119.1),-1,1.5));vase(x,1.5,z,2)}
  })
  item(['Bridges over the canal','Brücken über den Kanal'],['The canal, finished in 1760, is 28 kilometres long and joins the rivers Rögnitz and Stör. Two sandstone vases stand on the palace bridge.','Der 1760 vollendete Kanal verbindet auf 28 Kilometern die Flüsse Rögnitz und Stör. Auf der Schlossbrücke stehen zwei Vasen aus Sandstein.'],()=>{
    for(const [a,b,w,y] of [[[72.5,86.4],[92.5,88.6],14,1.45],[[-48.7,133.8],[-44.9,149.2],4,.3],[[47.9,137],[44.6,148.4],4,.6],[[-61,185.6],[-51.4,176.6],3.4,.9],[[52,176.4],[59.4,184.4],3.4,.9]]){const f=F(L(...a),L(...b)),l=f.long
      u({ink:'#a39b8d',kind:PAVING},()=>k.solid([f.at(-1,w/2),f.at(l+1,w/2),f.at(l+1,-w/2),f.at(-1,-w/2)],y-.5,y));u({ink:'#a89f8c',kind:ASHLAR},()=>{const e=w>10?5:.8;for(const c of [0,l])k.solid([f.at(c-e,w/2),f.at(c+e,w/2),f.at(c+e,-w/2),f.at(c-e,-w/2)],-3,y-.4)})
      for(const s of [-1,1]){const g=s>0?F(f.at(0,w/2),f.at(l,w/2)):F(f.at(l,-w/2),f.at(0,-w/2));if(w>10){loose('#b5ab95',PLAIN,()=>{block(g,-.6,l+.6,y,y+.95,.1,-.3);block(g,-.7,l+.7,y+.95,y+1.12,.2,-.4)});vase(...(([x,z])=>[x,y+1.1,z])(g.at(l/2,-.1)),2.1)}else loose('#f0eee6',IRON,()=>{block(g,0,l,y+.95,y+1.05,.02,-.08);block(g,0,l,y+.5,y+.56,.02,-.05);for(let c=0;c<=l;c+=l/6)block(g,c-.05,c+.05,y,y+1.05,.03,-.07)})}}
  })
  // Winged figures on columns at the corners of the garden lawn, lanterns along it.
  for(const a of [-37.6,39.2]){const [x,z]=L(a,-33),y=ground(x,z);u({ink:'#c9c4b6',kind:ASHLAR},()=>k.solid(box(a-.75,a+.75,-33.75,-32.25),y-.5,y+1.4));loose('#e4e1d6',PLAIN,()=>{k.solid(box(a-.9,a+.9,-33.9,-32.1),y+1.4,y+1.6);k.cone(x,z,.5,.42,y+1.6,y+5,14);k.cone(x,z,.42,.62,y+5,y+5.3,14);k.solid(box(a-.6,a+.6,-33.6,-32.4),y+5.3,y+5.5)});figure(x,y+5.5,z,2.3,{ink:'#ece9e0',turn:-13.2,arm:true,n:8})
    loose('#ece9e0',PLAIN,()=>{for(const s of [-1,1])for(const [p,q,h] of [[1.25,2.6,.3],[1.05,2.1,.24],[.8,1.7,.2]])k.beam(at(a+s*.15,-32.8,y+7),at(a+s*p,-32.55,y+5.5+q),.1,h)})}
  loose('#3a3f3f',IRON,()=>{for(const a of [-39.6,39.6])for(const v of [-85,-73,-61,-49]){const [x,z]=L(a,v),y=ground(x,z);k.cone(x,z,.1,.06,y,y+3.4,6);k.cone(x,z,.26,.08,y+3.4,y+3.9,6)}})
  // Lime trees cut like boxes at the sides of the square, park benches.
  for(const [a,b,c,d] of [[-68,-55,24,66],[55,76,20,56]])for(let x=a+3;x<b;x+=6)for(let y=c+3;y<d;y+=6){const [q,r]=L(x,y);p.tree(q,r,{y:ground(q,r),h:10.5+((x*3+y)%3)*.5,kind:'round'})}
  for(let v=-88;v<-30;v+=9)for(const a of [-51.5,51.5]){const [q,r]=L(a,v);if(!(a>0&&v>-62&&v<-42))p.tree(q,r,{y:ground(q,r),h:15,kind:'crown'})}
}

export const castle=surveyed({
  id:'ludwigslust',name:['Ludwigslust Palace','Schloss Ludwigslust'],place:['Germany','Deutschland'],spot:[11.48825,53.32495],zero:31.7,survey:300,reach:300,park:200,office:'mv',more,sea:{y:SEA,ink:'#465a5c'},
  level:[[line([-37,119.6],[35,119.6],[38.5,122],[38.5,132.8],[-37,132.8]),SEA-1.2],[line(...CANAL),UPPER-1.1],[line(...POND),UPPER-1.1],[box(-50,50,-32,117),0],[box(68,97,77,98),1.3],[box(-60,60,117,182),(x,z,y)=>Math.max(-.1,y)]],
  clear:(x,z)=>{const [u,v]=own(x,z);return Math.abs(u)<50&&v>-92&&v<130||u>-76&&u<80&&v>14&&v<118||wet(u,v)},sun:[214,42],soil:{uGrass:'#64803c',uDry:'#7c8b4c',uSoil:'#8d8570',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#c9bda9'},
  look:{loose:true,parts:[[-55.9,180.9],[-46.7,141.6],[46.1,142.8],[55.8,180.5],[82.5,87.3]].map(q=>[...L(...q),{skip:true}]),wall:['#c98a6b',PLASTER],roof:['#a9553a',TILES],without:box(-42,42,-22,20),windows:{wide:1.05,high:1.5,every:3.2,story:3}},
  home:[at(0,2,9),181,14,135],mini:{view:[at(0,2,10),166,24,150],foot:-4},table:[0,20,150,166.8],
  about:['Outlines and heights of the palace, the ground, waters and neighbouring houses come from the official survey of Mecklenburg-Vorpommern. Storeys, windows, pilasters, attic and portico are drawn by hand after aerial photographs of the front. The garden side was not seen on a photograph and follows the same order; the figures, the arms on the roof and the river gods are simplified, and the places of the vases between the figures are estimated.','Umrisse und Höhen des Schlosses, Gelände, Gewässer und Nachbarhäuser stammen aus der amtlichen Vermessung Mecklenburg-Vorpommerns. Geschosse, Fenster, Pilaster, Attika und Portikus sind nach Luftbildern der Vorderseite von Hand gezeichnet. Von der Gartenseite lag kein Foto vor, sie folgt derselben Ordnung; Figuren, Dachwappen und Flussgötter sind vereinfacht, die Plätze der Vasen zwischen den Figuren geschätzt.'],stages:[[2025,['Today','Heute'],['The palace of 1772 to 1776 with square, cascade and basin','Das Schloss von 1772 bis 1776 mit Platz, Kaskade und Bassin']]],
  sights:[
    [['Middle house and portico','Mittelbau und Portikus'],at(0,14,14),178,8,62],
    [['Figures on the attic','Figuren auf der Attika'],at(24,12,18),172,12,30],
    [['East end','Ostecke'],at(36,10,9),140,10,52],
    [['Roofs','Dächer'],at(0,0,20),215,42,95],
    [['Garden side','Gartenseite'],at(0,-14,10),340,12,95,undefined,[10,40]],
    [['Portico','Portikus'],at(2,17,5),205,4,26],
    [['Monument','Denkmal'],at(.7,26,3),150,8,18],
    [['Cascade','Kaskade'],at(0,129,-.6),347,24,36,undefined,[350,40]],
    [['Square, cascade and basin','Platz, Kaskade und Bassin'],at(0,110,0),200,30,230]
  ],story:[
    ['In 1724 Christian Ludwig of Mecklenburg-Schwerin had a hunting lodge built near the village of Klenow. His son Duke Friedrich moved the court here from Schwerin in 1764 and had a town laid out around it.','1724 ließ Christian Ludwig von Mecklenburg-Schwerin beim Dorf Klenow ein Jagdschloss bauen. Sein Sohn, Herzog Friedrich, verlegte 1764 den Hof von Schwerin hierher und ließ ringsum eine Stadt anlegen.'],
    ['The court architect Johann Joachim Busch built the present palace behind the old lodge from 1772 to 1776; then the lodge was pulled down. The town church with six Doric columns, also by Busch, stands opposite, across the basin.','Der Hofbaumeister Johann Joachim Busch errichtete das heutige Schloss von 1772 bis 1776 hinter dem alten Jagdschloss, das danach abgerissen wurde. Gegenüber, jenseits des Bassins, steht Buschs Stadtkirche mit sechs dorischen Säulen.'],
    ['Much of the splendour inside is paper: busts, frames and ornaments of papier-mâché came from the ducal workshop, known as Ludwigsluster Carton.','Viel Pracht im Inneren ist aus Papier: Büsten, Rahmen und Ornamente aus Pappmaché kamen aus der herzoglichen Werkstatt, bekannt als Ludwigsluster Carton.'],
    ['After the death of Friedrich Franz I in 1837 the court went back to Schwerin. The ducal family used the palace until 1945; today it is a museum. Twenty rooms of the east wing have been open again since March 2016.','Nach dem Tod von Friedrich Franz I. kehrte der Hof 1837 nach Schwerin zurück. Die herzogliche Familie nutzte das Schloss bis 1945, heute ist es Museum. Seit März 2016 sind zwanzig restaurierte Räume im Ostflügel wieder zu sehen.']
  ],sources:[['Stadt Ludwigslust: Schloss Ludwigslust','https://www.ludwigslust.de/Kultur-Tourismus/Sehenswertes/Schloss-Ludwigslust.php?object=tx%2C3634.341.1'],['Stadt Ludwigslust: Historischer Stadtrundgang','https://www.ludwigslust.de/PDF/Historischer_Stadtrundgang.PDF?ObjSvrID=3634&ObjID=1237&ObjLa=1&Ext=PDF&WTR=1&_ts=1678354855'],['Mecklenburg-Schwerin: Ludwigslust Castle','https://www.mecklenburg-schwerin.de/en/sights/ludwigslust/ludwigslust-castle/']]
})
