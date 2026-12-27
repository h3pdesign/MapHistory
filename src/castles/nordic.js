import {ASHLAR,at as place,EARTH,grow,IRON,LEAVES,PAVING,PLAIN,RUBBLE,TILES,within,WOOD} from './kit.js'
import {drum,face,side} from './facade.js'

// Parts that return on the castles around the Baltic and the North Sea: brick windows under flat arches, friezes of round arches, gables of
// upright panels with pinnacles, copper spires in many steps, lakes and moats. m is the mason of facade.js for the same kit.
export function nordic(k,m,{brick='#b06a50',pale='#d9cdb8',copper='#6f9c86',tile='#b5583a',gold='#c9a23c',iron='#3a3b3a'}={}){
  const {loose,block,arch,rows}=m,wall=(ring,y0,y1,openings=[],o)=>k.solid(ring,y0,y1,{openings,...o})
  const at=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** An upright polygon before a face: [[along, up]] against the clock. */
  const sheet=(f,list,o=.02)=>k.polygon(list.map(([u,y])=>at(f,u,y,o)))
  /** Part of a circle over the width w, rising by `rise`: points from right to left. */
  const bow=(u,y,w,rise,n=6)=>{const r=(w*w/4+rise*rise)/(2*rise),a=Math.asin(Math.min(1,w/2/r));return Array.from({length:n+1},(_,i)=>{const t=a-2*a*i/n;return [u+r*Math.sin(t),y+rise-r+r*Math.cos(t)]})}
  /** Windows under a flat arch of upright bricks, the field between often plastered. Gives the openings. */
  function bowed(f,y,places,{w=1.2,h=2,rise=.3,field=pale,arch:ink=brick,thick=.26,...own}={}){
    for(const p of places){
      const [u,more]=Array.isArray(p)?p:[p],W=more?.w||w,H=more?.h||h,over=bow(u,y+H,W+.12,rise),high=bow(u,y+H,W+.12+thick*2,rise+thick)
      loose(field,PLAIN,()=>sheet(f,[[u-W/2-.06,y+H],[u+W/2+.06,y+H],...over],.025))
      loose(ink,PLAIN,()=>{for(let i=0;i<over.length-1;i++){const a=over[i],b=over[i+1],c=high[i+1],d=high[i];k.quad(at(f,...a,.08),at(f,...d,.08),at(f,...c,.08),at(f,...b,.08));k.quad(at(f,...d,.08),at(f,...d,0),at(f,...c,0),at(f,...c,.08))}})
    }
    return rows(f,[[y,places,{n:1,w,h,kind:'rect',over:false,...own}]])
  }
  /** Round arches on small brackets under a face that stands out a little: y the foot of the brackets. */
  function arches(f,u0,u1,y,{every=1.15,rise=.45,out=.12,thick=.17,ink=brick,foot=.28}={}){
    const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n
    loose(ink,PLAIN,()=>{
      for(let i=0;i<=n;i++){const u=Math.max(u0+.09,Math.min(u1-.09,u0+i*e));block(f,u-.09,u+.09,y,y+foot,out,-.05,.03)}
      for(let i=0;i<n;i++){const c=u0+(i+.5)*e,a=bow(c,y+foot,e,rise,5),b=bow(c,y+foot,e,rise+thick,5);for(let j=0;j<5;j++){k.quad(at(f,...a[j],out),at(f,...b[j],out),at(f,...b[j+1],out),at(f,...a[j+1],out));k.quad(at(f,...a[j+1],out),at(f,...a[j+1],0),at(f,...a[j],0),at(f,...a[j],out));k.quad(at(f,...b[j],out),at(f,...b[j],0),at(f,...b[j+1],0),at(f,...b[j+1],out))}}
    })
  }
  /** The same around a round tower. */
  const ringArches=(x,z,r,y,n,own)=>{const w=2*r*Math.sin(Math.PI/n);for(let i=0;i<n;i++)arches(side(x,z,r*Math.cos(Math.PI/n),i*360/n,w),0,w,y,{every:w,...own})}
  /** A round wall with flat places for its windows: [[bearing, [[sill, options, flat arch or not]]]]. */
  function round(x,z,r,y0,y1,list,{n=36,ink}={}){
    const flat=list.map(([b,own])=>[b,Math.max(...own.map(([,o])=>(o.n>1?o.n*(o.w+.2):o.w)+.3))]),open=()=>wall(drum(x,z,r,flat,n),y0,y1,list.flatMap(([b,own],i)=>{const f=side(x,z,Math.sqrt(r*r-flat[i][1]**2/4),b);return own.flatMap(([y,o,arched])=>arched?bowed(f,y,[1],o):rows(f,[[y,[1],o]]))}))
    ink?k.using({ink},open):open()
  }
  /** A turned body: rings [[radius, height]] with n sides. */
  function turned(x,z,list,{n=24,ink=copper,kind=PLAIN,turn=0,seams=0}={}){
    const ring=(r,y)=>Array.from({length:n},(_,i)=>{const a=(i/n*360+turn)*Math.PI/180;return [x+r*Math.sin(a),y,z-r*Math.cos(a)]})
    k.using({ink,kind},()=>{for(let i=0;i<list.length-1;i++){const [[r,y],[s,v]]=[list[i],list[i+1]];if(n>12)k.cone(x,z,r,s,y,v,n,{under:false});else{const a=ring(r,y),b=ring(s,v);for(let j=0;j<n;j++){const q=(j+1)%n;if(s>.001&&r>.001)k.quad(a[q],a[j],b[j],b[q]);else if(r>.001)k.polygon([a[q],a[j],[x,v,z]]);else k.polygon([[x,y,z],b[j],b[q]])}}}})
    if(seams)loose(ink,PLAIN,()=>{for(let j=0;j<seams;j++){const a=(j/seams*360+turn)*Math.PI/180,p=([r,y])=>[x+(r+.02)*Math.sin(a),y+.02,z-(r+.02)*Math.cos(a)];for(let i=0;i<list.length-1;i++)k.beam(p(list[i]),p(list[i+1]),.05,.07)}})
  }
  /** A flagpole on a roof with knob, crown and gilded vane. */
  function vane(x,z,y,h=3,flag=true){
    loose(iron,IRON,()=>{k.cone(x,z,.09,.03,y-.3,y+h,6);for(const [q,w] of [[.45,.42],[.52,.3]]){k.beam([x-w,y+h*q,z],[x+w,y+h*q,z],.035);k.beam([x,y+h*q,z-w],[x,y+h*q,z+w],.035)}})
    loose(gold,IRON,()=>{k.cone(x,z,.03,.16,y+h*.22,y+h*.27,8);k.cone(x,z,.16,.03,y+h*.27,y+h*.32,8);if(flag){const q=[[x,y+h*.78,z],[x+h*.2,y+h*.78,z+.08],[x+h*.2,y+h*.93,z+.08],[x,y+h*.93,z]];k.quad(...q);k.quad(...[...q].reverse())}})
  }
  const knob=(x,z,y,h=.9)=>loose(iron,IRON,()=>{k.cone(x,z,.04,.02,y-.1,y+h,5);k.cone(x,z,.02,.1,y+h-.05,y+h+.05,6);k.cone(x,z,.1,.01,y+h+.05,y+h+.17,6)})
  /** A small three-sided dormer on a roof: u along the eaves, y its foot, slope: rise of the roof for each metre inwards from the eaves at the height y0. */
  function peak(f,u,y,{w=1.1,h=1.3,y0,slope,ink='#5d4636',cover=tile,ball=true}={}){
    const o=-(y-y0)/slope+.18,back=o-h/slope,a=at(f,u-w/2,y,o),b=at(f,u+w/2,y,o),c=at(f,u,y+h,o),d=at(f,u,y+h,back),A=at(f,u-w/2,y,o-.25),B=at(f,u+w/2,y,o-.25)
    loose(ink,WOOD,()=>k.polygon([a,b,c]));loose(cover,PLAIN,()=>{k.polygon([A,a,c,d]);k.polygon([b,B,d,c]);k.beam(a,c,.14,.1);k.beam(b,c,.14,.1)})
    if(ball)knob(c[0],c[2],c[1],.6)
  }
  /**
   * A gable of upright panels: bays [[from, to, top, pinnacle on the left, pinnacle on the right]]. niches(bay, middle, width) gives rows
   * [sill, wide, high, how many] of blind windows; real: openings of `rows`.
   */
  function panels(f,y,bays,{thick=.7,niches=()=>[],real=[],cope=tile,hood=true,pin=[.5,1.1],out=.06}={}){
    bays.forEach(([u0,u1,top,left,right],i)=>{
      const c=(u0+u1)/2,w=u1-u0,open=niches(i,c,w,top).flatMap(([v,a,h,n=1,x=0])=>rows(f,[[v,[c+x],{n,w:a,h,gap:a*.45,kind:n>1||a<1.2?'round':'pointed',over:false,sill:false,deep:.24,back:'stone',shaft:brick}]]))
      wall([f.at(u0,out),f.at(u1,out),f.at(u1,out-thick),f.at(u0,out-thick)],y-.05,top,[...open,...real.filter(o=>{const q=(o[0][0]-f.at(0)[0])*f.d[0]+(o[0][1]-f.at(0)[1])*f.d[1];return q>u0&&q<u1})],{under:false})
      loose(cope,TILES,()=>block(f,u0-.04,u1+.04,top,top+.14,out+.07,out-thick-.07))
      if(hood&&w>1.4)loose(brick,PLAIN,()=>arch(f,c,top-w*.42-.45,top-w*.42-.42,w*.34,.14,out+.07,7))
      for(const [on,u] of [[left,u0+pin[0]/2],[right,u1-pin[0]/2]])if(on)k.using({},()=>{k.box(f.frame(u,out-thick/2),pin[0],thick+.06,top,top+pin[1]);loose(cope,TILES,()=>k.box(f.frame(u,out-thick/2),pin[0]+.14,thick+.2,top+pin[1],top+pin[1]+.13))})
    })
  }
  /** A chimney with a crown of merlons. */
  function stack(x,z,turn,y0,y1,{l=1.5,w=.85,ink=brick}={}){
    const g=face([x,z],[x+Math.sin(turn/57.2958),z-Math.cos(turn/57.2958)]).frame(0)
    k.using({ink},()=>k.box(g,l,w,y0,y1));loose(ink,PLAIN,()=>{k.box(g,l+.2,w+.2,y1-.5,y1-.3);k.box(g,l+.24,w+.24,y1-.1,y1+.08);for(let i=0;i<4;i++){const a=g.x+g.ux*(i/3-.5)*(l-.05),b=g.z+g.uz*(i/3-.5)*(l-.05);k.box({...g,x:a,z:b},.24,w+.22,y1+.05,y1+.42)}})
  }
  /** A bank of field stones along a shore, water to the right of the path if `out` is 1. */
  function shore(path,y0,y1,{ink='#9a968c',out=1,wide=1.3,every=2.2}={}){loose(ink,RUBBLE,()=>{
    const p=(i,o,y)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [path[i][0]-(b[1]-a[1])/l*o*out,y,path[i][1]+(b[0]-a[0])/l*o*out]}
    for(let i=0;i<path.length-1;i++){
      const [a,b]=[path[i],path[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),q=[[p(i,wide,y0),p(i+1,wide,y0),p(i+1,0,y1),p(i,0,y1)],[p(i,0,y1),p(i+1,0,y1),p(i+1,-1,y1),p(i,-1,y1)]]
      for(const r of q)out>0?k.quad(...r):k.quad(...[...r].reverse())
      for(let j=0;j<l/every;j++){const t=k.roll(),s=.3+k.roll()*.35,h=k.roll()*.8;k.cone(a[0]+(b[0]-a[0])*t+(p(i,wide,0)[0]-a[0])*h,a[1]+(b[1]-a[1])*t+(p(i,wide,0)[2]-a[1])*h,s,s*.45,y1+(y0-y1)*h-.3,y1+(y0-y1)*h+.3,6,{under:false})}
    }
  })}
  /** A clipped hedge along a path. */
  const hedge=(path,y,{h=1.2,w=.8,ink='#4f6434'}={})=>loose(ink,LEAVES,()=>{for(let i=0;i<path.length-1;i++)k.beam([path[i][0],y+h/2-.1,path[i][1]],[path[i+1][0],y+h/2-.1,path[i+1][1]],w,h)})
  /** A plain house: corners left and right of its front and its depth, with a tiled roof and windows by rows. */
  function house(a,b,deep,y0,eaves,ridge,{ink=pale,roof=tile,hip=0,front=[],back=[],kind=ASHLAR,doors=[]}={}){
    const f=face(a,b),g=face(f.at(f.long,-deep),f.at(0,-deep)),c=f.frame(f.long/2,-deep/2)
    k.using({ink,kind},()=>wall([a,b,f.at(f.long,-deep),f.at(0,-deep)],y0,eaves,[...rows(f,front),...rows(g,back),...rows(f,doors)],{under:false}))
    k.using({ink:roof,kind:TILES},()=>k.roof(c,f.long,deep,eaves,ridge-eaves,{over:.35,...hip?{hip}:{gable:{ink,kind}}}))
    return f
  }
  /** A gun on a carriage with two wheels: t the direction it looks to, up the height of its ground. */
  const gun=(x,z,t,up=0,{wood='#a5342c',barrel='#4d6a5c'}={})=>{const a=t/57.2958,s=Math.sin(a),q=-Math.cos(a),p=(l,w,y)=>[x+s*l-q*w,y+up,z+q*l+s*w];loose(wood,WOOD,()=>{for(const w of [-.42,.42]){k.beam(p(.6,w*.7,.95),p(-2.2,w*.3,.25),.16,.34);for(let i=0;i<10;i++){const b=i/10*6.2832,d=(i+1)/10*6.2832;k.beam(p(Math.cos(b)*.75,w*1.7,.75+Math.sin(b)*.75),p(Math.cos(d)*.75,w*1.7,.75+Math.sin(d)*.75),.1);if(i%2)k.beam(p(0,w*1.7,.75),p(Math.cos(b)*.75,w*1.7,.75+Math.sin(b)*.75),.06)}}k.beam(p(0,-.75,.75),p(0,.75,.75),.12)});loose(barrel,IRON,()=>{k.beam(p(-1,0,1.1),p(.4,0,1.2),.4);k.beam(p(.4,0,1.2),p(1.9,0,1.32),.28)})}
  /** A bronze horse, walking, with a rider in a cloak: f the frame along the way he rides, y the plinth, s metres for one unit (a horse is about 2.4 long and 2.2 high to the ears). */
  function rider(f,y,s,{ink=copper,man=true}={}){
    const p=(a,b,h)=>{const [x,z]=place(f,a*s,b*s);return [x,y+h*s,z]}
    loose(ink,PLAIN,()=>{
    /* A round limb through sections [forward, side, height, half width, half height]. */
    const limb=(q,m=8)=>{
      const c=q.map(e=>p(...e)),ring=q.map((e,i)=>{const u=c[Math.max(0,i-1)],w=c[Math.min(q.length-1,i+1)],d=[0,1,2].map(j=>w[j]-u[j]),l=Math.hypot(...d)||1,t=d.map(j=>j/l);let o=[f.uz,0,-f.ux];const e0=o[0]*t[0]+o[2]*t[2];o=o.map((x,j)=>x-e0*t[j]);const l0=Math.hypot(...o);o=o.map(x=>x/l0);const y=[t[1]*o[2]-t[2]*o[1],t[2]*o[0]-t[0]*o[2],t[0]*o[1]-t[1]*o[0]]
        return Array.from({length:m},(_,j)=>{const a=j/m*6.2832,x=Math.cos(a)*e[3]*s,z=Math.sin(a)*(e[4]??e[3])*s;return [0,1,2].map(h=>c[i][h]+o[h]*x+y[h]*z)})})
      const put=(o,...v)=>{const [a,b,d]=v,x=b.map((e,i)=>e-a[i]),z=d.map((e,i)=>e-a[i]),w=[x[1]*z[2]-x[2]*z[1],x[2]*z[0]-x[0]*z[2],x[0]*z[1]-x[1]*z[0]],e=v.reduce((t,r)=>t.map((h,i)=>h+r[i]/v.length),[0,0,0]);k.polygon(w.reduce((t,h,i)=>t+h*(e[i]-o[i]),0)>0?v:v.reverse())}
      for(let i=0;i<q.length-1;i++){const o=c[i].map((v,j)=>(v+c[i+1][j])/2);for(let j=0;j<m;j++)put(o,ring[i][j],ring[i][(j+1)%m],ring[i+1][(j+1)%m],ring[i+1][j])}put(c[1],...ring[0]);put(c[q.length-2],...ring[q.length-1])
    }
    // The horse, walking.
    limb([[-1.08,0,1.2,.1,.14],[-.98,0,1.24,.25,.28],[-.72,0,1.25,.33,.36],[-.35,0,1.2,.32,.34],[.05,0,1.17,.33,.35],[.42,0,1.21,.31,.36],[.68,0,1.3,.24,.32],[.82,0,1.36,.12,.18]],12);limb([[.5,0,1.32,.2,.32],[.72,0,1.6,.16,.27],[.9,0,1.88,.12,.2],[1.02,0,2.1,.1,.14],[1.1,0,2.2,.07,.08]],10);limb([[1,0,2.18,.09,.1],[1.12,0,2.08,.11,.15],[1.24,0,1.88,.085,.11],[1.34,0,1.7,.065,.08],[1.4,0,1.6,.05,.055]],8)
    for(const b of [-.06,.06])limb([[1.02,b,2.2,.035,.03],[1.04,b*1.3,2.36,.008]],5);for(let i=0;i<7;i++)limb([[.48+i*.085,0,1.68+i*.095,.05,.07],[.38+i*.085,.1,1.5+i*.095,.05,.05],[.36+i*.085,.13,1.36+i*.095,.015]],5)
    const leg=(...q)=>{const r=[.15,.085,.06,.05,.075,.085];limb(q.map((e,i)=>[...e,r[i],r[i]*(i?1:1.35)]),7)};leg([.52,.16,1.12],[.6,.17,.62],[.58,.17,.5],[.55,.17,.16],[.6,.17,.06],[.62,.17,0]);leg([.56,-.16,1.14],[.96,-.17,.9],[.98,-.17,.78],[.84,-.17,.46],[.88,-.17,.36],[.92,-.17,.3]);leg([-.74,.17,1.12],[-.62,.18,.74],[-.76,.18,.56],[-.82,.18,.18],[-.76,.18,.06],[-.74,.18,0]);leg([-.78,-.17,1.12],[-.82,-.18,.74],[-1.02,-.18,.54],[-1.12,-.18,.18],[-1.06,-.18,.06],[-1.03,-.18,0])
    limb([[-1,0,1.38,.07],[-1.18,0,1.38,.09],[-1.3,0,1.15,.12],[-1.34,0,.75,.12],[-1.28,0,.35,.07],[-1.2,0,.2,.02]],7);k.beam(p(-.42,0,1.52),p(.18,0,1.53),.56*s,.05*s)
      if(man){
      limb([[-.12,0,1.5,.2,.17],[-.1,0,1.72,.16,.12],[-.08,0,1.98,.21,.14],[-.07,0,2.14,.19,.11],[-.05,0,2.22,.07,.07],[-.04,0,2.3,.06,.06]],9);limb([[-.04,0,2.28,.06,.07],[-.03,0,2.36,.1,.12],[-.03,0,2.47,.11,.13],[-.05,0,2.56,.05,.06]],8)
      for(const b of [-1,1]){limb([[-.08,b*.12,1.54,.12],[.26,b*.32,1.36,.095],[.24,b*.35,1.1,.07],[.18,b*.36,.82,.05],[.22,b*.36,.76,.05],[.36,b*.37,.77,.03]],7);limb([[-.15,b*.13,1.6,.13,.1],[.12,b*.29,1.44,.13,.1],[.16,b*.31,1.34,.1,.08]],7)}
      limb([[-.07,-.2,2.1,.075],[.06,-.33,1.88,.06],[.4,-.28,1.92,.045],[.48,-.27,1.93,.045]],6);limb([[.46,-.28,2.06,.022],[.5,-.27,1.7,.022]],5);limb([[-.07,.2,2.1,.075],[-.02,.32,1.84,.06],[.3,.12,1.76,.045]],6);limb([[-.1,0,2.18,.2,.06],[-.26,0,1.9,.24,.06],[-.4,.04,1.6,.3,.07],[-.62,.08,1.42,.32,.05],[-.74,.1,1.24,.28,.02]],8)
      }
    })
  }
  const mix=(a,b)=>a+(b-a)*k.roll()
  /** Bricks of other firings and old repairs, strewn over a part of a face, not over its openings (as `rows` gives them). */
  function patches(f,u0,u1,y0,y1,many,open=[],{inks=['#a5715b','#b88d77','#b29179','#9f7463','#b88670'],inside=()=>true}={}){
    const own=open.map(([[x,z],y,,w,h])=>[(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1],y,w/2+.3,h,Math.abs((x-f.at(0)[0])*f.n[0]+(z-f.at(0)[1])*f.n[1])]).filter(o=>o[4]<.5)
    for(let i=0;i<many;i++){
      const w=mix(.22,.85),h=i%9?mix(.07,.16):mix(.2,.4),u=mix(u0,u1-w),y=mix(y0,y1-h)
      if(inside(u,u+w,y,y+h)&&!own.some(([c,v,q,t])=>u+w>c-q&&u<c+q&&y+h>v-.3&&y<v+t+.5))loose(inks[i%inks.length],PLAIN,()=>sheet(f,[[u,y],[u+w,y],[u+w,y+h],[u,y+h]],.012))
    }
  }
  /** A field stone, wider in its middle. */
  const boulder=(x,z,s,y)=>{k.cone(x,z,s*.75,s,y,y+s*.45,7,{under:false,over:false});k.cone(x,z,s,s*.45,y+s*.45,y+s*1.05,7,{under:false})}
  /** A piece of a roof between points [x, y, z], in either order. */
  const slope=(ink,...q)=>{const [a,b,c]=q,y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.using({ink,kind:TILES},()=>k.polygon(y>0?q:[...q].reverse()))}
  /** A bridge of stone with c round arches from a to b, w wide: y the height of its deck at the ends, crown: how much it rises, sea: the water. */
  const vaulted=(a,b,w,c,y,crown,{sea,pier=1.1,foot=sea-1.5,spring=sea-.1,ink='#9b8d7a',edge='#b5a890'})=>{
    const f=face(a,b),l=f.long,top=u=>y+crown*(1-(2*u/l-1)**2),s=(l-1.6-pier*(c-1))/c,up=Array.from({length:17},(_,i)=>{const u=l*(1-i/16);return [u-l/2,top(u)-.12]}),holes=[],own=Array.from({length:c},(_,i)=>{const u=.8+s/2+i*(s+pier),h=Math.min(s/2,top(u-s/2)-.75-spring,top(u+s/2)-.75-spring);holes.push([[u-s/2-l/2,foot+.2],[u-s/2-l/2,spring],...Array.from({length:9},(_,j)=>{const t=Math.PI*(1-(j+1)/10);return [u+Math.cos(t)*s/2-l/2,spring+Math.sin(t)*h]}),[u+s/2-l/2,spring],[u+s/2-l/2,foot+.2]]);return [u,h]})
    k.using({ink,kind:RUBBLE},()=>k.plate(f.frame(l/2),[[-l/2,foot],[l/2,foot],...up],holes,w));const back=face(f.at(l,-w/2),f.at(0,-w/2)),front=f.part(0,l,w/2)
    loose(edge,PLAIN,()=>{for(const [g,m] of [[front,u=>u],[back,u=>l-u]])for(const [u,h] of own)for(let j=0;j<10;j++){const p=t=>at(g,m(u)+Math.cos(t)*(s/2+.18),spring+Math.sin(t)*(h+.18),.04);k.beam(p(j/10*Math.PI),p((j+1)/10*Math.PI),.36,.1)}
      for(let i=0;i<16;i++){const u=l*i/16,v=l*(i+1)/16;for(const o of [-w/2,w/2])k.beam(at(f,u,top(u)-.04,o),at(f,v,top(v)-.04,o),.5,.24)}})
    loose('#a39b8d',PAVING,()=>{for(let i=0;i<16;i++){const u=l*i/16,v=l*(i+1)/16;k.quad(at(f,u,top(u),w/2),at(f,v,top(v),w/2),at(f,v,top(v),-w/2),at(f,u,top(u),-w/2))}})
    loose('#3f4a48',IRON,()=>{const e=Math.round(l/3);for(const o of [-w/2+.1,w/2-.1])for(let i=0;i<=e;i++){const u=l*i/e,v=l*(i+1)/e,[x,z]=f.at(u,o);k.cone(x,z,.09,.07,top(u),top(u)+1.1,6);k.cone(x,z,.11,.03,top(u)+1.1,top(u)+1.3,6);if(i<e)for(const h of [.5,1])k.beam(at(f,u,top(u)+h,o),at(f,v,top(v)+h,o),.05)}})
    return f
  }
  /** Quays along the rings of a water, each [ring, the same ring grown by the width of the strip on land]; edge: where the rings are cut off. */
  function quays(rings,{sea,top,edge,wall:stones='#9b9284',cope='#b7ad98',ink='#7c8a4c',kind=EARTH}){
    const rim=p=>Math.abs(p[0])>edge||Math.abs(p[1])>edge
    for(const [r,wide] of rings)for(let i=0;i<r.length;i++){
      const j=(i+1)%r.length,[a,b,c,d]=[r[i],r[j],wide[j],wide[i]];if(rim(a)&&rim(b))continue
      const up3=(p,y)=>[p[0],y,p[1]],flat=(p,q,s,t,y,ink,kind)=>loose(ink,kind,()=>{const l=[up3(p,y),up3(q,y),up3(s,y),up3(t,y)],up=(q[1]-p[1])*(s[0]-p[0])-(q[0]-p[0])*(s[1]-p[1]);k.polygon(up>0?l:l.reverse())}),mix=(p,q)=>[p[0]+(q[0]-p[0])*.17,p[1]+(q[1]-p[1])*.17]
      loose(stones,RUBBLE,()=>{const f=[up3(a,sea-1.6),up3(b,sea-1.6),up3(b,top),up3(a,top)];k.quad(...f);k.quad(...[...f].reverse())});flat(a,b,mix(b,c),mix(a,d),top+.05,cope,PLAIN);flat(a,b,c,d,top,ink,kind)
    }
  }
  /** The frame of a small roof whose ridge runs into the wall of a face: u along it, o out of it, the middle of the ridge. */
  const inwards=(f,u,o)=>face(f.at(u,o),f.at(u,o-1)).frame(0,0)
  return {vaulted,quays,inwards,patches,boulder,slope,gun,rider,at,sheet,bow,bowed,arches,ringArches,round,turned,vane,knob,peak,panels,stack,shore,hedge,house,wall}
}
/**
 * Parts of fortresses of field stone and brick. inks: colours of the stones, red: of the arches over openings. n: the parts of `nordic`.
 * The openings are lists of [height, places, wide, high].
 */
