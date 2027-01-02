import {box,drum,limb,put,back,side,inside,frame,person,random} from './cityModel.js'

// Small things that fill the streets and roofs of the cities in 3D near the view, for src/cityView.js: carts, carriages and cars, markets,
// columns with posters, benches, and on the houses awnings, signs, gutters, ridges, hatches and attic windows. All of it is invented.
const hex=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255),list=text=>text.split(' ').map(hex),pick=(l,v)=>l[Math.floor(v*97)%l.length]
const WOOD=hex('#6a4c34'),DARK=hex('#2c2723'),PALE=hex('#b59467'),IRON=hex('#33363a'),GLASS=hex('#3c4a52'),WHITE=hex('#e6dfce'),SACK=hex('#b9a47c'),HAY=hex('#a8935c'),ZINC=hex('#85898a')
const cloths=list('#a8442f #2f6a53 #b8965a #35587c #8a3340 #7a7f52 #b5683a'),horses=list('#4b3423 #6e4a2d #2c241f #8a6b4a #a59a8b'),coats=list('#23262b #3a1f1c #1f3329 #2a2f45'),cars=list('#23262b #59241e #24405a #6d6a60 #2f4a39'),today=list('#c9cbcc #2a2d31 #7c8287 #8c2a24 #2f4f78 #e4e4df'),fruit=list('#b5472f #c98a2b #7f9a45 #d6b84a #6f3f5a')
const moved=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return {...f,x,z}}
/** The year the houses are drawn in: no awnings in the Middle Ages. Set by src/cityView.js. */
export const when={year:1900}

/* On the houses, all in the list for what is only seen from close up. */
/** roof: {top, rise, ink, wall, over} of a gabled roof along l; without ridge:false also its ridge. */
export function roofDetail(m,f,l,w,y,{top,rise,ink,wall,over=.3,luck=.5,ridge=true,hatch=true,gutter=true}){
  const p=(g,a,b,q)=>put(g,a,b,q),cap=ink.map?ink.map(v=>v*.86):ink
  if(ridge){
    const t=top+rise;for(const s of [1,-1])m.quad(p(f,-s*l/2,s*.24,t-.12),p(f,s*l/2,s*.24,t-.12),p(f,s*l/2,0,t+.13),p(f,-s*l/2,0,t+.13),cap)
    // One or two small windows in each gable; neighbours hide those of closed rows.
    if(rise>2.2&&w>4.5)for(const e of [1,-1]){
      const g=side(e>0?back(f):f),b=l/2+.04,rows=rise>4.6&&w>7?[[.14,w*.2],[.14,-w*.2],[.5,0]]:[[.2,0]]
      for(const [q,a] of rows){const v=top+rise*q;m.quad(p(g,a-.5,b,v-.08),p(g,a+.5,b,v-.08),p(g,a+.5,b,v+1.18),p(g,a-.5,b,v+1.18),WHITE);m.quad(p(g,a-.38,b+.02,v),p(g,a+.38,b+.02,v),p(g,a+.38,b+.02,v+1.08),p(g,a-.38,b+.02,v+1.08),GLASS);m.quad(p(g,a-.04,b+.03,v),p(g,a+.04,b+.03,v),p(g,a+.04,b+.03,v+1.08),p(g,a-.04,b+.03,v+1.08),WHITE)}
    }
    // Hatches in the slope, for light and for the sweep.
    if(hatch&&w>6)for(const s of [1,-1]){const g=s>0?f:back(f),a=(luck*(s>0?7:11)%1-.5)*l*.7,at=(u,t)=>p(g,a+u,w/2*(1-t)+.02,top+rise*t+.1);m.quad(at(-.42,.5),at(.42,.5),at(.42,.5+1.1/Math.hypot(w/2,rise)),at(-.42,.5+1.1/Math.hypot(w/2,rise)),ZINC);m.quad(p(g,a-.3,w/2*.49+.03,top+rise*.51+.13),p(g,a+.3,w/2*.49+.03,top+rise*.51+.13),p(g,a+.3,w/2*(.49-.7/Math.hypot(w/2,rise))+.03,top+rise*(.51+.7/Math.hypot(w/2,rise))+.13),p(g,a-.3,w/2*(.49-.7/Math.hypot(w/2,rise))+.03,top+rise*(.51+.7/Math.hypot(w/2,rise))+.13),GLASS)}
  }
  if(gutter&&when.year>1800)for(const g of [f,back(f)]){
    const b=w/2+over;box(m,g,-l/2,l/2,b-.02,b+.14,top-.12,top+.02,ZINC)
    const a=-l/2+.16;box(m,g,a-.05,a+.05,w/2,w/2+.1,y,top-.05,ZINC,null)
  }
}
/** Awnings over some shops and a sign on an arm. storey: the height of the ground floor, bay: the width of a window. */
export function shopFront(m,f,l,w,y,storey,bay,luck){
  if(when.year<1780)return
  const n=Math.max(1,Math.round(l/bay)),d=l/n,cloth=pick(cloths,luck*3%1)
  for(const g of [f,back(f)]){
    for(let i=0;i<n;i++){
      const v=(luck*57+i*.37)%1;if(when.year<1840||v>.34)continue
      const a=-l/2+d*(i+.5),top=y+storey*.84,low=top-.75,b=w/2+.06,parts=6
      for(let k=0;k<parts;k++){const u0=a-d*.46+d*.92*k/parts,u1=a-d*.46+d*.92*(k+1)/parts,ink=k%2?WHITE:cloth;m.quad(put(g,u0,b+1.35,low),put(g,u1,b+1.35,low),put(g,u1,b,top),put(g,u0,b,top),ink);m.quad(put(g,u0,b+1.35,low-.22),put(g,u1,b+1.35,low-.22),put(g,u1,b+1.35,low),put(g,u0,b+1.35,low),ink);m.quad(put(g,u1,b+1.3,low-.04),put(g,u0,b+1.3,low-.04),put(g,u0,b,top-.06),put(g,u1,b,top-.06),DARK)}
    }
    if(luck*23%1<.5){const a=(luck*41%1-.5)*l*.8,q=y+storey*.98;box(m,g,a-.03,a+.03,w/2,w/2+1.1,q,q+.06,IRON);const s=pick(cloths,luck*9%1);box(m,g,a-.04,a+.04,w/2+.35,w/2+1.05,q-.75,q-.08,s)}
  }
}

