import {ASHLAR,EARTH,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,within} from './kit.js'
import {face,mason} from './facade.js'
import {nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/stockholm.js'

// Stockholm Palace. Outlines from OpenStreetMap, turned into the axes of the palace: s along the south front to the east-north-east, q to the
// south-south-east, both in metres from the middle of the inner court. Heights by the scale of photographs of the east front and the court with these widths.
// Level 0 is the inner court, about 12.5 m above the sea.
const SEA=-12.5,QUAY=-9.5,GARDEN=-5.4,TOP=28.5,CORNICE=24.6,WING=14.4
const P=(s,q)=>[-1.5+s*.8541+q*.5202,-1.75-s*.5202+q*.8541],SQ=(x,z)=>{x+=1.5;z+=1.75;return [x*.8541-z*.5202,x*.5202+z*.8541]}
const main=[[-57.4,38.5],[-69,38.6],[-69,62.2],[57.5,62.2],[57.5,-62],[-69,-62],[-69,-37.4],[-57.4,-37.3]],court=[[-38.8,44.3],[38.9,44.3],[38.9,-44.3],[-38.8,-44.3]]
const WINGS=[[[57.5,62.2],[105.6,62.2],[105.6,44.9],[57.5,44.9]],[[57.5,-43],[105.6,-43],[105.6,-62],[57.5,-62]],[[-105.6,-42.5],[-69,-42.5],[-69,-62],[-105.6,-62]]]
// The waters within 300 m, cut off straight at the rim, and the island of the parliament.
const RIVER=[[[-142,-253],[-300,-166],[-300,-9],[-190,-5],[51,-149],[62,-154],[73,-154],[92,-150],[102,-142],[132,-95],[139,-98],[149,-80],[143,-76],[169,-34],[175,-38],[183,-24],[195,-22],[205,-17],[214,-5],[216,12],[287,176],[265,300],[300,300],[300,-162],[235,-245],[151,-291],[111,-292],[94,-294],[-96,-270],[-114,-265]]]
const HOLM=[[-45,-114],[-183,-31],[-195,-28],[-226,-25],[-248,-31],[-271,-42],[-277,-47],[-282,-58],[-281,-82],[-266,-119],[-257,-130],[-238,-141],[-232,-158],[-223,-168],[-180,-190],[-146,-195],[-141,-189],[-103,-211],[-83,-211],[-61,-201],[-46,-188],[-37,-168],[-35,-148],[-40,-124]]
const EDGE=299,LIP=4,BANKS=RIVER.map(r=>[r,grow(r,LIP)]),INNER=grow(HOLM,-LIP),wet=(x,z)=>RIVER.some(r=>within(r,x,z))&&!within(HOLM,x,z)
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},inside=(r,s,q)=>s>r[0]&&s<r[1]&&q>r[2]&&q<r[3]
const town=townOf(around)
/* Churches of the city: middle of the west end, of the east end, width, height of the walls, of the tower, of the spire's tip, half the tower, colours of walls and spire. */
const CHURCHES=[[[-606,-495],[-545,-485],30,17,48,116,5.5,'#a88577','#5c625f'],[[-98,-406],[-41,-403],24,14,28,50,5,'#b48f80','#7f948a'],[[480,-946],[524,-928],36,16,20,59,8,'#d9c7a0','#7f948a'],[[-435,245],[-373,230],24,15,42,87,5.5,'#a98474','#3f4245'],[[-12,312],[14,288],24,15,44,96,5,'#a68576','#7f948a'],[[-282,870],[-227,870],28,14,24,45,5,'#d8b48c','#7f948a']]
const PARISH=CHURCHES.map(([a,b,w])=>{const f=face(a,b),h=w/2+9;return [f.at(-9,h),f.at(f.long+9,h),f.at(f.long+9,-h),f.at(-9,-h)]})
/** The hill of the old town, highest west of the palace. */
const hill=(s,q)=>QUAY+(.6-QUAY)*(1-soft(s,-10,112))*(q<0?1-soft(-q,20,66):1-soft(q,190,360))*(1-soft(-s,150,260))
export function land(x,z,natural){
  const [s,q]=SQ(x,z)
  if(inside([-60,57,-62,62],s,q))return -10.5
  if(inside([-128,-60,-50,62],s,q))return -.4
  if(inside([57,105.4,-62,62],s,q))return -10.5
  if(inside([-72,72,-79,-61],s,q))return QUAY-1
  if(Math.abs(x)<EDGE&&Math.abs(z)<EDGE){if(wet(x,z))return SEA-2.5;if(BANKS.some(([,w])=>within(w,x,z)))return QUAY-1;if(within(HOLM,x,z))return within(INNER,x,z)?QUAY:QUAY-1;return hill(s,q)}
  if(!town.dry(x,z))return SEA-2.5
  // The measured heights carry the roofs of the town.
  const t=soft(Math.hypot(x,z),450,900);return hill(s,q)+(Math.max(natural-1.5,QUAY)-hill(s,q))*t
}
const RED='#ab907c',BROWN='#a18777',STONE='#b9a888',PALE='#cbbd9f',GRANITE='#a78d80',GREY='#a39a8a',COPPER='#93a398',BRONZE='#4d5a53',DARK='#3c4143',BAR='#d5cdb9',GOLD='#c9a24a'

