// A drawing board for the warships of Japan: places in metres from the bow, heights in metres above the water, z and w half breadths.
// It fills the lists that src/steelShip.js draws (forms, drums, struts, finders, craft), so that a class reads like a plan. Shapes follow published sizes and photographs, not plans.
const grey=[.17,.185,.19],hull=[.155,.17,.175],dark=[.05,.052,.055]
export const linoleum={grey,hull,deck:[.17,.1,.07],roof:[.15,.09,.065]},planked={grey,hull,deck:[.25,.185,.115],roof:[.2,.15,.1]},before={grey:[.25,.265,.27],hull:[.22,.235,.24],deck:[.25,.185,.115],roof:[.17,.17,.165]}
const mix=(a,b,k)=>a+(b-a)*k,along=(list,x)=>{const i=Math.max(1,list.findIndex(p=>p[0]>=x)),[a,u]=list[i-1],[b,v]=list[i];return mix(u,v,Math.max(0,Math.min(1,(x-a)/(b-a))))}
/** Half breadths of the hull at the deck and at the water. fore: where the full breadth begins, aft: where it ends. */
export const lines=(B,{fore=.4,aft=.68,flare=2.5,fine=1.6,stern=.42,bulge=0}={})=>Array.from({length:49},(_,i)=>{
  const p=i/48,q=Math.max(0,1-p/fore),v=Math.max(0,1-Math.max(0,p-.022)/(fore+.04)),k=Math.max(0,(p-aft)/(1-aft)),end=Math.sqrt(Math.max(0,1-(Math.max(0,p-.955)/.0452)**2))
  return [p,Math.max(.12,B/2*(1-q**flare)*mix(1,stern,k**1.7)*end),Math.max(.1,(B/2+bulge)*(1-v**fine)*(1-k**2.1*.97))]
})

