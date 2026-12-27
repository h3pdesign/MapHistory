import {face,facesOf} from './facade.js'
import {arc,GLASS,grow,IRON,PLAIN,PLASTER,SLATE} from './kit.js'

/** What the castles and palaces around Zittau share: rows of windows, roofs around a court, broken roofs, dormers with scrolls, open helmets. F: the parts of fronts.js. */
export function manor(k,m,cap,F,{roof='#5f646b',stone='#b9aa8c',copper='#7fa394'}={}){
  const {block,loose}=m,{glass,plate}=F,on=(q,y)=>[q[0],q[1],y]
  /** Rows of windows on a face: [[height of their middle, places or how many, wide, high, options]]. Gives the openings. */
  const ranks=(f,list)=>list.flatMap(([y,at,w,h,o])=>(typeof at==='number'?Array.from({length:at},(_,i)=>f.long*(i+.5)/at):at).map(u=>glass(f,u,y,w,h,o)))
  /** Walls over a ring. sides: {number of the side: rows of ranks}. */
  function house(ring,y0,y1,sides={},{ink,kind=PLASTER,...o}={}){const fs=facesOf(ring);k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings:Object.entries(sides).flatMap(([i,list])=>ranks(fs[i],list)),...o}));return fs}
  /** Faces from a ring at the height y up or down to a line of ridge points [x, z, y]; shut: the line closes around a court. */
  function slopes(ring,y,line,shut=false){
    const n=line.length,near=q=>line.reduce((b,e,i)=>Math.hypot(q[0]-e[0],q[1]-e[1])<Math.hypot(q[0]-line[b][0],q[1]-line[b][1])?i:b,0)
    return ring.map((q,i)=>{
      const r=ring[(i+1)%ring.length],s=near(q),t=near(r),way=[]
      if(shut){const d=((s-t)%n+n)%n,e=d<=n/2?1:-1;for(let j=t;j!==s;j=(j+e+n)%n)way.push(line[j])}else for(let j=t;j!==s;j+=Math.sign(s-t))way.push(line[j])
      return [on(q,y),on(r,y),...way,line[s]]
    })
  }
  const lay=(faces,y,{ink=roof,over=.45,skirt={ink,kind:SLATE}}={})=>cap(faces,y-.1,{ink,over,skirt})
  /** A roof around a court: ridge as a closed line, eaves outside at y and at the court at yi. */
  const around=(ring,y,ridge,court,yi,{ink=roof,over=.45}={})=>{
    k.using({ink,kind:SLATE},()=>{for(const [r,h] of [[ring,y],[court,yi]])for(const f of slopes(r,h,ridge,true)){
      let s=0;f.forEach((a,i)=>{const b=f[(i+1)%f.length];s+=a[0]*b[1]-a[1]*b[0]});const g=s>0?[...f].reverse():f
      const e=face([f[0][0],f[0][1]],[f[1][0],f[1][1]]),uv=q=>{const u=q[0]-f[0][0],v=q[1]-f[0][1];return [u*e.d[0]+v*e.d[1],Math.hypot(u*e.n[0]+v*e.n[1],q[2]-f[0][2])]}
      for(let i=1;i<g.length-1;i++){const t=[g[0],g[i],g[i+1]];k.tri(...t.map(q=>[q[0],q[2],q[1]]),t.map(uv))}
    }})
    loose(ink,PLAIN,()=>{for(const [r,h,s] of [[ring,y,1],[court,yi,-1]])for(const f of facesOf(r))block(f,-.2,f.long+.2,h-.22,h+.06,s*over,s*-.05)})
  }
  /** A roof with a steep lower part: inset metres in at the height yb, then up to the ridge a-b. */
  const mansard=(ring,y,inset,yb,a,b,o)=>{const inner=grow(ring,-inset);lay([...ring.map((q,i)=>{const j=(i+1)%ring.length;return [on(q,y),on(ring[j],y),on(inner[j],yb),on(inner[i],yb)]}),...slopes(inner,yb,[a,b])],y,o)}
  /** A dormer of the Renaissance on the eaves: windows, scrolls, a round eye and spikes. panes: how many windows. */
  function scroll(f,u,y,{w=3,h=1.9,out=-.1,deep=3,panes=2,ink='#cbbd9b',cover=roof,trim=stone}={}){
    const g=f.part(u-w/2,u+w/2,out),a=w/2,t=y+h,half=[[a,t],[a*1.02,t+.3],[a*.8,t+.55],[a*.66,t+1],[a*.44,t+1.2],[a*.3,t+1.6],[0,t+1.9]]
    k.using({ink,kind:PLASTER,loose:true},()=>{k.solid([g.at(0),g.at(w),g.at(w,-deep),g.at(0,-deep)],y-.3,t,{under:false});k.plate(g.frame(a,-.14),[...half,...half.slice(0,-1).map(([p,q])=>[-p,q]).reverse()],[],.3)})
    loose(cover,SLATE,()=>{const q=(p,b,o)=>{const [x,z]=g.at(p,o);return [x,b,z]},r=t+1.2,e=-deep-1.6;k.quad(q(-.1,t-.05,-.25),q(-.1,t-.05,-deep),q(a,r,e),q(a,r,-.25));k.quad(q(w+.1,t-.05,-deep),q(w+.1,t-.05,-.25),q(a,r,-.25),q(a,r,e))})
    for(let i=0;i<panes;i++)glass(g,w*(i+.5)/panes*.8+w*.1,y+h*.52,w*.62/panes,h*.62,{blind:true,bars:[2,2],rim:trim,e:.09})
    loose('#363e45',GLASS,()=>k.polygon(Array.from({length:10},(_,i)=>{const [x,z]=g.at(a+Math.cos(i*.6283)*.26,.05);return [x,t+.75+Math.sin(i*.6283)*.26,z]})))
    loose(trim,PLAIN,()=>{block(g,-.12,w+.12,y-.12,y+.1,.14);block(g,-.12,w+.12,t-.1,t+.08,.14);for(const [p,b,s] of [[0,t+.3,.9],[w,t+.3,.9],[a,t+1.85,1]]){const [x,z]=g.at(p,-.14);k.cone(x,z,.1,.17,b,b+.25,6);k.cone(x,z,.17,.02,b+.25,b+s,6)}})
  }
  /** Small dark dormers on a slope: places along the face, set back by `back` from the wall. */
  const lids=(f,at,y,{back=.9,w=1.15,h=1.35,ink='#4b4843'}={})=>{for(const u of at){const [x,z]=f.at(u,-back+.3);m.dormer(x,z,f.turn+90,y,{w,h,deep:2,ink})}}
  /** Low windows like half-closed eyes in a slope: rise and run of the roof give its pitch. */
  const brows=(f,at,y,pitch,{back=1.2,w=1.7,h=.62,ink=roof}={})=>{for(const u of at){
    const n=8,q=(i,o,b)=>{const a=i/n*Math.PI,[x,z]=f.at(u-Math.cos(a)*w,o);return [x,y+back*pitch+Math.sin(a)**1.4*h+b,z]},far=(i)=>{const a=i/n*Math.PI,[x,z]=f.at(u-Math.cos(a)*w,-back-Math.sin(a)**1.4*h/pitch);return [x,y+back*pitch+Math.sin(a)**1.4*h,z]}
    loose('#33383b',GLASS,()=>k.polygon(Array.from({length:n+1},(_,i)=>q(n-i,-back+.12,0)).reverse()))
    loose(ink,SLATE,()=>{for(let i=0;i<n;i++)k.quad(q(i,-back+.3,.05),q(i+1,-back+.3,.05),far(i+1),far(i))})
  }}
  /** A helmet of tiers from below: rows [radius, height] make a dome, {posts, r, y0, y1} an open lantern. n sides. */
  function helmet(x,z,tiers,{ink=copper,dark='#4c5450',n=8,turn=22.5,tip=2.6}={}){
    let top=0
    for(const t of tiers){
      if(Array.isArray(t)){k.using({ink,kind:PLAIN},()=>{for(let i=1;i<t.length;i++)k.cone(x,z,t[i-1][0],t[i][0],t[i-1][1],t[i][1],n===8?16:n)});top=t.at(-1)[1];continue}
      const {posts=8,r,y0,y1}=t;k.using({ink:dark},()=>k.cone(x,z,r*.5,r*.5,y0,y1,8))
      loose(ink,PLAIN,()=>{const ring=arc(x,z,r,turn,turn+360,posts);k.cone(x,z,r*1.08,r*1.08,y0,y0+(y1-y0)*.14,posts===8?16:posts);for(const [p,q] of ring)k.beam([p,y0,q],[p,y1,q],r*.13);k.cone(x,z,r*1.1,r*1.16,y1-(y1-y0)*.14,y1,posts===8?16:posts)})
    }
    loose('#c8a44c',IRON,()=>{k.cone(x,z,.06,.03,top-.3,top+tip,6);k.cone(x,z,.04,.26,top+.2,top+.45,8);k.cone(x,z,.26,.04,top+.45,top+.7,8);k.quad([x,top+tip*.7,z],[x+.8,top+tip*.7,z],[x+.8,top+tip*.88,z],[x,top+tip*.88,z]);k.quad([x+.8,top+tip*.7,z],[x,top+tip*.7,z],[x,top+tip*.88,z],[x+.8,top+tip*.88,z])})
  }
  /** Bands along the sides of a ring. */
  const strings=(ring,ys,{ink=stone,h=.22,out=.1,skip=[]}={})=>loose(ink,PLAIN,()=>facesOf(ring).forEach((f,i)=>{if(!skip.includes(i))for(const y of ys)block(f,-.05,f.long+.05,y,y+h,out)}))
  /** A clock face. */
  const clock=(f,u,y,r=.9)=>{const disc=(q,o)=>k.polygon(Array.from({length:18},(_,i)=>{const [x,z]=f.at(u+Math.cos(i*.34907)*q,o);return [x,y+Math.sin(i*.34907)*q,z]}));loose('#2b2f33',PLAIN,()=>disc(r,.1));loose('#d9b04c',PLAIN,()=>{for(let i=0;i<12;i++){const a=i*.5236;plate(f,u+Math.cos(a)*r*.82-.05,u+Math.cos(a)*r*.82+.05,y+Math.sin(a)*r*.82-.05,y+Math.sin(a)*r*.82+.05,.13)}plate(f,u-.04,u+.04,y,y+r*.7,.14);plate(f,u,u+r*.5,y-.04,y+.04,.14)})}
  return {ranks,house,slopes,lay,around,mansard,scroll,lids,brows,helmet,strings,clock,on,face}
}
