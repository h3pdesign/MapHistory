// The surface of a clothed body, on which the soldiers of src/land/soldiers.js wear straps, lapels, pockets and buttons.
// A place on it is a height and an angle around the body: 0 in front, a quarter turn to the right hand, half a turn behind.
import {dice} from './kit.js'

const TAU=Math.PI*2,power=2.35,round=48
export const bell=(v,at,wide)=>Math.exp(-(((v-at)/wide)**2)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
/** Values between rows, on a smooth line. at is where in the rows: 0 to their number less one. */
const between=(rows,at)=>{const i=Math.max(0,Math.min(rows.length-2,Math.floor(at))),t=at-i,q=j=>rows[Math.max(0,Math.min(rows.length-1,j))],[a,b,c,d]=[q(i-1),q(i),q(i+1),q(i+2)];return b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k]))))}
// Height of the body, how far it reaches to the front, to the back and to each side
const trunk=[[.93,.113,.128,.166],[1,.107,.112,.157],[1.06,.107,.1,.15],[1.14,.116,.103,.156],[1.24,.13,.116,.172],[1.33,.131,.126,.185],[1.4,.112,.122,.184],[1.445,.088,.108,.155],[1.475,.07,.088,.112],[1.505,.06,.072,.078],[1.54,.057,.064,.064]]
// The same for every half centimetre, as it is asked for very often
const fine=Array.from({length:124},(_,j)=>{const h=.93+j*.005,i=Math.max(1,trunk.findIndex(r=>r[0]>=h-1e-9));return h>=1.54?trunk.at(-1):between(trunk,i-1+(h-trunk[i-1][0])/(trunk[i][0]-trunk[i-1][0]))})
const outline=h=>{const x=Math.max(0,Math.min(122.999,(h-.93)*200)),i=Math.floor(x),t=x-i,a=fine[i],b=fine[i+1];return [h,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t]}

/** Creases of cloth: ridges with a valley at their side. each: place along, angle, slant, width, reach around, height. */
export function creases(list){
  // Asked for all around at one height after the other, so the creases near that height are kept
  let last=NaN,near=[]
  return (u,w)=>{if(u!==last)last=u,near=list.filter(([at,,slant,wide,reach])=>Math.abs(u-at)<3.4*wide+2.2*reach*Math.abs(slant));let sum=0;for(const [at,angle,slant,wide,reach,high] of near){let a=(w-angle)%TAU;if(a>Math.PI)a-=TAU;else if(a<-Math.PI)a+=TAU;if(Math.abs(a)>reach*2.2)continue;const x=(u-at-slant*a)/wide;if(x>-2.4&&x<3.4)sum+=high*(Math.exp(-x*x)-.6*Math.exp(-((x-1.25)**2)))*Math.exp(-((a/reach)**2))}return sum}
}
/** Creases of a sleeve or a leg: most where it bends (at a part of its length) and above the hem. inside: the angle of the inner side of the bend. */
export function limbCreases(seed,bend,inside,much=.006,many=13){
  const roll=dice(seed*977+13),list=[]
  for(let i=0;i<many;i++){const near=i<many*.55,at=near?bend+(roll()-.5)*.24:i<many*.8?.8+roll()*.16:.12+roll()*.25;list.push([at,near?inside+(roll()-.5)*1.6:roll()*TAU,(roll()-.5)*.07,.013+roll()*.012,.7+roll()*.8,much*(.55+roll()*.6)])}
  return creases(list)
}

/**
 * more: how much wider the clothes are than the body; skirt: height of the hem; flare: how far it stands out; legs: thighs that lift it, [hip, knee, foot], room: how thick their cloth is;
 * pleats: number of folds of the skirt, deep: their depth; much: height of the creases on the body.
 */
