import {ASHLAR,BLOCKS,CASEMENT,box,drum,gable,limb,person,put,random} from './cityModel.js'
import {places} from './elbe.js'
import {at} from './saxonModels.js'

// A harbour town's quay: its wall with fenders and bollards, the ships that lie along it, and what stands on it. Used by src/flensburg3d.js.
// Until 1840 the wall is of timber, then of granite. From 1884 on the harbour railway runs on it. Where each thing stands is invented.
const TIMBER=[.34,.25,.18],TAR=[.13,.12,.11],IRON=[.15,.16,.17],GRANITE=[.6,.58,.54],STRAW=[.72,.6,.38],SACK=[.74,.66,.5],COAL=[.1,.1,.11],DEAL=[.74,.58,.38],RUST=[.42,.24,.17],NAVY=[.2,.27,.33]
const turned=(f,a)=>{const c=Math.cos(a),s=Math.sin(a);return {...f,ux:f.ux*c-f.uz*s,uz:f.uz*c+f.ux*s}},moved=(f,a,b)=>{const [x,z]=at(f,a,b);return {...f,x,z}}
/** The width of the quay, in metres. */
export const quayWide=26

function barrel(m,f,a,b,y,up){
  const [x,z]=at(f,a,b)
  if(up){drum(m,x,z,.3,.38,y,y+.45,DEAL,7);drum(m,x,z,.38,.3,y+.45,y+.9,TIMBER,7)}
  else box(m,f,a-.45,a+.45,b-.32,b+.32,y,y+.64,TIMBER,DEAL)
}
// What waits to be loaded: barrels, crates, sacks, planks, coal. luck chooses.
function cargo(m,f,y,luck,next,late){
  const kind=Math.floor(luck*(late?5:4))
  if(kind===0)for(let i=0;i<9;i++)barrel(m,f,(i%5-2)*.95,(Math.floor(i/5)-.5)*1,y,next()<.75)
  else if(kind===1)for(let i=0;i<6;i++){const a=(i%3-1)*1.7,b=(i>2?1:-1)*.8,s=.5+next()*.25;box(m,turned(moved(f,a,b),next()*.3),-s,s,-s,s,y,y+s*1.7,DEAL,DEAL);if(next()<.35)box(m,moved(f,a,b),-.4,.4,-.4,.4,y+s*1.7,y+s*1.7+.7,TIMBER,DEAL)}
  else if(kind===2)for(let k=0;k<3;k++)box(m,f,-2+k*.4,2-k*.4,-1.1+k*.25,1.1-k*.25,y+k*.42,y+.42+k*.42,SACK,[.8,.73,.58])
  else if(kind===3)for(let k=0;k<3;k++)box(m,f,-3.4+k*.15,3.4-k*.1,-1.2+k*.16,1.2-k*.16,y+k*.42,y+.4+k*.42,DEAL,[.8,.66,.46],CASEMENT,.4,.14)
  else {const [x,z]=at(f,0,0);drum(m,x,z,3.1,.5,y,y+1.9,COAL,9)}
}
// A goods wagon, or an open one with coal.
function wagon(m,f,y,luck){
  for(const a of [-2.1,2.1])box(m,f,a-.45,a+.45,-.78,.78,y+.1,y+.95,TAR)
  box(m,f,-3.7,3.7,-1.25,1.25,y+.9,y+1.15,IRON)
  if(luck<.55){box(m,f,-3.5,3.5,-1.25,1.25,y+1.15,y+3.3,luck<.3?RUST:[.36,.34,.3],null,CASEMENT,.9,2.15);gable(m,f,-3.6,3.6,-1.35,1.35,y+3.3,.4,[.3,.3,.31],RUST)}
  else{box(m,f,-3.5,3.5,-1.25,1.25,y+1.15,y+2.1,luck<.8?RUST:NAVY,COAL);const [x,z]=at(f,0,0);drum(m,x,z,1.2,.3,y+2,y+2.6,COAL,6)}
}
// A crane that turns on a stone foot: by hand, later with steam. Its arm reaches over the water, which lies along -b.
function crane(m,f,y,steam){
  const [x,z]=at(f,0,0),p=(a,b,q)=>put(f,a,b,y+q),beam=(a,b,r=.14)=>limb(m,a,b,r,r,IRON,4)
  drum(m,x,z,1.7,1.6,y-.2,y+.9,GRANITE,10);drum(m,x,z,.45,.35,y+.9,y+4.6,IRON,8)
  for(const s of [-.5,.5]){beam(p(s,.2,1.4),p(s*.3,-6.4,8.4),.16);beam(p(s,1.6,1.6),p(s*.5,.2,5.2),.12);beam(p(s*.5,.2,5.2),p(s*.3,-6.4,8.5),.07)}
  beam(p(0,-6.4,8.4),p(0,-6.4,2.6),.035);if(steam){box(m,f,-1.3,1.3,.4,3.2,y+1,y+3.2,NAVY,TAR,CASEMENT,1.3,2.2);const [u,v]=at(f,.5,2.4);drum(m,u,v,.22,.2,y+3.1,y+4.9,TAR,7)}else box(m,f,-.8,.8,.7,1.9,y+1,y+2.1,TIMBER)
}

