import {carve,egg,folds,join,limb,melt,slab,statue,without} from './carve.js'

// The figures of the Monument to the Battle of the Nations in Leipzig, after photographs. Each stands on y 0 and looks along z, in metres.
const both=f=>[-1,1].flatMap(f),skin=(...given)=>{let made;return ()=>made||=carve(...given)}

/** A guardian of freedom around the dome: twelve metres, his hands on the sword, a lion's head at its foot. */
const guardian=low=>{
  const head=melt(.25,egg([0,10.4,.25],[.6,.82,.7]),limb([0,10.2,.85],[0,9.95,.95],.13,.17),limb([-.4,10.55,.72],[.4,10.55,.72],.14)),hair=without(egg([0,10.5,0],[.86,1,.86]),slab([0,10.15,1.1],[.5,.72,.75],.2)),beard=folds(limb([0,9.85,.62],[0,8.95,.8],.46,.2),x=>x,.22,.035)
  const body=melt(.6,egg([0,8.1,.1],[1.7,1.45,1]),egg([0,6.7,.1],[1.3,1.3,.95]),limb([-1.5,8.75,0],[1.5,8.75,0],.72),limb([0,9.2,0],[0,9.9,.1],.5))
  const skirt=without(folds(melt(.3,limb([0,6.1,.05],[0,4.3,.05],1.3,1.62)),(x,y,z)=>Math.atan2(x,z)*1.5,.42,.07),slab([0,2,0],[3,2,3],0)),belt=egg([0,5.95,.1],[1.45,.26,1.2])
  const cloak=folds(melt(.5,limb([-1.1,8.9,-.5],[-1.5,2.4,-.85],.7,.75),limb([1.1,8.9,-.5],[1.5,2.4,-.85],.7,.75),limb([0,8.6,-.75],[0,2.4,-1],.7,.8),limb([-1.2,9.15,.1],[1.2,9.15,.1],.55)),x=>x,.62,.06)
  const h=low?5.85:7.1,arms=both(s=>[limb([s*2,8.6,0],[s*2.25,low?7:7.2,.5],.62,.52),limb([s*2.25,low?7:7.2,.5],[s*.3,h+(low?.1:s*.28),1.5],.5,.36),egg([s*.3,h,1.6],[.44,.42,.42])])
  const legs=both(s=>[limb([s*.85,4.3,0],[s*.95,2.5,.2],.74,.56),egg([s*.95,2.5,.42],[.44,.5,.42]),limb([s*.95,2.4,.15],[s,.5,0],.54,.4),limb([s,.32,.1],[s*1.12,.26,1.1],.42,.3)])
  const sword=join(slab([0,3.4,1.6],[.34,2.6,.24],.08),slab([0,5.35,1.62],[.95,.15,.17],.08),slab([0,5.8,1.6],[.14,.6,.14],.06))
  const lion=melt(.2,egg([0,1.55,1.75],[.74,.78,.62]),egg([0,1.28,2.25],[.4,.34,.34]),...both(s=>[egg([s*.56,2.12,1.7],[.22,.22,.18]),egg([s*.3,1.72,2.22],[.2,.12,.14])])),shield=slab([0,.75,1.6],[.78,1,.32],.12)
  return skin(join(melt(.12,body,skirt,belt,...arms,...legs),head,hair,beard,cloak,sword,lion,shield,slab([0,-.25,.2],[1.75,.42,1.6],.1)),[-3.1,-1.3,-2.5],[3.1,11.8,3],.27)
}
export const guardians=[guardian(true),guardian(false)]

