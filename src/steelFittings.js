import {named,start} from './partMarks.js'

// Fine parts of the steel warships, for the model that turns on its stand in the ships register. The 3D battles show them only on the one ship seen up close.
// They are what ships of the time commonly had. Where a plan shows more, a class draws it itself. Metres: x ahead, y up, z to starboard.
const mix=(a,b,k)=>a+(b-a)*k,sub=(a,b)=>a.map((v,i)=>v-b[i]),lerp=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k))
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
const range=(n,make)=>Array.from({length:n},(_,i)=>make(i))
const canvas=[.33,.32,.28],wood=[.27,.19,.11],brass=[.4,.29,.1],white=[.62,.62,.59],black=[.012,.012,.013],wire=[.2,.21,.22],cork=[.3,.28,.24]

export function steelFittings(kit,c,{L,B,top,deckAt,half,point,X,paint,dark,late}){
  const {using,vertex,index,face,prism,box,ring,tube,spar,line}=kit,small=!!c.small,size=small?.62:1
  // Their names, see src/partMarks.js
  boat=named('boat',boat);davits=named('davit',davits);cowl=named('cowl',cowl);hatch=named('hatch',hatch);reel=named('reel',reel);raft=named('raft',raft);man=named('crew',man);lamp=named('searchlight',lamp);fence=named('rail',fence);rungs=named('ladder',rungs);stairs=named('ladder',stairs)
  const thin=(a,b,r=.04,n=3)=>spar(a,b,r,r,n)
  const bar=(points,r,n=5)=>points.slice(1).forEach((p,i)=>spar(points[i],p,r,r,n))
  /** A smooth skin over rows of points. */
  function skin(rows){
    const at=rows.map((row,i)=>row.map((p,j)=>vertex(p,unit(cross(sub(rows[Math.min(rows.length-1,i+1)][j],rows[Math.max(0,i-1)][j]),sub(row[Math.min(row.length-1,j+1)],row[Math.max(0,j-1)]))),[p[0],p[1]])))
    for(let i=0;i<at.length-1;i++)for(let j=0;j<at[i].length-1;j++)index.push(at[i][j],at[i+1][j],at[i][j+1],at[i][j+1],at[i+1][j],at[i+1][j+1])
  }
  /** A round part upright from its outline [radius, height]. */
  const turned=(x,y,z,outline,n=12)=>outline.slice(1).forEach(([r,h],i)=>{const [q,g]=outline[i];if(h-g>.001)tube(x,z,q,q,y+g,y+h,{n,taper:r/q,lid:i===outline.length-2});else face([...ring(x,z,Math.max(q,r),Math.max(q,r),n)].map(([u,v])=>[u,y+h,v]),null,[0,1,0])})
  /** A round part along any line from [way along it, radius]. */
  const drawn=(a,b,outline,n=12)=>{const l=Math.hypot(...sub(b,a));outline.slice(1).forEach(([k,r],i)=>{const [q,s]=outline[i];if(k>q)spar(lerp(a,b,q/l),lerp(a,b,k/l),s,r,n)})}
  const loop=(middle,u,v,a,b,r,n=12,sides=5)=>bar(range(n+1,i=>{const w=i/n*2*Math.PI;return middle.map((m,k)=>m+u[k]*a*Math.cos(w)+v[k]*b*Math.sin(w))}),r,sides)
  /** Rungs on an upright face, looking the way `out` points, or a sloping ladder with hand rails. */
  function rungs(x,y0,y1,z,out,wide=.38){
    const [u,v]=[-out[1]*wide/2,out[0]*wide/2]
    for(const s of [1,-1])thin([x+s*u,y0,z+s*v],[x+s*u,y1,z+s*v],.025)
    for(let y=y0+.3;y<y1;y+=.4)thin([x-u,y,z-v],[x+u,y,z+v],.022)
  }
  function stairs(a,b,wide=.7){
    const way=sub(b,a),flat=Math.hypot(way[0],way[2])||1,s=[-way[2]/flat*wide/2,0,way[0]/flat*wide/2],n=Math.max(3,Math.round(way[1]/.28))
    for(const q of [1,-1]){const e=a.map((v,i)=>v+s[i]*q),f=b.map((v,i)=>v+s[i]*q);thin(e,f,.05,4);thin([e[0],e[1]+.95,e[2]],[f[0],f[1]+.95,f[2]],.025);for(const k of [0,.5,1]){const p=lerp(e,f,k);thin(p,[p[0],p[1]+.95,p[2]],.025)}}
    for(let i=1;i<n;i++){const p=lerp(a,b,i/n);spar(p.map((v,k)=>v+s[k]),p.map((v,k)=>v-s[k]),.07,.07,4)}
  }
  function fence(points,{high=1,wires=3,close=false,every=1.6}={}){
    const all=close?[...points,points[0]]:points
    using({colour:wire},()=>all.slice(1).forEach((b,i)=>{
      const a=all[i],l=Math.hypot(...sub(b,a)),n=Math.max(1,Math.round(l/every))
      for(let k=0;k<n;k++){const p=lerp(a,b,k/n);thin(p,[p[0],p[1]+high,p[2]],.028)}
      for(let w=1;w<=wires;w++)line([a[0],a[1]+high*w/wires,a[2]],[b[0],b[1]+high*w/wires,b[2]],wire)
    }))
  }

  /** An open boat, a launch, or a steam boat with cabin and funnel. */
  function boat(x,y,z,l,w,how='cutter',way=0){
    const h=l*.115+.35,sharp=how==='whaler',c=Math.cos(way),s=Math.sin(way),to=(a,b,d)=>[x+a*c-d*s,y+b,z+a*s+d*c]
    const wide=t=>w/2*(t>0||sharp?(1-Math.abs(t)**2.4)**.8:1-.32*t*t),rise=t=>h*(1+(t>0?.34:.16)*t*t),shape=[[1,1],[.98,.62],[.8,.26],[.42,.06],[0,0],[-.42,.06],[-.8,.26],[-.98,.62],[-1,1]]
    const rows=range(13,i=>{const t=1-i/6;return shape.map(([q,k])=>to(t*l/2-(t>.9?(1-k)*.25:0),rise(t)*k+(1-k)*(sharp?.18:.1)*Math.abs(t)**6*h*3,q*wide(t)))})
    using({colour:how==='steam'?[.3,.31,.31]:paint.grey},()=>{skin(rows);if(!sharp)face(rows.at(-1),null,[-c,0,-s])})
    using({colour:wood},()=>{for(const q of [0,8])bar(rows.map(r=>r[q]),.05,4);thin(to(-l*.44,.02,0),to(l*.42,.02,0),.07,4)})
    if(how==='steam'||how==='motor'){
      const deck=t=>rise(t)-.12
      using({kind:5,colour:[.3,.235,.15]},()=>{for(let i=0;i<12;i++){const a=1-i/6,b=1-(i+1)/6;face([to(a*l/2,deck(a),wide(a)),to(b*l/2,deck(b),wide(b)),to(b*l/2,deck(b),-wide(b)),to(a*l/2,deck(a),-wide(a))],null,[0,1,0])}})
      const block=(a,b,q,up,colour)=>using({colour},()=>{const low=deck((a+b)/l)-.05,edge=[[a,-q],[a,q],[b,q],[b,-q]].map(([u,v])=>to(u,0,v)).map(p=>[p[0],p[2]]);prism(edge,edge,y+low,y+low+up)})
      block(l*.3,l*.04,w*.32,.8,paint.grey);block(-l*.12,-l*.38,w*.34,1,[.36,.25,.14]);block(-l*.1,-l*.4,w*.37,.08,white)
      if(how==='steam'){const f=to(l*.12,0,0);using({colour:brass},()=>tube(f[0],f[2],.2,.2,f[1]+h+.4,f[1]+h+2,{n:10,lid:false}));using({colour:black},()=>tube(f[0],f[2],.21,.21,f[1]+h+1.8,f[1]+h+2.02,{n:10}))}else block(l*.02,-l*.1,w*.3,1.15,[.3,.235,.15])
      using({colour:brass},()=>thin(to(l*.36,h*1.05,0),to(l*.36,h+1.1,0),.03))
      return
    }
    using({kind:5,colour:wood},()=>{
      for(let i=1;i<11;i++){const a=1-i/6,b=1-(i+1)/6;face([to(a*l/2,h*.24,wide(a)*.72),to(b*l/2,h*.24,wide(b)*.72),to(b*l/2,h*.24,-wide(b)*.72),to(a*l/2,h*.24,-wide(a)*.72)],null,[0,1,0])}
      const n=Math.max(3,Math.round(l/1.5));for(let i=0;i<n;i++){const t=mix(.62,-.66,i/(n-1)),p=[to(t*l/2+.12,h*.66,wide(t)*.95),to(t*l/2-.12,h*.66,wide(t)*.95),to(t*l/2-.12,h*.66,-wide(t)*.95),to(t*l/2+.12,h*.66,-wide(t)*.95)];face(p,null,[0,1,0])}
    })
    using({colour:[.42,.33,.2]},()=>{for(const q of [-.26,-.16,.14,.24])thin(to(l*.34,h*.74,q*w),to(-l*.36,h*.74,q*w*.9),.045,4)}) // oars and the mast
    if(how==='launch')using({colour:canvas},()=>{const p=t=>[to(t*l/2,rise(t)+.03,wide(t)*1.01),to(t*l/2,rise(t)+.34*(1-t*t)+.06,0),to(t*l/2,rise(t)+.03,-wide(t)*1.01)];skin(range(9,i=>p(.9-i*.225)))})
  }
  /** Two davits bent over a boat, with the tackle it hangs from. */
  function davits(x,z,foot,keel,l,side,reach=1.5){
    for(const d of [.33,-.33]){
      const u=x+d*l,head=keel+l*.115+2.1
      using({colour:paint.grey},()=>bar([[u,foot,z+side*reach],[u,head-.9,z+side*reach],[u,head-.25,z+side*reach*.86],[u,head,z+side*reach*.45],[u,head-.04,z]],.1,6))
      for(const q of [-.08,.08])line([u,head-.1,z+q],[u,keel+l*.12+.1,z+q],canvas);using({colour:wood},()=>box(u,keel+l*.12+.35,z,.16,.26,.16))
    }
  }
  /** Blocks that hold a boat on deck. */
  const chocks=(x,y,z,l,w)=>using({colour:wood},()=>{for(const d of [.24,-.24])for(const s of [1,-1])prism([[x+d*l-.1,z+s*w*.1],[x+d*l+.1,z+s*w*.1],[x+d*l+.1,z+s*w*.42],[x+d*l-.1,z+s*w*.42]],[[x+d*l-.1,z+s*w*.28],[x+d*l+.1,z+s*w*.28],[x+d*l+.1,z+s*w*.42],[x+d*l-.1,z+s*w*.42]],y-.35,y+.45)})

  /** A ventilator with its cowl turned to the wind. */
  function cowl(x,y,z,h,r,way=0){
    const c=Math.cos(way),s=Math.sin(way),k=2.05,row=(a,q)=>range(11,i=>{const w=i/10*2*Math.PI,u=q*Math.cos(w),v=q*Math.sin(w),e=r*1.3-r*1.3*Math.cos(a)-u*Math.cos(a),f=y+h+r*1.3*Math.sin(a)+u*Math.sin(a);return [x+e*c-v*s,f,z+e*s+v*c]})
    turned(x,y,z,[[r*1.25,0],[r*1.25,.25],[r,.3],[r,h]],10)
    skin(range(7,i=>row(i/6*Math.PI/2,mix(r,r*k,(i/6)**1.6))))
    using({colour:black},()=>face(row(Math.PI/2,r*k*.93).map(p=>[p[0]-.04*c,p[1],p[2]-.04*s]),null,[c,0,s]))
    loop([x+r*1.3*c,y+h+r*1.3,z+r*1.3*s],[0,1,0],[-s,0,c],r*k,r*k,.045*Math.max(.7,r*1.6),12,4)
  }
  const mushroom=named('cowl',(x,y,z,r=.3)=>turned(x,y,z,[[r*.6,0],[r*.6,r*1.5],[r*1.15,r*1.55],[r,r*2],[r*.4,r*2.4]],8))
  function hatch(x,y,z,l,w,how){
    box(x,y,z,l+.2,.45,w+.2,.12)
    if(how==='glass'){ // a skylight with two sloping rows of panes
      using({colour:wood},()=>prism([[x+l/2,z-w/2],[x+l/2,z+w/2],[x-l/2,z+w/2],[x-l/2,z-w/2]],[[x+l/2,z-.06],[x+l/2,z+.06],[x-l/2,z+.06],[x-l/2,z-.06]],y+.45,y+1))
      const n=Math.max(2,Math.round(l/.6));using({kind:4,colour:[.03,.045,.06]},()=>{for(const s of [1,-1])for(let i=0;i<n;i++){const a=x-l/2+(i+.14)*l/n,b=x-l/2+(i+.86)*l/n,p=k=>[mix(y+.45,y+1,k)+.02,z+s*(mix(w/2,.06,k)+.02)];face([[a,...p(.15)],[b,...p(.15)],[b,...p(.85)],[a,...p(.85)]],null,[0,1,s])}})
    }else if(how==='hood'){ // the head of a ladder way, its top sloping down forward
      const e=[[x+l/2,z-w/2],[x+l/2,z+w/2],[x-l/2,z+w/2],[x-l/2,z-w/2]]
      prism(e,e.map(p=>p[0]>x?[p[0]-l*.55,p[1]]:p),y+.45,y+2.1);using({colour:dark},()=>box(x-l/2-.02,y+.5,z,.05,1.45,w*.66))
    }else{using({colour:canvas},()=>box(x,y+.45,z,l,.1,w,.08));using({colour:dark},()=>{for(const s of [1,-1])for(const q of [-.3,0,.3])box(x+q*l,y+.2,z+s*(w/2+.13),.1,.2,.08)})}
  }
  const bollards=named('bollard',(x,y,z)=>{box(x,y,z,1.5,.1,.5,.1);for(const d of [.42,-.42])turned(x+d,y+.1,z,[[.17,0],[.15,.5],[.22,.55],[.2,.68]],8)})
  function reel(x,y,z,r=.5,w=1.1){for(const s of [1,-1]){spar([x,y+r*1.15,z+s*w/2],[x,y+r*1.15,z+s*(w/2+.05)],r,r,12);thin([x-.35,y,z+s*(w/2+.12)],[x,y+r*1.15,z+s*(w/2+.12)],.05);thin([x+.35,y,z+s*(w/2+.12)],[x,y+r*1.15,z+s*(w/2+.12)],.05)}using({colour:[.2,.17,.12]},()=>spar([x,y+r*1.15,z-w/2],[x,y+r*1.15,z+w/2],r*.72,r*.72,12))}
  const locker=(x,y,z,l=1.3,w=.6)=>{box(x,y+.08,z,l,.8,w,.05);using({colour:dark},()=>box(x,y+.6,z,l+.04,.05,w+.04))}
  /** A float of cork, flat or leaning against a wall. */
  function raft(x,y,z,l,w,wall){const u=[1,0,0],v=wall?[0,1,0]:[0,0,1];using({colour:cork},()=>loop([x,y+(wall?w/2:.2),z],u,v,l/2,w/2,.17,14,6));for(const d of [-.25,0,.25])line([x+d*l,wall?y:y+.1,z-(wall?0:w/2)],[x+d*l,wall?y+w:y+.1,z+(wall?0:w/2)],wire)}
  const lifebuoy=(x,y,z,out=[0,1])=>using({kind:5,colour:white},()=>{const u=[-out[1],0,out[0]];loop([x,y,z],u,[0,1,0],.33,.33,.065,10,4)})

  /** A man: which way he looks and his coat. */
  function man(x,y,z,way=0,coat=[.03,.04,.075],cap=white,legs=coat){
    const c=Math.cos(way),s=Math.sin(way),at=(a,b,d)=>[x+a*c-d*s,y+b,z+a*s+d*c],limb=(a,b,r,q=r)=>spar(at(...a),at(...b),r,q,5)
    using({kind:5,colour:legs},()=>{for(const q of [.1,-.1])limb([q*.5,0,q],[0,.84,q*.9],.075,.095)})
    using({kind:5,colour:coat},()=>{limb([0,.8,0],[0,1.42,0],.17,.21);limb([0,1.42,0],[0,1.5,0],.2,.08);for(const q of [1,-1])limb([0,1.4,q*.22],[.06,.86,q*.27],.07,.055)})
    using({kind:5,colour:[.5,.35,.26]},()=>limb([0,1.48,0],[.01,1.72,0],.09,.1))
    using({kind:5,colour:cap},()=>limb([0,1.7,0],[0,1.78,0],.15,.14))
  }

  /** A searchlight on its foot, or on a platform with a rail. */
  function lamp(x,y,z,way=0,r=.62,stage=true){
    const c=Math.cos(way),s=Math.sin(way),h=y+r*1.55
    if(stage){tube(x,z,r*2.1,r*2.1,y-.12,y,{n:14});fence(ring(x,z,r*2,r*2,10).map(([u,v])=>[u,y,v]),{close:true,high:.95,every:2})}
    turned(x,y,z,[[r*.7,0],[r*.5,.12],[r*.3,.3],[r*.3,r*.62]],10)
    using({colour:dark},()=>loop([x,h-r*.1,z],[-s,0,c],[0,1,0],r*1.12,r*1.05,.05,12,4))
    drawn([x-c*r*.75,h,z-s*r*.75],[x+c*r*.7,h,z+s*r*.7],[[0,r*.55],[.12*r,r*.92],[1.45*r,r]],14)
    using({kind:4,colour:[.42,.45,.46]},()=>spar([x+c*r*.7,h,z+s*r*.7],[x+c*r*.76,h,z+s*r*.76],r*.94,r*.9,14));using({kind:5,colour:[.5,.52,.5]},()=>face(range(14,i=>{const w=i/14*2*Math.PI;return [x+c*r*.765-s*r*.88*Math.cos(w),h+r*.88*Math.sin(w),z+s*r*.765+c*r*.88*Math.cos(w)]}),null,[c,0,s]))
  }

  /** A gun barrel with its hoops, swell at the muzzle and open bore. */
  function barrel(x,y,z,reach,rise,r,big){
    const end=[x+reach,y+rise,z],l=Math.hypot(reach,rise),n=big?18:9
    drawn([x,y,z],end,[[0,r*1.3],[l*.1,r*1.3],[l*.103,r*1.14],[l*.38,r*1.04],[l*.383,r*.94],[l*.9,r*.66],[l*.95,r*.73],[l,r*.75]],n)
    using({kind:5,colour:black},()=>face(range(n,i=>{const w=i/n*2*Math.PI;return [end[0]+.015,end[1]+r*.45*Math.cos(w),z+r*.45*Math.sin(w)]}),null,[1,0,0]))
    using({kind:4,colour:[.12,.12,.12]},()=>range(n,i=>{const p=q=>{const w=q/n*2*Math.PI;return [Math.cos(w),Math.sin(w)]},[a,b]=p(i),[d,e]=p(i+1);face([[end[0]+.01,end[1]+r*.74*a,z+r*.74*b],[end[0]+.01,end[1]+r*.74*d,z+r*.74*e],[end[0]+.01,end[1]+r*.45*d,z+r*.45*e],[end[0]+.01,end[1]+r*.45*a,z+r*.45*b]],null,[1,0,0])}))
  }
  /** The cloth that keeps water out of the gun port. */
  const bag=(x,y,z,r,colour=[.05,.05,.052])=>using({colour},()=>{const o=[[0,2],[.25,2.15],[.42,1.75],[.62,1.9],[.8,1.55],[.98,1.62],[1.15,1.32]];drawn([x-.2,y,z],[x+1.2*r/.4,y+.05,z],o.map(([k,q])=>[k*r/.4,q*r]),14)})
  /** Fittings on the roof and walls of a turret. layers: its outlines [ahead of the middle, half breadth] at rising heights, so that everything sits on them. */
  function turret(x,y,z,l,w,h,own,layers){
    const [up,edge]=layers.at(-1),roof=y+up,breadth=(list,u)=>{const i=list.findIndex(p=>p[0]<=u);return i<1?list[i<0?list.length-1:0][1]:mix(list[i][1],list[i-1][1],(u-list[i][0])/(list[i-1][0]-list[i][0]))}
    const front=Math.min(l*.3,edge[0][0]-.2),back=Math.max(-l*.54,edge.at(-1)[0]),on=(u,wish,rim=.1)=>Math.min(wish,breadth(edge,u)-rim)
    using({colour:dark},()=>{
      for(const k of [.3,.58,.82]){const u=mix(front,back,k);box(x+u,roof-.005,z,.07,.04,on(u,w*.42)*2)} // joints of the roof plates
      for(const s of [1,-1])for(let i=0;i<9;i++){const u=mix(front,back+.8,i/8);box(x+u,roof-.005,z+s*on(u,w*.41),.12,.06,.12)}
    })
    if(!own){
      // The walls lean inwards: half breadth and back at a height
      const [low,high]=layers,at=(i,q,t)=>mix(low[1][i][q],high[1][i][q],(t-low[0])/(high[0]-low[0])),wall=(u,t)=>breadth(low[1].map((_,i)=>[at(i,0,t),at(i,1,t)]),u),rear=t=>x+at(3,0,t)
      for(const s of [1,-1]){
        const p=(u,t,off)=>[x+u,y+t,z+s*(wall(u,t)+off)],u=-l*.18
        using({colour:wire},()=>{
          for(const d of [-.225,.225]){thin(p(u+d,.2,.08),p(u+d,h,.08),.025);for(const t of [.35,h*.5,h-.15])thin(p(u+d,t,-.03),p(u+d,t,.08),.02)}
          for(let t=.5;t<h;t+=.4)thin(p(u-.225,t,.08),p(u+.225,t,.08),.022)
        })
        using({colour:dark},()=>{const [a,b,c]=p(-l*.36,.35,.05);box(a,b,c,1,.06,.2)})
        thin(p(l*.12,h-.35,.1),p(-l*.3,h-.35,.1),.03);for(const k of [0,1/3,2/3,1])thin(p(mix(l*.12,-l*.3,k),h-.35,-.03),p(mix(l*.12,-l*.3,k),h-.35,.1),.02)
        fence([-l*.02,-l*.4,back+.35].map((u,i)=>[x+u,roof,z+s*on(u,w*(i<2?.42:.24))]),{high:.85,wires:2,every:1.9})
        spar([x-l*.54+1.6,roof+.25,z+s*w*.4],[x-l*.54+1.6,roof+.25,z+s*w*.48],.42,.42,12)
      }
      using({colour:dark},()=>{const door=t=>[[rear(t)+.05,z-.45],[rear(t)+.05,z+.45],[rear(t)-.07,z+.45],[rear(t)-.07,z-.45]],b=Math.min(1.9,h-.2);prism(door(.4),door(b),y+.4,y+b)})
      if(late&&w>8)raft(x-l*.3,roof+.05,z,2.6,1.5)
    }
    for(const s of [1,-1])mushroom(x-l*.12,roof,z+s*on(-l*.12,w*.24,.3),.24)
  }
  /** The fixed armoured drum a turret stands on. */
  function drum(x,z,r,y0,y1){
    using({colour:dark},()=>tube(x,z,r*1.012,r*1.012,y1-.16,y1+.15,{n:28}));tube(x,z,r*1.05,r*1.05,y0-.02,y0+.14,{n:28})
    if(y1-y0>1.2)for(const a of [2.2,-2.2]){const u=Math.cos(a),v=Math.sin(a);using({colour:wire},()=>rungs(x+u*(r+.1),y0,y1-.2,z+v*(r+.1),[u,v]))}
  }
  /** A lighter gun behind its open shield. Drawn as if looking ahead, like the turrets. */
  function shielded(x,y,z,l,w,h,barrels){
    const s=w/2,a=[[x+l*.42,s*.45],[x+l*.26,s*.95],[x-l*.42,s*.98]],lean=.16
    turned(x,y-.02,z,[[Math.min(s*.72,.85),0],[Math.min(s*.62,.7),.14],[.3,.3],[.27,.75]],12)
    for(const q of [1,-1]){
      const low=y+.32,up=y+h
      for(let i=0;i<2;i++){const [u,v]=a[i],[u2,v2]=a[i+1];face([[u,low,z+q*v],[u2,low+(i?.35:0),z+q*v2],[u2-(i?0:lean*h*.4),up,z+q*v2*.94],[u-lean*h,up,z+q*v*.94]],null,[1,0,q])}
      bar([[a[2][0],low+.35,z+q*a[2][1]],[a[2][0],up,z+q*a[2][1]*.94]],.03,4)
      using({colour:brass},()=>loop([x-l*.12,y+h*.5,z+q*s*.55],[1,0,0],[0,1,0],.2,.2,.025,10,4))
    }
    const low=y+.32,up=y+h,[f,b]=a[0],gap=barrels>1?.62:.24
    for(const q of [1,-1])face([[f,low,z+q*b],[f,low,z+q*Math.min(b,gap*.7)],[f-lean*h,up,z+q*Math.min(b,gap*.7)],[f-lean*h,up,z+q*b*.94]],null,[1,.2,0])
    face([[f-lean*h*.72,mix(low,up,.72),z+gap],[f-lean*h*.72,mix(low,up,.72),z-gap],[f-lean*h,up,z-gap],[f-lean*h,up,z+gap]],null,[1,.2,0])
    face([[f-lean*h,up,z+b*.94],[f-lean*h,up,z-b*.94],[a[1][0]-lean*h*.4,up,z-a[1][1]*.94],[a[1][0]-lean*h*.4,up,z+a[1][1]*.94]],null,[0,1,0]);face([[a[1][0]-lean*h*.4,up,z+a[1][1]*.94],[a[1][0]-lean*h*.4,up,z-a[1][1]*.94],[a[2][0]*.7+x*.3,up,z-a[2][1]*.92],[a[2][0]*.7+x*.3,up,z+a[2][1]*.92]],null,[0,1,0])
  }
  /** Breech and cradle of a gun in an open shield. */
  const breech=(x,y,z,l,r)=>{using({kind:4,colour:[.1,.1,.105]},()=>{spar([x-l*.3,y-.02,z],[x+l*.1,y,z],r*1.9,r*1.6,8);box(x-l*.36,y-r*1.9,z,r*3.6,r*3.8,r*3.4,r*.5)});spar([x-l*.05,y-r*2.4,z],[x+l*.45,y-r*2.2,z],r*.9,r*.9,8)}
  /** Several light barrels on an open mounting, with its crew's seats. */
  function light(x,y,z,l,w,h,barrels,reach,r){
    turned(x,y,z,[[w*.42,0],[w*.4,.14],[w*.2,.3],[w*.18,h*.45]],12)
    const gy=y+h*.62
    box(x,gy-.3,z,l*.5,.36,w*.52,.08)
    for(const s of [1,-1]){box(x-l*.08,y+h*.34,z+s*w*.4,.4,.07,.34);using({kind:4,colour:brass},()=>loop([x+l*.1,y+h*.55,z+s*w*.36],[1,0,0],[0,1,0],.15,.15,.02,8,3))}
    face([[x+l*.36,y+h*.35,z-w*.5],[x+l*.36,y+h*.35,z+w*.5],[x+l*.26,y+h,z+w*.5],[x+l*.26,y+h,z-w*.5]],null,[1,0,0])
    for(let i=0;i<barrels;i++){const q=z+(barrels===1?0:mix(-1,1,i/(barrels-1))*w*.24);using({kind:4,colour:[.09,.09,.095]},()=>{drawn([x-l*.3,gy,q],[x+l*.42+reach,gy+reach*.07,q],[[0,r*2.2],[l*.6,r*2],[l*.62,r*1.2],[l*.7+reach-.24,r],[l*.7+reach-.22,r*1.6],[l*.72+reach,r*1.8]],7);box(x-l*.12,gy+r,q,.3,.3,.12)})}
  }

  /** Grating, pipes, ladder and stays of a funnel. The foot stands at x, the mouth at x+rake. */
  function funnel(x,l,w,foot,high,rake){
    const u=x+rake,a=l/2,b=w/2
    using({colour:dark},()=>{
      for(let i=-2;i<=2;i++){const z=i*b/3,e=a*Math.sqrt(1-(z/b)**2);bar(range(7,k=>{const t=k/3-1;return [x+t*e,high+.05+.55*(1-t*t)*(1-(z/b)**2),z]}),.045,4)}
      for(let i=-3;i<=3;i++){const q=i*a/4,e=b*Math.sqrt(1-(q/a)**2);bar(range(7,k=>{const t=k/3-1;return [x+q,high+.05+.55*(1-t*t)*(1-(q/a)**2),t*e]}),.045,4)}
      for(const y of [.18,.82])loop([mix(u,x,y),mix(foot,high,y),0],[1,0,0],[0,0,1],a+.1,b+.1,.05,28,4)
    })
    using({colour:wire},()=>{const z=b+.12;rungs(x+rake*.5,foot,high-.2,z,[0,1])})
    for(const [q,s,r] of [[a*.62,1,.13],[a*.62,-1,.13],[-a*.62,1,.13],[-a*.62,-1,.13]].slice(0,small?2:4)){
      const z=s*(b*Math.sqrt(1-(q/a)**2)+r+.08);spar([u+q,foot-.4,z],[x+q,high+.3,z],r,r,8);using({colour:dark},()=>{spar([x+q,high+.1,z],[x+q,high+.55,z],r*1.35,r*1.35,8);for(const k of [.25,.5,.75]){const p=[mix(u,x,k)+q,mix(foot,high,k),z];box(p[0],p[1],z-s*r,.34,.1,.34)}})
    }
    if(!small){ // the stage for the whistle and siren ahead of the funnel
      const y=mix(foot,high,.66),p=mix(u,x,.66)+a;box(p+.55,y,0,1.3,.08,1.9,.2);fence([[p,y+.08,.9],[p+1.15,y+.08,.9],[p+1.15,y+.08,-.9],[p,y+.08,-.9]],{high:.9,wires:2});using({kind:4,colour:brass},()=>{for(const z of [.35,-.35])turned(p+.45,y+.08,z,[[.07,0],[.07,.9],[.15,.95],[.15,1.4]],8)})
    }
  }

  /** Yards, blocks, ladders and signal halyards of a pole or tripod mast. */
  function mast(x,y,lower,high,r,yard,wide,by,bridgeX){
    using({colour:wire},()=>rungs(x-r-.08,y+.2,lower-.5,0,[-1,0]))
    using({colour:dark},()=>{turned(x-(high-y)*.02,high-.1,0,[[.05,0],[.17,.08],[.19,.2],[.1,.3]],8);for(const k of [.33,.66]){const h=mix(y,lower,k);tube(x,0,r*1.35,r*1.35,h,h+.12,{n:12})}})
    for(const s of [1,-1]){
      line([x,yard,s*wide],[x-.2,mix(yard,high,.45),0],dark);line([x-.06,yard-.55,s*wide*.1],[x-.06,yard-.55,s*wide*.93],dark)
      for(const k of [.3,.5,.72,.92]){const z=s*wide*k;line([x-.06,yard-.55,z],[x,yard,z],dark);if(by!==undefined){using({colour:wood},()=>box(x,yard-.35,z,.1,.16,.1));line([x,yard-.3,z],[bridgeX-2.5+k,by,s*Math.min(B*.3,wide*(.35+k*.6))],canvas)}}
    }
    // Aerials end in spreaders with glass insulators.
    if(!small)for(const h of [high-1.5]){using({colour:wood},()=>thin([x-(h-y)*.02,h,-B/11],[x-(h-y)*.02,h,B/11],.07,5))}
  }
  /** Rail, lamps and a ladder round the top of a mast. */
  function masthead(x,y,w){
    fence([[x+w*.42,y+2.05,-w*.4],[x+w*.42,y+2.05,w*.4],[x-w*.42,y+2.05,w*.4],[x-w*.42,y+2.05,-w*.4]].map(p=>[p[0]*.86+x*.14,p[1],p[2]*.8]),{close:true,high:.8,wires:2})
    for(const s of [1,-1]){thin([x-.2,y-2.4,s*.3],[x,y-.4,s*w*.42],.08,5);thin([x+.6,y-2.4,0],[x+w*.4,y-.4,s*w*.2],.07,5)}
    using({colour:dark},()=>spar([x+.1,y+2.35,-w*.36],[x+.1,y+2.35,w*.36],.16,.16,8));for(const s of [1,-1])using({colour:dark},()=>spar([x+.1,y+2.35,s*w*.34],[x+.1,y+2.35,s*w*.42],.22,.22,8))
  }

  // Parts of a wall. p is a point on it, out the way it looks, both without height
  const alongOf=out=>[-out[1],out[0]]
  function slab(p,out,wide,y0,y1,deep){
    const [u,v]=alongOf(out),at=(q,y,d)=>[p[0]+u*q+out[0]*d,y,p[1]+v*q+out[1]*d],a=wide/2
    face([at(-a,y0,deep),at(a,y0,deep),at(a,y1,deep),at(-a,y1,deep)],null,[out[0],0,out[1]]);face([at(-a,y1,0),at(a,y1,0),at(a,y1,deep),at(-a,y1,deep)],null,[0,1,0])
    for(const q of [1,-1])face([at(q*a,y0,0),at(q*a,y0,deep),at(q*a,y1,deep),at(q*a,y1,0)],null,[u*q,0,v*q])
  }
  function scuttle(x,y,z,out,r=small?.13:.15){
    // The pane sits just behind the inner lip. Close the annulus so the wall
    // never shows through the gap between the glass and the tapered collar.
    const [u,v]=alongOf(out),n=16,at=(a,b,d)=>[x+out[0]*d+u*a,y+b,z+out[1]*d+v*a]
    const rim=(radius,depth)=>range(n+1,i=>{const a=i/n*2*Math.PI;return at(radius*Math.cos(a),radius*Math.sin(a),depth)})
    skin([rim(r+.035,-.01),rim(r+.024,.035),rim(r,.041),rim(r,.022)])
    using({kind:7,colour:[.012,.02,.028]},()=>face(rim(r,.023).slice(0,n),null,[out[0],0,out[1]]))
    const brow=(radius,depth)=>range(9,i=>{const a=Math.PI*(.12+.76*i/8);return at(radius*Math.cos(a),radius*Math.sin(a),depth)})
    skin([brow(r+.065,-.004),brow(r+.054,.05),brow(r+.042,.05),brow(r+.05,-.004)])
  }
  function door(x,y,z,out,high=1.75){
    using({colour:dark},()=>slab([x,z],out,.86,y,y+high+.12,.05));slab([x,z],out,.7,y+.1,y+high,.1)
    const [u,v]=alongOf(out);using({colour:dark},()=>{for(const h of [.4,1.3])slab([x-u*.36+out[0]*.1,z-v*.36+out[1]*.1],out,.16,y+h,y+h+.09,.04);thin([x+u*.24+out[0]*.15,y+.75,z+v*.24+out[1]*.15],[x+u*.24+out[0]*.15,y+1.1,z+v*.24+out[1]*.15],.022)})
    using({kind:4,colour:brass},()=>spar([x+out[0]*.02,y+high+.36,z+out[1]*.02],[x+out[0]*.2,y+high+.32,z+out[1]*.2],.1,.07,6))
  }
  /** Walls and roof of a block: joints of the plates, doors, scuttles, pipes, a hose locker, a ladder to the roof, and what stands up there. */
  function house(x,y,l,w,h,cut){
    let seed=Math.round((x+500)*31+w*7+y*13)%2147483647||5;const random=()=>(seed=seed*16807%2147483647)/2147483647
    const a=x+l/2-cut,b=x-l/2+cut,roof=y+h,storeys=Math.max(1,Math.round(h/2.7)),high=h/storeys,steps=Math.max(1,Math.round((a-b)/2.3))
    for(const s of [1,-1]){
      const z=s*w/2,out=[0,s]
      using({colour:paint.grey.map(v=>v*.82)},()=>{for(let i=1;i<=storeys;i++)box((a+b)/2,y+i*high-.09,z,a-b,.09,.09);for(let i=1;i<steps/2;i++)box(mix(a,b,i*2/steps),y,z,.05,h-.1,.05)})
      for(let f=0;f<storeys;f++)for(let i=0;i<steps;i++){
        const u=mix(a,b,(i+.5)/steps),k=y+f*high,what=random()
        if((i+f*2)%6===2)door(u,k+.12,z,out,Math.min(1.75,high-.45));else if(what<.62)scuttle(u,k+Math.min(1.6,high*.62),z,out)
        else if(what<.74){using({colour:dark},()=>slab([u,z],out,.9,k+.9,k+1.6,.04));for(let q=0;q<4;q++)slab([u,z],out,.96,k+.92+q*.18,k+1,.09)}
        else if(what<.84)slab([u,z],out,.6,k+.7,k+1.45,.28);else if(what<.9)lifebuoy(u,k+1.3,z+s*.08,out)
      }
      for(let i=0;i<Math.max(1,Math.round(l/9));i++){const u=mix(a,b,random());spar([u,y,z+s*.1],[u,roof-.12,z+s*.1],.06,.06,6);if(i%2)turned(u,roof,z-s*.4,[[.07,0],[.07,.9],[.13,.95],[.02,1.15]],7)}
    }
    if(w-cut*2>1.6&&h>1.9)for(const s of [1,-1]){
      const end=x+s*l/2,offset=(random()-.5)*(w-cut*2-1.4),edge=w/2-cut-.3
      door(end,y+.12,offset,[s,0],Math.min(1.75,h-.45))
      for(const z of [edge,-edge])if(Math.abs(z-offset)>.7)scuttle(end,y+Math.min(1.6,high*.62),z,[s,0])
    }
    const e=[[x+l/2,-w/2+cut],[a,-w/2]],ring=[...e,[b,-w/2],[x-l/2,-w/2+cut],[x-l/2,w/2-cut],[b,w/2],[a,w/2],[x+l/2,w/2-cut]].map(([u,v])=>[u-Math.sign(u-x)*.12,roof,v-Math.sign(v)*.12]);fence(ring,{close:true,every:1.9})
    // Clear places of the roof
    const over=[...(c.houses||[]).filter(([,,,k,q])=>k+q>roof+.2).map(([p,q,v])=>[X(q)-.6,X(p)+.6,v/2+.6]),...(c.forms||[]).filter(([k,q])=>k+q>roof+.2).map(([,,d])=>[X(Math.max(...d.map(p=>p[0])))-.6,X(Math.min(...d.map(p=>p[0])))+.6,Math.max(...d.map(p=>p[1]))+.6]),...c.funnels.map(([p,q,v])=>[X(p)-q/2-2.4,X(p)+q/2+2.4,v/2+2.4]),...c.masts.map(([p])=>[X(p)-1.6,X(p)+1.6,1.6]),...(c.bridge?[[X(c.bridge[0])-5,X(c.bridge[0])+8,99]]:[])]
    const guns=[...c.guns.filter(g=>g[2]>roof-2.4).map(([p,z,,,t])=>[X(p),z,kit.reach(t)+1.2]),...(c.single||[]).filter(g=>g[1]>roof-2.4).map(([p,,,t])=>[X(p),0,kit.reach(t)+1])]
    if(c.boats&&c.boats[2]>roof-1)over.push([X(c.boats[1])-1,X(c.boats[0])+1,99])
    const kinds=late?['mushroom','locker','mushroom','reel','raft']:['cowl','glass','locker','cowl','hatch','reel'];let n=0
    for(let u=a-1.2;u>b+1;u-=2.1)for(const q of [.62,-.62,0]){
      const v=q*(w/2-.4);if(random()<.4||Math.abs(v)+.9>w/2||over.some(([p,o,r])=>u+1>p&&u-1<o&&Math.abs(v)<r)||guns.some(([p,o,r])=>Math.hypot(u-p,v-o)<r))continue
      const how=kinds[n++%kinds.length]
      if(how==='mushroom')for(const d of [.4,-.4])mushroom(u+d,roof,v,.26);else if(how==='cowl')cowl(u,roof,v,1.3,.24,random()*.6-.3);else if(how==='locker')locker(u,roof,v,1.2,.55);else if(how==='reel')reel(u,roof,v,.4,.8)
      else if(how==='raft')raft(u,roof,v,1.9,1.1);else hatch(u,roof,v,how==='glass'?1.8:1.2,1,how==='glass'?'glass':undefined)
    }
  }
  /** An open platform of a tower: half breadths along the ship, floor, height of the rail, colour of the planks. */
  function stage(edge,y,h,planks){
    const whole=[...edge,...edge.toReversed().map(([u,v])=>[u,-v])];using({colour:paint.grey},()=>prism(whole,whole,y,y+.14));using({kind:2,colour:planks},()=>face(whole.map(([u,v])=>[u,y+.16,v]),null,[0,1,0]))
    fence(whole.map(([u,v])=>[u,y+.14,v]),{close:true,high:h,every:1.3})
    for(const s of [1,-1]){
      using({colour:canvas},()=>edge.slice(1).forEach(([u,v],i)=>{const [q,r]=edge[i];if(i%2===0)face([[q,y+.25,s*r],[u,y+.25,s*v],[u,y+h*.9,s*v],[q,y+h*.9,s*r]],null,[0,0,s])}))
      for(const [u,v] of edge.slice(1,-1))thin([u,y,s*(v-.1)],[u,y-1.2,s*(v-1.3)],.055,5)
      const [u,v]=edge[Math.floor(edge.length/2)];man(u-.7,y+.16,s*(v-.45),s*1.2);using({colour:dark},()=>{turned(u-1.5,y+.16,s*(v-.35),[[.13,0],[.07,.12],[.07,.95]],7);spar([u-1.72,y+1.18,s*(v-.35)],[u-1.28,y+1.22,s*(v-.35)],.09,.13,7)})
    }
  }
  /** Gear along the side of the hull: a boat boom, a ladder for boarding, and pipes that carry water away. */
  function sides(){
    for(const s of [1,-1]){
      const at=(f,down,off)=>{const p=point(f,top(f)-down,s);return [p[0],p[1],p[2]+s*off]}
      if(!c.flight){
        using({colour:late?paint.grey:wood},()=>{const a=at(.3,1.1,.3),b=at(.3+15/L,1.1,.3);bar([a,at(.3+7.5/L,1.1,.3),b],.14,7)});using({colour:dark},()=>{for(const d of [1,7.5,14])spar(at(.3+d/L,1.1,0),at(.3+d/L,1.1,.42),.07,.07,5)})
        const a=at(.72,.35,.35),b=at(.72+8/L,.35,.35);using({colour:wood},()=>{for(const d of [0,.7])spar([a[0],a[1]-d,a[2]],[b[0],b[1]-d,b[2]],.05,.05,4);for(let i=1;i<17;i++){const p=lerp(a,b,i/17);thin(p,[p[0],p[1]-.7,p[2]],.03)}})
      }
      const n=Math.round(L/11);for(let i=1;i<n;i++){const f=.12+.76*(i+(s>0?.2:.5))/n,p=at(f,Math.max(1.6,(top(f))*(.45+.2*(i%3))),0);spar([p[0],p[1],p[2]-s*.1],[p[0],p[1],p[2]+s*.14],.15,.15,7);using({colour:black},()=>spar([p[0],p[1],p[2]+s*.13],[p[0],p[1],p[2]+s*.15],.1,.1,7))}
    }
  }

  /** What belongs on an open bridge: rails and cloth round the wings, posts below them, instruments, lamps and flag lockers. levels: [x, height of the deck, length, breadth, breadth of the house] */
  function bridge(levels,upper){
    levels.forEach(([x,y,l,w,house],i)=>{
      const e=[[x+l/2-.1,-w/2+.9],[x+l/2-.9,-w/2+.1],[x-l/2+.1,-w/2+.1]],round=[...e.toReversed(),...e.map(([u,v])=>[u,-v])].map(([u,v])=>[u,y,v])
      fence(round,{high:1.05});using({colour:canvas},()=>{for(const s of [1,-1])face([[x+l/2-.92,y+.12,s*(w/2-.07)],[x-l/2+.4,y+.12,s*(w/2-.07)],[x-l/2+.4,y+1.03,s*(w/2-.07)],[x+l/2-.92,y+1.03,s*(w/2-.07)]],null,[0,0,s])})
      const low=i?levels[i-1][1]:y-2.6*Math.max(.8,size)
      for(const s of [1,-1]){
        if(w-house>2)for(const d of [.36,-.36])thin([x+d*l,low,s*(w/2-.35)],[x+d*l,y-.18,s*(w/2-.35)],.06,5)
        if(i)stairs([x-l/2+2.6,low,s*(house/2+.5)],[x-l/2+.4,y,s*(house/2+.5)],.55)
        lifebuoy(x-l*.1,y+.55,s*(w/2+.06),[0,s])
        if(w-house>3){using({colour:dark},()=>{turned(x+l*.2,y,s*(w/2-.9),[[.14,0],[.08,.2],[.08,1]],8);spar([x+l*.2-.2,y+1.15,s*(w/2-.9)],[x+l*.2+.25,y+1.2,s*(w/2-.9)],.17,.17,8)})}
      }
    })
    const [x,y,w]=upper;using({kind:4,colour:brass},()=>{turned(x+.9*size,y,0,[[.2,0],[.17,.85],[.24,.9],[.24,1.05],[.14,1.2]],10);for(const s of [1,-1])turned(x+.6*size,y,s*w*.3,[[.13,0],[.08,.12],[.08,.85],[.2,.9],[.2,1.12]],10)})
    const flags=[[.5,.05,.05],[.55,.55,.52],[.05,.09,.4],[.6,.45,.05]]
    if(levels[0])for(const s of [1,-1]){const [u,v,l,q]=levels[0],b=[u-l*.32,s*(q/2-1.1)];box(b[0],v,b[1],1.6,1.1,.5);using({kind:5},()=>range(12,i=>using({colour:flags[(i*7+i%3)%4]},()=>box(b[0]-.65+(i%6)*.26,v+.2+Math.floor(i/6)*.42,b[1]-s*.24,.19,.3,.08))))}
  }

  // Which parts of the deck are taken: houses, turrets, funnels and boats
  const taken=[...(c.houses||[]).map(([a,b,w,y])=>[a,b,w/2+.6,y]),...(c.forms||[]).filter(f=>f[0]<top(.5)+4).map(([y,,e])=>[Math.min(...e.map(p=>p[0])),Math.max(...e.map(p=>p[0])),Math.max(...e.map(p=>p[1]))+.6,y]),...c.funnels.map(([f,l,w])=>[f-(l/2+2)/L,f+(l/2+2)/L,w/2+2,0])]
  const spots=(c.mounts||[...c.guns.map(([f,z,,,t])=>({x:X(f),z,type:t})),...(c.single||[]).map(([f,,,t])=>({x:X(f),z:0,type:t}))]).map(m=>[m.x,m.z,kit.reach(m.type)]),masts=c.masts.map(m=>X(m[0])),tubes=(c.tubes||[]).map(X)
  const [tip,end]=c.breakwater||[.118,.135]
  const free=(x,z,r)=>{const f=.5-x/L;return (small||f+r/L<tip-.004||f-r/L>end+.004)&&Math.abs(z)+r<half(f,top(f))-.5&&!taken.some(([a,b,w])=>f>a-r/L&&f<b+r/L&&Math.abs(z)<w+r)&&!spots.some(([u,v,q])=>Math.hypot(x-u,z-v)<q+r)&&!masts.some(u=>Math.abs(x-u)<1.6+r&&Math.abs(z)<1.6+r)&&!tubes.some(u=>Math.abs(x-u)<4+r)&&!(c.boats&&f>c.boats[0]-.01&&f<c.boats[1]+.01&&Math.abs(z)>B*.2)}

  /** Anchors in their hawse pipes, the cables to the capstans, bollards and fairleads. */
  function anchors(){
    start('anchor')
    for(const s of [1,-1]){
      const f=small?.03:.034,p=point(f,top(f)-(small?1:2),s),q=point(f+.012,top(f)-(small?1:2),s),out=unit([-(q[2]-p[2])*s*Math.sign(p[0]-q[0])||.2,0,s]),k=small?.5:1
      using({colour:dark},()=>{
        spar([p[0],p[1]+.3*k,p[2]-s*.1],p.map((v,i)=>v+out[i]*.2),.55*k,.62*k,14)
        const hang=(a,b,d)=>[p[0]+a*k,p[1]+b*k,p[2]+s*d*k];spar(hang(0,.3,.18),hang(-.1,-1.4,.34),.16*k,.2*k,6);spar(hang(-.95,-1.45,.34),hang(.75,-1.45,.34),.24*k,.24*k,6);for(const d of [-.85,.65])spar(hang(d,-1.5,.36),hang(d*1.12,-.2,.4),.22*k,.05*k,5)
        // Links lie flat and upright in turn.
        const a=[X(small?.05:.036),0,s*(small?.35:.8)],b=[X(small?.075:.083),0,s*(small?.5:1.5)],n=Math.round((a[0]-b[0])/(.42*k)),r=.05*k+.015
        for(let i=0;i<n;i++){const m=lerp(a,b,(i+.5)/n),y=deckAt(.5-m[0]/L)+.1*k,way=unit(sub(a,b)),flat=i%2?[0,1,0]:[-way[2],0,way[0]];loop([m[0],y,m[2]],way,flat,.29*k,.13*k,r,7,4)}
        spar([a[0],deckAt(.5-a[0]/L)-.1,a[2]],[a[0]+.2,deckAt(.5-a[0]/L)+.12,a[2]],.42*k,.42*k,12)
      })
      const x=X(small?.08:.086),z=s*(small?.5:1.5),y=deckAt(small?.08:.086);turned(x,y,z,[[.95*k,0],[.95*k,.12*k],[.62*k,.2*k],[.5*k,.62*k],[.72*k,1*k],[.8*k,1.02*k],[.8*k,1.25*k],[.6*k,1.36*k]],16)
      using({colour:dark},()=>range(8,i=>{const w=i/8*2*Math.PI;box(x+Math.cos(w)*.81*k,y+1.06*k,z+Math.sin(w)*.81*k,.12*k,.14*k,.12*k)}))
      for(const g of [.055,.13,.3,.62,.88,.955]){const w=half(g,top(g))-.75;if(w>1.2&&free(X(g),s*w-s*.8,.2)&&!c.flight)bollards(X(g),deckAt(g),s*w)}
      using({colour:dark},()=>{for(const g of [.012,.05,.16,.93,.985]){const e=point(g,top(g),s);for(const d of [.28,-.28])turned(e[0]+d,e[1]+.02,e[2]-s*.3,[[.12,0],[.09,.2],[.15,.3]],8)}})
    }
  }
  /** Anchors, cables, capstans, rails, hatches, ventilators, lockers and crew on the open deck. */
  function deck(stations){
    let seed=41;const random=()=>(seed=seed*16807%2147483647)/2147483647
    const edge=stations.filter(f=>f>.006&&f<.994)
    // The waterway along the side and the rails
    for(const s of [1,-1]){
      let run=[]
      for(let i=0;i<edge.length;i++){
        const f=edge[i],p=point(f,top(f),s);run.push([p[0],p[1],p[2]-s*.18])
        if(i===edge.length-1||top(edge[i+1])!==top(f)){
          using({colour:paint.grey},()=>run.slice(1).forEach((b,k)=>{const a=run[k];face([[a[0],a[1]+.03,a[2]+s*.12],[b[0],b[1]+.03,b[2]+s*.12],[b[0],b[1]+.03,b[2]-s*.38],[a[0],a[1]+.03,a[2]-s*.38]],null,[0,1,0])}))
          if(!c.flight)fence(run,{every:small?1.5:2});run=[]
        }
      }
    }
    // The chrysanthemum on the stem of Japanese ships, a gilded shield with scrolls on both bows of others
    if(c.crest==='flower'){const p=point(0,top(0)-1,0);using({kind:4,colour:[.62,.43,.1]},()=>{spar([p[0]-.4,p[1],0],[p[0]+.14,p[1],0],.62,.62,16);range(16,i=>{const w=i/8*Math.PI;spar([p[0]+.14,p[1]+Math.cos(w)*.2,Math.sin(w)*.2],[p[0]+.14,p[1]+Math.cos(w)*.6,Math.sin(w)*.6],.07,.12,4)});spar([p[0]+.1,p[1],0],[p[0]+.24,p[1],0],.17,.14,10)})}
    else if(c.crest)for(const s of [1,-1]){
      const y=top(.01)-1.5,p=point(.012,y,s),q=point(.03,y,s),way=unit(sub(p,q)),out=unit([-way[2]*s*Math.sign(way[0]),0,Math.abs(way[0])*s]),at=(a,b,d=.06)=>[p[0]+way[0]*a+out[0]*d,p[1]+b,p[2]+way[2]*a+out[2]*d]
      using({kind:4,colour:[.6,.42,.1]},()=>{
        for(const e of [.5,-.5])loop(at(-1.5,e*.62),way,[0,1,0],.42,.26,.07,10,4)
        bar(range(13,i=>at(-1.9-i*.37,.3*Math.sin(i*.75))),.09);for(const i of [3,7,11])loop(at(-1.9-i*.37,.3*Math.sin(i*.75)+(i===7?-.3:.3)),way,[0,1,0],.2,.2,.05,8,4)
        face([at(-.4,.75,.1),at(.7,.75,.1),at(.6,-.3,.1),at(.15,-.75,.1),at(-.3,-.3,.1)],null,out)
      })
      using({kind:5,colour:c.crest},()=>face([at(-.22,.6,.13),at(.52,.6,.13),at(.45,-.22,.13),at(.15,-.52,.13),at(-.16,-.22,.13)],null,out))
    }
    anchors()
    if(c.flight)return
    start('deck')
    // Hatches, skylights, ventilators, reels and lockers wherever the deck is clear
    const kinds=small?['hatch','vents','reel','locker']:['hatch','glass','vents','hood','reel','vents','hatch','lockers'];let k=0
    for(let f=.105;f<.965;f+=small?.03:.0165)for(const z of [0,1,-1]){
      const w=half(f,top(f)),x=X(f),y=deckAt(f),q=z*w*(.42+.2*random()),r=1.3*size
      if((z?random()<.22:random()<.15)||!free(x,q,r))continue
      const how=kinds[k++%kinds.length]
      if(how==='hatch')hatch(x,y,q,1.9*size,1.4*size);else if(how==='glass'&&!late)hatch(x,y,q,2.4,1.4,'glass');else if(how==='hood')hatch(x,y,q,1.6,1.1,'hood')
      else if(how==='vents'){if(late)for(const d of [-.5,.5])mushroom(x+d,y,q,.32*size);else cowl(x,y,q,1.5*size,.3*size,random()*.6-.3)}
      else if(how==='reel')reel(x,y,q,.5*size,1*size);else{locker(x,y,q);if(how==='lockers')locker(x-1.5,y,q)}
      spots.push([x,q,r])
    }
    // Men at work, officers aft
    for(let i=0;i<(small?16:58);i++){
      const f=.09+.87*random(),z=(random()*2-1)*half(f,top(f))*.86,x=X(f),aft=f>.86;if(!free(x,z,.3))continue
      man(x,deckAt(f),z,random()*6.3,aft&&i%2?[.02,.025,.05]:i%4?[.03,.04,.075]:[.5,.5,.48],i%5?white:[.03,.04,.07])
    }
  }

  /** Aircraft, wires, nets and galleries of a carrier. */
  function flightDeck(){
    const {from,to,high,wide,us,lifts=[]}=c.flight,a=X(from),b=X(to),w=wide/2,mark=(x0,x1,z0,z1,colour)=>using({kind:5,colour},()=>face([[x0,high+.06,z0],[x1,high+.06,z0],[x1,high+.06,z1],[x0,high+.06,z1]],null,[0,1,0]))
    for(const f of lifts){const x=X(f);using({colour:dark},()=>bar([[x+7,high+.04,-6.5],[x+7,high+.04,6.5],[x-7,high+.04,6.5],[x-7,high+.04,-6.5],[x+7,high+.04,-6.5]],.05,4))}
    // Arrester wires stand a little above the deck.
    const wires=us?9:7;for(let i=0;i<wires;i++){const x=b+14+i*(a-b)*.034;for(const s of [1,-1])box(x,high,s*w*.8,.5,.22,.6);line([x,high+.18,-w*.8],[x,high+.18,w*.8],dark)}
    // Nets to catch men, and the walks below the edge
    for(const s of [1,-1]){
      const p=[a-15,b+12],y=high-1.15,z=s*(w+1.1),n=Math.round((p[0]-p[1])/3)
      using({colour:paint.grey},()=>face([[p[0],y,s*w],[p[1],y,s*w],[p[1],y,z],[p[0],y,z]],null,[0,1,0]));fence([[p[0],y,z],[p[1],y,z]],{high:1,wires:2,every:3})
      for(let i=0;i<=n;i++){const x=mix(p[0],p[1],i/n);thin([x,y,z],[x,y-1.5,s*(w-1.2)],.07,4);if(i<n&&i%2)locker(x,y,s*(w+.4),1,.45)}
    }
    // Windbreak forward, and lamps along the edge
    using({colour:dark},()=>{for(let i=1;i<8;i++)box(a-14.5,high+.01,mix(-w,w,i/8),.12,.05,w*.2)})
    let seed=7;const random=()=>(seed=seed*16807%2147483647)/2147483647,shirts=us?[[.5,.4,.03],[.05,.12,.4],[.45,.04,.04],[.4,.4,.38],[.1,.3,.08]]:[[.5,.49,.45],[.3,.26,.17]]
    for(let i=0;i<46;i++)man(mix(a-20,b+10,random()),high+.05,(random()*2-1)*w*.8,random()*6.3,shirts[i%shirts.length],shirts[i%shirts.length],[.06,.08,.13])
  }
  return {stage,house,scuttle,door,sides,thin,bar,boat,davits,chocks,cowl,mushroom,hatch,reel,locker,raft,lifebuoy,lamp,man,barrel,bag,turret,drum,shielded,breech,light,funnel,mast,masthead,bridge,deck,anchors,flightDeck,fence,stairs,rungs,skin,turned,drawn,loop}
}
