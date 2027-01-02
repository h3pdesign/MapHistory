import {BLOCKS,OPEN,SLABS,box,inside,put} from './cityModel.js'

// The banks of the Elbe in Dresden. The outlines of the river come from scripts/elbe.py: one for the wide river of the survey of about
// 1781, one from 1857 on, when the quays stood. The heights of the quays are those of today's survey.
const IRON=[.17,.19,.19],GROUND=[.66,.61,.5],WIDE=26
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
// The part of a ring between the corners nearest to a and b, the shorter way round, with the land on its left or right (side).
export function stretch(ring,a,b){
  const near=p=>ring.reduce((best,q,i)=>length(q,p)<length(ring[best],p)?i:best,0),i=near(a),j=near(b),n=ring.length
  const go=step=>{const out=[ring[i]];for(let k=i;k!==j;)out.push(ring[k=(k+step+n)%n]);return out},long=way=>way.slice(1).reduce((sum,p,k)=>sum+length(way[k],p),0)
  const [one,two]=[go(1),go(-1)],way=long(one)<long(two)?one:two,k=way.length>>1,[p,q]=[way[Math.max(0,k-1)],way[k]||way[0]],l=length(p,q)||1
  const side=inside(ring,(p[0]+q[0])/2-(q[1]-p[1])/l*2,(p[1]+q[1])/2+(q[0]-p[0])/l*2)?-1:1
  return {way,side}
}
// Places along a line, one every `step` metres or a little more: x, z, and the direction there.
export function places(way,step){
  const long=way.slice(1).map((p,i)=>length(way[i],p)),all=long.reduce((a,b)=>a+b,0),n=Math.max(1,Math.floor(all/step)),out=[]
  let i=0,past=0
  for(let k=0;k<=n;k++){
    const d=all*k/n;while(i<long.length-1&&d>past+long[i])past+=long[i++]
    const t=Math.min(1,(d-past)/(long[i]||1)),[a,b]=[way[i],way[i+1]];out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
  }
  return out.map((p,k)=>{const a=out[Math.max(0,k-1)],b=out[Math.min(n,k+1)],l=length(a,b)||1;return [...p,(b[0]-a[0])/l,(b[1]-a[1])/l]})
}

