import {ARCADE,INSULA,LATTICE,PLAIN,SLABS,TILES,WINDOWS,back,box,disc,drum,gable,hip,house,put,side} from './cityModel.js'

// The ordinary houses of ancient Rome: blocks of flats (insulae), low houses around an atrium and a garden (domus), houses with
// shops (tabernae), and workshops with a yard. None of them is a real house of the city: their kinds, storeys and shares follow
// Ostia, Pompeii and the lists of the fourth century (see docs/history-of-the-world.md).
// style: 'huts', 'republic' (low, walls of clay between timber), 'early' (the same, higher) and 'roman' (brick, after the fire of 64).
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255)
const plaster=['#e0cda8','#d9bf96','#e8dcc0','#cfa983','#dcc6a0','#e4d2b2','#c99a78'].map(hex),brick=['#b98260','#ad7657','#c08e6b','#a9704f','#b57f63'].map(hex),roofs=['#ad7154','#a0674d','#b88263','#94604a','#b37c5d','#a5755b'].map(hex)
const [dado,trim,timber,yard,garden,white,cloth0,cloth1,cloth2,cloth3,clay,leaf,dark,stone]=['#8f4335','#d8c8a4','#6d4a30','#c9b88f','#7f9457','#e9dfc9','#b5533c','#d8c08a','#7d8f6a','#c98a4b','#b9774f','#5f7a42','#2f2620','#cbbd9a'].map(hex),cloths=[cloth0,cloth1,cloth2,cloth3]
const nothing={quad(){},tri(){},round(){}}
const of=(list,v)=>list[Math.floor(v)%list.length]

// The four corners of a rectangle at a height, anticlockwise.
const four=(f,[a0,a1,b0,b1],y)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(([a,b])=>put(f,a,b,y))
const smaller=([a0,a1,b0,b1],d)=>[a0+d,a1-d,b0+d,b1-d]
// Walls around a rectangle, outside or (turned) around a yard. floor: height of a storey, y: where the ground floor begins.
function walls(m,f,r,low,y,top,ink,{floor=3.4,skin=INSULA,seed=0,turned=false,bay=3.2,only}={}){
  const p=four(f,r,low),q=four(f,r,top)
  for(let i=0;i<4;i++){
    if(only&&!only.includes(i))continue
    const j=(i+1)%4,long=i%2?r[3]-r[2]:r[1]-r[0],[s,e]=turned?[i,j]:[j,i]
    m.quad(p[s],p[e],q[e],q[s],ink,skin,Math.max(1,Math.round(long/bay)),(top-low)/floor,(low-y)/floor,seed)
  }
}
// The roof between two rectangles, the inner one higher (falling outwards) or lower (falling into the yard).
function slopes(m,f,outer,inner,y0,y1,roof){
  const o=four(f,outer,y0),n=four(f,inner,y1)
  for(let i=0;i<4;i++){const j=(i+1)%4,long=i%2?outer[3]-outer[2]:outer[1]-outer[0],d=i%2?Math.abs(outer[1]-inner[1]):Math.abs(outer[3]-inner[3]);m.quad(o[j],o[i],n[i],n[j],roof,TILES,long,Math.hypot(d,y1-y0))}
}
// Four wings around a yard under a roof with its ridge in the middle.
function wings(m,f,r,hole,low,y,h,ink,roof,{over=.6,rise=1.6,...look}={}){
  const mid=r.map((v,i)=>(v+hole[i])/2)
  walls(m,f,r,low,y,y+h,ink,look);walls(m,f,hole,y,y,y+h,ink,{...look,skin:look.inner??look.skin,turned:true})
  slopes(m,f,smaller(r,-over),mid,y+h-.12,y+h+rise,roof);slopes(m,f,mid,smaller(hole,over),y+h+rise,y+h-.12,roof)
}
const floorOf=(m,f,[a0,a1,b0,b1],y,ink,kind=PLAIN,size=1.6)=>m.quad(put(f,a0,b1,y),put(f,a1,b1,y),put(f,a1,b0,y),put(f,a0,b0,y),ink,kind,(a1-a0)/size,(b1-b0)/size)