export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:STONE,roof:COPPER,metal:'#3a4340'}),{rows,ledge,block,arch,loose,pilaster,pillar,balustrade,figure,vase,quoins}=m,n=nordic(k,m,{brick:RED,pale:PALE,copper:COPPER,gold:GOLD}),{person,tree}=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),F=(a,b)=>face(P(...a),P(...b)),R=r=>r.map(p=>P(...p)),span=(c,w,e)=>Array.from({length:c},(_,i)=>e+(i-(c-1)/2)*w)
  const none={n:1,kind:'rect',over:false,sill:false,rim:0,deep:.3},glass={...none,frame:['#d9d2c0',.07]}
  const S=F([-69,62.2],[57.5,62.2]),E=F([57.5,62.2],[57.5,-62]),N=F([57.5,-62],[-69,-62]),W=F([-57.4,-37.3],[-57.4,38.5])
  /* A window in a moulded frame, with a flat hat, a pointed or a round one on small brackets. Gives its opening. */
  const win=(f,u,y,w,h,{hat='flat',ink=STONE,bars=[4,6,BAR],apron=0,kind='rect',o=0}={})=>{
    loose(ink,PLAIN,()=>{
      if(kind==='rect'){for(const s of [-1,1])block(f,u+s*(w/2+.17)-.17,u+s*(w/2+.17)+.17,y-.1,y+h+.3,o+.1,o-.05);block(f,u-w/2-.34,u+w/2+.34,y+h,y+h+.3,o+.1,o-.05)}else arch(f,u,y,y+h-w/2,w/2,.3,o+.1,9)
      block(f,u-w/2-.45,u+w/2+.45,y-.3,y-.08,o+.22,o-.05)
      if(hat){for(const s of [-1,1])block(f,u+s*(w/2+.3)-.14,u+s*(w/2+.3)+.14,y+h+.25,y+h+.75,o+.3,o,o+.12);block(f,u-w/2-.62,u+w/2+.62,y+h+.75,y+h+1,o+.48,o-.05)}
      const a=w/2+.62,b=y+h+1;if(hat==='peak')for(const s of [-1,1])k.beam(n.at(f,u+s*a,b+.05,o+.22),n.at(f,u,b+.75,o+.22),.5,.2);if(hat==='bow'){const p=n.bow(u,b,a*2,.6,6);for(let i=0;i<6;i++)k.beam(n.at(f,...p[i],o+.22),n.at(f,...p[i+1],o+.22),.5,.2)}
      if(apron)for(const s of [-1,1])block(f,u+s*(w/2+.17)-.17,u+s*(w/2+.17)+.17,y-apron,y-.3,o+.16,o)
    })
    return rows(f,[[y,[u],{...glass,w,h,kind,bars}]])
  }
  const light=(f,u,y,w,h)=>{loose(STONE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.12)-.12,u+s*(w/2+.12)+.12,y-.12,y+h+.2,.08);block(f,u-w/2-.24,u+w/2+.24,y+h,y+h+.22,.1);block(f,u-w/2-.3,u+w/2+.3,y-.25,y-.05,.14)});return rows(f,[[y,[u],{...glass,w,h,bars:[2,2,BAR]}]])}
  const pane=(f,u,y,w,h,o=.03)=>loose('#2f363b',PLAIN,()=>n.sheet(f,[[u-w/2,y],[u+w/2,y],[u+w/2,y+h],[u-w/2,y+h]],o))
  /* One axis of the plain red fronts. */
  const axis=(f,u,{low=true,cellar=true}={})=>[...win(f,u,16.9,1.75,3.1),...win(f,u,11,1.75,3.1,{apron:.7}),...low?[...light(f,u,7.3,1.15,1.05),...win(f,u,2.5,1.75,3.1,{apron:.8})]:[],...cellar?light(f,u,.7,1.1,.7):[]]
  const strings=(f,a=0,b=f.long,o=0)=>loose(STONE,PLAIN,()=>{ledge(f,a,b,15.6,.3,o+.12);ledge(f,a,b,9.3,.42,o+.2);ledge(f,a,b,8.9,.25,o+.1);ledge(f,a,b,-.1,.3,o+.14)})
  /* The great cornice with brackets, attic windows below, and the balustrade on top. */
  const crown=(f,us,a=0,b=f.long)=>{
    loose(STONE,PLAIN,()=>{ledge(f,a,b,23.05,.2,.1);ledge(f,a,b,CORNICE,.35,.2);const c=Math.round((b-a)/.95);for(let i=0;i<=c;i++){const u=a+(b-a)*i/c;block(f,u-.16,u+.16,CORNICE+.35,CORNICE+.85,.75,-.1,.35)}ledge(f,a,b,CORNICE+.85,.35,.95)});loose(COPPER,PLAIN,()=>{const p=(u,y,o)=>n.at(f,u,y,o);k.quad(p(a-1.1,25.82,1.1),p(b+1.1,25.82,1.1),p(b,26.5,-.1),p(a,26.5,-.1))})
    for(const u of us)pane(f,u,23.6,.75,.62);balustrade(f,a+.2,b-.2,26.45,{h:2,every:4.9,step:.62,out:-.35,ink:STONE,pier:1.1})
  }
  const redS=[...span(9,5.15,-38),...span(8,5.15,36)].map(u=>u+69),redN=Array.from({length:25},(_,i)=>i).filter(i=>i!==11).map(i=>57.5-(11-i)*5.05),redE=[...span(7,4.75,16.2),...span(7,4.75,E.long-16.2)]

  /* ---- The body with its red fronts ---- */
  const yard=[face(P(...court[1]),P(...court[0])),face(P(...court[2]),P(...court[1])),face(P(...court[3]),P(...court[2])),face(P(...court[0]),P(...court[3]))]
  story(['Royal palace','Königliches Schloss'],['Four wings around a square court. The north wing of 1692 is by Nicodemus Tessin the Younger, who rebuilt the whole palace in the Roman Baroque after the fire of 1697. Carl Hårleman finished it in 1754.','Vier Flügel um einen quadratischen Hof. Den Nordflügel von 1692 schuf Nicodemus Tessin der Jüngere, der nach dem Brand von 1697 das ganze Schloss im römischen Barock neu errichtete. Carl Hårleman vollendete es 1754.'],()=>{
    const open=[...redS.flatMap(u=>axis(S,u)),...redN.flatMap(u=>axis(N,u)),...redE.flatMap(u=>axis(E,u)),...axis(N,57.5,{low:false,cellar:false})]
    // The projecting ends in the west and the rest of the west front.
    const ends=[F([-69,-62],[-69,-37.4]),F([-69,38.6],[-69,62.2])],sides=[F([-69,-37.4],[-57.4,-37.3]),F([-57.4,38.5],[-69,38.6])];for(const f of ends)for(const u of span(4,5.2,f.long/2))open.push(...axis(f,u,{low:f===ends[1],cellar:false}));for(const f of sides)for(const u of [3.4,8.2])open.push(...axis(f,u));for(const u of [4,9,W.long-9,W.long-4])open.push(...axis(W,u))
    // Walls of the court: red ends, and a front of stone with nine arches in east and west.
    const inner=[];yard.forEach((f,i)=>{const long=i%2,c=f.long/2;for(const u of long?[3.6,8.6,13.6,f.long-13.6,f.long-8.6,f.long-3.6]:span(15,5,c)){if(!long&&u===c)continue;inner.push(...axis(f,u,{cellar:false}))}if(!long)inner.push(...win(f,c,16.9,1.75,3.1),...win(f,c,11,1.75,3.1,{hat:'peak'}),...rows(f,[[.05,[c],{...none,w:3.2,h:6.4,kind:'round',back:'door',deep:.7}]]))})
    k.using({ink:RED,kind:PLASTER},()=>k.solid(R(main),-11,23.2,{under:false,openings:open,holes:[R(court)],yard:inner}));k.using({ink:STONE,kind:PLAIN},()=>k.band(R(main),0,1e4,-.9,0,23.1,26.5))
    for(const f of [S,N,E,W,...ends,...sides]){strings(f);quoins(f,0,.3,23,{ink:STONE,w:1.2,h:.8,out:.07});quoins(f,f.long,.3,23,{ink:STONE,w:1.2,h:.8,out:.07})}
    crown(S,[...redS,...span(6,3.7,69)]);crown(N,[...redN,57.5]);crown(E,[...redE,...span(11,5.56,E.long/2)]);crown(W,[4,9,W.long-9,W.long-4]);ends.forEach(f=>crown(f,span(4,5.2,f.long/2)));sides.forEach(f=>crown(f,[3.4,8.2]))
    // Foot of granite where the ground falls away.
    loose(GRANITE,ASHLAR,()=>{for(const f of [N,E]){block(f,0,f.long,-10.6,-.15,.35)}block(S,69,S.long,-7,-.15,.35)})
    for(const f of yard){strings(f);loose(STONE,PLAIN,()=>{ledge(f,0,f.long,22.6,.4,.35);ledge(f,0,f.long,23,.3,.7);for(let u=3;u<f.long-1;u+=5)block(f,u-.9,u+.9,23.3,24.3,-.05,-1)});loose(DARK,IRON,()=>{for(const y of [23.75,24.2])k.beam(n.at(f,0,y,-.4),n.at(f,f.long,y,-.4),.06)})}
    k.using({ink:'#a89c92',kind:PAVING,loose:true},()=>k.lid(R(court),.02));loose('#c9c0b2',PAVING,()=>{for(const [a,b] of [[[-38.5,0],[38.5,0]],[[0,-44],[0,44]],[[-38,-43.5],[38,43.5]],[[-38,43.5],[38,-43.5]]]){const f=F(a,b);k.quad(n.at(f,0,.05,.6),n.at(f,f.long,.05,.6),n.at(f,f.long,.05,-.6),n.at(f,0,.05,-.6))}})
  })
  story(['Roof','Dach'],['The low copper roofs slope inwards, so that from the city only the balustrades show, as on a Roman palace.','Die flachen Kupferdächer neigen sich nach innen, so dass von der Stadt aus nur die Balustraden zu sehen sind, wie bei einem römischen Palast.'],()=>{
    const V=([s,q],y)=>{const [x,z]=P(s,q);return [x,y,z]},o=[[-56.6,61.4],[56.6,61.4],[56.6,-61.2],[-56.6,-61.2]],i=[[-39.6,45],[39.6,45],[39.6,-45],[-39.6,-45]],up=l=>{const [a,b,c]=l,y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.polygon(y>0?l:[...l].reverse())}
    loose(COPPER,PLAIN,()=>{for(let j=0;j<4;j++){const e=(j+1)%4;up([V(o[j],26.4),V(o[e],26.4),V(i[e],23.3),V(i[j],23.3)]);const l=Math.hypot(o[e][0]-o[j][0],o[e][1]-o[j][1]),c=Math.round(l/3);for(let t=0;t<=c;t++){const g=(a,b,y)=>V([a[0]+(b[0]-a[0])*t/c,a[1]+(b[1]-a[1])*t/c],y);k.beam(g(o[j],o[e],26.44),g(i[j],i[e],23.34),.09,.09)}}for(const q of [[-68.2,-56.6,-61.2,-38.2],[-68.2,-56.6,39.4,61.4]])up([V([q[0],q[3]],26.4),V([q[1],q[3]],26.4),V([q[1],q[2]],26.4),V([q[0],q[2]],26.4)])})
    for(const [s,q] of [[-48,20],[-48,-16],[48,24],[48,-20],[-20,54],[18,54],[-24,-53],[26,-53],[-48,-34],[48,40]])loose(PALE,PLAIN,()=>{const [x,z]=P(s,q),g=F([s-1,q],[s+1,q]).frame(1);k.box(g,2.6,1.3,24,28.2);k.box(g,2.9,1.6,28.2,28.5)})
    // The royal flag with three tails.
    const [x,z]=P(0,-53);loose('#e4e0d4',IRON,()=>k.cone(x,z,.14,.06,25,41,8));loose(GOLD,IRON,()=>k.cone(x,z,.25,.1,41,41.6,8));const g=F([0,-53],[6,-53]),t=(a,b,ink,o=0)=>loose(ink,PLAIN,()=>{const l=a.map(([u,y])=>n.at(g,u,y+Math.sin(u*1.2)*.12,o));k.polygon(l);k.polygon([...l].reverse())});for(const [y,e] of [[37,40.6],[38.35,39.25],[37,38.35]])0||y;t([[0,36.8],[4,36.8],[4,40.6],[0,40.6]],0,'#2b5f97');t([[4,36.8],[6.4,37.1],[4,37.9]],0,'#2b5f97');t([[4,38.3],[6.6,38.7],[4,39.1]],0,'#e6bd3c');t([[4,39.5],[6.4,40.3],[4,40.6]],0,'#2b5f97');for(const e of [-.04,.04]){t([[0,38.3],[4,38.3],[4,39.1],[0,39.1]],0,'#e6bd3c',e);t([[1.3,36.8],[2.1,36.8],[2.1,40.6],[1.3,40.6]],0,'#e6bd3c',e)}
  })

  /* A front of dressed stone before the wall, with its own openings. */
  const plate=(f,a,b,y0,y1,open,ink=PALE)=>k.using({ink,kind:PLAIN},()=>k.solid([f.at(a,.4),f.at(b,.4),f.at(b,-.4),f.at(a,-.4)],y0,y1,{under:false,openings:open}))
  const rustic=(f,a,b,y0,y1,clear,o=.4)=>loose(STONE,PLAIN,()=>{for(let y=y0,i=0;y<y1-.2;y+=.72,i++){let u=a;const cuts=clear.filter(([,w,c,d])=>y+.6>c&&y<d).map(([p,w])=>[p-w/2,p+w/2]).sort((p,q)=>p[0]-q[0]);for(const [p,q] of [...cuts,[b,b]]){if(p-u>.15)block(f,u,p,y,y+.6,o+.13,o-.05);u=q}}})
  story(['Garden front','Gartenfront'],['The east front looks over the garden of Logården to the harbour. Its middle has giant Corinthian pilasters above a ground floor of bossed stone.','Die Ostfront blickt über den Garten Logården zum Hafen. Ihre Mitte trägt korinthische Kolossalpilaster über einem Erdgeschoss aus Bossenquadern.'],()=>{
    const f=E,c=f.long/2,a=c-30.9,b=c+30.9,us=span(11,5.56,c),g=f.part(0,f.long,.4),open=us.flatMap((u,i)=>[...win(g,u,16.9,1.75,3.1,{hat:'peak'}),...win(g,u,11,1.75,3.1,{hat:'bow'}),...Math.abs(i-5)<2?rows(g,[[.3,[u],{...glass,w:3,h:6.4,kind:'round',bars:[6,8,DARK]}]]):[...win(g,u,2.4,1.55,3.9,{kind:'round',hat:null}),...light(g,u,.6,1.1,.7)]])
    plate(f,a,b,-6,23,open);rustic(f,a,b,.2,8.6,us.map((u,i)=>[u,Math.abs(i-5)<2?3.8:2.4,Math.abs(i-5)<2?-1:.3,Math.abs(i-5)<2?7:6.6]));loose(STONE,PLAIN,()=>{ledge(g,a,b,9,.5,.3);ledge(g,a,b,22.2,.4,.2);for(const u of us)for(let j=0;j<4;j++)block(g,u-1.2+j*.72,u-.96+j*.72,9.6,10.6,.18)})
    for(let i=0;i<=11;i++){const u=c+(i-5.5)*5.56;pilaster(g,Math.max(a+.8,Math.min(b-.8,u)),9.6,22.2,{w:1.35,out:.28,step:12,ink:PALE})}
    loose(STONE,PLAIN,()=>{for(let u=a+.5;u<b;u+=1.39)block(g,u-.3,u+.3,22.7,24.5,.4,-.1,.15)})
    // Double stair of red granite before the three great arches.
    loose('#97766b',ASHLAR,()=>{block(g,c-9.6,c+9.6,GARDEN-.5,-.15,3.2);for(const s of [-1,1])for(let i=0;i<14;i++){const u=c+s*(9.6+i*.62);block(g,Math.min(u,u+s*.62),Math.max(u,u+s*.62),GARDEN-.5,-.3-i*.36,3.2)}});for(const s of [-1,1])loose(STONE,PLAIN,()=>{const p=n.at(g,c+s*9.6,.85,3),q=n.at(g,c+s*18.3,GARDEN+1,3);k.beam(p,q,.4,.25);for(let t=0;t<=1;t+=.08)k.beam([p[0]+(q[0]-p[0])*t,p[1]-.9+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],.16)});balustrade(g,c-9.5,c+9.5,-.15,{h:1,every:3,step:.45,out:3,ink:STONE,pier:.5})
    loose('#2e2b29',PLAIN,()=>n.sheet(g,[[c-.9,GARDEN],[c+.9,GARDEN],[c+.9,-3],...n.bow(c,-3,1.8,.85,6),[c-.9,-3]],3.24))
  })
  story(['South front','Südfront'],['The south front is a triumphal arch: six giant columns, bronze groups in niches, trophies and an inscription in honour of Charles XII.','Die Südfront ist als Triumphbogen gestaltet: sechs Kolossalsäulen, Bronzegruppen in Nischen, Trophäen und eine Inschrift zu Ehren Karls XII.'],()=>{
    const f=S,c=69,a=c-14.6,b=c+14.6,g=f.part(0,f.long,.4),cols=[-9.9,-6.15,-2.4,2.4,6.15,9.9],mid=[-8.02,-4.27,0,4.27,8.02],open=[...mid.flatMap(u=>win(g,c+u,10,1.7,3,{hat:u?null:'bow'})),...[-12.6,12.6].flatMap(u=>[...win(g,c+u,16.4,1.7,3.1),...win(g,c+u,10,1.7,3,{hat:'flat'}),...win(g,c+u,2,1.7,3.4)]),...rows(g,[[.05,[c],{...none,w:3.3,h:6.8,kind:'round',back:'door',deep:.35}]])]
    plate(f,a,b,-3,24.4,open);quoins(g,a,.8,23,{ink:STONE,w:1.3,h:.8,out:.1});quoins(g,b,.8,23,{ink:STONE,w:1.3,h:.8,out:.1});loose(STONE,PLAIN,()=>{for(const [p,q] of [[a,c-2.1],[c+2.1,b]])block(g,p,q,-2,1.7,1.3);arch(g,c,.1,5.15,1.65,.5,.2,12);ledge(g,a,b,9,.3,.12)})
    for(const u of cols){pillar(g,c+u,.95,.72,1.7,13.8,{step:14,ink:PALE});loose(STONE,PLAIN,()=>{block(g,c+u-1.1,c+u+1.1,13.8,14.9,1.9);block(g,c+u-1.35,c+u+1.35,14.9,15.4,2.3);block(g,c+u-.85,c+u+.85,15.4,17,1.5);block(g,c+u-.5,c+u+.5,17,22.9,.25)});const [x,z]=g.at(c+u,.75);figure(x,17,z,3,{ink:'#8a705c',turn:g.turn});loose('#8a705c',PLAIN,()=>{k.beam(n.at(g,c+u-.8,17.2,.7),n.at(g,c+u+.7,19.4,.7),.35);k.beam(n.at(g,c+u+.8,17.2,.7),n.at(g,c+u-.7,19.4,.7),.35);const [p,q]=g.at(c+u,.3);k.cone(p,q,.3,.6,21.6,22.2,8);k.cone(p,q,.6,.2,22.2,22.9,8)})}
    loose(STONE,PLAIN,()=>{block(g,c-11,c+11,13.8,14.9,.6);block(g,c-11.2,c+11.2,14.9,15.4,1)});for(const u of mid){loose(STONE,PLAIN,()=>block(g,c+u-(u?1.3:1.85),c+u+(u?1.3:1.85),17,22.2,.14));loose(u?PALE:'#c8bb98',PLAIN,()=>block(g,c+u-(u?1.1:1.65),c+u+(u?1.1:1.65),17.25,21.95,.18));if(!u)loose(GOLD,PLAIN,()=>{for(const [y,w] of [[21.3,1.2],[20.6,.9],[19.9,1.3],[19.2,1],[18.5,1.2],[17.9,.8]])block(g,c-w,c+w,y,y+.22,.2)})}
    // Bronze groups in four niches.
    for(const u of [-8.02,-4.27,4.27,8.02]){loose('#8d8068',PLAIN,()=>n.sheet(g,[[c+u-1,3.2],[c+u+1,3.2],[c+u+1,6.4],...n.bow(c+u,6.4,2,.98,8),[c+u-1,6.4]],.02));loose(STONE,PLAIN,()=>{arch(g,c+u,3.2,6.4,1,.25,.12,10);block(g,c+u-.8,c+u+.8,1.7,3.2,1.2)});const [x,z]=g.at(c+u,.65),[p,q]=g.at(c+u+.35,.45);figure(x,3.2,z,2.4,{ink:BRONZE,turn:g.turn+20,arm:true});figure(p,3.4,q,2.7,{ink:BRONZE,turn:g.turn-30})}
    // Arms above the door and figures in niches between the windows.
    const [x,z]=g.at(c,.3);loose(PALE,PLAIN,()=>{k.cone(x,z,.4,.9,7,8.2,9);k.cone(x,z,.9,.35,8.2,9.2,9);for(const s of [-1,1])k.beam(n.at(g,c+s*.7,7.3,.3),n.at(g,c+s*1.5,8.8,.3),.4)})
    for(let i=0;i<redS.length-1;i++){const u=(redS[i]+redS[i+1])/2;if(redS[i+1]-redS[i]>6)continue;loose('#8d6a58',PLAIN,()=>n.sheet(f,[[u-.7,10.7],[u+.7,10.7],[u+.7,13.2],...n.bow(u,13.2,1.4,.68,6),[u-.7,13.2]],.03));loose(STONE,PLAIN,()=>{arch(f,u,10.7,13.2,.7,.2,.1,8);block(f,u-.7,u+.7,10.2,10.7,.5)});const [p,q]=f.at(u,.28);figure(p,10.7,q,2.6,{ink:STONE,turn:f.turn})}
    for(const u of [-7,7]){const [p,q]=S.at(c+u,6);loose('#d9a63f',PLAIN,()=>{const h=S.frame(c+u,6);k.box(h,1.1,1.1,.2,2.6);k.box(h,1.4,1.4,2.6,2.75);k.cone(p,q,.7,.1,2.75,3.3,4)});loose('#2b2724',PLAIN,()=>n.sheet(S.part(0,S.long,6.57),[[c+u-.35,.3],[c+u+.35,.3],[c+u+.35,2.3],[c+u-.35,2.3]],0))}
  })
  story(['West front','Westfront'],['The west front faces the outer court, where the guard changes. Half columns, women as supports and round portraits of kings mark its three storeys.','Die Westfront liegt am Äußeren Burghof, wo die Wache wechselt. Halbsäulen, Frauengestalten als Stützen und runde Bildnisse von Königen gliedern ihre drei Geschosse.'],()=>{
    const f=W,c=f.long/2,p=5.95,a=c-27.4,b=c+27.4,g=f.part(0,f.long,.4),us=span(9,p,c),open=us.flatMap((u,i)=>[...win(g,u,16.4,1.7,3.1,{hat:null}),...win(g,u,10.4,1.7,3.1,{hat:null}),...Math.abs(i-4)<2?rows(g,[[.05,[u],{...none,w:3.3,h:6.2,kind:'round',back:i===4?'dark':'door',deep:.35}]]):win(g,u,2,1.5,3.6,{kind:'round',hat:null})])
    plate(f,a,b,-1,24.4,open);rustic(f,a,b,.3,8.4,us.map((u,i)=>[u,Math.abs(i-4)<2?4.2:3.2,Math.abs(i-4)<2?-1:1.3,Math.abs(i-4)<2?7:6.6]));loose(STONE,PLAIN,()=>{ledge(g,a,b,8.7,.45,.45);ledge(g,a,b,15,.4,.35);ledge(g,a,b,22.6,.4,.2);for(const u of us){arch(g,u,16.2,20.4,1.55,.3,.14,10);block(g,u-1.35,u+1.35,14,14.4,.35);const [x,z]=g.at(u,.12);k.cone(x,z,.5,.5,20.5,20.6,4)}})
    for(const u of us)loose('#8a705c',PLAIN,()=>n.sheet(g,Array.from({length:12},(_,j)=>[u+Math.cos(j*.5236)*.55,20.95+Math.sin(j*.5236)*.6]),.06))
    for(let i=0;i<=9;i++){const u=Math.max(a+.7,Math.min(b-.7,c+(i-4.5)*p));for(const e of i===0||i===9?[0]:[0]){pillar(g,u+e,.15,.62,.4,8.6,{step:.95,ink:STONE});pilaster(g,u+e,15.5,22.4,{w:1,out:.25,step:7,ink:PALE});const [x,z]=g.at(u,.32);loose(STONE,PLAIN,()=>{block(g,u-.5,u+.5,9.2,10.2,.55);k.cone(x,z,.3,.42,10.2,12.4,8);block(g,u-.65,u+.65,14.3,15,.6)});figure(x,11.6,z,2.7,{ink:STONE,turn:g.turn})}}
    loose(STONE,PLAIN,()=>block(g,c-3.4,c+3.4,8.2,8.6,2));for(const s of [-1,1])pillar(g,c+s*2.7,1.4,.45,.1,8.2,{step:.95,ink:STONE});balustrade(g,c-3.3,c+3.3,8.6,{h:.95,every:3,step:.4,out:1.8,ink:STONE})
  })
  story(['Court fronts','Hoffronten'],['Nine arches stand below pilasters on the east and west sides of the inner court.','Neun Bögen stehen an der Ost- und Westseite des Inneren Burghofs unter Pilastern.'],()=>{
    for(const f of [yard[1],yard[3]]){const c=f.long/2,p=5.75,a=c-26.8,b=c+26.8,g=f.part(0,f.long,.4),us=span(9,p,c),open=us.flatMap(u=>[...win(g,u,16.9,1.75,3.1,{hat:null}),...win(g,u,10.6,1.75,3.6,{hat:'bow'}),...rows(g,[[.05,[u],{...glass,w:3.4,h:6.8,kind:'round',bars:[6,8,DARK]}]])])
      plate(f,a,b,-.5,22.9,open);rustic(f,a,b,.2,8.6,us.map(u=>[u,4.4,-1,7.6]));loose(STONE,PLAIN,()=>{ledge(g,a,b,9,.5,.3);for(const u of us)block(g,u-.35,u+.35,6.6,8.2,.3)});for(let i=0;i<=9;i++)pilaster(g,Math.max(a+.8,Math.min(b-.8,c+(i-4.5)*p)),9.6,22.5,{w:1.3,out:.26,step:13,ink:PALE})}
  })
  /* ---- North ---- */
  const lion=(x,y,z,turn,s)=>{
    const t=turn/57.2958,fx=Math.sin(t),fz=-Math.cos(t),p=(a,b,h)=>[x+(fx*a-fz*b)*s,y+h*s,z+(fz*a+fx*b)*s],limb=(q,e=9)=>k.sweep(q.map(([a,b,h,r,v=r],i)=>{const u=q[Math.max(0,i-1)],w=q[Math.min(q.length-1,i+1)],d=[w[0]-u[0],w[2]-u[2]],l=Math.hypot(...d)||1,cx=-d[1]/l,ch=d[0]/l;return Array.from({length:e},(_,j)=>{const g=j/e*6.2832;return p(a+Math.sin(g)*v*cx,b+Math.cos(g)*r,h+Math.sin(g)*v*ch)})}))
    loose(BRONZE,PLAIN,()=>{limb([[-1.05,0,1.05,.12],[-.95,0,1.08,.26,.3],[-.6,0,1.12,.3,.32],[-.1,0,1.15,.29,.3],[.35,0,1.25,.36,.4],[.6,0,1.35,.25,.3]],11);limb([[.25,0,1.4,.3,.3],[.5,0,1.62,.42,.46],[.72,0,1.78,.42,.48],[.88,0,1.82,.32,.38],[.98,0,1.82,.18,.24]],11);limb([[.9,0,1.8,.2,.22],[1.12,0,1.72,.17,.17],[1.25,0,1.66,.1,.12]],8)
      for(const b of [-1,1]){limb([[-.8,b*.16,1.05,.2,.26],[-.72,b*.2,.65,.13],[-.95,b*.2,.38,.08],[-.88,b*.2,.1,.08],[-.7,b*.2,.05,.1,.06]],7)}limb([[.4,.2,1.15,.16,.2],[.42,.2,.6,.1],[.4,.2,.1,.09],[.56,.2,.05,.11,.06]],7);limb([[.45,-.2,1.2,.16,.2],[.7,-.22,.9,.11],[1,-.22,.86,.1],[1.12,-.22,.8,.11,.07]],7);limb([[-1.02,0,1.1,.06],[-1.3,0,.95,.05],[-1.42,0,.6,.05],[-1.3,0,.25,.05],[-1.15,0,.15,.1]],6)
      const [bx,,bz]=p(1,-.22,0);for(let i=0;i<6;i++){const r=e=>.38*s*Math.sin(e*Math.PI/6),h=e=>y+.38*s*(1-Math.cos(e*Math.PI/6));k.cone(bx,bz,r(i),r(i+1),h(i),h(i+1),12,{under:false,over:false})}})
  }
  story(['North front and Lejonbacken','Nordfront und Lejonbacken'],['Two ramps climb to the north portal. The Lejonbacken slope of the 1830s has its name from the bronze lions beside it.','Zwei Rampen steigen zum Nordportal hinauf. Der Lejonbacken aus den 1830er Jahren hat seinen Namen von den Bronzelöwen an seiner Seite.'],()=>{
    const f=N,c=57.5,pairs=[-3.3,-2.2,2.2,3.3];loose('#8d8069',PLAIN,()=>block(f,c-4.2,c+4.2,-.1,8.9,.25));loose('#2d2a27',PLAIN,()=>n.sheet(f,[[c-1.4,.1],[c+1.4,.1],[c+1.4,5],...n.bow(c,5,2.8,1.38,8),[c-1.4,5]],.3));loose(STONE,PLAIN,()=>{arch(f,c,.1,5,1.4,.4,.45,10);block(f,c-4.4,c+4.4,7.8,8.8,2.2);for(const s of [-1,1])block(f,c+s*2.75-1.2,c+s*2.75+1.2,-.1,.9,2.1)});for(const u of pairs)pillar(f,c+u,1.45,.42,.9,7.8,{step:8,ink:PALE});balustrade(f,c-4.3,c+4.3,8.8,{h:1,every:2.9,step:.4,out:2,ink:STONE})
    for(const s of [-1,1]){const [x,z]=f.at(c+s*1.7,.7);figure(x,14.8,z,2.6,{ink:BRONZE,turn:f.turn-s*40,arm:true})}loose(BRONZE,PLAIN,()=>{const [x,z]=f.at(c,.6);k.cone(x,z,.5,1,14.8,16,9);k.cone(x,z,1,.3,16,17.2,9)})
    // Terrace and ramps: a wall in front, the way falls from its middle to both ends.
    const T=F([67.5,-78],[-66.4,-78]),mid=67,way=u=>Math.min(-.15,-.15-(Math.abs(u-mid)-13)*.158),l=T.long,slab=(u0,u1,o0,o1,ink,kind)=>loose(ink,kind,()=>{const q=(u,o)=>n.at(T,u,way(u),o);k.quad(q(u0,o0),q(u1,o0),q(u1,o1),q(u0,o1))})
    for(let i=0;i<44;i++){const u=l*i/44,v=l*(i+1)/44;slab(u,v,0,-16,'#8f8a84',PAVING);loose(GREY,ASHLAR,()=>{const y0=QUAY-1;k.quad(n.at(T,u,y0,0),n.at(T,v,y0,0),n.at(T,v,way(v),0),n.at(T,u,way(u),0))});loose(PALE,PLAIN,()=>{k.beam(n.at(T,u,way(u)+.95,-.25),n.at(T,v,way(v)+.95,-.25),.42,.22);k.beam(n.at(T,u,way(u)+.08,-.25),n.at(T,v,way(v)+.08,-.25),.5,.22);for(let j=0;j<5;j++){const w=u+(v-u)*(j+.5)/5;k.beam(n.at(T,w,way(w)+.1,-.25),n.at(T,w,way(w)+.9,-.25),.17)}if(i%3===0)k.beam(n.at(T,u,way(u),-.25),n.at(T,u,way(u)+1.1,-.25),.6)})}
    loose(GREY,ASHLAR,()=>{for(const u of [0,l]){const a=n.at(T,u,QUAY-1,0),b=n.at(T,u,QUAY-1,-16),t=way(u);const q=[a,b,[b[0],t,b[2]],[a[0],t,a[2]]];k.quad(...q);k.quad(...q.reverse())}})
    // The arched middle with its two passages.
    k.using({ink:GREY,kind:ASHLAR},()=>k.solid([T.at(mid-13,2.4),T.at(mid+13,2.4),T.at(mid+13,-.5),T.at(mid-13,-.5)],QUAY-1,-.12,{under:false,openings:rows(T.part(0,l,2.4),[[QUAY,[mid-6.5,mid,mid+6.5],{...none,w:4,h:6,kind:'round',back:'dark',deep:1.6,rim:.35}]])}));balustrade(T,mid-13,mid+13,-.12,{h:1,every:4.3,step:.5,out:2.1,ink:PALE,pier:.6})
    for(const s of [-1,1]){const u=mid+s*(l/2-4),g=T.frame(u,2);loose(GREY,ASHLAR,()=>{k.box(g,4.6,2.6,QUAY-.3,-5);k.box(g,5,3,-5,-4.6)});const [x,z]=T.at(u,2);lion(x,-4.6,z,T.turn+90*s,1.6)}
    for(const u of [mid-24,mid-11,mid+11,mid+24]){const [x,z]=T.at(u,-1.2),y=way(u);loose(DARK,IRON,()=>{k.cone(x,z,.3,.12,y,y+.8,8);k.cone(x,z,.1,.07,y+.8,y+3.6,8);k.cone(x,z,.16,.32,y+3.6,y+4.3,6);k.cone(x,z,.36,.05,y+4.3,y+4.7,6)})}
  })
  /* ---- Lower wings ---- */
  story(['Lower wings','Niedrigere Flügel'],['Three lower wings reach out from the corners. In the east they enclose the garden and end above grottoes with fountains.','Drei niedrigere Flügel gehen von den Ecken aus. Im Osten umfassen sie den Garten und enden über Grotten mit Brunnen.'],()=>{
    WINGS.forEach((r,j)=>{
      const f=[F(r[0],r[1]),F(r[1],r[2]),F(r[2],r[3]),F(r[3],r[0])],open=[],used=j===2?[0,2,3]:[0,1,2]
      for(const i of used){const g=f[i],end=i===1||i===3,us=end?span(3,5.3,g.long/2):span(Math.round(g.long/4.7),4.7,g.long/2);for(const u of us)open.push(...win(g,u,3.7,1.65,3.4,{apron:1.3}),...light(g,u,9.4,1.2,1.1))
        loose(STONE,PLAIN,()=>{ledge(g,0,g.long,.8,.5,.22);ledge(g,0,g.long,11.7,.3,.15);ledge(g,0,g.long,12.2,.4,.6);block(g,0,g.long,12.6,13.3,-.02,-.8);for(let u=.6;u<g.long;u+=4.7)block(g,u-.5,u+.5,13.3,WING,-.05,-.8);block(g,g.long-1.1,g.long-.1,13.3,WING,-.05,-.8)});loose(DARK,IRON,()=>{for(const y of [13.75,14.15])k.beam(n.at(g,.3,y,-.4),n.at(g,g.long-.3,y,-.4),.06)})
        quoins(g,0,1.3,11.6,{ink:STONE,w:1.1,h:.75,out:.07});quoins(g,g.long,1.3,11.6,{ink:STONE,w:1.1,h:.75,out:.07});if(end)for(const u of [g.long/2-2.65,g.long/2+2.65])loose(STONE,PLAIN,()=>block(g,u-.6,u+.6,1.3,11.7,.16))
        loose(GRANITE,ASHLAR,()=>block(g,0,g.long,-11,.8,.28));if(!end&&(j===0&&i===2||j===1&&i===0)){for(const u of us)loose('#2c2a28',PLAIN,()=>n.sheet(g,[[u-1,GARDEN],[u+1,GARDEN],[u+1,-2.6],...n.bow(u,-2.6,2,.95,6),[u-1,-2.6]],.32));loose(STONE,PLAIN,()=>us.forEach(u=>arch(g,u,GARDEN,-2.6,1,.25,.36,8)))}else if(!end)for(const u of us)for(const v of [-1.8,-4.4])pane(g,u,v,.9,.7,.3)
        if(end&&j<2){const c=g.long/2;loose('#8d5b4c',PLAIN,()=>block(g,c-3.2,c+3.2,-3,.2,.36));loose(GOLD,PLAIN,()=>{for(let i=0;i<5;i++)block(g,c-2.4+i%2*.4,c+2.4-i%2*.4,-2.5+i*.52,-2.36+i*.52,.4)});loose(BRONZE,PLAIN,()=>{for(const s of [-1,1]){const [x,z]=g.at(c+s*5.4,.35);k.cone(x,z,.5,.5,-2,-.8,10);k.cone(x,z,.5,.15,-.8,-.3,10)}});loose('#2b2a2a',PLAIN,()=>n.sheet(g,[[c-2.2,-9.6],[c+2.2,-9.6],[c+2.2,-6.8],...n.bow(c,-6.8,4.4,1.7,8),[c-2.2,-6.8]],.34))
          loose('#857a6d',RUBBLE,()=>{for(let i=0;i<34;i++){const a=Math.PI*i/33,e=k.roll()*.9,[x,z]=g.at(c+Math.cos(a)*(3.6+e+(a<.5||a>2.6?2:0)),.5+k.roll()*.7),y=-9.4+Math.sin(a)*(3.9+e*.7);k.cone(x,z,.35,.8,y-.5,y,7);k.cone(x,z,.8,.25,y,y+.6,7)}});loose('#a39a8c',PLAIN,()=>block(g,c-3,c+3,-9.6,-8.8,2.4));loose('#c9dde2',PLAIN,()=>{for(const u of [-.7,-.2,.3,.8])k.beam(n.at(g,c+u,-6.4,.7),n.at(g,c+u*1.2,-8.8,1.1),.16)})}}
      k.using({ink:BROWN,kind:PLASTER},()=>k.solid(R(r),-11,12.6,{under:false,openings:open}));loose(COPPER,PLAIN,()=>k.lid(R(r),13.2))
    })
  })
  story(['Logården','Logården'],['The garden in the east lies on a terrace above the harbour street, between clipped trees and bronze figures.','Der Garten im Osten liegt auf einer Terrasse über der Hafenstraße, zwischen geschnittenen Bäumen und Bronzefiguren.'],()=>{
    const f=F([105.4,45],[105.4,-43]),L=f.long,c=44.6;loose(GREY,ASHLAR,()=>{block(f,0,L,QUAY-1.5,GARDEN,.5,-1);k.box(f.frame(c,2.2),30,3.4,QUAY-1,GARDEN);for(const s of [-1,1])for(let i=0;i<12;i++)k.box(f.frame(c+s*(15+i*.75+.375),2.2),.76,3.4,QUAY-1,GARDEN-.34*(i+1))});balustrade(f,0,c-15,GARDEN,{h:1.05,every:4.2,step:.5,out:.1,ink:PALE,pier:.55});balustrade(f,c+15,L,GARDEN,{h:1.05,every:4.2,step:.5,out:.1,ink:PALE,pier:.55});balustrade(f,c-14.8,c+14.8,GARDEN,{h:1.05,every:4.2,step:.5,out:3.6,ink:PALE,pier:.55})
    k.using({ink:'#b3a68f',kind:PAVING,loose:true},()=>k.lid(R([[57.5,45],[105.4,45],[105.4,-43],[57.5,-43]]),GARDEN+.02));k.using({ink:'#7c8f4a',kind:EARTH,loose:true},()=>{for(const [a,b] of [[22,38],[4,18],[-18,-4],[-38,-22]])k.lid(R([[68,b],[94,b],[94,a],[68,a]]),GARDEN+.06)})
    for(let i=0;i<14;i++){const q=41-i*6.1;if(Math.abs(q-1)<4)continue;for(const s of [63.5,100]){const [x,z]=P(s,q);loose('#5b4a38',PLAIN,()=>k.cone(x,z,.16,.13,GARDEN,GARDEN+1,6));loose('#3f5a30',LEAVES,()=>{k.cone(x,z,.8,1.45,GARDEN+.8,GARDEN+1.6,9);k.cone(x,z,1.45,.9,GARDEN+1.6,GARDEN+3.6,9);k.cone(x,z,.9,.1,GARDEN+3.6,GARDEN+4.8,9)})}}
    for(const [s,q] of [[96,30],[96,11],[96,-9],[96,-30]]){const [x,z]=P(s,q);loose(GREY,ASHLAR,()=>k.box(F([s-1,q],[s+1,q]).frame(1),1.6,1.6,GARDEN,GARDEN+1.6));figure(x,GARDEN+1.6,z,2.3,{ink:BRONZE,turn:120,arm:true})}
    for(let i=0;i<12;i++){const [x,z]=f.at(4+i*7.2,.1);if(Math.abs(4+i*7.2-c)>16)vase(x,GARDEN+1.2,z,.9,{ink:PALE,fill:'#5f7a3c'})}
  })
  /* ---- Outer court ---- */
  story(['Outer court and guard wings','Äußerer Burghof und Wachflügel'],['Two curved wings close the outer court in the west. The royal guard changes here.','Zwei gebogene Flügel schließen den Äußeren Burghof im Westen. Hier wechselt die königliche Wache.'],()=>{
    k.using({ink:'#a59a8e',kind:PAVING,loose:true},()=>k.lid(R([[-57.5,-37.5],[-57.5,38.5],[-76.5,38.5],[-91,33.4],[-103.6,27.4],[-113.4,15.3],[-119,-2],[-113,-14],[-101,-26],[-90,-31],[-76.8,-34]]),.06))
    for(const [inner,outer] of [[[[-114.6,-6.9],[-111.7,-14.5],[-107.6,-20.3],[-104.9,-23.1],[-101.5,-25.6],[-97.6,-27.8],[-93.7,-29.2],[-85,-30.3],[-76.8,-30.4]],[[-76.8,-38.6],[-91.3,-38.4],[-99.9,-36.2],[-106.8,-32.6],[-113,-27.3],[-119.4,-17.9],[-122.8,-9.3]]],[[[-76.4,34.2],[-83.4,34.6],[-91.3,33.4],[-96.8,31.5],[-103.6,27.4],[-108.8,22.4],[-113.4,15.3],[-115.1,10.6]],[[-123.4,13.4],[-119.6,22.1],[-112.2,31.6],[-105.2,37],[-95.9,41.1],[-85.9,42.6],[-76.4,42.6]]]]){
      // New corners along the curve: wide bays with arches between narrow ones with doors.
      const d=inner.slice(1).map((p,i)=>Math.hypot(p[0]-inner[i][0],p[1]-inner[i][1])),l=d.reduce((a,b)=>a+b),c=Math.floor(l/7.2),e=l/(c*7.2+2.6),cut=[0];for(let i=0;i<c;i++)cut.push(cut.at(-1)+2.6*e,cut.at(-1)+7.2*e);cut.push(l)
      const at=t=>{let i=0;while(i<d.length-1&&t>d[i])t-=d[i++];t=Math.min(1,t/d[i]);return [inner[i][0]+(inner[i+1][0]-inner[i][0])*t,inner[i][1]+(inner[i+1][1]-inner[i][1])*t]},ps=cut.map(at),open=[],fs=ps.slice(1).map((p,i)=>F(ps[i],p))
      fs.forEach((f,i)=>{const u=f.long/2;if(i%2){open.push(...rows(f,[[.1,[u],{...none,w:3.1,h:5.4,kind:'round',back:'dark',deep:1.2}]]));loose(STONE,PLAIN,()=>{arch(f,u,.1,3.95,1.55,.45,.12,10);block(f,u-.3,u+.3,5.3,6.4,.35)});loose(PALE,PLAIN,()=>n.sheet(f,[[u-1.5,3.6],[u+1.5,3.6],...n.bow(u,3.95,3,1.48,8)],-.25));loose(DARK,PLAIN,()=>n.sheet(f,Array.from({length:10},(_,j)=>[u+Math.cos(j*.628)*.4,4.4+Math.sin(j*.628)*.4]),-.2))}else{open.push(...rows(f,[[.1,[u],{...none,w:1.2,h:2.9,back:'door',deep:.6}]]));loose('#b0633f',PLAIN,()=>n.sheet(f,[[u-.8,4],[u+.8,4],[u+.8,5.4],[u-.8,5.4]],.04));loose(STONE,PLAIN,()=>{block(f,u-.95,u+.95,3.8,4,.12);block(f,u-.95,u+.95,5.4,5.6,.12)})}
        loose(STONE,PLAIN,()=>{ledge(f,0,f.long,6.5,.35,.25);ledge(f,0,f.long,7.3,.4,.6);const q=Math.max(2,Math.round(f.long/.7));for(let j=0;j<q;j++)block(f,(j+.3)*f.long/q,(j+.7)*f.long/q,6.85,7.3,.4)});i%2?balustrade(f,0,f.long,7.7,{h:1.5,every:9,step:.4,out:-.3,ink:PALE,pier:.7}):loose(PALE,PLAIN,()=>block(f,0,f.long,7.7,9.3,-.05,-.6))
        pillar(f,.05,.35,.42,.1,6.5,{step:.8,ink:STONE})})
      k.using({ink:PALE,kind:PLAIN},()=>k.solid(R([...ps,...outer]),-3,7.7,{under:false,openings:open}));loose(COPPER,PLAIN,()=>k.lid(R([...ps,...outer]),7.75))
    }
    for(const [s,q,t] of [[-66,-22,-60],[-72,-24,-55],[-78,-25,-50],[-84,-25,-45]]){const [x,z]=P(s,q);n.gun(x,z,t+31+180,.08,{wood:'#6d6a6e',barrel:'#8d4a35'})}
    // The chain of posts before the guard.
    loose(DARK,IRON,()=>{for(let i=0;i<16;i++){const [x,z]=P(-90+i*2,-20);k.cone(x,z,.05,.05,.06,1.1,5)}})
  })
  /* ---- City church, quays, bridges, town ---- */
  story(['Storkyrkan','Storkyrkan'],['The old cathedral of the city stands beside the palace.','Die alte Domkirche der Stadt steht neben dem Schloss.'],()=>{
    const f=F([-150,74],[-99,87]),g=face(f.at(f.long,38),f.at(0,38)),l=f.long,y=0,own=span(5,9,l/2),h=face(f.at(0),f.at(l)),a=[f.at(0),f.at(l),f.at(l,-35),f.at(0,-35)];void g;void h
    const south=F([-150,74],[-99,87]),north=face(a[2],a[3]),east=face(a[1],a[2]),west=face(a[3],a[0]),open=[south,north].flatMap(e=>rows(e,[[5,own,{...none,w:2.2,h:7,kind:'round',deep:.5,rim:.3,bars:[4,7,BAR]}]]).concat(rows(east,[[5,[8,17.5,27],{...none,w:2.4,h:8,kind:'round',deep:.5,rim:.3,bars:[4,7,BAR]}]])))
    k.using({ink:'#d5a884',kind:PLASTER},()=>k.solid(a,y-9,15,{under:false,openings:open}));for(const e of [south,north,east])loose(PALE,PLAIN,()=>{ledge(e,0,e.long,14.4,.5,.4);for(let u=.6;u<e.long;u+=(e.long-1.2)/(e===east?3:5)-.001)block(e,u-.5,u+.5,0,14.4,.18)})
    k.using({ink:'#4c4f55',kind:PLAIN},()=>k.roof(f.frame(l/2,-17.5),l,35,15,13,{over:.4,hip:12}))
    const c=west.at(17.5,2),t=f.frame(-2,-17.5),q=5.2,s=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>f.at(-2+u*q,-17.5+v*q)),fs=s.map((p,i)=>face(p,s[(i+1)%4]));void c;void t
    k.using({ink:'#cf9f82',kind:PLASTER},()=>k.solid(s,-9,42,{under:false,openings:fs.flatMap(e=>rows(e,[[30,[3.4,7],{...none,w:1.3,h:4,kind:'round',back:'dark',deep:.8,rim:.2}],[18,[e.long/2],{...none,w:1.3,h:3.4,kind:'round',back:'dark',deep:.6,rim:.2}]]))}));const [x,z]=f.at(-2,-17.5)
    for(const e of fs)loose(PALE,PLAIN,()=>{for(const v of [12,24,36,41.6])ledge(e,0,e.long,v,.5,.4);for(const u of [.6,e.long-.6])block(e,u-.6,u+.6,0,41.6,.2);const w=e.long/2;for(const o of [-1,1])k.beam(n.at(e,w+o*4.4,34.6,.25),n.at(e,w,36.6,.25),.5,.35);k.polygon(Array.from({length:14},(_,i)=>n.at(e,w+Math.cos(i*.4488)*1.6,39+Math.sin(i*.4488)*1.6,.12)))})
    for(const e of fs)loose('#26282a',PLAIN,()=>{n.sheet(e,Array.from({length:14},(_,i)=>[e.long/2+Math.cos(i*.4488)*1.35,39+Math.sin(i*.4488)*1.35]),.16)});for(const e of fs)loose(GOLD,PLAIN,()=>{k.beam(n.at(e,e.long/2,39,.22),n.at(e,e.long/2,40,.22),.12);k.beam(n.at(e,e.long/2,39,.22),n.at(e,e.long/2+.6,38.7,.22),.12)})
    n.turned(x,z,[[6.4,42],[5.6,43.2],[3.6,44.6],[3.4,45]],{n:8,turn:22.5});for(let i=0;i<8;i++){const b=(i*45+22.5)/57.2958,p=o=>[x+Math.sin(b)*o,z-Math.cos(b)*o],[u,v]=p(2.8);loose(COPPER,PLAIN,()=>k.beam([u,45,v],[u,51,v],.7))}n.turned(x,z,[[2,45],[2,50.6]],{n:8,ink:'#3f5850',turn:22.5});n.turned(x,z,[[3.5,50.6],[3.6,51.2],[2.6,52.4],[1.6,53],[1.4,55.6],[1.8,56],[1,57.2],[.3,58.4]],{n:8,turn:22.5});n.vane(x,z,58.2,4.5)
  })
  story(['Quays and bridges','Kais und Brücken'],['The island of the old town lies where Lake Mälaren flows into the Baltic. The bridge Norrbro leads from the palace over the island of the parliament to the north.','Die Altstadtinsel liegt, wo der Mälaren in die Ostsee mündet. Die Norrbro führt vom Schloss über die Insel des Reichstags nach Norden.'],()=>{
    n.quays(BANKS,{sea:SEA,top:QUAY+.07,edge:EDGE,ink:'#a29a8f',kind:PAVING});n.quays([[HOLM,grow(HOLM,-LIP)]],{sea:SEA,top:QUAY+.07,edge:EDGE,ink:'#a29a8f',kind:PAVING})
    n.vaulted([-52.5,-86],[-63,-105.5],19,3,QUAY+.15,.5,{sea:SEA,ink:'#a59a88'});n.vaulted([-133,-200],[-162,-249],17,3,QUAY+.15,.6,{sea:SEA,ink:'#a59a88'})
    // The modern street bridge in the north-east: a flat deck on piers.
    const f=face([70,-150],[88,-296]),l=f.long;loose('#8c8a84',PLAIN,()=>{k.solid([f.at(0,15),f.at(l,15),f.at(l,-15),f.at(0,-15)],QUAY-.7,QUAY+.2);for(let u=18;u<l-6;u+=22)k.solid([f.at(u-1,13),f.at(u+1,13),f.at(u+1,-13),f.at(u-1,-13)],SEA-2,QUAY-.7,{under:false})});loose('#6f6d6a',PAVING,()=>k.quad(n.at(f,0,QUAY+.24,11),n.at(f,l,QUAY+.24,11),n.at(f,l,QUAY+.24,-11),n.at(f,0,QUAY+.24,-11)));loose('#5b6061',IRON,()=>{for(const o of [-14.7,14.7])for(const h of [.6,1.1])k.beam(n.at(f,0,QUAY+.2+h,o),n.at(f,l,QUAY+.2+h,o),.09)})
  })
  story(['Churches of the city','Kirchen der Stadt'],['The spires of the German church, of Riddarholmen and of Klara rise over the roofs.','Die Türme der Deutschen Kirche, der Riddarholmskirche und der Klarakirche ragen über die Dächer.'],()=>{
    for(const [a,b,w,h,t,tip,r,ink,top] of CHURCHES){
      const f=face(a,b),l=f.long,y=ground(...f.at(l/2)),ring=[f.at(r,w/2),f.at(l,w/2),f.at(l,-w/2),f.at(r,-w/2)];k.using({ink,kind:PLASTER},()=>k.solid(ring,y-6,y+h,{under:false}));k.using({ink:'#4c4f55',kind:PLAIN},()=>k.roof(f.frame((l+r)/2,0),l-r,w,y+h,w*.42,{over:.4,hip:w*.35}))
      for(const g of [face(ring[0],ring[1]),face(ring[2],ring[3])]){const c=Math.max(3,Math.round(g.long/9));for(let i=0;i<c;i++){const u=(i+.5)*g.long/c;loose('#2f363b',PLAIN,()=>n.sheet(g,[[u-1.1,y+4],[u+1.1,y+4],[u+1.1,y+h-4],...n.bow(u,y+h-4,2.2,1.05,6),[u-1.1,y+h-4]],.05))}}
      const q=[f.at(-r,r),f.at(r,r),f.at(r,-r),f.at(-r,-r)],[x,z]=f.at(0),e=tip-t;k.using({ink,kind:PLASTER},()=>k.solid(q,y-6,y+t,{under:false}));q.forEach((p,i)=>{const g=face(p,q[(i+1)%4]);loose('#2a2c2d',PLAIN,()=>{for(const u of [r-1.6,r+1.6])n.sheet(g,[[u-.8,y+t-9],[u+.8,y+t-9],[u+.8,y+t-4],...n.bow(u,y+t-4,1.6,.75,5),[u-.8,y+t-4]],.05)});loose(PALE,PLAIN,()=>ledge(g,0,2*r,y+t-.5,.5,.3))})
      n.turned(x,z,[[r*1.25,y+t],[r*.8,y+t+e*.12],[r*.62,y+t+e*.3],[.12,y+tip]],{n:8,ink:top,turn:22.5+f.turn})
    }
  })
  // Paving on the slopes around the palace.
  const pave=(s0,s1,q0,q1,ink)=>loose(ink,PAVING,()=>{const c=Math.round((s1-s0)/7),d=Math.round((q1-q0)/7),at=(i,j)=>{const [x,z]=P(s0+(s1-s0)*i/c,q0+(q1-q0)*j/d);return [x,Math.max(ground(x,z),QUAY)+.05,z]};for(let i=0;i<c;i++)for(let j=0;j<d;j++){const l=[at(i,j+1),at(i+1,j+1),at(i+1,j),at(i,j)];if(!l.some(p=>wet(p[0],p[2])))k.quad(...l)}})
  pave(-68,152,62.6,100,'#9d938a');pave(106.2,158,-62,62.6,'#938c86');pave(-66,150,-97,-78.4,'#938c86');pave(68,150,-78.4,-62,'#938c86');pave(-104,-66,-82,-62.4,'#938c86');pave(-126,-60,-42,62.4,'#a59a8e')
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a'];for(let i=0;i<34;i++){const [s,q,y]=i<12?[-34+k.roll()*68,-38+k.roll()*76,.03]:i<20?[-100+k.roll()*38,-14+k.roll()*36,.08]:i<28?[-30+k.roll()*60,70+k.roll()*16]:[66+k.roll()*30,-38+k.roll()*76,GARDEN+.05],[x,z]=P(s,q);person(x,z,k.roll()*360,{coat:coats[i%5],y})}
  const church=R([[-164,28],[-80,40],[-90,96],[-164,84]])
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:SEA,clear:(x,z)=>{const [s,q]=SQ(x,z);return inside([-124,107,-80,63],s,q)||within(church,x,z)||PARISH.some(r=>within(r,x,z))||Math.abs(x)<EDGE&&Math.abs(z)<EDGE&&wet(x,z)||ground(x,z)<SEA+.6},tree})
}