/** Saint Michael in the relief at the front, with halo, sword and a shield as long as his legs. */
export const michael=skin(join(
  melt(.12,egg([0,10.1,.35],[.58,.78,.62]),limb([0,10.2,.95],[0,9.9,1.04],.1,.16),limb([-.34,10.34,.84],[.34,10.34,.84],.12)),without(egg([0,10.25,.15],[.9,1.12,.86]),egg([0,10,1.05],[.52,.72,.62])),
  (x,y,z)=>{const r=Math.hypot(x,y-10.25);return Math.max(r-1.62,Math.abs(z+.35)-.24-(r>1.38?.14:0))},
  melt(.35,egg([0,8.1,.1],[1.45,1.25,.95]),egg([0,6.9,.1],[1.02,1,.8]),limb([-1.3,8.8,0],[1.3,8.8,0],.58),limb([0,9,.05],[0,9.6,.2],.48),egg([0,5.9,.1],[1.25,.95,.95]),limb([-1.2,9,.2],[1.2,9,.2],.34)),
  ...[0,1,2,3].map(i=>limb([(i-1.5)*.62,5.7,.75-(i%3?0:.25)],[(i-1.5)*.68,4.75,.95-(i%3?0:.3)],.34,.36)),limb([-1.05,6.2,.35],[1.05,6.2,.35],.42),
  ...both(s=>[egg([s*1.62,8.7,.05],[.62,.68,.66]),limb([s*1.75,8.5,0],[s*1.9,7.1,.15],.5,.42),limb([s*.62,5.6,0],[s*.9,3.1,.2],.72,.5),egg([s*.92,3.1,.45],[.42,.46,.4]),limb([s*.92,3,.15],[s*1.02,.7,0],.5,.36),limb([s*1.02,.4,.1],[s*1.12,.3,1],.42,.3)]),
  limb([1.9,7.1,.15],[1.75,5.7,.7],.42,.32),limb([-1.9,7.1,.15],[-.5,6.5,1.15],.42,.32),egg([1.75,5.5,.75],[.36,.36,.36]),slab([1.72,2.9,.85],[.2,2.5,.09],.04,.06),slab([1.74,5.05,.85],[.66,.12,.14],.05,.06),
  (x,y,z)=>{const t=(y-.5)/5.9,w=t<0?0:.12+1.1*Math.sqrt(Math.min(1,t)),d=Math.max(Math.abs(x)-w,y-6.3-.35*(1-x*x),.5-y),face=Math.abs(z-1.35+Math.abs(x)*.3)-.14;return Math.max(d*.8,face)},
  slab([0,-.1,.4],[1.7,.45,1.5],.12)),[-3,-1,-1.3],[3,12.1,2.3],.155)

