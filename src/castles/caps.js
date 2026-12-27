import {face} from './facade.js'
import {IRON,SLATE,WOOD} from './kit.js'

/** Closed roofs of any shape with their eaves, plain spikes and wooden galleries. kit: the kit of kit.js; m: its mason of facade.js. */
export function caps(k,m){
  const {block,loose}=m
  /**
   * A roof over a ring: faces of [x, z, y] that share their edges, closed down to `base`, with eaves that stand out by `over`.
   * dry: edges, by the middle of them, that need no eaves.
   */
  function cap(faces,base,{ink='#6b6058',over=.4,skirt,bare=()=>false}={}){
    const edges=new Map(),key=q=>q.join()
    const up=faces.map(f=>{let s=0;f.forEach((a,i)=>{const b=f[(i+1)%f.length];s+=a[0]*b[1]-a[1]*b[0]});return s>0?[...f].reverse():f})
    for(const f of up)f.forEach((a,i)=>{const b=f[(i+1)%f.length],back=key(b)+key(a);edges.has(back)?edges.delete(back):edges.set(key(a)+key(b),[a,b,f])})
    const V=q=>[q[0],q[2],q[1]],normal=f=>{let x=0,y=0,z=0;f.forEach((a,i)=>{const b=f[(i+1)%f.length];x+=(a[2]-b[2])*(a[1]+b[1]);y+=(a[1]-b[1])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[2]+b[2])});const l=Math.hypot(x,y,z);return [x/l,y/l,z/l]}
    const lay=(f,n)=>{const l=Math.hypot(n[0],n[2])||1,u=[n[2]/l,-n[0]/l],t=q=>l<.03?[q[0],q[1]]:[q[0]*u[0]+q[1]*u[1],q[2]/Math.max(l,.2)];for(let i=1;i<f.length-1;i++)k.tri(V(f[0]),V(f[i]),V(f[i+1]),[t(f[0]),t(f[i]),t(f[i+1])])}
    k.using({ink,kind:SLATE},()=>{for(const f of up)lay(f,normal(f))})
    k.using({...skirt},()=>{
      for(const [a,b] of edges.values())if(a[2]>base+.01||b[2]>base+.01)k.quad([a[0],base,a[1]],[b[0],base,b[1]],V(b),V(a))
      const ring=[],left=[...edges.values()];let q=left[0][0];while(left.length){const i=left.findIndex(e=>key(e[0])===key(q));if(i<0)break;ring.push([q[0],q[1]]);q=left.splice(i,1)[0][1]}
      k.lid(ring,base,[],true)
    })
    if(over)k.using({ink,kind:SLATE,loose:true},()=>{
      for(const [a,b,f] of edges.values()){
        const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=normal(f),o=[-(b[1]-a[1])/l,(b[0]-a[0])/l],fall=n[0]*o[0]+n[2]*o[1]
        if(l<.6||fall<.2||bare((a[0]+b[0])/2,(a[1]+b[1])/2))continue
        const d=over*fall/n[1],out=q=>[q[0]+o[0]*over,q[1]+o[1]*over,q[2]-d],A=out(a),B=out(b),low=q=>[q[0],q[1],q[2]-.13]
        lay([A,B,b,a],n);lay([low(a),low(b),low(B),low(A)],[-n[0],-n[1],-n[2]]);k.quad(V(low(A)),V(low(B)),V(B),V(A))
      }
    })
  }
  /** A plain iron spike with a knob near its foot. */
  const spike=(x,y,z,h)=>loose('#565a5c',IRON,()=>{k.cone(x,z,.1,.025,y-.3,y+h,6);k.cone(x,z,.05,.17,y+h*.16,y+h*.22,8);k.cone(x,z,.17,.05,y+h*.22,y+h*.28,8)})
  /** A gallery of wood on the inner side of a wall: floor, posts, breast of boards. path: its open edge, back: metres to the wall. */
  function gallery(path,y,top,back,{every=2.4,high=1.05,legs,ink='#6d543d'}={}){
    loose(ink,WOOD,()=>{for(let i=0;i<path.length-1;i++){const f=face(path[i],path[i+1]),n=Math.max(1,Math.round(f.long/every)),q=(u,h,o)=>{const [x,z]=f.at(u,o);return [x,h,z]}
      block(f,0,f.long,y-.16,y,.05,-back);block(f,0,f.long,y,y+high,.04,-.04);block(f,0,f.long,y+high,y+high+.1,.08,-.08);block(f,0,f.long,top-.2,top,.1,-.1)
      for(let j=0;j<=n;j++){const u=Math.min(f.long-.09,Math.max(.09,f.long*j/n));k.beam(q(u,legs??y-.2,0),q(u,top,0),.18);k.beam(q(u,top-.9,0),q(Math.min(f.long,u+.7),top-.1,0),.11);if(legs===undefined)k.beam(q(u,y-1.1,-back),q(u,y-.15,-.1),.14)}}})
  }
  return {cap,gallery,spike}
}