/* What is seen only from close by. All take the edges as list e; g looks with growing b to the street. */
// Beams between fields of clay, the cheap way to build that burned so well.
function beams(e,f,r,y,floor,h){
  const [a0,a1,b0,b1]=r,o=.1,n=Math.max(1,Math.round(h/floor))
  for(let i=1;i<=n;i++)box(e,f,a0-o,a1+o,b0-o,b1+o,y+floor*i-.2,y+floor*i,timber,null)
  const posts=(g,l,w,at)=>{const k=Math.max(2,Math.round(l/3.2));for(let i=0;i<=k;i++){const a=at-l/2+l*i/k;for(const s of [1,-1])box(e,s>0?g:back(g),(s>0?a:-a)-.1,(s>0?a:-a)+.1,w,w+o,y+floor,y+h,timber,null)}}
  if(Math.abs(a0+a1)<.01&&Math.abs(b0+b1)<.01&&n>1){posts(f,a1-a0,b1,0);posts(side(f),b1-b0,a1,0)}
}
// Bands of stone above each storey.
const bands=(e,f,[a0,a1,b0,b1],y,floor,h)=>{for(let q=floor;q<h-.5;q+=floor)box(e,f,a0-.09,a1+.09,b0-.09,b1+.09,y+q-.1,y+q+.12,trim,null)}
// A gallery on brackets along the first floor.
function gallery(e,g,a0,a1,b,y,wood){
  const d=1.25,ink=wood?timber:trim
  box(e,g,a0,a1,b,b+d,y-.12,y+.06,ink);box(e,g,a0,a1,b+d-.07,b+d,y+.85,y+.95,ink);box(e,g,a0,a0+.07,b,b+d,y+.85,y+.95,ink);box(e,g,a1-.07,a1,b,b+d,y+.85,y+.95,ink)
  const n=Math.max(2,Math.round((a1-a0)/1.7))
  for(let i=0;i<=n;i++){const a=a0+.06+(a1-a0-.12)*i/n;box(e,g,a-.05,a+.05,b+d-.08,b+d,y,y+.9,ink);box(e,g,a-.1,a+.1,b,b+d*.8,y-.42,y-.12,ink)}
}
// Pillars that carry a walk before the shops.
function porch(e,g,a0,a1,b,y,h,ink){
  const d=2.6,n=Math.max(2,Math.round((a1-a0)/3.2))
  for(let i=0;i<=n;i++){const a=a0+.3+(a1-a0-.6)*i/n;box(e,g,a-.3,a+.3,b+d-.6,b+d,y-1,y+h,ink,null);box(e,g,a-.38,a+.38,b+d-.68,b+d+.08,y+h-.25,y+h,trim)}
  box(e,g,a0,a1,b,b+d,y+h,y+h+.45,trim,stone);box(e,g,a0,a1,b+d-.12,b+d,y+h+.45,y+h+1.25,ink)
}
// Two half columns and a small gable around the door to the flats.
function door(e,g,a,b,y){
  box(e,g,a-.75,a+.75,b,b+.06,y,y+2.5,timber);for(const s of [-1,1]){box(e,g,a+s*1.05-.2,a+s*1.05+.2,b,b+.3,y,y+2.7,dado);box(e,g,a+s*1.05-.27,a+s*1.05+.27,b,b+.36,y+2.7,y+2.9,trim)}
  box(e,g,a-1.4,a+1.4,b,b+.38,y+2.9,y+3.15,trim);const p=(s,u)=>put(g,a+s,b+.36,y+u);e.tri(p(1.4,3.15),p(-1.4,3.15),p(0,3.85),dado)
}
// Cloth over a shop, a counter in its door and jars beside it.
function shop(e,g,a,b,y,v){
  const q=y+2.75,ink=of(cloths,v*53),c=[put(g,a-1.6,b+1.7,q-.7),put(g,a+1.6,b+1.7,q-.7),put(g,a+1.6,b+.05,q),put(g,a-1.6,b+.05,q)]
  e.quad(...c,ink);e.quad(...c.reverse(),ink)
  for(const s of [-1,1])box(e,g,a+s*1.5-.03,a+s*1.5+.03,b+1.6,b+1.66,y-.3,q-.68,timber)
  box(e,g,a-1.2,a+.3,b+.1,b+.7,y-.3,y+.95,v<.5?dado:stone,stone)
  for(let i=0;i<3;i++){const [x,,z]=put(g,a+1+i*.42,b+.45,0);drum(e,x,z,.1,.18,y-.2,y+.45,clay,6);drum(e,x,z,.18,.06,y+.45,y+.8,clay,6)}
}
function details(e,g,r,y,h,floor,v,old,ink){
  const [a0,a1,,b1]=r,long=a1-a0,n=Math.floor(long/6.4)
  if(old)beams(e,g,r,y,floor,h);else bands(e,g,r,y,floor,h)
  const roofed=!old&&v>.62&&long>17&&h>8
  if(roofed)porch(e,g,a0,a1,b1,y,floor-.35,ink);else if(h>7.5&&v<.55)gallery(e,g,a0+long*.08,a1-long*(v<.25?.45:.08),b1,y+floor,old)
  if(h>8&&long>11)door(e,g,a0+long/2,b1,y)
  if(!roofed)for(let i=0;i<=n;i++)if((v*41+i*.37)%1>.52&&Math.abs(a0+3+i*6.4-(a0+a1)/2)>2.6&&a0+3+i*6.4<a1-1.6)shop(e,g,a0+3+i*6.4,b1,y,(v*7+i*.31)%1)
}