/** The four virtues of the people in the Hall of Fame, seated, ten metres high. */
function seated(own,step=.27){
  const body=melt(.5,egg([0,6.5,-.3],[1.85,1.5,1.15]),egg([0,4.8,-.25],[1.45,1.3,1.1]),limb([-1.7,7.2,-.3],[1.7,7.2,-.3],.8),limb([0,7.7,-.2],[0,8.4,0],.62)),head=melt(.2,egg([0,8.95,.1],[.7,.88,.8]),limb([0,8.95,.85],[0,8.6,.95],.12,.18),limb([-.4,9.15,.72],[.4,9.15,.72],.14)),hair=without(egg([0,9.15,-.1],[.86,.95,.9]),slab([0,8.75,1.1],[.55,.62,.7],.2))
  const legs=both(s=>[limb([s*1,3.6,-.2],[s*1.2,3.7,1.9],.98,.78),limb([s*1.2,3.6,1.95],[s*1.05,.8,2.1],.74,.46),limb([s*1.05,.45,1.9],[s*1.1,.3,3.1],.48,.34)]),cloth=folds(melt(.6,limb([-1.3,3.3,.2],[-1.35,1,.9],1,.8),limb([1.3,3.3,.2],[1.35,1,.9],1,.8),limb([0,3.3,1.2],[0,1.3,1.2],.95,.8)),(x,y)=>x+y*.12,.5,.07)
  return skin(join(melt(.3,body,...legs,...own.arms),own.head||head,own.hair||hair,cloth,...own.more||[],slab([0,1.7,-.9],[2.1,1.75,1.15],.1),slab([0,3.8,-1.7],[2.05,2.3,.4],.12),slab([0,.02,.9],[2,.22,2.4],.05)),[-3.2,-.5,-2.5],[3.2,10.6,3.8],step)
}
const arm=(...points)=>points.slice(1).map((p,i)=>limb(points[i],p,.64-i*.14,.52-i*.12))
export const virtues=[
  // Strength of the people, a mother with two children; readiness for sacrifice, two men; bravery; strength of faith.
  seated({arms:both(s=>[...arm([s*2.1,7.1,-.2],[s*2.4,5.1,.4],[s*1,4.2,1.35]),egg([s*.85,6.3,.75],[.62,.6,.5])]),more:both(s=>[egg([s*.85,6.5,1.5],[.45,.48,.45]),limb([s*.95,5.9,1.35],[s*.75,4.8,1.45],.5,.44),limb([s*.8,4.7,1.5],[s*.45,3.95,2],.28,.2)])}),
  seated({arms:[...arm([-2.1,7.1,-.2],[-2.3,5.3,.8],[.5,5.9,1.4]),...arm([2.1,7.1,-.2],[2.2,5.2,.9],[-.6,6.6,1.3])],more:[melt(.4,egg([.95,6.9,.7],[1.05,1,.75]),egg([.75,8.3,.85],[.58,.7,.62]),limb([1,6.5,.6],[1.2,4.4,1],.9,.7))]}),
  seated({arms:[...arm([-2.1,7.1,-.2],[-2.35,5.2,.4],[-1.15,4.55,2]),...arm([2.1,7.1,-.2],[2.35,5.2,.4],[1.15,4.55,2]),egg([-1.1,4.6,2.1],[.45,.36,.5]),egg([1.1,4.6,2.1],[.45,.36,.5])]}),
  seated({arms:[...arm([-2.1,7.1,-.2],[-2.4,5.3,.4],[-.2,5.2,1.35]),...arm([2.1,7.1,-.2],[2.35,5,.5],[.9,4.5,1.9]),egg([1,4.55,2],[.42,.36,.46]),egg([0,5.2,1.4],[.42,.38,.4])]})
]

/** A pillar of the crypt: the mask of a dying warrior and two guards who mourn. */
export const mask=skin(join(
  without(slab([0,2.7,-.75],[1.62,2.85,1],.25),...both(s=>[egg([s*.72,4.5,.45],[.55,.4,.34])])),
  melt(.12,limb([0,5,.25],[0,3.4,.6],.2,.36),...both(s=>[limb([s*.2,5.1,.2],[s*1.2,4.95,.15],.2,.16),egg([s*.72,4.42,.2],[.44,.25,.24]),egg([s*.24,3.3,.42],[.2,.18,.2]),limb([s*.6,3.6,.15],[s*.95,2.6,.05],.22,.16)]),limb([-.45,2.75,.24],[.45,2.75,.24],.14),limb([-.35,2.48,.24],[.35,2.48,.24],.12)),
  ...both(s=>{const x=s*1.12,p=(a,b,c)=>[x+a,b,c+.7];return [melt(.12,egg(p(0,3.3,.1),[.27,.33,.3]),egg(p(0,3.42,0),[.36,.38,.36]),limb(p(-.45,2.75,0),p(.45,2.75,0),.27),egg(p(0,2.35,.02),[.52,.55,.38]),limb(p(-.2,1.8,0),p(-.25,.3,0),.27,.18),limb(p(.2,1.8,0),p(.25,.3,0),.27,.18),limb(p(-.55,2.65,0),p(-.55,2.1,.25),.2,.17),limb(p(-.55,2.1,.25),p(.2,2.2,.5),.17,.13),limb(p(.55,2.65,0),p(.55,2.1,.25),.2,.17),limb(p(.55,2.1,.25),p(-.2,2.05,.5),.17,.13)),slab(p(0,1,.42),[.32,1,.1],.05),slab(p(0,.1,.2),[.45,.2,.5],.05)]})),[-2,-.35,-2],[2,5.8,1.7],.135)

