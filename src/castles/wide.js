import {within} from './kit.js'

// An old town larger than its .dem: the ground, houses, trees and lanes beyond, from a file that scripts/castle_wide.py writes to towns/.
const NEAR=240,EDGE=249

/** text: the export of a file towns/<id>Wide.js. Gives {land(x, z, natural): the height of the ground, natural is that of the .dem; houses: as survey() gives them; trees: [[x, z, height]]; lanes: [[[x, z, free to the left, free to the right]]]}. */
export function wideOf(text){
  const raw=atob(text);let i=0
  const next=()=>{let v=0,s=1,c;do{c=raw.charCodeAt(i++);v+=(c&127)*s;s*=128}while(c>127);return v%2?-(v+1)/2:v/2},times=(n,f)=>Array.from({length:n},f)
  const grids=times(2,()=>{
    const [w,n,step,cols,rows]=times(5,next),h=new Float32Array(cols*rows);let first=0
    for(let j=0;j<rows;j++){let y=first+=next();h[j*cols]=y/10;for(let k=1;k<cols;k++)h[j*cols+k]=(y+=next())/10}
    const at=(x,z)=>{const a=(x-w)/step,b=(z-n)/step,k=Math.min(cols-2,Math.floor(a)),j=Math.min(rows-2,Math.floor(b)),u=a-k,v=b-j,q=j*cols+k;return (h[q]*(1-u)+h[q+1]*u)*(1-v)+(h[q+cols]*(1-u)+h[q+cols+1]*u)*v}
    // How far a place lies inside.
    return {at,inside:(x,z)=>Math.min(x-w,w+(cols-1)*step-x,z-n,n+(rows-1)*step-z)}
  })
  const mix=(a,b,t)=>t<=0?a:t>=1?b:a+(b-a)*t*t*(3-2*t),[fine,far]=grids
  const last=[0,0,0],houses=times(next(),()=>{
    const [np,nf]=[next(),next()],points=times(np,()=>{for(let j=0;j<3;j++)last[j]+=next();return [last[0]/10,last[2]/10,last[1]/10]})
    const ring=n=>{let at=0;return times(n,()=>points[at+=next()])},faces=times(nf,()=>{const v=next(),more=v%2?next()-1:0;return [(v>>1)%4,[ring(v>>3),...times(more,()=>ring(next()))]]})
    const base=Math.min(...points.map(p=>p[1])),foot=faces.filter(f=>f[0]===2).map(f=>f[1][0].map(p=>[p[0],p[2]]))
    // The foot goes deeper, so that no gap opens on a slope.
    for(const p of points)if(p[1]<base+.06)p[1]=base-3
    return {points,faces,base,top:Math.max(...points.map(p=>p[1])),foot,above:null}
  })
  let a=0,b=0;const trees=times(next(),()=>[a+=next(),b+=next(),next()])
  a=b=0;const lanes=times(next(),()=>times(next(),()=>[(a+=next())/10,(b+=next())/10,next()/10,next()/10]))
  return {houses,trees,lanes,land(x,z,natural){
    const d=Math.max(Math.abs(x),Math.abs(z)),e=far.inside(x,z);if(d<NEAR||e<=0)return natural
    const f=fine.inside(x,z),y=f<=0?mix(natural,far.at(x,z),e/300):mix(mix(natural,far.at(x,z),e/300),fine.at(x,z),f/40)
    return mix(natural,y,(d-NEAR)/(EDGE-NEAR))
  }}
}
/**
 * The lanes as strips of cobbles that follow the ground, up to the fronts at both sides. clear(x, z): where none is drawn; look(x, z, wide): [ink, kind] of a piece.
 * places: open squares as [[ring]], laid in cells of `cell` metres.
 */
export function lanesOf(k,lanes,ground,{look,clear=()=>false,up=.12,places=[],cell=3}){
  const uv=q=>[q[0],-q[2]],quad=(...q)=>k.quad(...q,q.map(uv))
  for(const lane of lanes){
    const wide=lane.reduce((s,q)=>s+q[2]+q[3],0)/lane.length,across=wide>3.4?2:1
    const rows=lane.map(([x,z,l,r],i)=>{
      const a=lane[Math.max(0,i-1)],b=lane[Math.min(lane.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[(b[1]-a[1])/d,-(b[0]-a[0])/d]
      return Array.from({length:across+1},(_,j)=>{const o=l-(l+r)*j/across,X=x+n[0]*o,Z=z+n[1]*o;return [X,ground(X,Z)+up,Z]})
    })
    for(let i=1;i<rows.length;i++){
      const [x,z]=[(lane[i][0]+lane[i-1][0])/2,(lane[i][1]+lane[i-1][1])/2];if(clear(x,z))continue
      const [ink,kind]=look(x,z,wide);k.using({ink,kind,loose:true},()=>{for(let j=0;j<across;j++)quad(rows[i-1][j+1],rows[i][j+1],rows[i][j],rows[i-1][j])})
    }
  }
  for(const ring of places){
    const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]),[ink,kind]=look((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2,20)
    k.using({ink,kind,loose:true},()=>{for(let x=Math.min(...xs);x<Math.max(...xs);x+=cell)for(let z=Math.min(...zs);z<Math.max(...zs);z+=cell)if(within(ring,x+cell/2,z+cell/2)){const p=(a,b)=>[a,ground(a,b)+up+.03,b];quad(p(x,z+cell),p(x+cell,z+cell),p(x+cell,z),p(x,z))}})
  }
}