/* The kinds of houses */
function domus(m,e,g,low,y,v,roof,near){
  // Shops on both sides of the door, the hall with its open roof above a basin, and the garden between columns behind it.
  const {l,w}=g,a=l/2,b=w/2,cut=b-w*.46,ink=of(plaster,v*97),h=v<.4?7.2:5.6,seed=Math.floor(v*50)*7,hall=[-a,a,cut,b],hole=[-l*.1,l*.1,cut+w*.17,b-w*.18],court=[-a,a,-b,cut],open=[-a+Math.min(5.5,l*.2),a-Math.min(5.5,l*.2),-b+Math.min(4,w*.14),cut-3.2]
  if(!near){
    walls(m,g,hall,low,y,y+h,ink,{seed});walls(m,g,court,low,y,y+4.6,ink,{skin:PLAIN,only:[0,1,3]})
    const top=smaller(hall,w*.2);slopes(m,g,hall,top,y+h,y+h+1.7,roof);floorOf(m,g,top,y+h+1.7,roof,TILES,1);slopes(m,g,court,open,y+4.6,y+3.6,roof);floorOf(m,g,open,y+3.5,garden);return
  }
  wings(m,g,hall,hole,low,y,h,ink,roof,{seed,skin:PLAIN,inner:WINDOWS,rise:1.5,over:.5});walls(m,g,smaller(hall,-.04),low,y,y+h-.2,ink,{seed,only:[2]})
  floorOf(m,g,hole,y+.12,white,SLABS,1.4);const pond=smaller(hole,Math.min(1.8,w*.05));box(m,g,...pond,y,y+.3,white,'water')
  walls(m,g,court,low,y,y+4.5,ink,{skin:PLAIN,only:[0,1,3]});slopes(m,g,smaller(court,-.4),smaller(court,1),y+4.4,y+5.2,roof);slopes(m,g,smaller(court,1),open,y+5.2,y+3.7,roof)
  walls(m,g,smaller(open,-2.6),y,y,y+4.2,dado,{skin:PLAIN,turned:true});floorOf(m,g,smaller(open,-2.6),y+.12,white,SLABS,1.4);floorOf(m,g,open,y+.2,garden)
  if(near<2)return
  const [a0,a1,b0,b1]=open,n=Math.max(2,Math.round((a1-a0)/2.7)),k=Math.max(1,Math.round((b1-b0)/2.7)),post=(p,q)=>{const [x,,z]=put(g,p,q,0);drum(m,x,z,.2,.2,y,y+1.3,dado,6);drum(m,x,z,.19,.16,y+1.3,y+3.6,white,6)}
  for(let i=0;i<=n;i++)for(const q of [b0,b1])post(a0+(a1-a0)*i/n,q);for(let i=1;i<k;i++)for(const p of [a0,a1])post(p,b0+(b1-b0)*i/k)
  if(!e)return
  // The garden: a long pool, low hedges and small trees.
  box(e,g,a0*.35,a1*.35,(b0+b1)/2-.9,(b0+b1)/2+.9,y,y+.45,white,'water')
  for(const s of [-1,1]){box(e,g,a0+1,a1-1,s>0?b1-1.8:b0+1.2,s>0?b1-1.2:b0+1.8,y+.1,y+.7,leaf);for(let i=0;i<3;i++){const [x,,z]=put(g,a0+(a1-a0)*(.2+.3*i),(b0+b1)/2+s*(b1-b0)*.24,0);drum(e,x,z,.9,.15,y+.7,y+2.6,leaf,6);drum(e,x,z,.1,.1,y,y+.8,timber,4)}}
  box(e,g,-a-.06,a+.06,cut,b+.06,y-.2,y+1.2,dado,null);box(e,g,-a-.08,a+.08,-b-.08,b+.08,low,y-.2,stone,null);box(e,g,-1.5,1.5,b,b+.3,y,y+4.1,white);box(e,g,-1.05,1.05,b+.3,b+.36,y,y+3.4,timber);box(e,g,-1.8,1.8,b,b+.5,y+4.1,y+4.4,trim)
  for(const s of [-1,1])if(l>22)shop(e,g,s*l*.3,b,y,(v*13+s*.2+1)%1)
}
function insula(m,e,g,low,y,h,v,shape,roof,near,old){
  const {l,w}=g,r=[-l/2,l/2,-w/2,w/2],floors=Math.max(2,Math.round(h/3.4)),floor=h/floors,ink=!old&&v*7%1<.5?of(brick,v*31):of(plaster,v*97),seed=Math.floor(v*50)*7,d=Math.min(8,w*.32)
  const hole=smaller(r,d)
  if(!near){walls(m,g,r,low,y,y+h,ink,{floor,seed});const mid=smaller(r,d*.7);slopes(m,g,r,mid,y+h,y+h+1.6,roof);slopes(m,g,mid,hole,y+h+1.6,y+h,roof);floorOf(m,g,hole,y+h*.45,dark);return}
  wings(m,g,r,hole,low,y,h,ink,roof,{floor,seed,inner:shape<.3?ARCADE:WINDOWS})
  floorOf(m,g,hole,y+.12,yard,SLABS,1.8)
  if(near>1){
    // A well in the yard and a stair to the first floor.
    const [x,,z]=put(g,(hole[0]+hole[1])/2,(hole[2]+hole[3])/2,0);drum(m,x,z,.8,.8,y,y+.9,stone,8);disc(m,x,z,.6,y+.88,dark,8)
    for(let i=0;i<5;i++)box(m,g,hole[0]+.8+i*.8,hole[0]+1.6+i*.8,hole[2],hole[2]+1.1,y,y+floor*(i+1)/5,stone)
    // Some have a terrace with a trellis on the roof.
    if(v>.7){box(m,g,-l*.16,l*.16,w/2-d+.4,w/2-.7,y+h-.1,y+h+2.1,ink,stone);if(e)for(let i=0;i<4;i++)for(const s of [0,1])box(e,g,-l*.14+i*l*.093-.06,-l*.14+i*l*.093+.06,s?w/2-1.1:w/2-d+.9,s?w/2-1:w/2-d+1,y+h+2,y+h+4.2,timber)}
  }
  if(e){details(e,g,r,y,h,floor,v,old,ink);box(e,g,-l/2-.5,l/2+.5,-w/2-.5,w/2+.5,y+h-.34,y+h-.14,timber,null);details(e,back(g),[-l/2,l/2,-w/2,w/2],y,floor*1.9,floor,(v+.45)%1,old,ink)}
}
function tenement(m,e,g,low,y,h,v,shape,roof,near,old){
  const {l,w}=g,floors=Math.max(1,Math.round(h/3.4)),floor=h/floors,ink=!old&&v*7%1<.42?of(brick,v*31):of(plaster,v*97),seed=Math.floor(v*50)*7,rise=w*.2
  const cover=(r,top,up,round)=>{const o=smaller(r,near?-.55:0);round?hip(m,g,...o,top-.1,up,roof):gable(m,g,...o,top-.1,up,roof,ink);if(e)box(e,g,...smaller(r,-.45),top-.36,top-.12,timber,null)}
  const r=[-l/2,l/2,-w/2,w/2]
  if(near&&l>14&&shape<.5&&floors>1){
    // Built in two steps, one part a storey or two lower.
    const cut=(shape<.25?1:-1)*l*.12,big=cut>0?[-l/2,cut,-w/2,w/2]:[cut,l/2,-w/2,w/2],small=cut>0?[cut,l/2,-w*.46,w*.46]:[-l/2,cut,-w*.46,w*.46],low_=floor*Math.max(1,floors-1-Math.floor(v*2))
    walls(m,g,big,low,y,y+h,ink,{floor,seed});cover(big,y+h,rise,v>.6);walls(m,g,small,low,y,y+low_,ink,{floor,seed:seed+3});cover(small,y+low_,rise*.85)
    if(e){details(e,g,big,y,h,floor,v,old,ink);bands(e,g,small,y,floor,low_)}
    return
  }
  walls(m,g,r,low,y,y+h,ink,{floor,seed});cover(r,y+h,rise,near&&shape>.8)
  if(e)details(e,g,r,y,h,floor,v,old,ink)
}
function workshop(m,e,g,low,y,v,roof,near){
  // A hall with wide openings and a walled yard with a shed, an oven and store jars sunk in the ground.
  const {l,w}=g,a=l/2,b=w/2,cut=-a+l*.55,h=4.6+v*1.6,ink=of(brick,v*31),hall=[-a,cut,-b,b]
  walls(m,g,hall,low,y,y+h,ink,{skin:LATTICE,floor:h,bay:4.2});gable(m,g,-a-.4,cut+.4,-b-.4,b+.4,y+h-.1,w*.2,roof,ink)
  if(!near){box(m,g,cut,a,-b,b,low,y+2.4,ink,yard);return}
  for(const r of [[cut,a,-b,-b+.4],[cut,a,b-.4,b],[a-.4,a,-b,b]])box(m,g,...r,low,y+2.5,ink,stone)
  floorOf(m,g,[cut,a,-b,b],y+.1,yard)
  m.quad(put(g,cut,-b+w*.36,y+2.6),put(g,a-.3,-b+w*.36,y+2.6),put(g,a-.3,-b,y+3.6),put(g,cut,-b,y+3.6),roof,TILES,l*.45,w*.36)
  if(near<2)return
  const [x,,z]=put(g,a-2.6,b-2.8,0);drum(m,x,z,1.5,1.3,y,y+1.5,clay,9);drum(m,x,z,1.3,.35,y+1.5,y+2.6,clay,9);drum(m,x,z,.35,.3,y+2.6,y+3.3,dark,6)
  if(!e)return
  for(let i=0;i<8;i++){const [p,,q]=put(g,cut+1.4+i%4*1.2,b*.05+(i>3?1.2:0),0);drum(e,p,q,.35,.5,y,y+.55,clay,7);drum(e,p,q,.5,.32,y+.55,y+.8,clay,7)}
  for(let i=0;i<3;i++)box(e,g,cut+.6,cut+3.4,-b+1+i*.5,-b+1.4+i*.5,y,y+1-i*.3,timber);shop(e,g,-a+l*.25,b,y,v)
}