const SAIL=[.86,.82,.7],WHITE=[.88,.86,.8],MAST=[.56,.42,.27],BLACK=[.1,.1,.1],RED=[.55,.24,.18],GREEN=[.16,.25,.2],BOTTOM=[.44,.2,.15]
const hulls=[BLACK,[.3,.21,.15],GREEN,[.15,.18,.25],BLACK,WHITE]
/** A ship, bow ahead, its water line at y. year and luck choose what it is: a merchantman with three masts, a brig, schooner or galeass, a steamer.
    flag: whether it shows the flag of Flensburg's years. barge: a flat river boat with one mast. */
export function ship(m,f,y,l,w,{year=1900,luck=.5,red,flag=true,barge}={}){
  const fine=m.posts||m,steam=!barge&&year>=1860&&l>34,old=!barge&&year<1720,square=old||!barge&&!steam&&l>27&&luck<.75,high=barge?1.7:steam?l*.062:old?l*.1:1.5+l*.03,n=12,hull=red||(old?hulls[1]:hulls[Math.floor(luck*89)%hulls.length])
  // The half breadth at t, from stern 0 to bow 1, and the height of the rail: it rises to both ends.
  const half=(t,low=0)=>w/2*Math.min(1,Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,t*(.86-low*.06)+.14+low*.06))),.5+low*.35))*(1-low*.3*Math.abs(t-.45)),rail=t=>y+high*(1+(old?.95:.34)*Math.pow(Math.max(0,.34-t)/.34,1.6)+.55*Math.pow(Math.max(0,t-.62)/.38,2))
  const p=(t,s,q,low=0)=>put(f,(t-.5)*l+(t>=1?(q-y)*.22:0),s*(t>=1?0:half(t,low)),q)
  const strakes=[[y-1.4,()=>y+.12,BOTTOM,1],[y+.12,t=>rail(t)-.62,hull,.45],[null,t=>rail(t)-.42,old?[.62,.48,.25]:hull===WHITE?NAVY:WHITE,.08],[null,rail,hull,0]]
  for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n
    let down=[y-1.4,y-1.4],low=1
    for(const [,up,ink,next] of strakes){const top=[up(t),up(u)]
      for(const s of [1,-1]){const c=[p(t,s,down[0],low),p(u,s,down[1],low),p(u,s,top[1],next),p(t,s,top[0],next)];m.quad(...(s>0?c:[c[1],c[0],c[3],c[2]]),ink)}
      down=top;low=next}
    const deck=v=>rail(v)-.75
    m.quad(p(t,1,deck(t)),p(u,1,deck(u)),p(u,-1,deck(u)),p(t,-1,deck(t)),steam?[.6,.47,.33]:[.66,.52,.36],CASEMENT,1,.05)
    for(const s of [1,-1]){const c=[p(u,s*.96,deck(u)),p(t,s*.96,deck(t)),p(t,s*.96,rail(t)),p(u,s*.96,rail(u))];m.quad(...(s>0?c:[c[1],c[0],c[3],c[2]]),[.5,.42,.32])}
  }
  m.quad(p(0,-1,y-1.4,1),p(0,1,y-1.4,1),p(0,1,rail(0)),p(0,-1,rail(0)),hull)
  if(old)box(m,f,-l*.505,-l*.498,-half(0)*.8,half(0)*.8,rail(0)-1.7,rail(0)-.5,[.7,.55,.24],null,CASEMENT,.9,1.2)
  const deck=y+high-.75,rope=(a,b,r=.03)=>limb(fine,a,b,r,r,BLACK,3),on=(a,b,q)=>put(f,a*l,b*w,q)
  const hatch=(a,d=1.5)=>box(m,f,a*l-d,a*l+d,-w*.17,w*.17,deck,deck+.75,MAST,[.4,.38,.32])
  if(steam){
    // A forecastle hatch, the house amidships with the bridge, boats on davits, ventilators, the funnel with its band.
    const a0=-l*.2,a1=l*.07,roof=deck+2.6,b=w*.33
    box(m,f,a0,a1,-b,b,deck,roof,WHITE,[.55,.5,.42],CASEMENT,1.5,2.6,deck);box(m,f,a0-.5,a1+.5,-b-.55,b+.55,roof,roof+.14,WHITE,[.58,.5,.4])
    box(m,f,a1-3.4,a1-.3,-w*.24,w*.24,roof+.14,roof+2.5,MAST,WHITE,CASEMENT,1.1,2.4,roof);box(m,f,a1-3.1,a1+.4,-w*.5,w*.5,roof+2.5,roof+2.65,WHITE)
    const [x,z]=at(f,-l*.07,0),h=l*.17,r=l*.021,c=luck*7%1<.5?RED:[.72,.6,.38];drum(m,x,z,r,r*.95,roof,roof+h*.62,BLACK,12);drum(m,x,z,r*.97,r*.95,roof+h*.62,roof+h*.82,c,12);drum(m,x,z,r*.95,r*.95,roof+h*.82,roof+h,BLACK,12)
    for(const s of [-1,1]){for(const a of [-.155,-.075]){const g=moved(f,a*l,s*w*.37);for(const [u,v,q] of [[-1.6,.25,0],[-2,.45,.35]])box(m,g,u-.0,-u,-v,v,roof+.5+q,roof+.85+q,WHITE,[.6,.5,.38])}const [u,v]=at(f,a1+1.6,s*w*.2);drum(m,u,v,.24,.22,deck,deck+2.5,WHITE,6);drum(m,u,v,.42,.3,deck+2.5,deck+3,RED,6)}
    hatch(.2);hatch(-.3);box(m,f,-l*.44,-l*.37,-w*.2,w*.2,deck,deck+1.9,MAST,WHITE,CASEMENT,1.2,1.9)
  }else{box(m,f,-l*.39,-l*.27,-w*.24,w*.24,deck-.1,deck+(old?2.2:1.35),old?MAST:WHITE,[.45,.36,.26],CASEMENT,1.2,1.5);hatch(.03,l*.05);hatch(.3,.8);if(luck*23%1<.5)box(m,f,l*.1,l*.2,-.6,.6,deck,deck+.7,WHITE,[.5,.4,.3])}
  const masts=barge?[[.22,l*.42]]:steam?[[.33,l*.34],[-.36,l*.32]]:old?[[.27,l*.62],[-.02,l*.76],[-.33,l*.5]].slice(0,l>24?3:2):l>34?[[.26,l*.74],[-.03,l*.8],[-.32,l*.66]]:l>20?[[.17,l*.84],[-.2,l*.8]]:[[.06,l*.95]]
  masts.forEach(([a,h],i)=>{
    const foot=deck-.2,tip=foot+h,thick=.09+l*.0035
    limb(m,on(a,0,foot),on(a,0,foot+h*.56),thick,thick*.8,MAST,6);limb(m,on(a+.003,0,foot+h*.5),on(a,0,tip),thick*.62,thick*.3,MAST,5);limb(m,on(a,0,foot+h*.5),on(a,0,foot+h*.57),thick*1.9,thick*1.9,MAST,6)
    if(square&&(i<masts.length-1||masts.length<3))for(const [q,wide] of [[.38,1.02],[.63,.78],[.82,.52]].slice(0,old?2:3)){
      const r=p=>put(f,a*l+.35,p*w*wide,foot+h*q);limb(m,r(-1),r(1),.1,.1,MAST,4)
      // The sail is furled on its yard, a few hang loose to dry.
      if(luck*(i+3)*11%1<.3&&q<.7){const s=[put(f,a*l+.5,-w*wide*.9,foot+h*(q-.2)),put(f,a*l+.5,w*wide*.9,foot+h*(q-.2)),r(.92),r(-.92)];m.quad(...s,SAIL);m.quad(s[1],s[0],s[3],s[2],SAIL)}
      else for(let k=-3;k<3;k++)limb(m,put(f,a*l+.42,k*w*wide*.31,foot+h*q+.2),put(f,a*l+.42,(k+.86)*w*wide*.31,foot+h*q+.2),.24,.2,SAIL,5)
    }
    if(!steam&&(!square||i===masts.length-1)){const e=a*l-l*(masts.length<2?.42:.25);limb(m,put(f,a*l-.2,0,foot+2.1),put(f,e,0,foot+2.5),.13,.1,MAST,5);for(let k=0;k<4;k++){const g=t=>put(f,a*l-.5+(e-a*l+.9)*t,0,foot+2.55+.4*t);limb(m,g(k/4),g((k+.85)/4),.3-.03*k,.27-.03*k,SAIL,5)}limb(m,put(f,a*l-.2,0,foot+2.95),put(f,e+l*.05,0,foot+3.3),.09,.08,MAST,4);rope(put(f,e,0,foot+2.5),on(a,0,foot+h*.9))}
    if(steam)limb(m,put(f,a*l,0,foot+2.4),put(f,a*l+(a>0?-1:1)*l*.13,0,foot+h*.62),.1,.07,MAST,4)
    // Shrouds with their rungs, and stays from mast to mast.
    for(const s of [-1,1]){const e=[-.9,0,.9].map(d=>[put(f,a*l+d-.3,s*w*.47,deck+.7),on(a,0,foot+h*.55)]);for(const [u,v] of e)rope(u,v);if(!steam)for(let k=1;k<7;k++){const t=k/8,g=([u,v])=>u.map((c,i)=>c+(v[i]-c)*t);rope(g(e[0]),g(e[2]),.022)}rope(put(f,a*l-1.4,s*w*.47,deck+.7),on(a,0,foot+h*.93))}
    if(i)rope(on(a,0,foot+h*.9),on(masts[i-1][0],0,foot+masts[i-1][1]*.56))
  })
  const [a,h]=masts[0],bow=rail(1)
  if(!steam&&!barge){limb(m,put(f,l*.45,0,bow-.5),put(f,l*.7,0,bow+l*.07),.17,.07,MAST,6);for(const [t,q] of [[.7,.93],[.62,.72],[.53,.55]])rope(put(f,l*t,0,bow+l*.07*(t-.45)*4),on(a,0,deck+h*q))}
  else rope(put(f,l*.5,0,bow),on(a,0,deck+h*.93))
  // The flag at the stern: that of Denmark until 1864, then black, white and red.
  if(!flag)return
  const g=(u,v)=>put(f,-l*.5-.3-u,.25*Math.sin(u*1.3),rail(0)+1.5+v),cloth=(u0,u1,v0,v1,ink)=>{const c=[g(u0,v0),g(u1,v0),g(u1,v1),g(u0,v1)];fine.quad(...c,ink);fine.quad(c[1],c[0],c[3],c[2],ink)}
  limb(fine,put(f,-l*.5+.1,0,rail(0)-.3),put(f,-l*.5-.3,0,rail(0)+3.2),.05,.04,MAST,4)
  if(year<1864){const R=[.72,.13,.13];cloth(0,.7,.9,1.6,R);cloth(0,.7,0,.68,R);cloth(.95,2.2,.9,1.6,R);cloth(.95,2.2,0,.68,R);cloth(.7,.95,0,1.6,WHITE);cloth(0,.7,.68,.9,WHITE);cloth(.95,2.2,.68,.9,WHITE)}
  else[[1.07,1.6,BLACK],[.53,1.07,WHITE],[0,.53,[.72,.13,.13]]].forEach(([v0,v1,ink])=>cloth(0,2.2,v0,v1,ink))
}

