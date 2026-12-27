import {arc,area,ASHLAR,at,frame,GLASS,grow,IRON,LEAVES,outline,PLAIN,rect,SLATE,TILES,WOOD} from './kit.js'

// Parts of real façades, set by hand after photographs: windows in groups under an arch, friezes, galleries, turrets, spires,
// chimneys and roofs of sheet metal. A face runs from its left end to its right end as somebody sees it who stands before it.
export function face([x0,z0],[x1,z1]){
  const long=Math.hypot(x1-x0,z1-z0),d=[(x1-x0)/long,(z1-z0)/long],n=[-d[1],d[0]],turn=Math.atan2(d[0],-d[1])*57.2958
  return {long,d,n,turn,at:(u,out=0)=>[x0+d[0]*u+n[0]*out,z0+d[1]*u+n[1]*out],frame:(u,out=0)=>frame(x0+d[0]*u+n[0]*out,z0+d[1]*u+n[1]*out,turn),part:(u,v,out=0)=>face([x0+d[0]*u+n[0]*out,z0+d[1]*u+n[1]*out],[x0+d[0]*v+n[0]*out,z0+d[1]*v+n[1]*out])}
}
/** The faces of a ring that runs against the clock on the map, north up. */
export const facesOf=ring=>ring.map((p,i)=>face(p,ring[(i+1)%ring.length]))

/** The face w metres wide that touches a round wall at a bearing in degrees. */
export const side=(x,z,r,bearing,w=2)=>{const a=bearing*Math.PI/180,d=[-Math.cos(a)*w/2,-Math.sin(a)*w/2],c=[x+Math.sin(a)*r,z-Math.cos(a)*r];return face([c[0]-d[0],c[1]-d[1]],[c[0]+d[0],c[1]+d[1]])}
/** A circle with flat places [bearing, width] for windows wider than one of its n sides. */
export function drum(x,z,r,flats=[],n=36){
  const near=(a,b)=>Math.abs(((a-b)%360+540)%360-180),half=w=>Math.asin(w/2/r)*57.2958,turns=Array.from({length:n},(_,i)=>i*360/n).filter(a=>!flats.some(([b,w])=>near(a,b)<half(w)+1))
  for(const [b,w] of flats)turns.push((b-half(w)+360)%360,(b+half(w)+360)%360)
  return turns.sort((a,b)=>a-b).map(a=>[x+Math.sin(a/57.2958)*r,z-Math.cos(a/57.2958)*r])
}