/** Draws one house into m, or with `edges` only what is seen from close by. near: 0 from afar, 1 on phones, 2 with everything. */
export function romanHouse(m,h,ground,style,near=2,edges){
  if(style==='huts')return house(m,h,ground,style,near,edges)
  if(edges)m=nothing
  const {x,z,ux,uz,l,w,tint:v,shape,to}=h,f={x,z,ux,uz,l,w},at=four(f,[-l/2,l/2,-w/2,w/2],0).map(([a,,b])=>ground(a,b)),y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1
  const g=(to??(v*17%1<.5?1:-1))>0?f:back(f),roof=of(roofs,v*61),old=style!=='roman'
  // The rich lived in houses of their own, most of them before the city grew dense.
  if(w>17&&shape<(style==='republic'?.72:old?.42:.2))domus(m,edges,g,low,y,v,roof,near)
  else if(w>16&&h.h>6.5)insula(m,edges,g,low,y,h.h,v,shape,roof,near,old)
  else if(w>9.5&&w<17&&shape>.9)workshop(m,edges,g,low,y,v,roof,near)
  // Narrow houses stay lower than wide ones.
  else tenement(m,edges,g,low,y,Math.min(h.h,w*1.35),v,shape,roof,near,old)
}

const wool=['#e6dcc6','#d9ccb0','#ece4d2','#c4b08c','#9c7a58','#8c4a3a','#6f7f86','#b98a52','#7a6a55'].map(hex),skin=hex('#a8744f'),hair=hex('#3c2c22')
/** A man in tunic and toga or a woman in a long dress, about 1.6 metres high. */
export function roman(m,x,y,z,look){
  const h=1.52+look*.22,ink=of(wool,look*97),over=of(wool,look*53),t=look*40,ux=Math.cos(t),uz=Math.sin(t),long=look*13%1<.5
  drum(m,x,z,long?.25:.2,.15,y+(long?0:h*.24),y+h*.58,ink,6);if(!long)for(const s of [-1,1])drum(m,x+s*.09*ux,z+s*.09*uz,.055,.07,y,y+h*.26,skin,4)
  drum(m,x,z,.16,.2,y+h*.56,y+h*.78,over,6);drum(m,x,z,.2,.07,y+h*.78,y+h*.85,over,6);drum(m,x,z,.08,.1,y+h*.85,y+h*.93,skin,5);drum(m,x,z,.105,.05,y+h*.93,y+h,hair,5)
  // Arms, one of them bent.
  for(const s of [-1,1])drum(m,x+s*.21*ux,z+s*.21*uz,.045,.06,y+h*.44,y+h*.78,s>0?over:skin,4)
}
