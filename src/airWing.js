import * as T from 'three'
import {puff} from './seaSmoke.js'
import {planeLength} from './aircraft.js'
import {ease} from './steady.js'

// Aircraft over a sea battle that plays in scenes. Where a plane is depends only on the time, so the picture can be turned back.
// sea.planes: [from, to, 'kind*number', what they do, their ship, target, {…}] with times in phases. What they do:
//   dive      from height, one after the other. `at` seconds to the first bomb, `every` seconds between them, `from` the bearing they come from, `hits` the numbers of those that hit
//   torpedo   low and side by side, `at` seconds to the drop; hits as above
//             `along` where they hit, from -.5 at the stern to .5 at the bow
//   crash     a dive that ends on the target, or beside it unless listed in `hits`
//   patrol    circles over their ship: `high` and `wide` in metres
//   chase     behind the flight listed before them
//   over      in formation past their ship on the course `from`+180
//   launch    from the deck, one after the other, the rest stands and waits; parked: they stay there
// `down`: [number, seconds before the bomb or drop] of planes shot down, `apart` metres between planes, `flak:0` no fire from the ships.
const rad=Math.PI/180,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k
const odd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7+1.7)*43758.5453;return v-Math.floor(v)}

// Planes that carry their torpedo in sight: where it hangs, from the point between the wheels
const slung={swordfish:[1.9,1.35,0]},under=new T.Vector3()

/** A smooth way through [second, x, y, z]. */
function track(points){
  const n=points.length,slope=points.map((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(n-1,i+1)];return [1,2,3].map(c=>{
    if(!i||i===n-1)return (b[c]-a[c])/(b[0]-a[0])
    const h=p[0]-a[0],k=b[0]-p[0];return ((p[c]-a[c])/h*k+(b[c]-p[c])/k*h)/(h+k)
  })})
  return s=>{
    if(s<=points[0][0])return [1,2,3].map(c=>points[0][c]+slope[0][c-1]*(s-points[0][0]))
    if(s>=points[n-1][0])return [1,2,3].map(c=>points[n-1][c]+slope[n-1][c-1]*(s-points[n-1][0]))
    let i=1;while(points[i][0]<s)i++
    const a=points[i-1],b=points[i],h=b[0]-a[0],k=(s-a[0])/h,k2=k*k,k3=k2*k
    return [1,2,3].map(c=>a[c]*(2*k3-3*k2+1)+slope[i-1][c-1]*h*(k3-2*k2+k)+b[c]*(3*k2-2*k3)+slope[i][c-1]*h*(k3-k2))
  }
}