export const castle={
  id:'stockholm',name:['Stockholm Palace','Stockholmer Schloss'],place:['Sweden','Schweden'],spot:[18.0717,59.3268],zero:12.5,dem:'stockholm',usual:2025,seed:71,reach:240,sea:{y:SEA,ink:'#33505c'},
  soil:{uGrass:'#728a45',uDry:'#8b9254',uSoil:'#827a5c',uRock:'#7c7c58',uTree:'#4a6030'},sun:[140,38],air:['#86acd2','#dbe4e6'],haze:.00014,fade:[600,1050],fields:0,farthest:700,
  stages:[[2025,['Today','Heute'],['The palace of Tessin and Hårleman on the edge of the old town.','Das Schloss von Tessin und Hårleman am Rand der Altstadt.']]],
  home:[[14,4,-6],82,20,230],cover:[[14,6,-4],78,16,215],mini:{view:[[0,4,0],78,30,290],foot:-10},
  sights:[
    [['Garden front','Gartenfront'],[70,8,-37],59,7,125],[['Triumphal arch','Triumphbogen'],[30,12,50],149,4,46],[['Outer court','Äußerer Burghof'],[-60,8,28],240,20,78],[['Inner court','Innerer Burghof'],[0,8,0],240,34,72],
    [['North front and lions','Nordfront und Löwen'],[-36,2,-60],330,10,120],[['Grotto and wing','Grotte und Flügel'],[116,-1,-9],85,5,46],[['Palace and old town','Schloss und Altstadt'],[-10,0,30],30,32,430]
  ],
  cuts:[],
  story:[
    ['A castle built for Birger Jarl in the 13th century guarded the passage between the Baltic and Lake Mälaren. Gustav Vasa enlarged it and Johan III turned it into a palace of the Renaissance. In 1697 it burnt down, while Nicodemus Tessin the Younger was already rebuilding its north wing.','Eine Burg, die im 13. Jahrhundert für Birger Jarl entstand, bewachte den Durchgang zwischen Ostsee und Mälaren. Gustav Wasa erweiterte sie, und Johann III. machte daraus ein Renaissanceschloss. 1697 brannte sie ab, als Nicodemus Tessin der Jüngere bereits ihren Nordflügel erneuerte.'],
    ['Tessin planned a new palace in the style of the Roman Baroque. The wars of Charles XII halted much of the work between 1709 and 1727, and Carl Hårleman completed it in 1754. In the 1830s the ramps of Lejonbacken were laid out before the north front. A restoration from 1898 to 1902 changed the golden yellow walls to today’s dark brown. It is the official residence of the Swedish king.','Tessin entwarf ein neues Schloss im Stil des römischen Barock. Die Kriege Karls XII. hielten zwischen 1709 und 1727 große Teile der Arbeit auf, Carl Hårleman vollendete es 1754. In den 1830er Jahren entstanden die Rampen des Lejonbacken vor der Nordfront. Eine Restaurierung von 1898 bis 1902 änderte das Goldgelb der Mauern in das heutige Dunkelbraun. Das Schloss ist die offizielle Residenz des schwedischen Königs.']
  ],
  themes:[],
  sources:[['lex.dk: Stockholms slott','https://lex.dk/Stockholms_slott'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Palace, courts, wings, guard wings and shores follow the outlines in OpenStreetMap. Heights were read by scale from photographs of the east front and the inner court, and windows, columns and figures drawn after photographs of all four fronts. Expected error of the heights: about one to two metres. The north and south sides of the inner court, the north-western wing and the sides of the projecting ends are filled in after the rest, and the slope of the streets, the church Storkyrkan, the bridges and the ramps are simplified. The houses of the town stand on their real outlines, their heights are partly recorded and partly estimated, and their windows and colours are only a likeness.','Schloss, Höfe, Flügel, Wachflügel und Ufer folgen den Umrissen in OpenStreetMap. Die Höhen sind nach Maßstab aus Fotografien der Ostfront und des Inneren Burghofs abgelesen, Fenster, Säulen und Figuren nach Fotografien aller vier Fronten gezeichnet. Erwarteter Fehler der Höhen: etwa ein bis zwei Meter. Nord- und Südseite des Inneren Burghofs, der nordwestliche Flügel und die Seiten der vorspringenden Enden sind nach dem Übrigen ergänzt, das Gefälle der Straßen, die Storkyrkan, die Brücken und die Rampen sind vereinfacht. Die Häuser der Stadt stehen auf ihren wirklichen Umrissen, ihre Höhen sind teils verzeichnet, teils geschätzt, ihre Fenster und Farben nur sinngemäß.'],
  land,build
}