/* In the streets. */
const wheel=(m,f,a,b,y,r)=>{
  // Eight spokes and a rim that is seen from both sides.
  const at=(t,q,o)=>put(f,a+Math.cos(t)*q,b+o,y+r+Math.sin(t)*q)
  for(let i=0;i<8;i++){const t=i*Math.PI/4,u=t+Math.PI/4;for(const s of [.05,-.05]){const c=[at(t,r*.82,s),at(t,r,s),at(u,r,s),at(u,r*.82,s)];m.quad(...(s>0?c:c.reverse()),DARK);const k=[at(t-.07,r*.1,s),at(t-.05,r*.84,s),at(t+.05,r*.84,s),at(t+.07,r*.1,s)];m.quad(...(s>0?k:k.reverse()),WOOD)}}
}
export function horse(m,f,y,luck,ox){
  const ink=pick(horses,luck),p=(a,b,q)=>put(f,a,b,y+q)
  limb(m,p(-.75,0,1.28),p(.62,0,1.3),.34,.32,ink,7);limb(m,p(.62,0,1.3),p(.72,0,1.28),.32,.16,ink,7);limb(m,p(-.75,0,1.28),p(-.9,0,1.2),.34,.14,ink,7)
  for(const [a,b,s] of [[.52,.17,.12],[.5,-.17,-.06],[-.66,.18,-.12],[-.7,-.18,.1]]){limb(m,p(a,b,1.1),p(a+s,b,.6),.12,.075,ink,5);limb(m,p(a+s,b,.6),p(a+s*.6,b,0),.07,.06,ink,5)}
  if(ox){limb(m,p(.66,0,1.35),p(1.12,0,1.4),.24,.17,ink,6);limb(m,p(1.1,0,1.45),p(1.42,0,1.15),.17,.1,ink,6);for(const b of [-1,1])limb(m,p(1.14,b*.1,1.55),p(1.24,b*.38,1.78),.04,.015,WHITE,4)}
  else{limb(m,p(.6,0,1.4),p(1,0,1.98),.24,.14,ink,6);limb(m,p(.96,0,2.02),p(1.4,0,1.72),.13,.08,ink,6);limb(m,p(.5,0,1.66),p(.92,0,2.1),.05,.04,DARK,4);limb(m,p(-.95,0,1.35),p(-1.15,0,.62),.07,.03,DARK,4)}
}
function cart(m,f,y,luck,ox){
  const load=Math.floor(luck*31)%5,p=(a,b,q)=>put(f,a,b,y+q)
  box(m,f,-1.9,1.5,-.8,.8,y+.78,y+.92,WOOD);for(const b of [-.8,.74])box(m,f,-1.9,1.5,b,b+.06,y+.92,y+1.32,PALE)
  for(const a of [-1.15,.85])for(const b of [-.98,.98])wheel(m,f,a,b,y,a<0?.56:.46)
  for(const b of [-.45,.45])limb(m,p(1.5,b,.85),p(4,b,1.05),.045,.035,WOOD,4)
  if(load===0)for(const a of [-1.3,-.45,.4]){const [x,,z]=p(a,0,0);drum(m,x,z,.34,.42,y+.92,y+1.4,PALE,8);drum(m,x,z,.42,.34,y+1.4,y+1.88,PALE,8)}
  else if(load===1){box(m,f,-2,1.5,-1,1,y+1.2,y+1.9,HAY);box(m,f,-1.7,1.2,-.7,.7,y+1.9,y+2.35,HAY)}
  else if(load===2)for(let i=0;i<5;i++)limb(m,p(-1.6+i*.6,-.5,1.12),p(-1.5+i*.6,.5,1.14),.24,.24,SACK,6)
  else if(load===3)box(m,f,-1.8,1.4,-.72,.72,y+.92,y+1.24,DARK)
  else for(let i=0;i<4;i++)box(m,f,-1.75+i*.8,-1.1+i*.8,-.5,.5,y+.92,y+1.5,i%2?PALE:WOOD)
  horse(m,moved(f,3.1,0),y,luck*7%1,ox);const [x,,z]=p(3.6,1.2,0);person(m,x,y,z,luck,ox?'':'northern')
}
function carriage(m,f,y,luck){
  const ink=pick(coats,luck),p=(a,b,q)=>put(f,a,b,y+q)
  for(const a of [-1.2,1.15])for(const b of [-.78,.78])wheel(m,f,a,b,y,a<0?.58:.46)
  box(m,f,-1.05,.55,-.68,.68,y+.75,y+1.5,ink);box(m,f,-1.2,.7,-.72,.72,y+1.5,y+2.2,ink,DARK);box(m,f,-1.28,.78,-.78,.78,y+2.2,y+2.3,DARK)
  for(const g of [f,back(f)]){const s=g===f?1:-1,q=(a,v)=>put(g,a*s,.735,y+v);const c=[q(-.75*1,1.56),q(.3,1.56),q(.3,2.08),q(-.75,2.08)];m.quad(...(s>0?c:[c[1],c[0],c[3],c[2]]),GLASS)}
  box(m,f,.8,1.35,-.5,.5,y+1.15,y+1.5,DARK);const [x,,z]=p(1.05,0,0);person(m,x,y+1.05,z,luck*.4,'northern');limb(m,p(1.3,0,.75),p(3.9,0,.95),.05,.04,WOOD,4)
  for(const b of luck<.5?[-.45,.45]:[0])horse(m,moved(f,2.9,b),y,luck*7%1)
}
function car(m,f,y,luck){
  const now=when.year>1950,ink=pick(now?today:cars,luck),r=now?.33:.38
  for(const a of [-1.3,1.3])for(const b of [-.74,.74]){const c=moved(f,a,b);limb(m,put(c,0,-.1,y+r),put(c,0,.1,y+r),r,r,DARK,10)}
  if(now){
    box(m,f,-2.15,2.15,-.86,.86,y+.32,y+.84,ink);const p=(a,b,q)=>put(f,a,b,y+q),t=1.44
    for(const s of [1,-1])m.quad(p(-s*(s>0?1.9:1.15),s*.8,.84),p(s*(s>0?1.15:1.9),s*.8,.84),p(s*(s>0?.45:1.4),s*.62,t),p(-s*(s>0?1.4:.45),s*.62,t),GLASS)
    m.quad(p(1.15,.8,.84),p(1.15,-.8,.84),p(.45,-.62,t),p(.45,.62,t),GLASS);m.quad(p(-1.9,-.8,.84),p(-1.9,.8,.84),p(-1.4,.62,t),p(-1.4,-.62,t),GLASS);m.quad(p(-1.4,.62,t),p(.45,.62,t),p(.45,-.62,t),p(-1.4,-.62,t),ink)
  }else{
    box(m,f,-1.75,.55,-.7,.7,y+.45,y+1.1,ink);box(m,f,.55,1.75,-.45,.45,y+.5,y+1.12,ink);box(m,f,1.75,1.82,-.42,.42,y+.5,y+1.16,ZINC)
    box(m,f,-1.7,.4,-.66,.66,y+1.1,y+1.68,GLASS);box(m,f,-1.8,.55,-.74,.74,y+1.68,y+1.78,DARK);for(const b of [-.74,.74]){box(m,f,-1.8,1.9,b-.14,b+.14,y+.42,y+.48,DARK);const [x,,z]=put(f,1.8,b*.8,0);drum(m,x,z,.13,.13,y+.85,y+1.1,WHITE,6)}
  }
}
function stall(m,f,y,luck,classical){
  const cloth=pick(cloths,luck),w=1.7,d=1.15,p=(a,b,q)=>put(f,a,b,y+q)
  for(const a of [-w,w])for(const b of [-d,d])limb(m,p(a,b,0),p(a,b,b>0?2.1:2.5),.05,.05,WOOD,4)
  for(let k=0;k<6;k++){const u0=-w-.2+(2*w+.4)*k/6,u1=u0+(2*w+.4)/6,ink=classical?(luck<.5?SACK:WHITE):k%2?WHITE:cloth;m.quad(p(u0,d+.45,2.02),p(u1,d+.45,2.02),p(u1,-d-.1,2.58),p(u0,-d-.1,2.58),ink);m.quad(p(u1,d+.45,1.98),p(u0,d+.45,1.98),p(u0,-d-.1,2.54),p(u1,-d-.1,2.54),WOOD);if(!classical)m.quad(p(u0,d+.45,1.8),p(u1,d+.45,1.8),p(u1,d+.45,2.02),p(u0,d+.45,2.02),ink)}
  box(m,f,-w+.1,w-.1,.35,1.05,y+.1,y+.85,WOOD,PALE)
  for(let i=0;i<5;i++){const a=-w+.45+i*.62,[x,,z]=p(a,.7,0);drum(m,x,z,.24,.28,y+.85,y+1.02,PALE,7);drum(m,x,z,.25,.1,y+1,y+1.2,pick(fruit,luck*(i+3)%1),7)}
  if(classical)for(let i=0;i<4;i++){const [x,,z]=p(-w-.5,-.7+i*.5,0);drum(m,x,z,.08,.2,y,y+.4,hex('#a8674a'),7);drum(m,x,z,.2,.07,y+.4,y+.8,hex('#a8674a'),7)}
  else if(luck<.6)for(let i=0;i<3;i++)box(m,f,w+.3,w+.85,-.9+i*.65,-.4+i*.65,y,y+.38,PALE,pick(fruit,luck*(i+5)%1))
  for(const [a,b,v] of [[0,-.3,.3],[-.8,1.9,.6],[.9,2.1,.9]]){const [x,,z]=p(a,b,0);person(m,x,y,z,(luck+v)%1,classical?'':'northern')}
}
function posters(m,f,y,luck){drum(m,f.x,f.z,.66,.66,y,y+.35,IRON,12);drum(m,f.x,f.z,.6,.6,y+.35,y+2.9,WHITE,12);drum(m,f.x,f.z,.72,.72,y+2.9,y+3.05,IRON,12);drum(m,f.x,f.z,.7,.06,y+3.05,y+3.6,IRON,12)
  for(let i=0;i<7;i++){const t=i*.9+luck*6,g={x:f.x,z:f.z,ux:Math.cos(t),uz:Math.sin(t)},v=y+.6+(i*.37%1)*1.2;const q=(a,h)=>put(g,a,.63,v+h);m.quad(q(-.26,0),q(.26,0),q(.26,.85),q(-.26,.85),pick(cloths,(luck+i*.17)%1))}}
