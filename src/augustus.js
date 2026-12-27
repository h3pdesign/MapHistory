import {BLOCKS,OPEN,SLABS,area,box,disc,drum,lid,put,skirt,statue} from './cityModel.js'
import {face,flat,pull,range,turned} from './stonework.js'

// The bridge between Schloßplatz and Neustädter Markt. Of the one that Pöppelmann widened between 1727 and 1731 the 17 arches and
// the thick piers with their round bays are known; of the one by Klette and Kreis, opened in 1910, the nine arches, which grow
// towards the ship's channel. The width of each arch is an estimate.
const IRON=[.17,.19,.19],OLD=Array(17).fill(1),NEW=[18,24,29,33,36,39.3,36,30,22]
export function augustus(m,line,river,ground,year,ink){
  const fresh=year>=1910,[a,b]=line[0][1]>line.at(-1)[1]?[line[0],line.at(-1)]:[line.at(-1),line[0]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l}
  const p=m.posts||m,half=fresh?9:6.4,long=l/2+6,y=Math.max(river+8.6,Math.min(river+10.5,(ground(...a)+ground(...b))/2+1)),share=fresh?NEW:OLD,pier=fresh?4.6:6.2,free=2*long-pier*(share.length+1),sum=share.reduce((q,w)=>q+w,0)
  const foot=river-3,spring=river+(fresh?1.4:1),arches=[];let u=-long+pier
  for(const w of share){const s=free*w/sum;arches.push([u+s/2,s/2]);u+=s+pier}
  const crown=y-1.5,top=([,s])=>Math.min(crown,spring+s*(fresh?.62:.95)),N=14,bow=([c,s],k,o=0)=>{const t=k/N*Math.PI;return [c+(s+o)*Math.cos(t),spring+(top([c,s])-spring+o)*Math.sin(t)]}
  for(const side of [1,-1]){
    const g=side>0?f:turned(f,Math.PI),at=flat(g,half),mine=arches.map(([c,s])=>[c*side,s])
    // The wall goes down between the arches; openings reach below the water.
    face(m,at,[[-long,foot],[long,foot],[long,y],[-long,y]],mine.map(r=>[[r[0]-r[1],foot+.1],[r[0]+r[1],foot+.1],...range(N+1,k=>bow(r,k))]),ink)
    for(const r of mine)for(let k=0;k<N;k++){
      const q=(k,o,d)=>at(...bow(r,k,o),-d),e=k+(k%2?.04:.0);m.quad(q(e,0,.18),q(e,.95,.18),q(k+.96,.95,.18),q(k+.96,0,.18),ink);p.quad(q(e,.95,.18),q(e,.95,0),q(k+.96,.95,0),q(k+.96,.95,.18),ink)
      if(side>0){const j=(k,b)=>{const [c,h]=bow(r,k);return put(f,c,b,h)};m.quad(j(k,-half),j(k+1,-half),j(k+1,half),j(k,half),ink,BLOCKS,half*1.3,1)}
    }
    if(side>0)for(const [c,s] of mine)for(const e of [-1,1])m.quad(...[[-half,foot],[half,foot],[half,spring],[-half,spring]].map(([v,h])=>put(f,c+e*s,v,h)),ink,BLOCKS,half*1.3,6)
    // Cornice, balustrade or iron railing between stone posts, and round bays on the piers with a stone bench.
    box(m,g,-long,long,half-.1,half+.45,y-.45,y,ink);box(m,g,-long,long,half-.5,half+.25,y,y+.28,ink)
    const bays=[-long+pier/2,...arches.map(([c,s])=>c+s+pier/2)].map(v=>v*side).sort((q,w)=>q-w),r=pier*.5
    for(let i=0;i<bays.length-1;i++){const a0=bays[i]+r+.3,a1=bays[i+1]-r-.3,q=(v,h,d)=>put(g,v,half+d,h);for(const [d,x0,x1] of [[0,a0,a1],[-.26,a1,a0]])m.quad(q(x0,y+.28,d),q(x1,y+.28,d),q(x1,y+1.05,d),q(x0,y+1.05,d),fresh?ink:IRON,OPEN,Math.round((a1-a0)/(fresh?.45:.22)),1);box(m,g,a0,a1,half-.36,half+.1,y+1.05,y+1.24,fresh?ink:IRON)}
    for(const v of bays){
      const [x,,z]=put(g,v,half,0);drum(m,x,z,r+.5,r+.35,foot,river+2.2,ink,18,BLOCKS,16,8);drum(m,x,z,r+.35,r,river+2.2,river+2.9,ink,18);drum(m,x,z,r,r,river+2.9,y+.3,ink,18,BLOCKS,14,11);drum(p,x,z,r+.3,r+.3,y-.45,y,ink,18);disc(m,x,z,r,y+.33,'paving',18)
      // The parapet round the bay, open towards the footway, with a bench inside.
      const c=(k,o,h)=>put(g,v+(r+o)*Math.cos(k/10*Math.PI),half+(r+o)*Math.sin(k/10*Math.PI),h)
      for(let k=0;k<10;k++)for(const [o0,h0,o1,h1] of [[0,y+.3,0,y+1.1],[.12,y+1.1,.12,y+1.3],[.12,y+1.3,-.4,y+1.3],[-.35,y+1.3,-.35,y+.8],[-.35,y+.8,-.85,y+.8],[-.85,y+.8,-.85,y+.3]])m.quad(c(k+1,o0,h0),c(k,o0,h0),c(k,o1,h1),c(k+1,o1,h1),ink)
      for(const e of [-1,1])box(m,g,v+e*r-.35,v+e*r+.35,half-.45,half+.2,y+.2,y+1.45,ink)
    }
  }
  // Roadway and footways, then the ramps down to the squares.
  const deck=(x0,x1,h0,h1)=>{
    const n=Math.abs(x1-x0);for(const [b0,b1,o,tint] of [[-half+2.2,half-2.2,.16,fresh?[.42,.41,.39]:'paving'],[-half,-half+2.2,.32,'paving'],[half-2.2,half,.32,'paving']])m.quad(put(f,x0,b1,h0+o),put(f,x1,b1,h1+o),put(f,x1,b0,h1+o),put(f,x0,b0,h0+o),tint,SLABS,Math.round(n/1.5),Math.max(1,Math.round((b1-b0)/1.5)))
    for(const s of [1,-1])m.quad(...[[x0,h0],[x1,h1]].flatMap(([x,h],i)=>i?[put(f,x,s*(half-2.2),h+.16),put(f,x,s*(half-2.2),h+.32)]:[put(f,x,s*(half-2.2),h+.32),put(f,x,s*(half-2.2),h+.16)]),ink)
  }
  deck(-long,long,y,y)
  for(const e of [-1,1]){
    const far=long+26,[x,,z]=put(f,e*far,0,0),h=Math.min(y,ground(x,z)-.1);e>0?deck(long,far,y,h):deck(-far,-long,h,y)
    for(const s of [1,-1])for(const [d,t] of [[half+.25,1],[half-.45,-1]]){const c=[[e*long,h-4],[e*far,h-4],[e*far,h+1.05],[e*long,y+1.25]].map(([v,q])=>put(f,v,s*d,q));(s*t*e>0?m.quad(...c,ink,BLOCKS,17,8):m.quad(c[1],c[0],c[3],c[2],ink,BLOCKS,17,8))}
    for(const s of [1,-1]){const q=(v,b,k)=>put(f,v,s*b,k);m.quad(q(e*long,half-.45,y+1.25),q(e*long,half+.25,y+1.25),q(e*far,half+.25,h+1.05),q(e*far,half-.45,h+1.05),ink);const [px,,pz]=put(f,e*far,s*(half-.1),0);box(m,{...f,x:px,z:pz},-.8,.8,-.8,.8,h-2,h+2.1,ink);if(fresh)statue(p,px,pz,h+2.1,2.2,ink,{fine:true})}
  }
  return y
}