/** draw(k) puts everything aboard. more: further fields of the class. */
export function ship(L,B,{deck,sheer,form,...more},draw){
  const p={forms:[],drums:[],finders:[],struts:[],lamps:[],craft:[],aircraft:[],guns:[],single:[],tubes4:[],funnels:[],masts:[]},f=x=>x/L
  const top=x=>{let h=deck[0][1];for(const [a,y] of deck)if(x/L>=a)h=y;return h+(sheer?along(sheer,x/L):0)},rise=x=>sheer?along(sheer,x/L):0
  const k={L,B,p,top,
    /** A house from x0, its front, to x1. nose: how far the round front reaches in half breadths, flat: share of the front that is straight. how: glass for windows, open for a bulwark. */
    house(y,h,x0,x1,w,{nose=.6,flat=.35,tail=0,how}={}){
      const r=Math.min((x1-x0)*.8,w*nose),n=how==='open'||how==='glass'?5:4,edge=[[x1,w-tail]]
      if(tail)edge.push([x1-tail,w])
      edge.push([x0+r,w]);for(let i=1;i<=n;i++){const a=i/n*Math.PI/2;edge.push([x0+r*(1-Math.sin(a)),w*(flat+(1-flat)*Math.cos(a))])}
      p.forms.push([y,h,edge.map(([x,b])=>[f(x),b]),how])
    },
    block(y,h,x0,x1,w,how){p.forms.push([y,h,[[f(x1),w],[f(x0),w]],how])},
    slab(y,x0,x1,w,o){k.house(y-.18,.18,x0,x1,w,{...o,how:'slab'})},
    /** A platform with its bulwark */
    stage(y,x0,x1,w,o){k.slab(y,x0,x1,w,o);k.house(y,1.05,x0,x1,w,{...o,how:'open'})},
    drum(x,z,y,h,r,how,b=r){p.drums.push([f(x),z,y,y+h,r,b,how])},
    spar(a,b,r,s=r){p.struts.push([[f(a[0]),a[1],a[2]],[f(b[0]),b[1],b[2]],r,s])},
    /** Posts under a platform, on both sides */
    posts(y0,y1,z,...xs){for(const x of xs)k.spar([x,z,y0],[x,z,y1],.1)},
    gun(x,z,y,dir,type){for(const s of z?[1,-1]:[1])p.guns.push([f(x),s*z,y-rise(x),s*dir,type])},
    turret(x,up,dir,type){k.gun(x,0,top(x)+up,dir,type)},
    /** Light guns in a round tub */
    tub(x,z,y,type,dir=90,r=1.5,foot){k.drum(x,z,y,1,r,'open');k.gun(x,z,y+.05,dir,type);if(foot!==undefined)k.drum(x,z,foot,y-foot,.42)},
    /** A twin 12.7 cm high angle gun on its round stand */
    flak(x,z,y,dir=90,type='j5a',r=2.5){k.drum(x,z,y-.3,.35,r);k.gun(x,z,y+.05,dir,type)},
    director(x,z,y,arm,h=2.2,r=1.35){k.drum(x,z,y,h*.45,r*.85);p.finders.push([f(x),y+h*.4,h*.7,arm,z,r])},
    lamp(x,z,y,foot){p.lamps.push(...(z?[z,-z]:[0]).map(q=>[f(x),q,y+.6]));if(foot!==undefined)k.drum(x,z,foot,y-foot-.1,.5)},
    /** A funnel whose top leans aft, with the uptakes of further boilers led into it: [x at the deck, height there, radius, height where they meet] */
    funnel(x,l,w,high,{rake=1.6,base=top(x),uptakes=[],cap=.5}={}){
      p.funnels.push([f(x+rake),l,w,high,0,rake])
      k.house(base,3.4,x-l/2-1.2,x+l/2+1.2,w/2+.9,{nose:.8})
      for(const [u,y,r,meet] of uptakes){
        const s=Math.sign(x-u),b=[x-s*l*.3+rake*.5,0,meet];k.house(base,y-base+.4,u-r*1.15,u+r*1.15,r*1.05,{nose:.9,tail:r*.4});k.spar([u,0,y],b,r)
        for(const t of [.12,.55])k.spar([mix(u,b[0],t),0,mix(y,meet,t)],[mix(u,b[0],t+.03),0,mix(y,meet,t+.03)],r*1.05)
        for(const q of [r*.62])k.spar([u,q,y],[b[0],q,meet+r*.75],.12)
      }
      if(cap)k.drum(x+rake,0,high-.1,cap,l/2+.16,'open',w/2+.16)
    },
    /** A mast on three legs. back: how far aft the legs stand, yards: [height, half length]; stages: [height, radius] */
    tripod(x,foot,meet,high,{back=4.6,spread=2.5,r=.27,yards=[],stages=[],rake=0}={}){
      const at=y=>x+rake*(y-foot)/(high-foot)
      k.spar([x,0,foot],[at(meet),0,meet],r,r*.85);k.spar([at(meet)+.25,0,meet-1.4],[at(high),0,high],r*.62,r*.22)
      if(spread)k.spar([x+back,spread,foot],[at(meet)+.2,.22,meet-.4],r*.8,r*.62)
      if(spread)for(const t of [.34,.67]){const y=mix(foot,meet,t);k.spar([mix(x+back,x,t),spread*(1-t),y],[at(y),.01,y],.09)}
      for(const [y,w] of yards){k.spar([at(y),0,y],[at(y),w,y],.12,.06);k.spar([at(y),w*.85,y],[at(y)+.05,.05,Math.min(high,y+w*.55)],.03);for(const q of [.35,.6,.85])k.spar([at(y),w*q,y],[at(y)-1.4*Math.sign(back),Math.min(w*q,B*.3),foot+1.2],.022)}
      for(const [y,s] of stages){k.drum(at(y),0,y,.12,s);k.drum(at(y),0,y+.1,.95,s,'open');k.spar([at(y)+.1,0,y-1.5],[at(y)+s*.8,s*.55,y],.07)}
      for(const q of [.6,1.2])k.spar([at(high*.96),.01,high*.96],[x+back*.4-q*7,B*.36,top(x-7*q)+.9],.03)
      k.drum(at(high),0,high-.2,.4,.16,'dark')
      p.masts.push([f(at(high)),high,'n',0])
    },
    /** A catapult along the ship: lattice beam on a round foot. On both sides if it stands off the middle. */
    catapult(x,z,y,{long=19,foot=top(x)}={}){
      const a=x-long/2,b=x+long/2,h=.75,q=.55
      k.drum(x,z,foot,y-foot-.1,1.15);k.drum(x,z,y-.3,.3,1.6)
      for(const s of z?[1,-1]:[1]){const u=z+s*q;k.spar([a,u,y+h],[b,u,y+h],.13);k.spar([a+1.6,u,y+.05],[b-1.6,u,y+.05],.09);for(let i=0,n=Math.round(long/1.7);i<n;i++){const c=mix(a,b,i/n),d=mix(a,b,(i+1)/n);k.spar([c,u,i%2?y+.05:y+h],[d,u,i%2?y+h:y+.05],.05)}}
    },
    plane(x,z,y,turn=0,name='jake'){p.aircraft.push([name,f(x),z,y,turn])},
    /** The lattice boom of the aircraft crane, from the foot of the mast */
    boom(x0,y0,x1,y1){
      k.spar([x0,.45,y0],[x1,.12,y1],.11,.08);k.spar([x0,0,y0+1],[x1,0,y1+.2],.1,.07)
      for(let i=0;i<11;i++){const t=i/11,s=(i+1)/11,g=t=>[mix(x0,x1,t),mix(.45,.12,t),mix(y0,y1,t)],c=t=>[mix(x0,x1,t),.01,mix(y0+1,y1+.2,t)];k.spar(...(i%2?[g(t),c(s)]:[c(t),g(s)]),.05)}
      k.spar([x1,0,y1],[x1,0,y1-3],.05);k.drum(x1,0,y1-3.5,.6,.25,'dark')
    },
    tubes(x,z,many=4,turn=0){p.tubes4.push([f(x),z,turn,many]);k.drum(x+.4,z,top(x)+1.35,1.1,1.05,undefined,.8)},
    boat(x,z,y,l=9,w=l*.15){p.craft.push([f(x),z,y,l,w])},
    /** Boats side by side on the middle of the deck are drawn as pairs; davits stand at the ship's side. */
    davits(x,z,y,l=8){p.craft.push([f(x),z,y,l,l*.13],[f(x),-z,y,l,l*.13]);for(const d of [-.36,.36]){k.spar([x+d*l,z-.9,top(x)],[x+d*l,z-.7,y+2],.1,.08);k.spar([x+d*l,z-.7,y+2],[x+d*l,z+.1,y+2.3],.08,.06);k.spar([x+d*l,z,y+2.2],[x+d*l,z,y+.9],.03)}},
    pair(x,z,y,l){for(const s of [1,-1])p.craft.push([f(x),s*z,y,l,l*.15])},
    /** The cable against magnetic mines along the side */
    cable(y,x0,x1,half){const n=36;for(let i=0;i<n;i++){const a=mix(x0,x1,i/n),b=mix(x0,x1,(i+1)/n);k.spar([a,half(a,y)+.06,y+rise(a)*.6],[b,half(b,y)+.06,y+rise(b)*.6],.07)}},
    /** Mushroom heads, ready lockers and splinter mats that crowd every deck */
    clutter(y,z,...xs){xs.forEach((x,i)=>{if(i%3===0){k.drum(x,z,y,.7,.16);k.drum(x,z,y+.7,.22,.36)}else k.drum(x,z,y,.85,i%3===1?.55:.4,undefined,.34)})}
  }
  const hullLines=lines(B,form),half=(x,y)=>{const q=x/L,i=Math.max(1,hullLines.findIndex(v=>v[0]>=q)),[a,d,w]=hullLines[i-1],[b,e,v]=hullLines[i],t=(q-a)/(b-a),s=Math.max(0,Math.min(1,y/top(x)));return mix(mix(w,v,t),mix(d,e,t),s*s*(3-2*s))}
  k.half=half
  draw(k)
  const c={L,B,paint:linoleum,crest:'flower',deck,sheer,lines:hullLines,houses:[],...more,...p}
  if(!p.single.length)delete c.single
  return c
}
/** The wave of the deck line of the heavy cruisers: high at the bow, level amidships, low at the stern. */
export const wave=[[0,2.7],[.03,2.25],[.08,1.55],[.14,.85],[.2,.4],[.27,.12],[.34,0],[.62,0],[.68,-.35],[.74,-1.25],[.8,-2.1],[.86,-2.5],[.94,-2.45],[1,-2.3]]
