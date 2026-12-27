// The skin of a car body as one smooth surface through a few lines that run from the middle of the tail along the side to the middle of the nose,
// the lowest first and the middle of the roof or bonnet last. A key of a line is [x, y, z, t]: t is its place along the car, x itself where it is left out.
// A place on the skin is (t, v), where v counts the lines: 0 is the lowest, 1.5 lies half way between the second and the third.
import * as T from 'three'

/** A natural cubic spline through rows of [u, …values]. Gives a function of u. */
function spline(u,rows){
  const n=u.length,wide=rows[0].length
  if(n===2)return q=>{const k=(q-u[0])/(u[1]-u[0]||1);return rows[0].map((a,i)=>a+(rows[1][i]-a)*k)}
  const h=u.slice(1).map((b,i)=>b-u[i]||1e-9),m=Array.from({length:wide},(_,w)=>{
    const c=new Float64Array(n),d=new Float64Array(n),out=new Float64Array(n)
    for(let i=1;i<n-1;i++){
      const a=h[i-1],b=2*(h[i-1]+h[i]),r=6*((rows[i+1][w]-rows[i][w])/h[i]-(rows[i][w]-rows[i-1][w])/h[i-1]),l=b-a*c[i-1]
      c[i]=h[i]/l;d[i]=(r-a*d[i-1])/l
    }
    for(let i=n-2;i>0;i--)out[i]=d[i]-c[i]*out[i+1]
    return out
  })
  return q=>{
    let i=0;while(i<n-2&&q>u[i+1])i++
    const a=(u[i+1]-q)/h[i],b=(q-u[i])/h[i],k=h[i]*h[i]/6
    return rows[i].map((r,w)=>a*r+b*rows[i+1][w]+((a**3-a)*m[w][i]+(b**3-b)*m[w][i+1])*k)
  }
}
const span=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)

/**
 * The surface through lines. creases are the numbers of lines at which the skin has an edge. A line that ends on the middle plane (z 0) meets its
 * mirror image there without an edge, and so does the last line if it lies on it.
 */