// The rampart above the river that became a promenade. A leaning wall with a round moulding, piers and an iron railing; from 1814
// on the great stairs lead down to Schloßplatz, since 1868 with Schilling's four Times of Day.
export function terrace(m,parts,h,y,o,ink){
  const p=m.posts||m,top=y+h
  for(const part of parts){
    // Round the ring so that the walls look outwards.
    const ring=area(part.ring)<0?part.ring:[...part.ring].reverse();lid(m,{ring},top,'terrace')
    ring.forEach(([ax,az],i)=>{
      const [bx,bz]=ring[(i+1)%ring.length],l=Math.hypot(bx-ax,bz-az);if(l<1)return
      const g={x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l},way=wayOf(o,g),at=flat(g,0),foot=y-skirt*.4,q=(a,b,v)=>put(g,a,b,v),lean=.55
      const n=Math.max(1,Math.round(l/15))
      m.quad(q(-l/2,lean,foot),q(l/2,lean,foot),q(l/2,0,top-1.5),q(-l/2,0,top-1.5),ink,BLOCKS,l/1.5,(top-1.5-foot)/.62);m.quad(q(-l/2,0,top-1.5),q(l/2,0,top-1.5),q(l/2,0,top+.3),q(-l/2,0,top+.3),ink,BLOCKS,l/1.5,3)
      pull(m,at,[[-l/2,0],[l/2,0]],[[0,top-1.75],[.3,top-1.65],[.42,top-1.45],[.3,top-1.25],[0,top-1.15]],ink,ink);pull(m,at,[[-l/2,0],[l/2,0]],[[-.6,top+.05],[-.6,top+.3],[.2,top+.3],[.2,top+.05],[0,top]],ink,ink)
      const stairs=way&&o.year>=1814,W=Math.min(8.5,l/2-.6)
      for(let k=0;k<n;k++){
        const a0=-l/2+l*k/n,a1=a0+l/n;box(m,g,a0-.55,a0+.55,-.65,.28,top,top+1.35,ink);if(k)box(m,g,a0-.75,a0+.75,-.2,.75,foot,top-2.2,ink,ink,BLOCKS,1.5,.62)
        for(const [c0,c1] of stairs?[[a0,Math.min(a1,-W)],[Math.max(a0,W),a1]]:[[a0,a1]])if(c1-c0>1.4)for(const [d,e0,e1] of [[-.2,c0+.55,c1-.55],[-.24,c1-.55,c0+.55]])m.quad(q(e0,d,top+.3),q(e1,d,top+.3),q(e1,d,top+1.15),q(e0,d,top+1.15),IRON,OPEN,Math.round((c1-c0)/.24),1)
        for(const [c0,c1] of stairs?[[a0,Math.min(a1,-W)],[Math.max(a0,W),a1]]:[[a0,a1]])if(c1-c0>1.4)box(m,g,c0+.55,c1-.55,-.27,-.17,top+1.15,top+1.24,IRON)
      }
      if(!stairs)return
      const [x,,z]=put(g,0,18,0),low=Math.min(top-3,o.ground?.(x,z)??top-8),N=Math.round((top-low)/.17),half=N>>1,deep=.36,rest=3
      // Two flights with a landing between them, side walls that carry the groups.
      let b=.2;for(let k=0;k<N;k++){const v=top-(k+1)*(top-low)/N,w=k===half?rest:deep;box(m,g,-W+1.3,W-1.3,b,b+w,low-3,v+(top-low)/N*.02,ink,[.62,.55,.44]);b+=w}
      const mid=.2+half*deep+rest/2,vm=top-(half+1)*(top-low)/N
      for(const s of [-1,1]){
        const e=s*(W-.65);for(const [b0,b1,v] of [[-.4,3.4,top+.5],[3.4,mid-1.7,(top+vm)/2+.6],[mid-1.7,mid+1.9,vm+1],[mid+1.9,b-2.6,(low+vm)/2+.7],[b-2.6,b+1.2,low+1.7]])box(m,g,e-.65,e+.65,b0,b1,low-3,v,ink,ink,BLOCKS,1.5,.62)
        if(o.year<1868)continue
        for(const [c,v] of [[1.5,top+.5],[b-.7,low+1.7]]){
          box(m,g,e-1.1,e+1.1,c-1.5,c+1.5,v,v+1.5,ink);box(p,g,e-1.25,e+1.25,c-1.65,c+1.65,v+1.5,v+1.7,ink);const t=Math.atan2(g.ux,g.uz)+Math.PI/2,tint=o.year<1908?'gilt':'bronze'
          for(const [u,w,tall] of [[0,.3,2.9],[-.65,-.35,1.8],[.65,-.35,1.9]]){const [sx,,sz]=put(g,e+u,c+w,0);statue(p,sx,sz,v+1.7,tall,tint,{fine:true,turn:t})}
        }
      }
    })
  }
}
// The side towards Schloßplatz is the one that looks along o.stairs, in degrees clockwise from north.
function wayOf(o,g){if(o.stairs===undefined)return false;const t=o.stairs*Math.PI/180;return -g.uz*Math.sin(t)-g.ux*Math.cos(t)>.93&&(!o.near||Math.hypot(g.x-o.near[0],g.z-o.near[1])<45)}