function bench(m,f,y){box(m,f,-1,1,-.25,.25,y+.42,y+.48,WOOD);box(m,f,-1,1,-.3,-.25,y+.6,y+.95,WOOD);for(const a of [-.85,.8])box(m,f,a,a+.06,-.28,.22,y,y+.42,IRON)}
const kinds={cart,carriage,car,stall,posters,bench,ox:(m,f,y,l)=>cart(m,f,y,l,true),booth:(m,f,y,l)=>stall(m,f,y,l,true)}
/** Draws one thing of streetPlaces(). */
export const drawThing=(m,[kind,f,y,luck])=>kinds[kind](m,f,y,luck)

/** What stands and drives in the streets in a year, as [kind, place and direction, height, luck]. roads: [way, width, rank] of each street; squares:
    [{ring, holes}, whether a market is held there]; free: whether nothing else stands at a place, for so many metres
    around, and for so many around great buildings, which have steps before them. */
export function streetPlaces({roads,squares,at,free,year,classical}){
  const next=random(53),out=[],things=(kind,f,luck)=>out.push([kind,f,at(f.x,f.z),luck])
  for(const [way,wide] of roads){
    if(wide<5)continue
    for(let i=1,past=next()*40,due=20+next()*40;i<way.length;i++){
      const [ax,az]=way[i-1],[bx,bz]=way[i],l=Math.hypot(bx-ax,bz-az);if(l<1)continue
      for(;due<past+l;due+=34+next()*70){
        const t=(due-past)/l,s=next()<.5?1:-1,ux=(bx-ax)/l*s,uz=(bz-az)/l*s,b=-Math.min(3.4,wide*.24),f={x:ax+(bx-ax)*t-b*uz,z:az+(bz-az)*t+b*ux,ux,uz},luck=next(),new_=year<1900?0:year<1920?.15:year<1946?.6:1
        if(l<8||[-2.5,0,4.5].some(a=>{const g=moved(f,a,0);return !free(g.x,g.z,1.3)}))continue
        things(classical?'ox':next()<new_?'car':year>=1650&&luck<.4?'carriage':'cart',f,next())
      }
      past+=l
    }
  }
  for(const [{ring,holes=[]},market] of squares){
    const a=frame(ring),open=(x,z,r)=>inside(ring,x,z)&&!holes.some(h=>inside(h,x,z))&&free(x,z,r),n=[0,0]
    if(market){
      // Rows of stalls that face each other, with lanes between them.
      const wide=Math.min(a.l*.8,60),deep=Math.min(a.w*.8,46)
      for(let j=0,b=-deep/2+3;b<deep/2-2;b+=j%2?8:4.2,j++)for(let u=-wide/2+3;u<wide/2-2;u+=5.6){if(n[0]>46||next()<.16)continue
        const c=moved(a,u+(next()-.5)*.5,b),f=j%2?c:back(c);if(free(c.x,c.z,.8,14)&&[[0,0],[-2,-1.5],[2,-1.5],[-2,1.8],[2,1.8]].every(([p,q])=>{const g=moved(f,p,q);return open(g.x,g.z,.8)})){things(classical?'booth':'stall',f,next());n[0]++}}
    }
    for(let i=0;i<60&&n[1]<Math.min(9,a.l*a.w/700);i++){
      const c=moved(a,(next()-.5)*a.l*.94,(next()-.5)*a.w*.94),f=next()<.5?{...c}:side(c),luck=next()
      if(!open(f.x,f.z,4)||market&&Math.hypot(f.x-a.x,f.z-a.z)<34)continue
      things(classical?'ox':year>=1855&&luck<.3?'posters':year>=1830&&luck<.7?'bench':year<1925?(luck<.85?'carriage':'cart'):'bench',f,next());n[1]++
    }
  }
  return out
}