/** place(code, t): {x, z, h} of a ship in metres. points(code): her measures. seconds(k): how long scene k lasts. */
export function airWing(flights,{place:ship,points,seconds}){
  // The ways of the ships in a scene, every two seconds
  const tables=new Map(),many=90
  function place(code,t){
    const k=Math.floor(t+1e-9),key=code+k
    let list=tables.get(key)
    if(!list){let last;list=Array.from({length:many+1},(_,i)=>last=ship(code,Math.min(k+i/many,k+.9999))||last||{x:0,z:0,h:0});tables.set(key,list)}
    const f=clamp((t-k)*many,0,many-.001),i=Math.floor(f),a=list[i],b=list[i+1],q=f-i,before=list[i-1]||a,after=list[i+2]||b
    // A curve without corners, because planes that circle or stand on deck go with their ship
    const way=c=>a[c]+q*((b[c]-before[c])/2+q*(before[c]-2.5*a[c]+2*b[c]-after[c]/2+q*(1.5*(a[c]-b[c])+(after[c]-before[c])/2)))
    return {x:way('x'),z:way('z'),h:a.h+(((b.h-a.h)%360+540)%360-180)*q}
  }
  const made=new Map()
  /** The flights of a scene, worked out when it is first shown. */
  function sceneOf(t){
    const k=Math.floor(t+1e-9)
    if(!made.has(k)){before=null;made.set(k,flights.map((f,w)=>[f,w]).filter(([f])=>Math.floor(f[0]+1e-6)===k).map(raise))}
    return made.get(k)
  }
  let before
  const raise=([[from,to,what,act,home,target,more={}],w])=>{
    const [kind,count='1']=what.split('*'),n=+count,scene=Math.floor(from+1e-6),long=seconds(scene),o={at:60,every:5,from:0,high:1300,wide:900,apart:0,hits:[],down:[],flak:1,...more}
    const end=(to-from)*long,phase=s=>Math.min(from+s/long,scene+.9999),down=new Map(o.down)
    const planes=Array.from({length:n},(_,k)=>{
      const jig=c=>odd(w*17+k,c)-.5
      let way,mark=null,loose=null,gone=Infinity,strike=null
      if(act==='dive'||act==='crash'){
        const hit=o.at+k*o.every+jig(1)*1.4,aim=place(target,phase(hit)),p=points(target),bearing=(o.from+180+jig(2)*36)*rad,d=[Math.sin(bearing),-Math.cos(bearing)],h=aim.h*rad
        const right=o.hits.includes(k),along=right?(.5-.24-odd(k,3)*.52)*p.length*.8:jig(3)*p.length*1.1,off=right?jig(4)*p.beam*.4:(jig(4)>0?1:-1)*(p.beam*.5+18+odd(k,5)*60)
        const x=aim.x+Math.sin(h)*along+Math.cos(h)*off,z=aim.z-Math.cos(h)*along+Math.sin(h)*off,y=right?p.deck:0,at=(t,back,high,side=0)=>[t,x-d[0]*back-d[1]*side,high,z-d[1]*back+d[0]*side]
        strike={s:hit,x,y,z,right,target}
        if(act==='dive'){
          way=track([at(hit-45,3100+k*20,o.high+90),at(hit-14,600,o.high),at(hit-11.5,430,o.high-60),at(hit-3.2,115,330),at(hit-.6,-40,110),at(hit+1.6,-210,52),at(hit+7,-700,48,jig(6)*260),at(hit+30,-2700,90,jig(6)*1500)])
          const free=hit-3.1;loose={kind:'bomb',from:free,to:hit,at:s=>{const a=way(free),q=(s-free)/(hit-free);return [mix(a[0],x,q),mix(a[1]-2,y,q*(.75+.25*q)),mix(a[2],z,q)]}}
        }else{way=track([at(hit-42,3000,o.high),at(hit-12,980,o.high*.8,jig(6)*80),at(hit-5,380,o.high*.32,jig(6)*30),at(hit,0,y)]);gone=hit}
      }else if(act==='torpedo'){
        const apart=o.apart||95,drop=o.at+Math.abs(k-(n-1)/2)*.8+jig(1)*2,run=38,aim=place(target,phase(drop+run)),near=place(target,phase(drop+12)),p=points(target),bearing=(o.from+180)*rad,d=[Math.sin(bearing),-Math.cos(bearing)],side=(k-(n-1)/2)*apart+jig(2)*30,right=o.hits.includes(k),h=aim.h*rad
        const along=right?(o.along??.2-odd(k,3)*.4)*p.length:Math.sign(side||1)*(p.length*.6+30+odd(k,5)*150),x=aim.x+Math.sin(h)*along,z=aim.z-Math.cos(h)*along,start=[near.x-d[0]*820-d[1]*side,near.z-d[1]*820+d[0]*side]
        const at=(t,ahead,high,wide=0)=>[t,start[0]+d[0]*ahead-d[1]*wide,high,start[1]+d[1]*ahead+d[0]*wide],speed=o.speed||66
        way=track([at(drop-60,-60*speed,150+jig(4)*30),at(drop-24,-24*speed,48+jig(4)*8),at(drop-5,-5*speed,26),at(drop,0,24),at(drop+7,7*speed,30),at(drop+13,13*speed,58+jig(5)*16,Math.sign(side||1)*25),at(drop+24,24*speed,62,Math.sign(side||1)*260),at(drop+60,58*speed,150,Math.sign(side||1)*1500)])
        const len=Math.hypot(x-start[0],z-start[1])
        strike={s:drop+run,x,y:0,z,right,target,run:{from:drop+1.5,x:start[0],z:start[1],dx:(x-start[0])/run,dz:(z-start[1])/run,until:right?run:run+16}}
        loose={kind:'torpedo',from:drop,to:drop+1.6,at:s=>{const q=(s-drop)/1.6;return [mix(start[0],start[0]+d[0]*60,q),24-22*q*q,mix(start[1],start[1]+d[1]*60,q)]}}
        if(!len)strike=null
      }else if(act==='patrol'){
        const turn=o.speed?o.speed/o.wide:90/o.wide,first=o.from*rad+Math.floor(k/3)*1.6-(k%3)*.05*900/o.wide
        way=s=>{const c=place(home,phase(clamp(s,0,end))),a=first+turn*s,r=o.wide+(k%3)*26+jig(1)*20;return [c.x+Math.sin(a)*r,o.high+(k%3)*9+jig(2)*40+Math.sin(s*.3+k)*5,c.z-Math.cos(a)*r]}
      }else if(act==='chase'){
        const prey=before.planes[k%before.planes.length],late=2.6+jig(1),aside=jig(2)*40
        way=s=>{const p=prey.way(s-late),q=prey.way(s-late-.5),dx=p[0]-q[0],dz=p[2]-q[2],l=Math.hypot(dx,dz)||1,off=aside+Math.max(0,s-(o.at+k*2))**1.6*2.2*(jig(3)>0?1:-1);return [p[0]-dz/l*off,p[1]+14+jig(4)*10+Math.max(0,s-(o.at+k*2))*7,p[2]+dx/l*off]}
      }else if(act==='over'){
        const c=place(home,phase(o.at)),b=(o.from+180)*rad,d=[Math.sin(b),-Math.cos(b)],row=Math.ceil(k/2),apart=o.apart||34,side=(k%2?1:-1)*row*apart+(o.aside||0),speed=o.speed||85
        way=s=>{const go=(s-o.at)*speed-row*apart*.8;return [c.x+d[0]*go-d[1]*side,o.high+Math.sin(s*.5+k*1.7)*3-row*3,c.z+d[1]*go+d[0]*side]}
      }else{
        // On deck: two abreast behind the one that goes first, or in the places of `rows`.
        const p=points(home),[fore,aft,deck,wide]=p.flight,size=planeLength(kind),stay=act==='parked',spot=stay&&o.fore?fore-size*.7-Math.floor(k/2)*size*.92:Math.max(aft+size*.6,(o.deck??mix(fore,aft,.52))-Math.floor(k/2)*size*.92),beside=(k%2?1:-1)*Math.min(wide*.24,9)*(o.wide===1?0:1)
        const go=o.at+k*o.every,push=3.4,reach=(fore-spot),off=Math.sqrt(2*reach/push)
        // On deck she points where the ship does, and turns into her own way as she lifts off.
        mark=s=>({h:place(home,phase(clamp(s,0,end))).h*rad,free:stay?0:ease((s-go-off*.8)/2.6)})
        way=s=>{
          const c=place(home,phase(clamp(s,0,end))),run=stay?0:Math.max(0,s-go),fast=push*off,ahead=spot+(run<off?.5*push*run*run:reach+fast*(run-off)+Math.min(run-off,12)**2*.7),air=Math.max(0,run-off),h=c.h*rad,z=beside*(1-ease(run/off))+(o.turn??1)*Math.max(0,air-7)**2*1.5
          const y=deck-1.1+(air?-Math.sin(clamp(air/3.4)*Math.PI)*2.4+Math.max(0,air-1.6)**1.25*3.4*Math.min(1,air/5)+1.1*ease(air/1.2):0)
          return [c.x+Math.sin(h)*ahead+Math.cos(h)*z,y,c.z-Math.cos(h)*ahead+Math.sin(h)*z]
        }
      }
      let lost=null
      if(down.has(k)&&strike){
        // Shot down: she keeps her speed and falls into the sea.
        const s0=(act==='torpedo'?strike.run.from:strike.s)-down.get(k),a=way(s0),b=way(s0+.1),speed=a.map((v,i)=>(b[i]-v)*10),fall=8.5,vy=Math.min(speed[1],act==='torpedo'?5:speed[1]),t=(vy+Math.sqrt(vy*vy+2*fall*Math.max(1,a[1])))/fall,own=way
        way=s=>s<s0?own(s):[a[0]+speed[0]*(s-s0),a[1]+vy*(s-s0)-fall/2*(s-s0)**2,a[2]+speed[2]*(s-s0)]
        gone=s0+t;const q=way(gone);lost={from:s0,s:gone,x:q[0],z:q[2]};strike=loose=null
      }
      return {way,mark,loose,strike,gone,lost,seed:odd(w,k)*9,burn:o.burn}
    })
    return before={from,to:Math.min(to,scene+1),end,long,kind,act,planes,flak:o.flak&&/dive|torpedo|crash/.test(act),at:o.at}
  }
  const yaw=new T.Quaternion(),tilt=new T.Quaternion(),euler=new T.Euler(),up=new T.Vector3(0,1,0)
  const facing=(a,b,roll=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dz);yaw.setFromAxisAngle(up,-Math.atan2(dz,dx));tilt.setFromEuler(euler.set(roll,0,Math.atan2(dy,l||1e-6),'YZX'));return yaw.clone().multiply(tilt)}
  const live=t=>sceneOf(t).filter(w=>t>=w.from&&t<w.to)
  return {
    /** Hands every plane, bomb and torpedo in the air at t to add(kind, [x,y,z], attitude). */
    draw(t,add){
      for(const w of live(t)){
        const s=(t-w.from)*w.long
        for(const p of w.planes){
          if(s<p.gone){
            const at=p.way(s),deck=p.mark?.(s)
            let turned=null
            if(!deck||deck.free){
              const a=p.way(s-.35),b=p.way(s+.35),c=p.way(s-.7),e=p.way(s+.7),v1=[at[0]-c[0],at[2]-c[2]],v2=[e[0]-at[0],e[2]-at[2]],turn=Math.atan2(v1[0]*v2[1]-v1[1]*v2[0],v1[0]*v2[0]+v1[1]*v2[1])/.7,speed=Math.hypot(...v2)/.7
              const roll=p.lost&&s>p.lost.from?(s-p.lost.from)*(p.seed>4.5?1.1:-1.1):clamp(Math.atan(turn*speed/9.81),-1.2,1.2)
              turned=facing(a,b,roll)
            }
            if(deck&&deck.free<1){const still=facing(at,[at[0]+Math.sin(deck.h),at[1],at[2]-Math.cos(deck.h)]);turned=turned?still.slerp(turned,deck.free):still}
            add(w.kind,at,turned)
            // The torpedo hangs in sight until it is dropped.
            const hold=slung[w.kind];if(hold&&!(p.loose&&s>=p.loose.from)){const [x,y,z]=under.fromArray(hold).applyQuaternion(turned||facing(at,at)).toArray();add('torpedo',[at[0]+x,at[1]+y,at[2]+z],turned)}
          }
          const l=p.loose
          if(l&&s>=l.from&&s<l.to)add(l.kind,l.at(s),facing(l.at(s-.05),l.at(s+.05)))
        }
      }
    },
    /** Smoke, splashes and fire between two times. clockAt turns a time into that of the smoke. */
    effects(from,to,clockAt,smoke,{eye,boom,phone}){
      const r=()=>Math.random()-.5
      for(const w of sceneOf(to)){
        if(to<w.from||from>=w.to)continue
        const a=(Math.max(from,w.from)-w.from)*w.long,b=(Math.min(to,w.to)-w.from)*w.long,when=s=>clockAt(w.from+s/w.long),within=s=>s>a&&s<=b
        for(const p of w.planes){
          const k=p.strike
          if(k&&within(k.s)){
            const c=when(k.s),torpedo=w.act==='torpedo',size=torpedo?1.5:1
            if(k.right){
              for(let i=0;i<16;i++)smoke.puff(puff.fire,[k.x+r()*9,k.y+1+Math.random()*6,k.z+r()*9],[r()*26,9+Math.random()*24,r()*26],c+Math.random()*.2,1+Math.random(),4,17)
              smoke.puff(puff.flash,[k.x,k.y+4,k.z],[0,5,0],c,.5,9,52)
              for(let i=0;i<14;i++)smoke.puff(puff.dark,[k.x+r()*12,k.y+4+i*1.4,k.z+r()*12],[r()*14,12+i*1.6,r()*14],c+.15+Math.random()*.5,14+Math.random()*9,5,26)
            }
            if(!k.right&&!torpedo||torpedo&&k.right)for(let j=0;j<(phone?8:16);j++)smoke.puff(puff.splash,[k.x+r()*9*size,.5,k.z+r()*9*size],[r()*5,(12+j*2)*Math.sqrt(size),r()*5],c,5,5*size,(15-j*.6)*size)
            if(!torpedo||k.right)boom?.(Math.hypot(k.x-eye.x,k.z-eye.z)*.4,k.right)
          }
          const run=k?.run
          if(run)for(let i=Math.floor(Math.max(0,a-run.from)*3)+1;i<=Math.floor(Math.min(run.until,b-run.from)*3);i++)smoke.puff(puff.smoke,[run.x+run.dx*i/3,.2,run.z+run.dz*i/3],[0,0,0],when(run.from+i/3),9,1.4,3.6)
          if(p.lost){
            for(let i=Math.floor(Math.max(0,a-p.lost.from)*9)+1;i<=Math.floor((Math.min(p.lost.s,b)-p.lost.from)*9);i++){const s=p.lost.from+i/9,q=p.way(s);if(i%2)smoke.puff(puff.fire,q,[0,0,0],when(s),.5,1.6,3.2);smoke.puff(puff.dark,q,[0,0,0],when(s),7+Math.random()*4,1.4,8)}
            if(within(p.lost.s)){for(let j=0;j<9;j++)smoke.puff(puff.splash,[p.lost.x+r()*5,.4,p.lost.z+r()*5],[r()*7,6+j*2,r()*7],when(p.lost.s),3.6,2.4,7);for(let j=0;j<6;j++)smoke.puff(puff.dark,[p.lost.x+r()*6,2,p.lost.z+r()*6],[0,3,0],when(p.lost.s)+.2,12,2,13)}
          }
          // Tracer of the fighters
          if(w.act==='chase'){const s=Math.floor(b*7)/7;if(s>a&&s<w.at+6&&Math.sin(s*1.3+p.seed*5)>.2){const q=p.way(s),e=p.way(s+.1),g=e.map((v,i)=>(v-q[i])*10);smoke.puff(puff.ember,q.map((v,i)=>v+g[i]*.06),g.map(v=>v*4.4),when(s),.45,.35,.2)}}
          // Bursts of the guns below around a plane that attacks
          if(w.flak&&!phone||w.flak&&p.seed>5)for(let i=Math.floor(a*1.1+p.seed)+1;i<=Math.floor(b*1.1+p.seed);i++){
            const s=(i-p.seed)/1.1;if(s>p.gone||!k&&!p.lost)continue
            const q=p.way(s),end=k?.s??p.lost.s;if(end-s>42||s>end+9)continue
            const at=[q[0]+r()*190,Math.max(14,q[1]+r()*110),q[2]+r()*190];smoke.puff(puff.flash,at,[0,0,0],when(s),.22,2,9);smoke.puff(puff.dark,at,[0,-2,0],when(s),6+Math.random()*4,2,8.5)
            if(k){const c=place(k.target,w.from+s/w.long),h=c.h*rad,l=r()*points(k.target).length*.7,side=r()*points(k.target).beam;smoke.puff(puff.flash,[c.x+Math.sin(h)*l+Math.cos(h)*side,points(k.target).deck+2,c.z-Math.cos(h)*l+Math.sin(h)*side],[0,14,0],when(s)-.3,.2,1,5)}
          }
        }
      }
    }
  }
}