/** Barbarossa, whose head ends the walls beside the stairs. */
export const barbarossa=skin(join(
  without(melt(.2,egg([0,4.6,.1],[1.15,1.6,1.2]),limb([0,5,1.25],[0,4.15,1.6],.18,.32),...both(s=>[limb([s*.2,5.2,1.2],[s*1.05,5,.75],.24,.2),egg([s*.62,4.05,.95],[.36,.32,.32]),egg([s*.52,4.72,1],[.26,.16,.16]),limb([s*.1,3.72,1.4],[s*.95,3.2,1],.24,.2)])),egg([0,3.42,1.45],[.42,.09,.3])),
  folds(melt(.35,limb([0,2.75,.85],[0,.3,.8],.75,.7),limb([-.75,2.95,.4],[-.8,.3,.4],.6,.7),limb([.75,2.95,.4],[.8,.3,.4],.6,.7),...both(s=>[limb([s*1.35,5,-.2],[s*1.45,.4,-.1],.5,.6)])),(x,y)=>x+Math.sin(y*2)*.07,.42,.08),
  folds(melt(.3,egg([0,5.5,-.5],[1.6,1.4,1.35]),limb([-1.15,5.75,.45],[1.15,5.75,.45],.36)),x=>x,.42,.06),slab([0,2.6,-1.6],[1.5,2.6,1],.2)),[-2.1,-.3,-2.4],[2.1,7.1,2],.2)

/** Sets a figure: its feet at (x, y, z), its look towards (dx, dz), size times as large. wide: how much broader than high. plates: sheets of a giant, see PLATES in view.js. */
export function stand(k,figure,[x,y,z],[dx,dz],{size=1,mirror=false,deep=1,plates=false}={}){
  const turn=([u,v,w])=>[dz*u+dx*w,v,-dx*u+dz*w]
  statue(k,figure(),([u,v,w])=>{const [a,b,c]=turn([u*size,v*size,w*size*deep]);return [x+a,y+b,z+c]},turn,mirror,plates&&size)
}