export function shell(lines,{creases=[]}={}){
  const last=lines.length-1,time=k=>k[3]??k[0],t0=time(lines[0][0]),t1=time(lines[0].at(-1)),turn=p=>[p[0],p[1],-p[2]]
  const runs=lines.map(keys=>{
    const u=keys.map(time),rows=keys.map(k=>k.slice(0,3)),n=u.length
    // Two keys from the other side at each end
    if(Math.abs(rows[0][2])<1e-6&&rows.some(r=>r[2]))for(const i of [1,3]){u.unshift(2*u[i-1]-u[2*i-1]);rows.unshift(turn(rows[2*i-1]))}
    if(Math.abs(rows.at(-1)[2])<1e-6&&rows.some(r=>r[2])){const e=u.length-1;for(const i of [1,2]){u.push(2*u[e]-u[e-i]);rows.push(turn(rows[e-i]))}}
    if(n===1)return ()=>rows[0]
    return spline(u,rows)
  })
  const cuts=[0,...creases.filter(c=>c>0&&c<last),last],kept=new Map()
  const middle=lines[last].every(k=>Math.abs(k[2])<1e-6)
  /** The section at t: for each piece between creases a function of v. */
  function section(t){
    let s=kept.get(t)
    if(s)return s
    const p=runs.map(r=>r(t))
    s=cuts.slice(1).map((to,i)=>{
      const from=cuts[i],rows=p.slice(from,to+1),end=to===last&&middle
      const u=[0];for(let k=1;k<rows.length;k++)u.push(u[k-1]+Math.max(1e-4,Math.hypot(...rows[k].map((q,j)=>q-rows[k-1][j]))**.75))
      const own=u.length,all=[...u],points=[...rows]
      if(end)for(const k of [1,2])if(own-1-k>=0){all.push(2*u[own-1]-u[own-1-k]);points.push(turn(rows[own-1-k]))}
      const f=spline(all,points)
      return v=>{const w=Math.min(Math.max(v-from,0),own-1),k=Math.min(own-2,Math.floor(w));return f(u[k]+(u[k+1]-u[k])*(w-k))}
    })
    kept.set(t,s)
    return s
  }
  const pieceOf=v=>{for(let i=0;i<cuts.length-1;i++)if(v<=cuts[i+1]+1e-9)return i;return cuts.length-2}
  function at(t,v,piece=pieceOf(v)){
    if(t>t1&&Math.abs(lines[0].at(-1)[2])<1e-6)return turn(at(2*t1-t,v,piece))
    if(t<t0&&Math.abs(lines[0][0][2])<1e-6)return turn(at(2*t0-t,v,piece))
    if(v>last&&middle)return turn(at(t,2*last-v,piece))
    return section(Math.min(t1,Math.max(t0,t)))[piece](v)
  }
  /** The direction in which the skin faces at a place, for the side with positive z. */
  function normal(t,v,piece=pieceOf(v)){
    const e=.004*(t1-t0),lo=cuts[piece],hi=cuts[piece+1],free=piece===cuts.length-2&&middle
    const a=at(t+e,v,piece),b=at(t-e,v,piece),c=at(t,free?v+.04:Math.min(hi,v+.04),piece),d=at(t,Math.max(lo,v-.04),piece)
    const x=a.map((q,i)=>q-b[i]),y=c.map((q,i)=>q-d[i]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=Math.hypot(...n)
    if(l<1e-9)return [0,1,0]
    return n.map(q=>q/l)
  }
  /** The place of a section where it reaches a height (axis 1) or a distance from the middle (axis 2), searched from v lo to hi. */
  function find(t,value,axis=1,lo=0,hi=last){
    const steps=60
    let a=lo,fa=at(t,a)[axis]-value
    for(let i=1;i<=steps;i++){
      const b=lo+(hi-lo)*i/steps,fb=at(t,b)[axis]-value
      if(fa===0)return a
      if(fa*fb<=0){let p=a,q=b;for(let k=0;k<26;k++){const m=(p+q)/2;(at(t,m)[axis]-value)*fa>0?p=m:q=m}return (p+q)/2}
      a=b;fa=fb
    }
    return Math.abs(at(t,lo)[axis]-value)<Math.abs(at(t,hi)[axis]-value)?lo:hi
  }
  return {lines,last,t0,t1,cuts,at,normal,find}
}

/** A window or an opening in a skin between t a and b and v c and d, with round corners rt long and rv high. low and high can be functions that follow a line. ends: which of its ends have corners, as one at the middle of the car has none. foot: another height for its lower corners. */
export function hole([a,b],[c,d],rt=0,rv=0,{ends='ab',foot=rv,...more}={}){
  const lo=typeof c==='function'?c:()=>c,hi=typeof d==='function'?d:()=>d
  const corner=t=>{const k=ends.includes('a')&&t<a+rt?(a+rt-t)/rt:ends.includes('b')&&t>b-rt?(t-b+rt)/rt:0;return rt?1-Math.sqrt(Math.max(0,1-Math.min(1,k)**2)):0}
  const edge=rt?[0,.02,.08,.18,.32,.5,.72,1].flatMap(q=>[a+rt*q,b-rt*q]):[a,b]
  return {a,b,low:t=>Math.min(lo(t)+foot*corner(t),(lo(t)+hi(t))/2),high:t=>Math.max(hi(t)-rv*corner(t),(lo(t)+hi(t))/2),edge,...more}
}

/** Draws skins with a kit of src/land/kit.js. */
export function coach(kit){
  /** A sheet through rows of points, open at its edges. normals can be given for each point. */
  function grid(rows,look,normals){
    const n=rows[0].length,p=new Float32Array(rows.length*n*3),index=[],g=new T.BufferGeometry()
    rows.flat().forEach((q,i)=>p.set(q,i*3))
    for(let r=0;r<rows.length-1;r++)for(let i=0;i<n-1;i++){const a=r*n+i,b=a+1,c=a+n,d=c+1;index.push(a,b,c,b,d,c)}
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(index)
    if(normals)g.setAttribute('normal',new T.Float32BufferAttribute(normals.flat(2),3));else g.computeVertexNormals()
    kit.add(g,look)
  }
  /** Both halves of a skin. cols: places along the car, from and to: its lower and upper edge as functions of t, dense: rows for each step of v, off: metres that it lies above the surface. */
  function skin(s,{cols,from=()=>0,to=()=>s.last,holes=[],dense=8,off=0,look,edge=[],sides=[1,-1]}){
    const first=Math.min(...cols),end=Math.max(...cols),list=[...new Set([...cols,...edge,...holes.flatMap(h=>h.edge)].map(t=>Math.round(t*1e5)/1e5))].filter(t=>t>=first-1e-6&&t<=end+1e-6).sort((a,b)=>a-b)
    const breaks=[...new Set([list[0],...holes.flatMap(h=>[h.a,h.b]).map(t=>Math.round(t*1e5)/1e5).filter(t=>t>list[0]&&t<list.at(-1)),list.at(-1)])].sort((a,b)=>a-b)
    const p=[],n=[],index=[]
    for(let z=0;z<breaks.length-1;z++){
      const own=list.filter(t=>t>=breaks[z]&&t<=breaks[z+1]),mid=(breaks[z]+breaks[z+1])/2,active=holes.filter(h=>h.a<mid&&h.b>mid).sort((x,y)=>x.low(mid)-y.low(mid))
      const edges=[from,...active.flatMap(h=>[h.low,h.high]),to]
      for(let i=0;i<edges.length;i+=2)for(let c=0;c<s.cuts.length-1;c++){
        const lo=s.cuts[c],hi=s.cuts[c+1],clamp=v=>Math.min(hi,Math.max(lo,v)),ends=own.map(t=>[clamp(edges[i](t)),clamp(edges[i+1](t))]),most=Math.max(...ends.map(([a,b])=>b-a))
        if(most<1e-3)continue
        const rows=Math.max(1,Math.ceil(most*dense))
        // Beside another number of rows the edge follows the curve closely, so that no gap opens.
        for(const j of [0,own.length-1])if(breaks.length>2&&ends[j][1]-ends[j][0]>1e-5)for(let k=0;k<rows;k++){
          const from=p.length/3
          for(let i=0;i<=4;i++){const v=ends[j][0]+(ends[j][1]-ends[j][0])*(k+i/4)/rows,q=s.at(own[j],v,c),m=s.normal(own[j],v,c);p.push(...q.map((x,a)=>x+m[a]*off));n.push(...m)}
          for(let i=1;i<4;i++)index.push(from,from+i,from+i+1)
        }
        const start=p.length/3
        own.forEach((t,j)=>{for(let k=0;k<=rows;k++){const v=ends[j][0]+(ends[j][1]-ends[j][0])*k/rows,q=s.at(t,v,c),m=s.normal(t,v,c);p.push(...q.map((x,a)=>x+m[a]*off));n.push(...m)}})
        for(let j=0;j<own.length-1;j++)for(let k=0;k<rows;k++){
          const a=start+j*(rows+1)+k,b=a+1,d=a+rows+1,e=d+1
          if(ends[j][1]-ends[j][0]>1e-5)index.push(a,d,b)
          if(ends[j+1][1]-ends[j+1][0]>1e-5)index.push(b,d,e)
        }
      }
    }
    for(const side of sides){
      const g=new T.BufferGeometry(),flip=side<0
      g.setAttribute('position',new T.Float32BufferAttribute(flip?p.map((x,i)=>i%3===2?-x:x):p,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(flip?n.map((x,i)=>i%3===2?-x:x):n,3))
      g.setIndex(flip?index.flatMap((_,i)=>i%3?[]:[index[i],index[i+2],index[i+1]]):index)
      kit.add(g,look)
    }
  }
  /** The places of a hole's edge in turn. */
  const rim=(h,n=26)=>{const ts=[...new Set([...h.edge,...span(h.a,h.b,n)])].sort((a,b)=>a-b);return [...ts.map(t=>[t,h.low(t)]),...ts.reverse().map(t=>[t,h.high(t)])]}
  /** A pane that fills a hole, a little below the skin. */
  const pane=(s,h,look,{off=-.004,n=20,dense=5,sides}={})=>skin(s,{cols:span(h.a,h.b,n),from:h.low,to:h.high,holes:[],look,off,dense,sides,edge:h.edge})
  /** A hollow behind a hole: its walls and its ground. */
  function sink(s,h,deep,look,{ground=look,dense=5}={}){
    pane(s,h,ground,{off:-deep,dense})
    const ts=[...new Set([...h.edge,...span(h.a,h.b,26)])].sort((a,b)=>a-b)
    for(const line of [h.low,h.high])for(const z of [1,-1])grid([0,-deep].map(off=>ts.map(t=>{const p=s.at(t,line(t)),m=s.normal(t,line(t));return [p[0]+m[0]*off,p[1]+m[1]*off,(p[2]+m[2]*off)*z]})),look)
  }
  /** Places on the side of a skin along [x, y], steps metres apart. below: the highest v that counts as side, smooth: a curve through the points. */
  function side(s,points,{step=.04,below=s.last,smooth}={}){
    const out=[]
    if(smooth)points=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)),false,'centripetal').getSpacedPoints(points.length*7).map(p=>[p.x,p.y])
    points.forEach(([x,y],i)=>{if(!i){out.push([x,y]);return}const [u,v]=points[i-1],n=Math.max(1,Math.ceil(Math.hypot(x-u,y-v)/step));for(let k=1;k<=n;k++)out.push([u+(x-u)*k/n,v+(y-v)*k/n])})
    return out.map(([x,y])=>[x,s.find(x,y,1,0,below)])
  }
  /** The outline of a hole as a closed trim, or an open one if it runs over the middle of the car. */
  function frame(s,h,r,look,{middle=false,...more}={}){
    if(!middle)return trim(s,rim(h),r,look,{closed:true,...more})
    const ts=[...new Set([...h.edge,...span(h.a,h.b,26)])].sort((a,b)=>a-b),way=middle==='b'?ts.toReversed():ts
    trim(s,[...way.map(t=>[t,h.low(t)]),...ts.toSorted((a,b)=>middle==='b'?a-b:b-a).map(t=>[t,h.high(t)])],r,look,more)
  }
  /** A thin round bar along places (t, v) on a skin, on both sides: seams of doors, chrome strips, rubber. closed joins its ends. */
  function trim(s,places,r,look,{off=0,closed=false,n=5,flat=1,sides=[1,-1]}={}){
    let list=places.map(([t,v])=>[s.at(t,v),s.normal(t,v)]).map(([q,m])=>[q.map((x,a)=>x+m[a]*off),m])
    list=list.filter(([q],i)=>!i||Math.hypot(...q.map((x,a)=>x-list[i-1][0][a]))>1e-4)
    if(closed)list.push(list[0])
    for(const side of sides)strip(list.map(([q,m])=>[[q[0],q[1],q[2]*side],[m[0],m[1],m[2]*side]]),r,look,{n,flat,closed})
  }
  /** A bar along [point, normal]. flat below 1 presses it onto what it lies on, r can be a function of the part of the length. */
  function strip(list,r,look,{n=5,flat=1,closed=false}={}){
    const e=list.length-1,rows=[],normals=[],wide=typeof r==='function'?r:()=>r
    list.forEach(([q,m],i)=>{
      const a=list[closed&&!i?e-1:Math.max(0,i-1)][0],b=list[closed&&i===e?1:Math.min(e,i+1)][0],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),up=new T.Vector3(...m),across=new T.Vector3().crossVectors(d,up).normalize(),w=wide(i/e);up.crossVectors(across,d)
      const round=(x,y,o)=>['x','y','z'].map((c,i)=>o[i]+across[c]*x+up[c]*y),turns=Array.from({length:n+1},(_,k)=>-k/n*Math.PI*2)
      rows.push(turns.map(u=>round(Math.cos(u)*w,Math.sin(u)*w*flat,q)))
      normals.push(turns.map(u=>{const x=Math.cos(u)*flat,y=Math.sin(u),l=Math.hypot(x,y);return round(x/l,y/l,[0,0,0])}))
    })
    grid(rows,look,normals)
  }
  /** An arch over a wheel: its lower edge of the skin, for the parameter from of skin(), and places along the car that draw it round. Each arch is {x, y, r, high, low}: middle, radius, height if it is not round. */
  function arches(s,list,base=()=>0,below=s.last){
    const top=(a,t)=>{const k=(t-a.x)/a.r;return Math.abs(k)>=1?-1:a.y+(a.high||a.r)*(1-Math.abs(k)**(a.power||2))**(1/(a.power||2))}
    const from=t=>{const a=list.find(a=>Math.abs(t-a.x)<a.r);return a?Math.max(base(t),s.find(t,top(a,t),1,0,below)):base(t)}
    const cols=list.flatMap(a=>[...Array.from({length:33},(_,i)=>a.x-a.r*Math.cos(i/32*Math.PI)*.9999),a.x-a.r-1e-4,a.x+a.r+1e-4])
    const edge=a=>Array.from({length:41},(_,i)=>a.x-a.r*Math.cos(i/40*Math.PI)*.9999).map(t=>[t,from(t)])
    return {from,cols,edge,list}
  }
  return {grid,skin,trim,strip,rim,pane,sink,frame,side,arches}
}
export {span}