export function garment(k,{more=0,skirt=.9,flare=.05,legs=[],room=.01,pleats=9,deep=.008,much=.004,belted=false,seed=1}){
  const roll=dice(seed*613+7),low=.96,rows=Math.max(2,Math.ceil((low-skirt)/.035)+1),wide=[],away=Array(round).fill(0)
  // From the hips down cloth hangs around the legs: at each height the tightest outline without a hollow.
  if(skirt<low)for(let r=0;r<rows;r++){
    const t=r/(rows-1),h=low-(low-skirt)*t,[,f,b,s]=outline(h),out=more+flare*t
    for(let j=0;j<round;j++){
      const a=j/round*TAU,c=Math.cos(a),q=Math.sin(a),p=power/(power-1);let far=(Math.abs(((c>0?f:b)+out)*c)**p+Math.abs((s+out)*q)**p)**(1/p)
      for(const [hip,knee,foot] of legs)for(const [m,n,R,S] of [[hip,knee,.1,.074],[knee,foot,.074,.055]])for(let i=0;i<=8;i++){const [x,y,z]=mix(m,n,i/8),g=R+(S-R)*i/8+room,d=Math.abs(y-h);if(d<g)far=Math.max(far,x*c+z*q+Math.sqrt(g*g-d*d))}
      away[j]=Math.max(far,away[j])
    }
    wide.push(Array.from({length:round},(_,i)=>{let near=9;for(let j=0;j<round;j++){const c=Math.cos((i-j)/round*TAU);if(c>.05)near=Math.min(near,away[j]/c)}return near}))
  }
  const tight=(h,c,s)=>{const [,f,b,w]=outline(h),q=belted?-.004*bell(h,1.005,.025)+.012*bell(h,1.085,.04):0;return ((Math.abs(c)/((c>0?f:b)+more+q))**power+(Math.abs(s)/(w+more+q))**power)**(-1/power)}
  const radius=(h,a)=>{
    const c=Math.cos(a),s=Math.sin(a)
    if(h>=low||!wide.length)return tight(h,c,s)
    const y=Math.min(rows-1,(low-h)/(low-skirt)*(rows-1)),i=Math.min(rows-2,Math.floor(y)),x=((a/TAU)%1+1)%1*round,j=Math.floor(x),t=x-j,u=y-i,q=r=>wide[r][j%round]*(1-t)+wide[r][(j+1)%round]*t,far=q(i)*(1-u)+q(i+1)*u,blend=Math.min(1,(low-h)/.05)
    return blend<1?far*blend+tight(h,c,s)*(1-blend):far
  }
  // Creases at the armpits, on the back and above the waist
  const list=[];for(const s of [-1,1]){for(let i=0;i<3;i++)list.push([1.36-i*.055-roll()*.02,s*(.95+roll()*.3),s*(.05+roll()*.05),.011+roll()*.008,.45,much*(.7+roll()*.6)],[1.33-i*.07,Math.PI-s*(.9+roll()*.3),-s*.05,.013,.5,much*(.7+roll()*.5)]);for(let i=0;i<4;i++)list.push([1.04+i*.022+roll()*.012,s*(1.1+roll()*1.2),(roll()-.5)*.03,.008+roll()*.005,.5+roll()*.4,much*(.6+roll()*.7)])}
  const crumple=creases(list),turn=roll()*6,relief=(h,a)=>(h>.99?crumple(h,a):0)+(h<low?(low-h)/(low-Math.min(skirt,.8))*deep*(Math.cos(a*pleats+turn+Math.sin(a*2))+.4*Math.sin(a*(pleats+4)+turn*2)):0)
  /** A place on the surface, d metres in front of it. folded: with its creases. */
  function on(h,a,d=0,folded=false){
    const e=.004,c=Math.cos(a),s=Math.sin(a),r=radius(h,a)+(folded?relief(h,a):0)
    if(!d)return [r*c,h,r*s]
    const rh=(radius(h+e,a)-radius(h-e,a))/(2*e),ra=(radius(h,a+.02)-radius(h,a-.02))/(.04*r),l=d/Math.hypot(1,rh,ra)
    return [r*c+l*(c+ra*s),h-l*rh,r*s+l*(s-ra*c)]
  }
  const normal=(h,a)=>unit(sub(on(h,a,.01),on(h,a)))
  /** The angle of a place z to the side at a height, in front or behind. */
  const angle=(h,z,behind=false)=>{let a=behind?Math.PI:0;for(let i=0;i<6;i++){const r=radius(h,a),s=Math.max(-.98,Math.min(.98,z/r));a=behind?Math.PI-Math.asin(s):Math.asin(s)}return a}
  /** The cloth itself from one height to another, closed all around. */
  function body(look,from,to,{d=0,fold=true,relief:extra,n=44,step=.022}={}){
    const many=Math.max(2,Math.ceil((to-from)/step)+1),rings=[]
    // Below the hem the cloth turns in, so that one looks up into it.
    if(from<.9)rings.push([from+.09,-.02],[from+.004,-.007])
    for(let i=0;i<many;i++)rings.push([from+(to-from)*i/(many-1),0])
    k.loft(rings.map(([h,inner])=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,p=on(h,a,0,fold),r=Math.hypot(p[0],p[2]),g=(r+d+inner+(extra?extra(h,a):0))/r;return [p[0]*g,h,p[2]*g]})),look,{smooth:true})
  }
  /** A strap along places [height, angle]. */
  function strap(path,width,look,{d=.004,thick=.004,steps=5}={}){
    const many=(path.length-1)*steps,middle=Array.from({length:many+1},(_,i)=>between(path,i/steps)),points=middle.map(([h,a])=>on(h,a))
    k.loft(points.map((p,i)=>{
      const t=unit(sub(points[Math.min(many,i+1)],points[Math.max(0,i-1)])),side=cross(normal(...middle[i]),t),at=(f,out)=>{const q=p.map((v,j)=>v+side[j]*width/2*f);return on(Math.min(1.535,q[1]),Math.atan2(q[2],q[0]),out)}
      return [at(-1,-.002),at(-1,d+thick*.5),at(-.6,d+thick),at(.6,d+thick),at(1,d+thick*.5),at(1,-.002)]
    }),look,{smooth:true})
  }
  /** A piece of cloth or leather that lies on the body. rows: [height, from this angle, to that angle]. */
  function patch(rows,look,{d=.002,thick=.004,n=4,steps=2,fold=true}={}){
    const many=(rows.length-1)*steps,line=Array.from({length:many+1},(_,i)=>between(rows,i/steps))
    k.loft(Array.from({length:n+1},(_,j)=>{const t=j/n,edge=j===0||j===n?.35:1,at=([h,a,b],out)=>on(h,a+(b-a)*t,out,fold);return [...line.map((r,i)=>at(r,d+thick*(i&&i<many?edge:.35))),...line.map(r=>at(r,-.003)).reverse()]}),look,{smooth:true})
  }
  /** Draws with x out of the body and y up along it. */
  const stand=(h,a,draw,d=0)=>k.frame(on(h,a,d),normal(h,a),[0,1,0],draw)
  const button=(h,a,r,look,d=.004)=>stand(h,a,()=>k.turned([[-.002,r*.9],[.002,r],[.0035,r*.6],[.0045,0]],look,{n:9}),d)
  const seam=(path,look,r=.0013,d=.002)=>k.tube(path.map(([h,a])=>on(h,a,d)),path.map(()=>r),look,{n:4,steps:3})
  return {on,angle,normal,radius,body,strap,patch,stand,button,seam,skirt}
}