const near=(x,y,[ax,ay],[bx,by])=>{const u=bx-ax,v=by-ay,t=Math.max(0,Math.min(1,((x-ax)*u+(y-ay)*v)/(u*u+v*v||1)));return [Math.hypot(x-ax-u*t,y-ay-v*t),t]}
/** A stroke of the relief: a rounded ridge from a to b, ra and rb wide at its ends and h high. */
const dash=(a,b,ra,rb=ra,h=.5)=>(x,y)=>{const [d,t]=near(x,y,a,b),r=ra+(rb-ra)*t;return d<r?h*(1-(d/r)**2)**.7:0}
/** A wing: feathers that spread from a to the points of its edge. */
const wing=(a,ends,r=.42,h=.4)=>(x,y)=>{let m=0;for(const e of ends){const [d,t]=near(x,y,a,e),w=r*(.35+.65*t);if(d<w)m=Math.max(m,h*(.75+.25*t)*(1-(d/w)**2)**.7)}return m}
const pose=(x,y,s,way,parts)=>parts.map(([a,b,ra,rb,h])=>dash([x+a[0]*s*way,y+a[1]*s],[x+b[0]*s*way,y+b[1]*s],ra*s,rb*s,h*s))
const fallen=[[[0,0],[1.5,.05],.42,.36,.5],[[-.7,.1],[-.6,.1],.32,.3,.5],[[1.5,.05],[2.7,.35],.3,.22,.4],[[2.7,.35],[3.6,-.1],.22,.16,.35],[[.2,-.15],[1.3,-.35],.16,.13,.4],[[1.5,-.1],[3.3,-.3],.26,.16,.35]]
const rider=[[[0,.9],[1.1,.95],.34,.36,.35],[[1.1,1.05],[1.6,1.65],.24,.16,.35],[[1.6,1.65],[1.95,1.45],.16,.12,.35],[[.1,.7],[-.2,0],.13,.08,.3],[[1.1,.7],[1.4,.1],.13,.08,.3],[[.55,1.2],[.6,1.95],.2,.2,.38],[[.62,2.25],[.63,2.27],.17,.17,.38],[[.6,1.8],[1.2,2.1],.09,.06,.35]]
const strokes=[
  // A fan of rays beside the niche, an eagle, a fury over a rearing horse, and the fallen below.
  wing([3.2,18.9],[[3.9,21.6],[4.9,21.5],[5.9,21.2],[6.8,20.8],[7.4,20.2],[7.7,19.4],[7.6,18.6],[7,17.9]],.34,.34),
  wing([15.2,16.6],[[8.6,18.9],[8.2,18.2],[8.4,17.5],[9.2,17],[10.6,16.6]],.4,.42),wing([16.2,16.5],[[21.6,16.9],[22.3,16.3],[21.9,15.8],[20.6,15.5]],.36,.36),dash([14.6,16.2],[17,16.1],.55,.4,.6),dash([17,16.3],[17.8,16.6],.34,.22,.62),dash([17.8,16.6],[18.2,16.35],.2,.08,.55),
  dash([6.2,15.2],[8.8,14.9],.42,.5,.7),dash([8.8,14.9],[11.2,14.5],.62,.52,.85),dash([12,14.3],[12.25,14.15],.5,.42,1.05),dash([12.5,14.1],[12.65,14.05],.12,.1,1.15),...[0,1,2,3].map(i=>dash([11.7,14.6+i*.02],[9.9-i*.5,15.4+i*.14],.13,.07,.95)),dash([11,14.6],[14.4,13.6],.28,.2,.65),dash([9.4,14.5],[13.2,13.3],.26,.18,.6),wing([8.8,15.1],[[15.2,15.2],[14.9,14.8],[14.2,14.6]],.26,.4),dash([4.4,15.4],[6.4,15.2],.24,.3,.6),dash([13,13.8],[14.8,13.1],.36,.24,.6),
  dash([5.6,9.3],[6.5,11.6],1.35,.95,.8),dash([6.5,11.6],[7.5,13],.9,.55,.9),dash([7.6,13.2],[9.5,12.4],.5,.27,1.05),dash([7.9,12.8],[8.1,12.75],.42,.4,1),dash([7.4,13.5],[7.2,14.1],.16,.08,.9),
  ...[0,1,2,3].map(i=>dash([5.4+i*.45,11.7+i*.5],[6.3+i*.36,11.9+i*.42],.16,.12,1.05)),dash([6.9,10.9],[8.9,11.1],.4,.27,.95),dash([8.9,11.1],[9.5,9.9],.26,.18,.9),dash([9.5,9.8],[9.85,9.6],.24,.2,.9),dash([6.6,9.8],[8.3,9.7],.36,.25,.85),dash([8.3,9.7],[8.4,8.8],.24,.18,.8),
  dash([10.6,8.6],[11.6,9.3],.36,.44,.7),dash([11.6,9.3],[12.3,10.4],.44,.2,.65),dash([4.4,8.6],[10.6,8.5],.24,.3,.6),
  ...pose(13.4,8.55,1.05,1,fallen),...pose(18.6,8.35,1,1,fallen),...pose(16.6,9.5,.85,-1,fallen),...pose(22.8,8.4,.8,1,fallen),
  dash([20.6,10.4],[20.7,9.9],.6,.42,.5),wing([20.7,10.7],[[19.8,11],[20.2,11.4],[20.8,11.5],[21.4,11.3]],.25,.35),
  ...pose(17.2,10.9,.75,1,rider),...pose(19.6,11.6,.62,1,rider),...pose(21.9,11.1,.68,1,rider),...pose(24.2,10.6,.62,1,rider),dash([13.6,10.9],[26.4,10.6],.1,.1,.3),dash([15.6,12.9],[24.4,12.9],.12,.1,.3)
]
const relief=(x,y)=>strokes.reduce((h,f)=>Math.max(h,f(x,y)),0)
/** The relief on one half of the front: at(u, y, h) gives the place h metres before the wall, u from the middle; way 1 or -1 for the half. */
export function battle(k,at,way,step=.17){
  const nx=Math.round(23.6/step),ny=Math.round(15/step),h=[],H=(i,j)=>h[j*(nx+1)+i]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)h.push(relief(3+i*step,7.6+j*step))
  // Smooth light over the ridges: the slope in the two directions of the wall, seen from three of its points.
  const q=(i,j)=>at(way*(3+i*step),7.6+j*step,H(i,j)||-.12),e=[at(1,10),at(0,10),at(0,11),at(0,10,1)],[along,up,out]=[0,2,3].map(i=>e[i].map((v,c)=>v-e[1][c]))
  const light=(i,j)=>{const h=(a,b)=>H(Math.max(0,Math.min(nx,a)),Math.max(0,Math.min(ny,b))),a=(h(i-1,j)-h(i+1,j))/2/step*way,b=(h(i,j-1)-h(i,j+1))/2/step,n=out.map((v,c)=>v+along[c]*a+up[c]*b),l=Math.hypot(...n);return n.map(v=>v/l)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(H(i,j)||H(i+1,j)||H(i,j+1)||H(i+1,j+1)){
    const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];if(way>0)c.reverse()
    k.quad(...c.map(v=>q(...v)),c.map(([a,b])=>[(3+a*step)*way,7.6+b*step]),c.map(v=>light(...v)))
  }
}