/** The ground beside the river: it lies as low as the water up to the first metres of the bank, and flat behind the wall of a quay. */
export function elbeGround({heights,nx,ny,dx,dz,x1,z1,place,year,river},{level,quays}){
  const rings=river.parts.flatMap(p=>[p.ring,...p.holes]),reach=60,away=new Float32Array(nx*ny).fill(reach)
  for(const ring of rings)ring.forEach(([ax,az],i)=>{
    const [bx,bz]=ring[(i+1)%ring.length],ux=bx-ax,uz=bz-az,l=ux*ux+uz*uz||1
    const i0=Math.max(0,Math.ceil((Math.min(ax,bx)-reach+x1)/dx)),i1=Math.min(nx-1,Math.floor((Math.max(ax,bx)+reach+x1)/dx)),j0=Math.max(0,Math.ceil((Math.min(az,bz)-reach+z1)/dz)),j1=Math.min(ny-1,Math.floor((Math.max(az,bz)+reach+z1)/dz))
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const x=i*dx-x1,z=j*dz-z1,t=Math.max(0,Math.min(1,((x-ax)*ux+(z-az)*uz)/l)),n=j*nx+i
      away[n]=Math.min(away[n],Math.hypot(x-ax-t*ux,z-az-t*uz))
    }
  })
  for(let j=0;j<ny;j++){
    // Where the line through these points enters and leaves the water.
    const z=j*dz-z1,cuts=rings.flatMap(ring=>ring.flatMap(([ax,az],i)=>{const [bx,bz]=ring[(i+1)%ring.length];return az>z!==bz>z?[ax+(z-az)/(bz-az)*(bx-ax)]:[]})).sort((a,b)=>a-b)
    for(let i=0;i<nx;i++){
      const n=j*nx+i,x=i*dx-x1,wet=cuts.findIndex(c=>c>x)%2===1
      if(wet||away[n]<10)heights[n]=level
      else if(away[n]<reach)heights[n]=Math.max(level+1,Math.min(heights[n],level+1.2+(away[n]-10)*.32))
    }
  }
  const lines=quays.filter(([first])=>first<=year).map(([,a,b,top])=>{const ring=rings[0],{way,side}=stretch(ring,place(...a),place(...b)),xs=way.map(p=>p[0]),zs=way.map(p=>p[1]);const near=new Map(),cell=v=>Math.floor(v/40),r=WIDE+6
    // The pieces of the line near each square of 40 metres.
    way.slice(1).forEach(([bx,bz],i)=>{const [ax,az]=way[i];for(let a=cell(Math.min(ax,bx)-r);a<=cell(Math.max(ax,bx)+r);a++)for(let b=cell(Math.min(az,bz)-r);b<=cell(Math.max(az,bz)+r);b++){const k=a*9999+b;near.has(k)?near.get(k).push(i):near.set(k,[i])}})
    return {way,side,top,near,box:[Math.min(...xs)-WIDE-6,Math.max(...xs)+WIDE+6,Math.min(...zs)-WIDE-6,Math.max(...zs)+WIDE+6]}})
  // The nearest quay of a place on land, at most `wide` metres away.
  const behind=(x,z,wide)=>lines.find(({way,side,near,box:[xa,xb,za,zb]})=>{
    if(x<xa||x>xb||z<za||z>zb)return false
    let far=wide,land=false
    for(const i of near.get(Math.floor(x/40)*9999+Math.floor(z/40))||[]){
      const [ax,az]=way[i],[bx,bz]=way[i+1]
      const ux=bx-ax,uz=bz-az,l=ux*ux+uz*uz||1,t=((x-ax)*ux+(z-az)*uz)/l;if(t<(i?-.6:0)||t>(i<way.length-2?1.6:1))continue
      const e=Math.max(0,Math.min(1,t)),d=Math.hypot(x-ax-e*ux,z-az-e*uz);if(d<far){far=d;land=((x-ax)*-uz+(z-az)*ux)*side>0}
    }
    return far<wide&&land
  })
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const n=j*nx+i,line=away[n]>=10&&away[n]<WIDE+6&&behind(i*dx-x1,j*dz-z1,WIDE+6);if(line)heights[n]=line.top-.3}
  return (x,z)=>behind(x,z,WIDE)?.top
}