export function mason(k,{stone='#dedbd1',trim='#d9d4c6',roof='#565c61',metal='#4b5a58'}={}){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  /** A box before a face: from u0 to u1, y0 to y1, standing out from o0 to o1; low: how far its foot stands out. */
  function block(f,u0,u1,y0,y1,o1,o0=-.1,low=o1){
    const p=(u,y,o)=>{const [x,z]=f.at(u,o);return [x,y,z]},a=[p(u0,y0,low),p(u1,y0,low),p(u1,y1,o1),p(u0,y1,o1)],b=[p(u0,y0,o0),p(u1,y0,o0),p(u1,y1,o0),p(u0,y1,o0)]
    k.quad(...a);k.quad(a[3],a[2],b[2],b[3]);k.quad(b[0],b[1],a[1],a[0]);k.quad(b[0],a[0],a[3],b[3]);k.quad(a[1],b[1],b[2],a[2])
  }
  const ledge=(f,u0,u1,y,h=.28,out=.16)=>block(f,u0-out,u1+out,y,y+h,out,-.1,out*.55)
  /** Half a ring before a face, with legs down to y0. */
  function arch(f,u,y0,spring,r,t=.17,out=.09,m=10,from=0,to=180){
    const p=(a,b,o)=>{const [x,z]=f.at(u+a,o);return [x,b,z]},q=[]
    if(y0<spring)q.push([r+t,r,y0-spring])
    for(let i=0;i<=m;i++){const a=(from+(to-from)*i/m)*Math.PI/180;q.push([Math.cos(a),Math.sin(a)])}
    const ring=q.map(c=>c.length===3?[[c[0],y0],[c[1],y0]]:[[c[0]*(r+t),spring+c[1]*(r+t)],[c[0]*r,spring+c[1]*r]])
    if(y0<spring)ring.push([[-r-t,y0],[-r,y0]])
    for(let i=0;i<ring.length-1;i++){const [a,b]=ring[i],[c,d]=ring[i+1];k.quad(p(...c,out),p(...d,out),p(...b,out),p(...a,out));k.quad(p(...a,out),p(...a,-.02),p(...c,-.02),p(...c,out));k.quad(p(...d,out),p(...d,-.02),p(...b,-.02),p(...b,out))}
  }
  /**
   * Windows of one group: n lights of the width w beside each other, y their sill. over: an arch above all of them, low or full.
   * Gives the openings for a wall and draws what stands before them.
   */
  function lights(f,u,y,{n=2,w=.62,h=1.9,gap=.3,over=n>1,kind='round',deep=.42,back='pane',sill=true,ink=trim,shaft=trim,frame:rim,hood,bars}={}){
    const all=n*w+(n-1)*gap,open=[]
    for(let i=0;i<n;i++)open.push([f.at(u-all/2+w/2+i*(w+gap)),y,kind,w,h,deep,back])
    loose(ink,PLAIN,()=>{
      if(sill)ledge(f,u-all/2-.18,u+all/2+.18,y-.2,.2,.14)
      const spring=y+h-w/2
      if(over){const r=all/2+.22;if(n===1)arch(f,u,y,spring,w/2+.05,.2,.07);else arch(f,u,over==='bare'?spring:y,spring+(over==='high'?.3:0),r,.16,.08)}
    })
    // rim: [ink, width] of a frame around the whole group; hood: a moulding above it, 'flat' or 'arc', with ends that turn down.
    if(rim)loose(rim[0],PLAIN,()=>{const a=u-all/2,b=u+all/2,e=rim[1];block(f,a-e,a,y,y+h,.06);block(f,b,b+e,y,y+h,.06);block(f,a-e,b+e,y+h,y+h+e,.06);for(let i=1;i<n;i++){const c=a+i*(w+gap)-gap/2;block(f,c-gap/2,c+gap/2,y,y+h,.03,-.3)}})
    if(hood)loose(ink,PLAIN,()=>{const e=(rim?rim[1]:0)+.16,a=u-all/2-e,b=u+all/2+e,c=y+h+e,p=(q,s)=>{const [x,z]=f.at(q,.08);return [x,s,z]},rise=hood==='arc'?all*.16+.08:0,m=hood==='arc'?6:1;for(let i=0;i<m;i++){const s=j=>[a+(b-a)*j/m,c+rise*Math.sin(j/m*Math.PI)];k.beam(p(...s(i)),p(...s(i+1)),.24,.15)}for(const q of [a,b]){block(f,q-.08,q+.08,c-.42,c+.05,.18);block(f,q-.14,q+.14,c-.56,c-.4,.22)}})
    // bars: [across, up, ink] of the small panes in each light.
    if(bars)loose(bars[2]||'#d9d6cd',PLAIN,()=>{for(let i=0;i<n;i++){const a=u-all/2+i*(w+gap),bar=(u0,u1,y0,y1)=>{const [p,q]=[f.at(u0,.05-deep),f.at(u1,.05-deep)];k.quad([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]])};for(let j=1;j<bars[0];j++)bar(a+w*j/bars[0]-.03,a+w*j/bars[0]+.03,y,y+h-(kind==='rect'?0:w*.2));for(let j=1;j<bars[1];j++)bar(a,a+w,y+h*j/bars[1]-.03,y+h*j/bars[1]+.03)}})
    if(n>1&&kind==='round')loose(shaft,PLAIN,()=>{for(let i=1;i<n;i++){const [x,z]=f.at(u-all/2+i*(w+gap)-gap/2,-.02);k.column(x,z,gap*.36,y,y+h-w/2+.05,{n:7})}})
    return open
  }
  /** Rows of windows: [[sill, [[place, options]], options of all]]. */
  const rows=(f,list)=>list.flatMap(([y,places,own])=>places.flatMap(p=>{const [u,more]=Array.isArray(p)?p:[p];return lights(f,u,y,{...own,...more})}))
  /** The same on a wall that has no openings, as in the survey: panes before it. */
  const dress=(f,list)=>{for(const [[x,z],y,kind,w,h] of rows(f,list))loose('#363e45',GLASS,()=>{const c=(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1];k.polygon(outline(kind,w,h).map(([a,b])=>{const [p,q]=f.at(c+a,.03);return [p,y+b,q]}))})}
  /** Small round arches under a cornice. */
  function frieze(f,u0,u1,y,{every=.78,drop=.5,out=.16,top=.34,ink=trim}={}){
    const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n,p=(u,b,o)=>{const [x,z]=f.at(u,o);return [x,b,z]},r=e*.36,m=4
    loose(ink,PLAIN,()=>{
      ledge(f,u0,u1,y,top,out+.12)
      for(let i=0;i<n;i++){
        const c=u0+(i+.5)*e,a=u0+i*e,b=a+e,lo=y-drop,edge=[[a,lo],[c-r,lo]]
        for(let j=0;j<=m;j++){const t=Math.PI*(1-j/m);edge.push([c+r*Math.cos(t),lo+drop*.25+r*Math.sin(t)])}
        edge.push([c+r,lo],[b,lo])
        for(let j=0;j<edge.length-1;j++){const q=edge[j],s=edge[j+1];if(s[0]-q[0]>1e-4)k.quad(p(q[0],q[1],out),p(s[0],s[1],out),p(s[0],y,out),p(q[0],y,out));k.quad(p(q[0],q[1],out),p(q[0],q[1],-.02),p(s[0],s[1],-.02),p(s[0],s[1],out))}
      }
    })
  }
  /** A support that leans against the wall. */
  const buttress=(f,u,w,y0,y1,{out=.5,low=1.3,cap=.5}={})=>{block(f,u-w/2,u+w/2,y0,y1,out,-.1,low);loose(trim,PLAIN,()=>{const p=(a,y,o)=>{const [x,z]=f.at(a,o);return [x,y,z]},a=u-w/2-.06,b=u+w/2+.06;k.quad(p(a,y1,out+.08),p(b,y1,out+.08),p(b,y1+cap,-.05),p(a,y1+cap,-.05));k.tri(p(a,y1,out+.08),p(a,y1+cap,-.05),p(a,y1,-.05),[[0,0],[0,1],[1,0]]);k.tri(p(b,y1,out+.08),p(b,y1,-.05),p(b,y1+cap,-.05),[[0,0],[1,0],[0,1]])})}
  /** A knob and a flower of iron on a point. */
  const finial=(x,y,z,h=1.8)=>loose(metal,IRON,()=>{k.cone(x,z,.09,.04,y-.3,y+h,7);k.cone(x,z,.05,.2,y+h*.3,y+h*.38,8);k.cone(x,z,.2,.05,y+h*.38,y+h*.48,8);k.cone(x,z,.04,.13,y+h*.62,y+h*.68,7);k.cone(x,z,.13,.03,y+h*.68,y+h*.76,7);k.beam([x-.24,y+h*.86,z],[x+.24,y+h*.86,z],.05);k.beam([x,y+h*.86,z-.24],[x,y+h*.86,z+.24],.05)})
  /** A pointed roof of sheet metal with n sides and a wider foot. turn: degrees of its first corner. */
  function spire(x,z,r,y0,y1,{n=16,lip=.25,ink=roof,point=true,turn=0,seams=n>8}={}){
    const ring=(q,y)=>Array.from({length:n},(_,i)=>{const a=(i/n+turn/360)*2*Math.PI;return [x+q*Math.sin(a),y,z-q*Math.cos(a)]})
    k.using({ink,kind:PLAIN},()=>{
      if(n>8){k.cone(x,z,r+lip,r*.86,y0,y0+(y1-y0)*.09,n);k.cone(x,z,r*.86,0,y0+(y1-y0)*.09,y1,n)}
      else{const h=y0+(y1-y0)*.1,a=ring(r+lip,y0),b=ring(r*.84,h);for(let i=0;i<n;i++){const j=(i+1)%n;k.quad(a[j],a[i],b[i],b[j]);k.polygon([b[j],b[i],[x,y1,z]])}k.polygon([...a])}
    })
    if(seams)loose(ink,PLAIN,()=>{const b=ring(r*.87,y0+(y1-y0)*.09);for(const p of b)k.beam(p,[x+(p[0]-x)*.04,y1-(y1-y0)*.04,z+(p[2]-z)*.04],.05,.07)})
    if(point)finial(x,y1,z,Math.min(2.4,.9+(y1-y0)*.12))
  }
  /** A round crown that stands out on small arches, with merlons: r the shaft, y the walk, wide its reach over the shaft. */
  function crown(x,z,r,y,{out=.7,drop=1.5,n=16,breast=.75,high=.6,merlon=.85,gap=.5,ink=stone,pointed=false,turn=0,thick=.3,cope}={}){
    const R=r+out,big=arc(x,z,R,turn,turn+360,n>9?32:n),count=Math.round(2*Math.PI*r/(pointed?1:1.15))
    k.using({ink},()=>{
      for(let i=0;i<count;i++){const a=i/count*2*Math.PI,f=face([x+Math.sin(a)*r-Math.cos(a)*-.5,z-Math.cos(a)*r+Math.sin(a)*.5],[x+Math.sin(a)*r+Math.cos(a)*-.5,z-Math.cos(a)*r-Math.sin(a)*.5]);block(f,.36,.64,y-drop,y-.1,out,-.1,.08)}
      k.cone(x,z,r+.02,R,y-drop*.42,y-.02,32);k.solid(big,y-.05,y+.22)
      k.parapet(big,y+.2,{thick,breast,high,merlon,gap,loops:false,cope})
    })
    loose(trim,PLAIN,()=>k.band(big,0,k.lengthOf(big),-.02,.1,y-.05,y+.14))
  }
  /** Three flues with rings on a box with an own small roof. */
  function chimney(x,z,turn,y0,y1,{l=1.7,w=1.1,flues=3,hat=true,ink=trim,box=.62}={}){
    const g=frame(x,z,turn),m=y0+(y1-y0)*box
    k.using({ink,kind:ASHLAR},()=>{k.solid(rect(g,l,w),y0,m);loose(ink,PLAIN,()=>{k.solid(rect(g,l+.24,w+.24),m-.7,m-.55);k.solid(rect(g,l+.34,w+.34),m-.05,m+.12)})})
    if(hat)k.using({ink:roof,kind:PLAIN},()=>k.roof(g,l+.2,w+.2,m+.1,.55,{over:.12,hip:.4}))
    loose('#cfcabd',PLAIN,()=>{for(let i=0;i<flues;i++){const [a,b]=at(g,(i-(flues-1)/2)*l*.3,0);k.cone(a,b,.17,.16,m+.1,y1,8);for(const h of [.45,.72])k.cone(a,b,.23,.23,m+(y1-m)*h,m+(y1-m)*h+.12,8);k.cone(a,b,.25,.2,y1-.1,y1+.18,8)}})
  }
  /** A small gabled dormer on a roof: the middle of its front, the outward direction in degrees. */
  function dormer(x,z,turn,y,{w=1,h=1.15,deep=2.2,ink='#b98d45',kind=WOOD}={}){
    const a=turn*Math.PI/180,n=[Math.sin(a),-Math.cos(a)],g=frame(x-n[0]*deep/2,z-n[1]*deep/2,turn),f=face([x-n[1]*w/2,z+n[0]*w/2],[x+n[1]*w/2,z-n[0]*w/2])
    loose(roof,PLAIN,()=>{k.solid(rect(g,deep-.12,w-.06),y-.8,y+h,{under:false});k.roof(g,deep+.2,w,y+h,w*.62,{over:.12,gable:{ink,kind},ends:[1,0]})})
    loose(ink,kind,()=>block(f,0,w,y-.5,y+h,.01,-.14))
    loose('#2f3438',GLASS,()=>{const p=(u,b)=>{const [q,s]=[x+f.d[0]*u+n[0]*.02,z+f.d[1]*u+n[1]*.02];return [q,b,s]},r=w*.28;k.polygon([p(-r,y+.1),p(r,y+.1),p(r,y+h*.72),p(0,y+h*1.05),p(-r,y+h*.72)])})
  }
  /** A roof between the corners of the eaves at both its ends, a and b, and the ends of the ridge, each [x, z]. kind: SLATE or TILES without seams. */
  function saddle(a0,a1,b0,b1,ra,rb,y,top,{ink=roof,over=.35,kind=PLAIN,seams=kind===PLAIN?1.15:0}={}){
    if((a0[0]-ra[0])*(rb[1]-ra[1])>(a0[1]-ra[1])*(rb[0]-ra[0]))[a0,a1,b0,b1]=[a1,a0,b1,b0]
    const P=([x,z],h)=>[x,h,z],side=(p,q,flip)=>{
      // p at the end a, q at the end b, both pushed out a little over the wall.
      const f=face(...flip?[q,p]:[p,q]),e=over*(top-y)/Math.hypot(p[0]-ra[0],p[1]-ra[1]),o=c=>[c[0]+f.n[0]*over,c[1]+f.n[1]*over],A=P(o(p),y-e),B=P(o(q),y-e),C=P(rb,top),D=P(ra,top)
      k.using({ink,kind},()=>{flip?k.quad(B,A,D,C):k.quad(A,B,C,D);const low=v=>[v[0],v[1]-.22,v[2]];flip?k.quad(low(B),low(A),A,B):k.quad(low(A),low(B),B,A)})
      const n=seams?Math.round(f.long/seams):-1
      if(n>0)loose(ink,PLAIN,()=>{for(let i=0;i<=n;i++){const t=i/n,m=(u,v)=>u.map((c,j)=>c+(v[j]-c)*t),s=m(A,B),r=m(D,C);k.beam([s[0],s[1]+.04,s[2]],[r[0],r[1]+.04,r[2]],.06,.08)}})
    }
    side(a0,b0,false);side(a1,b1,true)
    loose(ink,PLAIN,()=>k.beam(P(ra,top+.06),P(rb,top+.06),.3,.2))
  }
  /** A gable over a face: up to `top` in the middle, with real openings [[u, y, kind, w, h]] and a sloping coping. */
  function gable(f,y,top,{thick=.6,openings=[],over=0,cope=trim,mid=f.long/2,copeWide=.45}={}){
    const L=f.long,g=f.frame(L/2,-thick/2),hole=([u,v,kind,w,h])=>{const o=[[-w/2,0],[w/2,0]];if(kind==='ring'){return Array.from({length:14},(_,i)=>[u-L/2+Math.cos(i/14*6.2832)*w/2,v+Math.sin(i/14*6.2832)*w/2])}const s=h-w/2;for(let i=0;i<=8;i++){const a=i/8*Math.PI;o.push([Math.cos(a)*w/2,s+Math.sin(a)*w/2])}return o.slice(0,2).concat(o.slice(2)).map(([a,b])=>[u-L/2+a,v+b])}
    k.plate(g,[[-L/2-over,y],[L/2+over,y],[mid-L/2,top]],openings.map(hole),thick)
    for(const [u,v,kind,w,h] of openings)loose('#3a4146',GLASS,()=>{const c=f.part(u-w/2,u+w/2,-.42),p=(q,b)=>{const [x,z]=c.at(q);return [x,b,z]};kind==='ring'?k.quad(p(0,v-w/2),p(w,v-w/2),p(w,v+w/2),p(0,v+w/2)):k.quad(p(0,v),p(w,v),p(w,v+h),p(0,v+h))})
    if(cope)loose(cope,PLAIN,()=>{const p=(u,b,o=-thick/2+.1)=>{const [x,z]=f.at(u,o);return [x,b,z]};k.beam(p(-over-.1,y+.1),p(mid,top+.12),thick+.35,copeWide);k.beam(p(mid,top+.12),p(L+over+.1,y+.1),thick+.35,copeWide)})
  }
  /** A gable in n steps on a face, each with a flat stone. mid: where its top stands, half: its reach to both sides. */
  function steps(f,y,top,{n=7,mid=f.long/2,half=Math.max(mid,f.long-mid),ink=trim,out=.12,thick=.54}={}){
    const e=(top-y)/n,in_=u=>Math.max(0,Math.min(f.long,u))
    for(let i=0;i<n;i++){
      const h=half*(1-i/n),a=in_(mid-h),b=in_(mid+h),y0=y+e*i,l=half/n+.05
      k.solid([f.at(a,out),f.at(b,out),f.at(b,out-thick),f.at(a,out-thick)],y0-.05,y0+e+.35)
      loose(ink,TILES,()=>{if(mid-h>-l)block(f,a-.05,Math.max(a,mid-h+l)+.02,y0+e+.35,y0+e+.52,out+.08,out-thick-.08);if(mid+h<f.long+l)block(f,Math.min(b,mid+h-l)-.02,b+.05,y0+e+.35,y0+e+.52,out+.08,out-thick-.08)})
    }
  }
  /** A turret on a stem that hangs at a corner: levels [foot of the stem, floor, top of the body, tip]. */
  function turret(x,z,r,[y0,y1,y2,y3],{n=8,ink=stone,turn=0,openings=[],crenel=true,rings=[],stem=true}={}){
    const ring=arc(x,z,r,turn,turn+360,n)
    k.using({ink},()=>{
      if(stem){k.cone(x,z,.12,r*.55,y0,y0+(y1-y0)*.45,n>4?12:8);k.cone(x,z,r*.6,r*1.02,y0+(y1-y0)*.42,y1,n>4?12:8);loose(ink,PLAIN,()=>k.cone(x,z,.22,.12,y0-.25,y0+.05,8))}
      k.solid(ring,y1,y2,{openings})
      loose(ink,PLAIN,()=>{for(const y of [y1-.1,...rings,y2-.3])k.band(ring,0,k.lengthOf(ring),-.05,.16,y,y+.3)})
    })
    if(crenel)k.using({ink},()=>{const big=arc(x,z,r+.28,turn,turn+360,n);k.corbels(ring,y2-.75,{out:.26,high:.7,wide:.24,every:.62});k.solid(big,y2-.05,y2+.2);k.parapet(big,y2+.18,{thick:.26,breast:.28,high:.45,merlon:.55,gap:.38,loops:false})})
    spire(x,z,r*(crenel?.86:1.02),y2+.2,y3,{n:n>8?16:n,turn,lip:crenel?.02:.3})
  }
  /** Rusticated or dressed stones up a corner. */
  const quoins=(f,u,y0,y1,{ink=trim,w=.7,h=.5,out=.05}={})=>loose(ink,PLAIN,()=>{for(let y=y0,i=0;y+h<=y1+.01;y+=h,i++){const l=i%2?w*.6:w;u<f.long/2?block(f,u,u+l,y,y+h-.03,out):block(f,u-l,u,y,y+h-.03,out)}})
  /** A figure of stone or metal on its feet at [x, y, z], h high. Turned: degrees it looks to; arm: one arm raised. */
  function figure(x,y,z,h,{ink=stone,turn=180,arm=false,n=8}={}){
    const a=turn*Math.PI/180,f=[Math.sin(a),-Math.cos(a)],r=[-f[1],f[0]],p=(u,v,o=0)=>[x+r[0]*u*h+f[0]*o*h,y+v*h,z+r[1]*u*h+f[1]*o*h]
    loose(ink,PLAIN,()=>{
      const bare={under:false,over:false}
      k.cone(x,z,h*.17,h*.13,y,y+h*.5,n,bare);k.cone(x,z,h*.12,h*.15,y+h*.48,y+h*.78,n,bare);k.cone(x,z,h*.15,h*.05,y+h*.78,y+h*.85,n,bare);k.cone(x,z,h*.05,h*.075,y+h*.83,y+h*.92,n,bare);k.cone(x,z,h*.075,h*.03,y+h*.92,y+h,n,bare)
      k.beam(p(.15,.78),p(.23,.58,.05),h*.07);k.beam(p(.23,.58,.05),p(.1,.5,.16),h*.06)
      arm?k.beam(p(-.15,.78),p(-.27,1.04,.05),h*.06):k.beam(p(-.15,.78),p(-.22,.52,.04),h*.07)
    })
  }
  /** A bowl or vase with a full top. */
  const vase=(x,y,z,h,{ink=stone,fill}={})=>{loose(ink,PLAIN,()=>{k.cone(x,z,h*.2,h*.08,y,y+h*.18,9);k.cone(x,z,h*.08,h*.3,y+h*.18,y+h*.5,9);k.cone(x,z,h*.3,h*.22,y+h*.5,y+h*.68,9);if(!fill)k.cone(x,z,h*.24,h*.05,y+h*.68,y+h,9)});if(fill)loose(fill,LEAVES,()=>k.cone(x,z,h*.3,h*.12,y+h*.66,y+h,8))}
  /** A balustrade along a face: piers at both ends and about every so many metres, with small balusters between them. */
  function balustrade(f,u0,u1,y,{h=.75,every=2.6,step=.3,out=0,ink=trim,pier=.36}={}){
    const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n,t=.15
    loose(ink,PLAIN,()=>{
      block(f,u0,u1,y,y+h*.16,out+t*.8,out-t*.8);block(f,u0-.03,u1+.03,y+h*.84,y+h,out+t,out-t)
      for(let i=0;i<=n;i++){const u=Math.max(u0,Math.min(u1-pier,u0+i*e-pier/2));block(f,u,u+pier,y,y+h+.04,out+t+.03,out-t-.03)}
      for(let i=0;i<n;i++){const a=u0+i*e+pier/2,m=Math.max(1,Math.round((e-pier)/step));for(let j=0;j<m;j++){const [x,z]=f.at(a+(j+.5)*(e-pier)/m,out);k.cone(x,z,.045,.085,y+h*.16,y+h*.38,5,{under:false,over:false});k.cone(x,z,.085,.04,y+h*.38,y+h*.84,5,{under:false,over:false})}}
    })
  }
  /** A pilaster of blocks with a leafy capital: u its middle. */
  const pilaster=(f,u,y0,y1,{w=.55,out=.14,step=.5,ink=trim}={})=>loose(ink,PLAIN,()=>{const c=y1-w*.85,n=Math.max(1,Math.round((c-y0)/step)),e=(c-y0)/n;block(f,u-w*.42,u+w*.42,y0,c,out*.55);for(let i=0;i<n;i++)block(f,u-w/2,u+w/2,y0+i*e+.03,y0+(i+1)*e-.03,out);capital(f,u,c,y1,w,out)})
  const capital=(f,u,c,y1,w,out)=>{const h=y1-c;block(f,u-w*.48,u+w*.48,c,c+h*.35,out+.1,-.05,out);block(f,u-w*.58,u+w*.58,c+h*.35,c+h*.75,out+.2,-.05,out+.06);block(f,u-w*.7,u+w*.7,c+h*.75,y1,out+.22)}
  /** The same as a round column before a face, out: from the face to its middle. */
  const pillar=(f,u,out,r,y0,y1,{step=.55,ink=trim}={})=>loose(ink,PLAIN,()=>{const [x,z]=f.at(u,out),c=y1-r*1.9,n=Math.max(1,Math.round((c-y0-r*.6)/step)),b=y0+r*.6,e=(c-b)/n;k.cone(x,z,r*1.35,r*1.1,y0,b,14);k.column(x,z,r*.88,b,c,{n:14});for(let i=0;i<n;i+=1)k.cone(x,z,r,r,b+i*e+.05,b+(i+1)*e-.05,14);k.cone(x,z,r*.9,r*1.25,c,c+r*.9,10);k.cone(x,z,r*1.1,r*1.5,c+r*.8,c+r*1.6,8);k.box(f.frame(u,out),r*2.7,r*2.7,c+r*1.55,y1)})
  /** A roof of sheet metal that rises over a ring in a curve: [[metres inwards, height]]. */
  function hood(ring,list,{ink=roof,seams=1,kind=PLAIN,cap=true}={}){
    const rings=list.map(([d,y])=>[d?grow(ring,-d):ring,y]),n=ring.length,down=area(ring)>0
    k.using({ink,kind},()=>{for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const q=(j+1)%n,[a,ya]=rings[i],[b,yb]=rings[i+1],A=[a[j][0],ya,a[j][1]],B=[a[q][0],ya,a[q][1]],C=[b[q][0],yb,b[q][1]],D=[b[j][0],yb,b[j][1]];down?k.quad(B,A,D,C):k.quad(A,B,C,D)}if(cap)k.lid(rings.at(-1)[0],rings.at(-1)[1])})
    if(seams)loose(ink,PLAIN,()=>{for(let j=0;j<n;j++){const q=(j+1)%n,m=Math.round(Math.hypot(ring[q][0]-ring[j][0],ring[q][1]-ring[j][1])/seams);for(let c=0;c<m;c++)for(let i=0;i<rings.length-1;i++){const p=(e,t)=>{const [r,y]=rings[e];return [r[j][0]+(r[q][0]-r[j][0])*t,y+.03,r[j][1]+(r[q][1]-r[j][1])*t]};k.beam(p(i,c/m),p(i+1,c/m),.05,.07)}}})
  }
  /** A leaning oval window in a moulded frame. */
  const oval=(f,u,y,a,b,{ink=trim}={})=>{const p=(t,q,o)=>{const [x,z]=f.at(u+Math.cos(t)*a*q,o);return [x,y+Math.sin(t)*b*q,z]},n=14;loose('#363e45',GLASS,()=>k.polygon(Array.from({length:n},(_,i)=>p(i/n*6.2832,1,.03))));loose(ink,PLAIN,()=>{for(let i=0;i<n;i++)k.beam(p(i/n*6.2832,1.12,.06),p((i+1)/n*6.2832,1.12,.06),.16,.13);k.beam(p(0,1,.05),p(Math.PI,1,.05),.05);k.beam(p(Math.PI/2,1,.05),p(-Math.PI/2,1,.05),.05)})}
  // A dome of flat sides: [[radius, height]…] from below, n sides, the first corner at the bearing turn. ribs: colour of its edges.
  const cupola=(x,z,list,{n=8,turn=22.5,ink=roof,kind=SLATE,ribs}={})=>{
    const rings=list.map(([r,y])=>arc(x,z,Math.max(r,.01),turn,turn+360,n).map(([a,b])=>[a,y,b]))
    k.using({ink,kind,loose:'roof'},()=>{for(let i=1;i<rings.length;i++)for(let j=0;j<n;j++){const [a,b]=rings.slice(i-1,i+1),q=(j+1)%n;list[i][0]<.02?k.polygon([a[q],a[j],b[j]]):k.quad(a[q],a[j],b[j],b[q])}})
    if(ribs)loose(ribs,PLAIN,()=>{for(let i=1;i<rings.length;i++)rings[i].forEach((p,j)=>k.beam(rings[i-1][j],p,.16,.12))})
  }
  return {cupola,figure,vase,balustrade,pilaster,pillar,hood,oval,loose,block,ledge,arch,lights,rows,dress,frieze,buttress,finial,spire,crown,chimney,dormer,saddle,gable,steps,turret,quoins}
}