export function fieldwork(k,m,n,{stone='#a39884',red='#ac8270',cope='#aaa08d',inks=['#b3a48e','#91897b','#97948c','#bbae98','#a8937f','#857f75','#ada596','#a28a79','#c3b9a6']}={}){
  const {rows,block,arch,loose}=m,up=(p,y)=>[p[0],y,p[1]]
  /** A polygon turned so that it looks in the direction d. */
  const put=(pts,d)=>{const [a,b,c]=pts,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];k.polygon(q[0]*d[0]+q[1]*d[1]+q[2]*d[2]>0?pts:[...pts].reverse())}
  const slope=(ink,kind,...q)=>k.using({ink,kind},()=>put(q,[0,1,0]))
  /** A pointed roof over a ring. */
  const cap=(ring,[x,z],y,tip,ink,kind,over=.6)=>{const o=over?grow(ring,over):ring;for(let i=0;i<o.length;i++)slope(ink,kind,up(o[i],y),up(o[(i+1)%o.length],y),[x,tip,z])}
  /** Seams of a metal roof between two edges of a slope: a0 to a1 at the foot, b0 to b1 at the top. */
  const seams=(ink,a0,a1,b0,b1,every=.9)=>loose(ink,PLAIN,()=>{const c=Math.round(Math.hypot(a1[0]-a0[0],a1[2]-a0[2])/every),p=(a,b,t)=>a.map((v,j)=>v+(b[j]-v)*t+(j===1?.05:0));for(let i=0;i<=c;i++)k.beam(p(a0,a1,i/c),p(b0,b1,i/c),.05,.08)})
  const blot=(f,u,y,a,b,o)=>{const t=k.roll()*6;loose(inks[Math.floor(k.roll()*inks.length)],PLAIN,()=>n.sheet(f,Array.from({length:6},(_,j)=>{const e=t+j*1.0472+k.roll()*.35,r=.8+k.roll()*.25;return [u+Math.cos(e)*a*r,y+Math.sin(e)*b*r]}),o))}
  /** Field stones of a wall, no two alike, clear of its openings [middle, foot, wide, high]; lean(y): how far the wall stands out at a height; on(u, y): where they lie. */
  const stones=(f,y0,y1,{clear=[],lean=()=>0,many=2,big=1,on}={})=>{for(let i=0,c=Math.round(f.long*(y1-y0)*many);i<c;i++){
    const a=(.17+k.roll()*.33)*big,b=a*(.45+k.roll()*.35),u=a+k.roll()*(f.long-2*a),y=y0+b+k.roll()*(y1-y0-2*b);if(on&&!on(u,y)||clear.some(([v,s,w,h])=>Math.abs(u-v)<w/2+a+.3&&y+b>s-.15&&y-b<s+h+.4))continue
    blot(f,u,y,a,b,.035+lean(y-b))
  }}
  /** The same on a round wall; ends: its openings [bearing, foot, wide, high]. */
  const cobbles=(x,z,r,y0,y1,{ends=[],many=1.7,big=1}={})=>{for(let i=0,c=Math.round(6.28*r*(y1-y0)*many);i<c;i++){const y=y0+k.roll()*(y1-y0),b=k.roll()*360,a=(.18+k.roll()*.34)*big,v=a*(.45+k.roll()*.35);if(ends.some(([q,s,w,h])=>Math.abs(((q-b+540)%360)-180)/57.3*r<w/2+a+.35&&y+v>s-.2&&y-v<s+h+.4))continue;blot(side(x,z,r+.05,b,2),1,y,a,v,0)}}
  /** Openings under arches of brick: gives them for the wall and as clear fields. */
  const ports=(f,list,{lean=()=>0,trim=red}={})=>({open:list.flatMap(([y,us,w,h])=>rows(f,[[y,us,{n:1,w,h,kind:'round',over:false,sill:false,rim:0,back:'dark',deep:1.1}]])),clear:list.flatMap(([y,us,w,h])=>us.map(u=>{if(trim)loose(trim,PLAIN,()=>arch(f,u,y+h*.35,y+h-w/2,w/2+.02,.28,.07+lean(y+h*.3),7));return [u,y,w,h]}))})
  /** A wall along a path, its outer side as `face` sees it; own: [part of the path, list of openings]. */
  const wall=(path,{top,thick=2.2,y0=-1.5,own=[],ink=stone,kind=RUBBLE,many=2,low=.1,back=.6,crest=true}={})=>{
    const f=path.slice(1).map((p,i)=>face(path[i],p)),nor=path.map((_,i)=>{const a=f[Math.max(0,i-1)].n,b=f[Math.min(f.length-1,i)].n,s=[a[0]+b[0],a[1]+b[1]],l=(s[0]*s[0]+s[1]*s[1])/2;return [s[0]/l,s[1]/l]}),inn=path.map((p,i)=>[p[0]-nor[i][0]*thick,p[1]-nor[i][1]*thick])
    f.forEach((g,i)=>{
      const got=ports(g,own.filter(o=>o[0]===i).flatMap(o=>o[1])),h=face(inn[i+1],inn[i]);k.using({ink,kind},()=>k.solid([path[i],path[i+1],inn[i+1],inn[i]],y0,top,{under:false,openings:got.open}));if(many)stones(g,low,top-.15,{many,clear:got.clear});if(back)stones(h,Math.max(low,top-6),top-.15,{many:back})
      if(crest)loose(cope,PLAIN,()=>{const c=Math.ceil(g.long/1.1);for(let j=0;j<c;j++)block(g,g.long*j/c+.04,g.long*(j+1)/c-.04,top-.05,top+.1+k.roll()*.22,.05,-thick*.96)})
    });return f
  }
  return {up,put,slope,cap,seams,stones,cobbles,ports,wall}
}
/** Ground around water: rings of water, its bed and how wide the bank is. Gives a function (x, z, height of the land). */
export function lakes(rings,{water,deep=2,bank=3}){
  const boxes=rings.map(r=>[Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))])
  const near=(r,x,z)=>{let d=1e18;for(let i=0;i<r.length;i++){const [ax,az]=r[i],[bx,bz]=r[(i+1)%r.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1))),p=ax+ex*t-x,q=az+ez*t-z;d=Math.min(d,p*p+q*q)}return Math.sqrt(d)}
  const wet=(x,z)=>rings.some((r,i)=>x>boxes[i][0]&&x<boxes[i][2]&&z>boxes[i][1]&&z<boxes[i][3]&&within(r,x,z))
  return Object.assign((x,z,y)=>{
    for(let i=0;i<rings.length;i++){
      const [a,b,c,d]=boxes[i]
      if(x<a-bank||x>c+bank||z<b-bank||z>d+bank)continue
      const far=near(rings[i],x,z)
      if(within(rings[i],x,z))return water-Math.min(deep,.35+far*.9)
      if(far<bank){const t=far/bank;y=Math.min(y,water-.35+(y-water+.35)*(t*t*(3-2*t)))}
    }
    return y
  },{wet,near:(x,z)=>Math.min(...rings.map(r=>near(r,x,z)))})
}