/** The wall of a quay with its railing, stairs down to the water, and the paved way behind it. */
export function elbeQuay(m,way,river,ground,top,ink='sooty'){
  // The first point lies on land to the right of its line, seen from above, where the ground is as high as the quay.
  const p=places(way,7.5),n=p.length-1,s=p.reduce((sum,[x,z,u,v])=>sum+Math.sign(ground(x-v*9,z+u*9)-ground(x+v*9,z-u*9)),0)>0?1:-1,posts=m.posts||m
  const q=(i,b,y)=>[p[i][0]-p[i][3]*b*s,y,p[i][1]+p[i][2]*b*s],foot=river-2.5,lean=(top-river)*.09
  const quad=(target,a,b,c,d,...rest)=>target.quad(...(s>0?[a,b,c,d]:[b,a,d,c]),...rest)
  // Its ends.
  for(const [i,turn] of [[0,1],[n,-1]]){const c=[q(i,WIDE,foot),q(i,-lean,foot),q(i,0,top),q(i,WIDE,top+.06)],d=turn*s>0?c:[c[1],c[0],c[3],c[2]];m.quad(...d,ink,BLOCKS,WIDE/1.5,(top-foot)/.6)}
  for(let i=0;i<n;i++){
    const j=i+1,l=length(p[i],p[j])
    quad(m,q(j,-lean,foot),q(i,-lean,foot),q(i,0,top-.35),q(j,0,top-.35),ink,BLOCKS,l/1.5,(top-foot)/.6)
    // A coping of large slabs stands out a little.
    quad(m,q(j,-.22,top-.35),q(i,-.22,top-.35),q(i,-.22,top+.12),q(j,-.22,top+.12),ink,BLOCKS,l/2.5,1)
    quad(m,q(j,-.22,top+.12),q(i,-.22,top+.12),q(i,.7,top+.12),q(j,.7,top+.12),'paving',SLABS,l/2.5,1)
    quad(m,q(j,.7,top+.06),q(i,.7,top+.06),q(i,WIDE,top+.06),q(j,WIDE,top+.06),GROUND,SLABS,l/1.4,17)
    const [x,z,ux,uz]=p[i],f={x,z,ux,uz}
    box(posts,f,-.28,.28,.2*s-.28,.2*s+.28,top+.1,top+1.2,ink)
    for(const [b,a,c] of [[.18,i,j],[.22,j,i]])posts.quad(q(a,b,top+.2),q(c,b,top+.2),q(c,b,top+1.02),q(a,b,top+1.02),IRON,OPEN,Math.round(l/.3),1)
    quad(posts,q(j,.14,top+1.04),q(i,.14,top+1.04),q(i,.26,top+1.04),q(j,.26,top+1.04),IRON)
    // Every 180 metres stairs run down along the wall.
    if(i%24!==11)continue
    const N=Math.max(8,Math.round((top-river-.3)/.34)),y=k=>top-(top-river-.3)*k/N,[c0,c1]=s>0?[-3-lean,.1]:[-.1,3+lean]
    for(let k=0;k<N;k++)box(m,f,k*.62,(k+1)*.62,c0,c1,foot,y(k+1),ink,GROUND,BLOCKS,1.5,.6)
    box(m,f,N*.62,N*.62+3.5,c0,c1,foot,y(N),ink,GROUND,BLOCKS,1.5,.6)
  }
}

/** A landing stage of the steamers: a pontoon with a little house on it, and a bridge to the bank. at lies on the shore. */
export function landingStage(m,ring,at,river,ground){
  const i=ring.reduce((best,q,k)=>length(q,at)<length(ring[best],at)?k:best,0),n=ring.length,a=ring[(i-1+n)%n],b=ring[(i+1)%n],l=length(a,b)||1,[x,z]=ring[i],posts=m.posts||m
  let f={x,z,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l};if(!inside(ring,...[0,2].map(k=>put(f,0,8,0)[k])))f={...f,ux:-f.ux,uz:-f.uz}
  const deck=river+.95,[gx,,gz]=put(f,0,-2,0),high=Math.max(deck+.2,ground(gx,gz)+.25)
  box(m,f,-17,17,15,20.5,river-.5,deck,[.23,.24,.23],[.5,.42,.3]);box(m,f,-4.5,4.5,16.4,19.4,deck,deck+2.6,[.78,.75,.66],[.33,.36,.36]);box(m,f,-5.2,5.2,15.9,19.9,deck+2.6,deck+2.8,[.33,.36,.36])
  for(const c of [-15.5,-9,9,15.5])box(posts,f,c-.18,c+.18,15.3,15.66,deck,deck+1,IRON)
  for(const e of [-1.3,1.3]){
    m.quad(put(f,e-.12,-2,high-.5),put(f,e-.12,15.5,deck-.2),put(f,e-.12,15.5,deck+1.1),put(f,e-.12,-2,high+1),IRON,OPEN,34,1);m.quad(put(f,e+.12,15.5,deck-.2),put(f,e+.12,-2,high-.5),put(f,e+.12,-2,high+1),put(f,e+.12,15.5,deck+1.1),IRON,OPEN,34,1)
  }
  m.quad(put(f,-1.3,-2,high),put(f,-1.3,15.5,deck+.08),put(f,1.3,15.5,deck+.08),put(f,1.3,-2,high),[.5,.42,.3])
  m.quad(put(f,1.3,-2,high-.2),put(f,1.3,15.5,deck-.1),put(f,-1.3,15.5,deck-.1),put(f,-1.3,-2,high-.2),IRON)
}