/** Letters as strokes in a square of one metre. */
const LETTERS={A:[[0,0],[.35,1],[.7,0],,[.14,.38],[.56,.38]],B:[[0,0],[0,1],[.45,1],[.55,.78],[.4,.54],[0,.54],,[.4,.54],[.62,.28],[.48,0],[0,0]],E:[[.55,0],[0,0],[0,1],[.55,1],,[0,.52],[.45,.52]],G:[[.65,.82],[.4,1],[.12,.85],[0,.5],[.12,.14],[.4,0],[.66,.16],[.66,.45],[.4,.45]],I:[[.05,0],[.05,1]],K:[[0,0],[0,1],,[.6,1],[0,.45],,[.2,.6],[.62,0]],M:[[0,0],[.1,1],[.42,.3],[.74,1],[.84,0]],N:[[0,0],[0,1],[.62,0],[.62,1]],O:[[.35,0],[.08,.15],[0,.5],[.08,.85],[.35,1],[.62,.85],[.7,.5],[.62,.15],[.35,0]],R:[[0,0],[0,1],[.42,1],[.58,.76],[.42,.5],[0,.5],,[.25,.5],[.6,0]],S:[[.55,.85],[.3,1],[.05,.8],[.12,.58],[.48,.42],[.56,.2],[.3,0],[0,.14]],T:[[.32,0],[.32,1],,[0,1],[.64,1]],U:[[0,1],[0,.25],[.15,.02],[.45,.02],[.6,.25],[.6,1]],1:[[.05,.75],[.25,1],[.25,0]],3:[[.02,.86],[.28,1],[.5,.8],[.25,.54],[.55,.26],[.28,0],[0,.14]],8:[[.28,.53],[.06,.76],[.28,1],[.5,.76],[.28,.53],[.02,.26],[.28,0],[.54,.26],[.28,.53]],'.':[[.05,0],[.05,.06]]}
/** Raised letters: at(u, y) gives the place, u from left to right from the middle of the words. */
export function letters(k,words,at,high,thick){
  const wide=c=>c===' '?.5:Math.max(...LETTERS[c].filter(Boolean).map(p=>p[0]))+.32,long=[...words].reduce((s,c)=>s+wide(c),-.32);let u=-long/2
  for(const c of words){if(c!==' ')LETTERS[c].forEach((p,i,all)=>{const q=all[i+1];if(p&&q)k.beam(at((u+p[0])*high,p[1]*high),at((u+q[0])*high,q[1]*high),thick)});u+=wide(c)}
}
