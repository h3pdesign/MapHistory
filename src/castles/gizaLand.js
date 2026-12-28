import {area,grow,within} from './kit.js'
import {GROUND} from './towns/giza.js'

// The ground of Giza in metres around 31.1335 E, 29.9760 N: x to the east, z to the south. Level 0 is the pavement of Khufu's pyramid, 60 m above the sea.
export const FIRST=-2528,NOW=1800
/** The three pyramids: middle, half the side, height, level of the foot, courses. After Petrie's survey. */
export const KHUFU={x:68.5,z:-351.5,half:115.18,high:146.7,y:0,rows:201},KHAFRE={x:-266,z:1.9,half:107.63,high:143.87,y:10,rows:190},MENKAURE={x:-505.9,z:387.7,half:52.75,high:65.5,y:12.5,rows:78}
export const FLOOR=-40,VALLEY=-42
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const cells=new Float32Array(61*61);{const all=GROUND.replace(/\s/g,'');for(let i=0;i<cells.length;i++)cells[i]=(parseInt(all.slice(i*2,i*2+2),36)-480)/8}
/** Measured ground, rounded between the points of the grid. */
function given(x,z){
  const u=Math.max(.51,Math.min(59.49,(x+1200)/40)),v=Math.max(.51,Math.min(59.49,(z+1200)/40)),i=Math.round(u),j=Math.round(v),s=u-i,t=v-j,w=q=>[(.5-q)**2/2,.75-q*q,(.5+q)**2/2],a=w(s),b=w(t);let y=0
  for(let q=0;q<3;q++)for(let p=0;p<3;p++)y+=cells[(j+q-1)*61+i+p-1]*a[p]*b[q]
  return y
}
export const near=(ring,x,z,closed=true)=>{let best=1e9;for(let i=0;i<ring.length-(closed?0:1);i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));best=Math.min(best,Math.hypot(ax+dx*t-x,az+dz*t-z))}return best}
/** Distance to a ring, below 0 inside it. */
export const off=(ring,x,z)=>near(ring,x,z)*(within(ring,x,z)?-1:1)
export const box=(x0,x1,z0,z1)=>[[x0,z0],[x0,z1],[x1,z1],[x1,z0]]
/** The edge of the desert above the fields of the Nile, from north to south. */
export const EDGE=[[-1500,-3600],[-900,-1700],[-560,-1080],[-260,-930],[30,-780],[170,-690],[300,-600],[390,-520],[500,-430],[560,-330],[556,-250],[530,-150],[515,-20],[512,245],[600,300],[700,390],[735,470],[720,620],[690,760],[720,1000],[830,1700],[1100,3600]]
const FIELDS=[...EDGE,[4200,3600],[4200,-3600]]
export const lower=(x,z)=>x>-1500&&Math.abs(z)<3600&&within(FIELDS,x,z)
/** Level grounds: [ring, level, how far it runs out, first year, last year]. */
const square=(p,m)=>box(p.x-p.half-m,p.x+p.half+m,p.z-p.half-m,p.z+p.half+m)
const LEVEL=[[square(KHUFU,16),0,22],[box(182,240,-382,-320),-.2,12],[square(KHAFRE,20),10,5],[box(-160,-34,-26,30),9.6,14],[square(MENKAURE,8),12.5,9],[box(-454,-392,358,416),12.3,10],
  [box(-625,-470,460,512),12,14],[box(432,506,40,172),FLOOR,9],[box(246,306,358,416),-36.5,14],[box(160,222,262,318),-27,14],[box(232,292,-346,-178),-1,9]]
/** The hollow cut around the Sphinx, open to the east. */
export const HOLLOW=[[438,46],[391,42],[352,47],[339,55],[336,75],[340,91],[352,98],[395,101],[438,100]]
/** Hollows whose walls are drawn by hand: [ring, floor, first year, last year]. The land is pressed down below them. */
export const PITS=[[HOLLOW,FLOOR,-2519,1e4]]
/** Boat pits of the kings, [x, z, length, width, along x]. Two on the south side of Khufu's pyramid were covered. */
export const BOATS=[[196.5,-421,51.5,7.5,0],[196.5,-289,51.5,7.5,0],[214,-356,22,3.8,1],[45,-221.5,31.2,2.6,1],[96,-221.5,31.2,2.6,1],[-131,-30,27,4,1],[-131,36,27,4,1],[-107,-33,22,4,1],[-107,39,22,4,1],[-92,45,21,4,1]]
const PRESSED=BOATS.map(([x,z,l,w,along])=>along?box(x-l/2,x+l/2,z-w/2,z+w/2):box(x-w/2,x+w/2,z-l/2,z+l/2))
/** The ground as it was, without what is dug out of it. */
export function base(x,z,natural=given(x,z),year=0){
  const rim=1200-Math.max(Math.abs(x),Math.abs(z));let y=rim<=0?natural:given(x,z);if(rim>0&&rim<160)y=natural+(y-natural)*soft(rim,0,160)
  for(const [ring,level,out] of year>FIRST?LEVEL:LEVEL.slice(0,1)){const [a,,c]=ring;if(x<a[0]-out||x>c[0]+out||z<a[1]-out||z>c[1]+out)continue;const d=Math.max(0,off(ring,x,z));if(d<out)y=level+(y-level)*soft(d,0,out)}
  return y
}
export function land(x,z,natural,year){
  let y=base(x,z,natural,year)
  if(year<=NOW){if(y<-30&&lower(x,z)&&x>-1400)y=Math.min(y,-44.5)}
  if(x>-160&&x<460&&z>-460&&z<120){
    if(year>FIRST&&x>320&&z>30&&off(HOLLOW,x,z)<1)return FLOOR-3
    if(year>FIRST)for(const r of PRESSED)if(off(r,x,z)<4.6)return y-9
  }
  return y
}
export {area,grow,given}