/** The quay along `way`, with the land on its one side. top is the height of its edge, clear the places [x, z, metres] where something else lies.
    rail and granite are the years of the railway and of the stone wall, ships and goods how much of them there is, from 0 to 1. barge: only river boats.
    flag: the flag of Flensburg's years on the ships. */
export function harbourQuay(m,way,river,ground,top,year,clear=[],{rail=1884,granite=1840,ships=1,goods=1,barge=false,flag=true}={}){
  const p=places(way,6),n=p.length-1,late=year>=rail,stone=year>=granite,ink=stone?GRANITE:TIMBER,next=random(41)
  // On which side the land lies, as in src/elbe.js.
  const s=p.reduce((sum,[x,z,u,v])=>sum+Math.sign(ground(x-v*9,z+u*9)-ground(x+v*9,z-u*9)),0)>0?1:-1,posts=m.posts||m
  const q=(i,b,y)=>[p[i][0]-p[i][3]*b*s,y,p[i][1]+p[i][2]*b*s],foot=river-2.5
  const quad=(target,a,b,c,d,...rest)=>target.quad(...(s>0?[a,b,c,d]:[b,a,d,c]),...rest)
  // Along the quay with the land to the right: a along, b inland.
  const spot=(i,b=0)=>{const [x,z,ux,uz]=p[i],f={x,z,ux:ux*s,uz:uz*s};return moved(f,0,b)}
  const open=(f,r=0)=>clear.every(([x,z,d])=>Math.hypot(x-f.x,z-f.z)>d+r)
  for(const [i,turn] of [[0,1],[n,-1]]){const c=[q(i,quayWide,foot),q(i,0,foot),q(i,0,top-.05),q(i,quayWide,top-.6)],d=turn*s>0?c:[c[1],c[0],c[3],c[2]];m.quad(...d,ink,BLOCKS,quayWide/1.5,(top-foot)/.6)}
  for(let i=0;i<n;i++){
    const j=i+1,l=Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])
    quad(m,q(j,0,foot),q(i,0,foot),q(i,0,top-.3),q(j,0,top-.3),ink,stone?BLOCKS:CASEMENT,stone?l/1.3:l/.5,stone?(top-foot)/.55:1)
    // The dark wet foot of the wall.
    quad(m,q(j,-.03,river-.4),q(i,-.03,river-.4),q(i,-.03,river+.45),q(j,-.03,river+.45),[.2,.22,.17])
    quad(m,q(j,-.2,top-.3),q(i,-.2,top-.3),q(i,-.2,top+.1),q(j,-.2,top+.1),stone?[.68,.66,.61]:TIMBER,ASHLAR,l/1.6,1)
    quad(m,q(j,-.2,top+.1),q(i,-.2,top+.1),q(i,.6,top+.1),q(j,.6,top+.1),stone?[.7,.68,.63]:[.45,.36,.27],ASHLAR,l/1.6,1)
    const ground_=[q(j,.6,top+.02),q(i,.6,top+.02),q(i,quayWide,top+.02),q(j,quayWide,top+.02)],[a,b,c,d]=s>0?ground_:[ground_[1],ground_[0],ground_[3],ground_[2]]
    // The ground of the city goes on over the quay, with its streets and stones.
    if(m.apron)m.apron.push(a,b,c,a,c,d)
    else m.quad(a,b,c,d,[.62,.59,.52],ASHLAR,l/1.4,17)
    const f=spot(i)
    if(ships>.3)for(const a of [0,3])box(posts,f,a-.16,a+.16,-.5,-.18,foot,top+(stone?-.1:.55),TIMBER)
    if(i%5===2){const [x,z]=at(f,0,5.8);m.lights?.push([x,top,z])}
    if(i%2===0){const [x,z]=at(f,1.5,.95);drum(posts,x,z,.2,.17,top,top+.55,IRON,7);drum(posts,x,z,.29,.24,top+.55,top+.75,IRON,7)}
  }
  // The rails lie in the paving.
  if(late)for(let i=0;i<n;i++)for(const b of [7.4,8.84]){const j=i+1;quad(m,q(j,b-.06,top+.08),q(i,b-.06,top+.08),q(i,b+.06,top+.08),q(j,b+.06,top+.08),[.42,.4,.38])}
  // Ships lie along the wall, one behind the other, now and then two abreast.
  const along=6
  for(let i=3;i<n-4;){
    const luck=next(),long=late&&!barge&&luck<.2?44+next()*14:year<1700?22+next()*9:20+next()*18,half=Math.ceil(long/along/2)+1
    const k=Math.min(n-2,i+half),f=spot(k),w=long*(long>40?.17:.235)
    i=k+half+(luck*9%1<.35?4:0)
    if(!open(f,long/2)||luck*57%1>ships)continue
    // A straight hull does not fit a bend of the wall.
    const bend=Math.abs(p[Math.max(0,k-half)][2]*p[Math.min(n,k+half)][3]-p[Math.max(0,k-half)][3]*p[Math.min(n,k+half)][2])
    if(bend>.3)continue
    const off=w/2+.9+bend*long*.22
    // Nor does one fit where the land juts out.
    if([-.5,-.2,.2,.5].some(a=>{const g=moved(f,a*long,-off-w*.3);return ground(g.x,g.z)>river+.9}))continue
    for(let row=0;row<(luck*17%1<.28&&long<32?2:1);row++){const g=moved(f,(next()-.5)*3,-off-row*(w+.8));ship(m,row*2%2===0&&luck*31%1<.5?g:turned(g,Math.PI),river,long*(row?.86:1),w*(row?.86:1),{year,luck:next(),barge,flag})}
    // A plank to the deck.
    if(long<44){const c=moved(f,1.5,0);posts.quad(put(c,-.35,-1.9,river+2.6),put(c,.35,-1.9,river+2.6),put(c,.35,.8,top+.14),put(c,-.35,.8,top+.14),DEAL);posts.quad(put(c,.35,-1.9,river+2.5),put(c,-.35,-1.9,river+2.5),put(c,-.35,.8,top+.04),put(c,.35,.8,top+.04),TIMBER)}
  }
  // Goods, wagons, cranes and the people who work there.
  for(let i=2;i<n-1;i++){
    const luck=next(),f=spot(i)
    if(!open(f,6))continue
    if(next()>goods)continue
    if(i%16===9)crane(posts,spot(i,3),top,year>=1890)
    else if(luck<.34)cargo(posts,turned(spot(i,3.4+next()*2),next()*.5-.25),top,next(),next,late)
    if(luck>.72)cargo(posts,turned(spot(i,11.6+next()*5),next()*6),top,next(),next,late)
    for(let k=0;k<2;k++)if(next()<.5){const [x,z]=at(f,(next()-.5)*6,k?1.7:6.2+next()*4.5);person(posts,x,top,z,next(),'northern')}
  }
  if(late)for(let i=4;i<n-10;i++)if(i%31<6&&i%31%2===0){const g=spot(i,8.12);if(open(g,8))wagon(m,g,top+.05,next())}
}
