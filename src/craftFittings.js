// Fittings of submarines and small warships for the models of src/uboats.js and src/smallCraft.js: turned and bent parts, rails, light guns, deck guns,
// hatches, bollards, anchors, life buoys and men. All of them are drawn with the tools of build() in src/steelShip.js, in metres; +x points to the bow.
import {centralFlag} from './navies/centralFlags.js'
import {named,namedAll} from './partMarks.js'
const mix=(a,b,k)=>a+(b-a)*k,sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
export const steelTone=[.13,.137,.142],darkTone=[.045,.048,.052],blackTone=[.018,.019,.021],rubber=[.03,.031,.033],brass=[.42,.31,.12],rail=[.2,.21,.22]

// Side lights in metres. Orthogonal axes keep the glass circular even on flared or raked plating.
// The 300 mm clear diameter is an estimate for modern ships without a specified size (ISO 1751).
export function sideLight({using,face},point,along,up,outward,r=.15,rim,glass=[.02,.03,.04]){
  const n=unit(cross(along,up)),u=unit(along),v=cross(n,u)
  if(Math.hypot(...n)<.99)return
  if(n.some((x,i)=>x*outward[i]<0))for(let i=0;i<3;i++)n[i]*=-1
  const disk=(radius,offset,colour,kind)=>using({kind,colour},()=>face(Array.from({length:rim?12:8},(_,i)=>{
    const angle=2*Math.PI*i/(rim?12:8)
    return point.map((x,j)=>x+n[j]*offset+radius*(u[j]*Math.cos(angle)+v[j]*Math.sin(angle)))
  }),null,n))
  if(rim)disk(r+Math.min(.025,r*.18),.012,rim,0)
  disk(r,.017,glass,6)
}

export function hullLight(kit,skin,p,y,s,L,r,rim){
  const d=r/L
  sideLight(kit,skin(p,y,s),sub(skin(p-d,y,s),skin(p+d,y,s)),sub(skin(p,y+r,s),skin(p,y-r,s)),[0,0,s],r,rim)
}

/** An outline of [along, half breadth] points drawn as a smooth curve through them, n points for each stretch. */
export function smoothed(list,n=5){
  const out=[]
  for(let i=0;i<list.length-1;i++){
    const p=list[Math.max(0,i-1)],a=list[i],b=list[i+1],q=list[Math.min(list.length-1,i+2)]
    for(let k=0;k<n;k++){const t=k/n,s=t*t,c=s*t;out.push([0,1].map(j=>.5*(2*a[j]+(b[j]-p[j])*t+(2*p[j]-5*a[j]+4*b[j]-q[j])*s+(3*a[j]-p[j]-3*b[j]+q[j])*c)))}
  }
  return [...out,list.at(-1)]
}

export function craftFittings(kit){
  const {using,box,tube,face,spar,line,vertex,index,prism}=kit
  const steel=(draw,colour=steelTone)=>using({kind:0,colour},draw)
  /** A part turned on the lathe between two points: profile lists [share of the way, radius]. */
  function turned(a,b,profile,n=12){
    const d=sub(b,a),l=Math.hypot(...d)||1,axis=d.map(v=>v/l),s=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),t=cross(axis,s)
    for(let i=0;i<profile.length-1;i++){
      const [u,r]=profile[i],[v,q]=profile[i+1],slope=(r-q)/(Math.hypot((v-u)*l,r-q)||1),flat=Math.sqrt(Math.max(0,1-slope*slope)),first=[]
      for(const [k,w] of [[u,r],[v,q]])for(let j=0;j<=n;j++){const c=Math.cos(j/n*2*Math.PI),e=Math.sin(j/n*2*Math.PI);first.push(vertex([0,1,2].map(m=>a[m]+d[m]*k+(s[m]*c+t[m]*e)*w),[0,1,2].map(m=>(s[m]*c+t[m]*e)*flat+axis[m]*slope)))}
      for(let j=0;j<n;j++){const p=first[j],o=first[j+1],m=first[j+n+1],w=first[j+n+2];index.push(p,m,o,o,m,w)}
    }
  }
  const ball=(at,r,n=10,flat=1)=>turned([at[0],at[1]-r*flat,at[2]],[at[0],at[1]+r*flat,at[2]],Array.from({length:7},(_,i)=>{const w=i/6*Math.PI;return [(1-Math.cos(w))/2,Math.sin(w)*r+.0005]}),n)
  /** A bent pipe through points. */
  const pipe=(points,r,n=6)=>{for(let i=1;i<points.length;i++)spar(points[i-1],points[i],r,r,n)}
  /** A ring: middle, two axes with their lengths, thickness. */
  const hoop=(at,a,b,r,n=20,sides=5)=>pipe(Array.from({length:n+1},(_,i)=>{const w=i/n*2*Math.PI;return at.map((v,k)=>v+a[k]*Math.cos(w)+b[k]*Math.sin(w))}),r,sides)
  /** A profile led round a closed outline of [x, z] points: each entry is [out, height, how far the fore part leans ahead]. Smooth along the outline, sharp from one entry to the next. */
  function swept(outline,profile,lean=()=>0){
    const n=outline.length,out=outline.map((_,i)=>{const a=outline[(i+n-1)%n],b=outline[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[1]-a[1])/l,-(b[0]-a[0])/l]})
    // Which way is outward follows from the turning of the outline.
    const area=outline.reduce((s,p,i)=>{const q=outline[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0)
    if(area<0)for(const o of out){o[0]*=-1;o[1]*=-1}
    const at=(i,[g,y,by=0])=>[outline[i][0]+out[i][0]*g+by*lean(outline[i]),y,outline[i][1]+out[i][1]*g]
    for(let k=1;k<profile.length;k++){
      const p=profile[k-1],q=profile[k],dy=q[1]-p[1],dg=q[0]-p[0],first=[];let run=0
      for(let i=0;i<=n;i++){
        const j=i%n,a=at(j,p),b=at(j,q);if(i){const w=at((i-1)%n,p);run+=Math.hypot(a[0]-w[0],a[2]-w[2])}
        const tilt=dg+(q[2]||0)*lean(outline[j])*out[j][0]-(p[2]||0)*lean(outline[j])*out[j][0],m=unit([out[j][0]*dy,-tilt,out[j][1]*dy])
        first.push(vertex(a,m,[run,p[1]]),vertex(b,m,[run,q[1]]))
      }
      for(let i=0;i<n;i++){const v=first[2*i],w=first[2*i+1],r=first[2*i+2],s=first[2*i+3];index.push(v,w,r,r,w,s)}
    }
  }
  /** Posts with rails along points on deck; heights of the rails from the deck. */
  function railing(points,{heights=[.35,.65,.98],step=1.6,r=.018,colour=rail,thin=true}={}){
    using({kind:0,colour},()=>{
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],l=Math.hypot(...sub(b,a)),n=Math.max(1,Math.round(l/step)),up=(p,h)=>[p[0],p[1]+h,p[2]]
        heights.forEach((h,k)=>thin&&k<heights.length-1?line(up(a,h),up(b,h),colour):spar(up(a,h),up(b,h),r,r,4))
        for(let k=0;k<(i===points.length-1?n+1:n);k++){const p=a.map((v,j)=>mix(v,b[j],k/n));spar(p,up(p,heights.at(-1)),r*1.15,r,4)}
      }
    })
  }
  /** Rungs up a wall: foot, height, which way is out from the wall, breadth. */
  function ladder([x,y,z],h,[nx,nz],w=.34,step=.3){
    const sx=-nz*w/2,sz=nx*w/2;using({kind:0,colour:rail},()=>{for(let k=step;k<h;k+=step)pipe([[x+sx,y+k,z+sz],[x+sx+nx*.1,y+k,z+sz+nz*.1],[x-sx+nx*.1,y+k,z-sz+nz*.1],[x-sx,y+k,z-sz]],.014,4)})
  }
  /** A pair of bollards on a foot plate. */
  const bollards=([x,y,z],size=1,along=1)=>using({kind:0,colour:darkTone},()=>{
    box(x,y,z,along?.95*size:.4*size,.05*size,along?.4*size:.95*size,.08*size)
    for(const d of [-.3,.3]){const p=along?[x+d*size,z]:[x,z+d*size];turned([p[0],y,p[1]],[p[0],y+.42*size,p[1]],[[0,.12*size],[.12,.095*size],[.72,.095*size],[.8,.135*size],[.95,.13*size],[1,.02]],10)}
  })
  /** A closed chock at the edge of the deck. */
  const chock=([x,y,z],size=1)=>using({kind:0,colour:darkTone},()=>{for(const d of [-.2,.2])turned([x+d*size,y,z],[x+d*size*.45,y+.3*size,z],[[0,.075*size],[1,.055*size]],7);box(x,y-.01,z,.6*size,.06*size,.2*size,.05*size)})
  /** A hatch with coaming, lid, hinges and a hand wheel. */
  const hatch=([x,y,z],l,w,h=.16,wheel=true)=>{
    using({kind:0,colour:[.105,.112,.116]},()=>{box(x,y,z,l,h,w,Math.min(l,w)*.2);box(x,y+h,z,l*1.07,.045,w*1.08,Math.min(l,w)*.22);for(const s of [.28,-.28])box(x-l*.5,y+h+.02,z+w*s,.16,.07,.1)})
    if(wheel)using({kind:0,colour:rail},()=>{hoop([x,y+h+.13,z],[.13,0,0],[0,0,.13],.014,12,4);spar([x,y+h,z],[x,y+h+.13,z],.02,.02,5);for(const s of [1,-1])spar([x-.13*s,y+h+.13,z],[x,y+h+.13,z],.01,.01,3)})
  }
  /** A flush lid in a wooden deck: only its frame and hinges stand up. */
  const lid=([x,y,z],l,w,tone=[.1,.095,.085])=>{
    using({kind:2,colour:tone},()=>face([[x-l/2,y+.022,z-w/2],[x+l/2,y+.022,z-w/2],[x+l/2,y+.022,z+w/2],[x-l/2,y+.022,z+w/2]],null,[0,1,0]))
    using({kind:0,colour:[.085,.09,.094]},()=>{for(const s of [1,-1]){box(x,y,z+s*w/2,l+.06,.035,.06);box(x+s*l/2,y,z,.06,.035,w+.06)}for(const s of [.3,-.3])box(x-l*.45,y+.02,z+w*s,.22,.04,.09);hoop([x+l*.36,y+.035,z],[.06,0,0],[0,0,.06],.01,8,3)})
  }
  /** A stockless anchor hanging at the side, z tells which. */
  const anchor=([x,y,z],size=1)=>{const s=Math.sign(z);using({kind:0,colour:blackTone},()=>{
    spar([x,y+.55*size,z],[x-.12*size,y-.5*size,z+s*.12*size],.085*size,.1*size,7);turned([x-.12*size-.42*size,y-.52*size,z+s*.12*size],[x-.12*size+.42*size,y-.52*size,z+s*.12*size],[[0,.05*size],[.2,.13*size],[.8,.13*size],[1,.05*size]],8)
    for(const d of [-1,1]){prism([[x-.12*size+d*.5*size-.07*size,z+s*.02*size],[x-.12*size+d*.5*size+.07*size,z+s*.02*size],[x-.12*size+d*.4*size+.09*size,z+s*.26*size],[x-.12*size+d*.4*size-.09*size,z+s*.26*size]],[[x-.12*size+d*.52*size-.02*size,z+s*.06*size],[x-.12*size+d*.52*size+.02*size,z+s*.06*size],[x-.12*size+d*.52*size+.02*size,z+s*.12*size],[x-.12*size+d*.52*size-.02*size,z+s*.12*size]],y-.6*size,y+.12*size)}
  })}
  /** A horseshoe or round life buoy facing (nx, nz). */
  function buoy([x,y,z],[nx,nz],r=.3,open=true){
    const a=[-nz*r,0,nx*r],b=[0,r,0],n=18
    for(let i=0;i<n;i++){const w0=(i/n)*2*Math.PI,w1=((i+1)/n)*2*Math.PI,mid=(w0+w1)/2;if(open&&Math.sin(mid)<-.86)continue
      const p=w=>[x+nx*.06+a[0]*Math.cos(w),y+b[1]*Math.sin(w),z+nz*.06+a[2]*Math.cos(w)];using({kind:0,colour:i%6===1?[.55,.53,.48]:[.3,.045,.022]},()=>spar(p(w0),p(w1),.068,.068,7))}
  }
  /** A man, 1.75 m tall. way is where he looks, pose: stand, glasses (binoculars at the eyes), sit or hands (at a gun or wheel). */
  function man([x,y,z],way=0,{pose='stand',coat=[.045,.05,.047],cap=[.02,.024,.035],scale=1}={}){
    const c=Math.cos(way),s=Math.sin(way),at=(f,h,q)=>[x+(f*c-q*s)*scale,y+h*scale,z+(f*s+q*c)*scale],skin=[.42,.27,.19],k=scale,sit=pose==='sit',low=sit?.42:0
    using({kind:5,colour:coat},()=>{
      for(const q of [.1,-.1])if(sit)pipe([at(0,.5,q),at(.42,.5,q),at(.45,.06,q)],.075*k,6);else turned(at(.02,.06,q*1.1),at(0,.86,q),[[0,.065*k],[.5,.075*k],[1,.095*k]],6)
      turned(at(0,.8-low,0),at(.02,1.44-low,0),[[0,.15*k],[.25,.165*k],[.75,.19*k],[.93,.13*k],[1,.06*k]],9)
      const hand=pose==='glasses'?[.2,1.56,.09]:pose==='hands'||sit?[.42,1.16-low*.8,.17]:[.06,.82,.25],elbow=pose==='glasses'?[.17,1.27,.3]:pose==='hands'||sit?[.1,1.06-low,.27]:[-.03,1.1,.26]
      for(const q of [1,-1]){pipe([at(0,1.38-low,q*.19),at(elbow[0],elbow[1],q*elbow[2]),at(hand[0],hand[1],q*hand[2])],.055*k,6)}
    })
    using({kind:5,colour:[.02,.02,.021]},()=>{if(!sit)for(const q of [.11,-.11])box(at(.04,0,q)[0],y,at(.04,0,q)[2],.25*k,.09*k,.13*k,.04*k);if(pose==='glasses')for(const q of [.035,-.035])turned(at(.12,1.58,q),at(.3,1.58,q),[[0,.025*k],[.5,.03*k],[1,.042*k]],6)})
    using({kind:5,colour:skin},()=>ball(at(.02,1.575-low,0),.1*k,8,1.2))
    using({kind:5,colour:cap},()=>turned(at(0,1.62-low,0),at(0,1.74-low,0),[[0,.108*k],[.35,.112*k],[.55,.145*k],[.85,.14*k],[1,.03*k]],9))
  }
  /** The 2 cm gun C/30 or C/38 on its pillar: place, floor, bearing. */
  function gun20([x,y,z],way=0,{shield=false,barrels=1,lift=.09}={}){
    const c=Math.cos(way),s=Math.sin(way),at=(f,h,q)=>[x+f*c-q*s,y+h,z+f*s+q*c],list=barrels===1?[0]:barrels===2?[.13,-.13]:barrels===3?[.2,0,-.2]:[.27,-.27],rows=barrels===4?[0,.32]:[0],up=(f,h)=>h+f*lift
    steel(()=>{
      turned(at(0,0,0),at(0,.95,0),barrels===4?[[0,.55],[.08,.52],[.1,.42],[.5,.36],[1,.3]]:[[0,.3],[.06,.29],[.08,.17],[.6,.115],[.85,.13],[1,.16]],14)
      for(const q of [1,-1])spar(at(0,.9,q*.06),at(0,1.12,q*(barrels===1?.12:.3)),.035,.03,5)
      for(const h of rows)for(const q of list){
        turned(at(-.55,up(-.55,1.12+h),q),at(.32,up(.32,1.12+h),q),[[0,.03],[.04,.06],[.7,.062],[.72,.075],[.95,.07],[1,.035]],9)
        turned(at(.3,up(.3,1.12+h),q),at(1.62,up(1.62,1.12+h),q),[[0,.034],[.2,.028],[.86,.019],[.87,.034],[1,.045]],8)
      }
    })
    using({kind:0,colour:darkTone},()=>{
      for(const h of rows)for(const q of list){const p=at(-.02,1.17+h,q+(barrels===1?0:Math.sign(q)*.02));if(barrels===1)spar(p,[p[0],p[1]+.24,p[2]],.085,.075,8);else spar(p,at(-.02,1.13+h,q+Math.sign(q)*.27),.08,.07,7)}
      // Shoulder rests, sight and hand wheel
      if(barrels<4){for(const q of [1,-1])pipe([at(-.4,1.1,q*.08),at(-.62,1.13,q*.18),at(-.86,1.2,q*.19),at(-.92,1.04,q*.19)],.022,5)}
      else{for(const q of [1,-1])pipe([at(-.2,.72,q*.2),at(-.7,.6,q*.25),at(-.95,.62,q*.2)],.03,5);box(...[at(-.85,.62,0)].flatMap(p=>[p[0],p[1],p[2]]),.35,.05,.4,.08)}
      spar(at(-.12,1.2,barrels===1?.1:0),at(-.12,1.42+(barrels===4?.34:0),barrels===1?.1:0),.014,.014,4)
      const e=at(.05,1.44+(barrels===4?.34:0),barrels===1?.1:0),r=.1;hoop(e,[-s*r,0,c*r],[0,r,0],.009,12,3);hoop(e,[-s*r*.45,0,c*r*.45],[0,r*.45,0],.007,9,3)
    })
    if(shield)steel(()=>{for(const q of [1,-1]){const w=barrels===4?.95:.72,g=barrels===4?.42:.1,a=[at(.42,.66,q*g),at(.22,.7,q*w),at(.1,1.62,q*w*.92),at(.3,1.72,q*g)];face(a,null,[c,0,s])}face([at(.42,.62,.42),at(.42,.62,-.42),at(.44,.95,-.42),at(.44,.95,.42)],null,[c,0,s])},[.15,.158,.163])
  }
  /** The 3.7 cm gun of the later war, on a platform and not turning with the deck guns. */
  function gun37([x,y,z],way=0,shield=true){
    const c=Math.cos(way),s=Math.sin(way),at=(f,h,q)=>[x+f*c-q*s,y+h,z+f*s+q*c]
    steel(()=>{turned(at(0,0,0),at(0,.85,0),[[0,.48],[.08,.46],[.1,.3],[.7,.22],[1,.26]],14);for(const q of [1,-1]){box(...at(0,.78,q*.25),.42,.42,.07,.02);spar(at(0,1.12,q*.12),at(0,1.12,q*.27),.06,.06,8)}
      box(...at(-.3,.98,0),.9,.3,.24,.05);turned(at(.1,1.13,0),at(2.35,1.3,0),[[0,.085],[.18,.08],[.2,.055],[.85,.036],[.86,.06],[1,.075]],10);spar(at(.1,1.03,0),at(.75,1.08,0),.04,.035,6)})
    using({kind:0,colour:darkTone},()=>{box(...at(-.18,1.28,0),.3,.3,.13,.03);for(const q of [.42,-.42]){box(...at(-.55,.5,q),.32,.05,.3,.06);spar(at(-.1,.6,q*.6),at(-.55,.5,q),.03,.03,5);const e=at(-.12,.95,q);hoop(e,[c*.13,0,s*.13],[0,.13,0],.013,12,4)}const e=at(.05,1.6,.34);hoop(e,[-s*.12,0,c*.12],[0,.12,0],.01,12,3);spar(at(-.05,1.2,.34),e,.014,.014,4)})
    if(shield)steel(()=>{for(const q of [1,-1]){face([at(.62,.5,q*.12),at(.38,.55,q*1.02),at(.2,1.72,q*.95),at(.42,1.85,q*.12)],null,[c,0,s]);spar(at(.1,.8,q*.3),at(.4,1,q*.7),.02,.02,4)}},[.15,.158,.163])
  }
  /** The naval guns of 8.8 and 10.5 cm on the deck of a boat, drawn as if they pointed ahead. mount and recoil are left to the caller. long is the reach of the muzzle, up its height over the deck. */
  function deckGun([x,y,z],long,recoil,{up=1.14,big=long>4.4,wet=true}={}){
    const k=big?1.15:1,axis=(f)=>y+up-.05-(long-f)*.018
    steel(()=>{
      turned([x,y-.04,z],[x,y+.72*k,z],[[0,.66*k],[.07,.64*k],[.09,.5*k],[.35,.36*k],[.8,.31*k],[1,.4*k]],18)
      for(let i=0;i<10;i++){const w=i/10*2*Math.PI;spar([x+.57*k*Math.cos(w),y+.02,z+.57*k*Math.sin(w)],[x+.57*k*Math.cos(w),y+.07,z+.57*k*Math.sin(w)],.035,.035,5)}
      // Carriage with its cheeks and the trunnions
      for(const s of [1,-1]){prism([[x+.42*k,z+s*.25*k],[x-.5*k,z+s*.25*k],[x-.5*k,z+s*.33*k],[x+.42*k,z+s*.33*k]],[[x+.16*k,z+s*.23*k],[x-.2*k,z+s*.23*k],[x-.2*k,z+s*.3*k],[x+.16*k,z+s*.3*k]],y+.62*k,axis(0)+.12);turned([x,axis(0),z+s*.2*k],[x,axis(0),z+s*.4*k],[[0,.12],[.7,.12],[1,.05]],10)}
      // Cradle with the recoil cylinders above and below the barrel
      box(x-.05,axis(0)-.21*k,z,1.35*k,.24*k,.3*k,.06);turned([x-.55*k,axis(-.5)+.25*k,z],[x+1.05*k,axis(1)+.25*k,z],[[0,.03],[.04,.085*k],[.93,.085*k],[1,.03]],10);turned([x-.45*k,axis(-.5)-.25*k,z],[x+.8*k,axis(1)-.25*k,z],[[0,.03],[.04,.07*k],[.93,.07*k],[1,.03]],9)
    })
    recoil(()=>steel(()=>{
      const r=big?.0525:.044,a=[x-.85*k,axis(-.85),z],b=[x+long,y+up,z];turned(a,b,[[0,.05],[.01,.16*k],[.1,.17*k],[.11,r*2.7],[.42,r*2.5],[.43,r*2.15],[.93,r*1.55],[.95,r*1.95],[.99,r*1.9],[1,r*1.02]],14)
      box(x-.8*k,axis(-.8)-.15*k,z,.42*k,.32*k,.36*k,.05) // breech
      using({kind:0,colour:brass},()=>spar([x-.82*k,axis(-.8)+.06,z+.18*k],[x-.98*k,axis(-.8)+.12,z+.3*k],.022,.018,6))
      if(wet)using({kind:0,colour:brass},()=>turned([x+long-.01,y+up,z],[x+long+.05,y+up,z],[[0,r*1.9],[.6,r*1.8],[1,.004]],12)) // watertight plug
    }))
    // Seats or shoulder rests, hand wheels and sights on both sides
    using({kind:0,colour:darkTone},()=>{for(const s of [1,-1]){
      const w=[x-.12*k,y+.92*k,z+s*.52*k];hoop(w,[.17,0,0],[0,.17,0],.016,14,4);for(const q of [0,1,2]){const e=q/3*Math.PI;spar([w[0]-.16*Math.cos(e),w[1]-.16*Math.sin(e),w[2]],[w[0]+.16*Math.cos(e),w[1]+.16*Math.sin(e),w[2]],.01,.01,3)}spar([w[0],w[1],z+s*.3*k],w,.026,.026,5)
      pipe([[x-.3*k,axis(0)-.05,z+s*.34*k],[x-.72*k,axis(0)-.02,z+s*.5*k],[x-.98*k,axis(0)+.05,z+s*.52*k],[x-1.02*k,axis(0)-.2,z+s*.5*k]],.028,6)
      turned([x-.32*k,axis(0)+.2*k,z+s*.4*k],[x+.18*k,axis(0)+.22*k,z+s*.4*k],[[0,.035],[.2,.045],[.8,.04],[1,.05]],8);spar([x-.05,axis(0),z+s*.33*k],[x-.05,axis(0)+.2*k,z+s*.4*k],.025,.02,5)
      box(x+.12*k,y+.05,z+s*.62*k,.5*k,.04,.3*k,.05)
    }})
  }
  /** A skin given by a place for u and v from 0 to 1. Outward lies on the right of u when v runs down the starboard side; tone paints each point. */
  function sheet(nu,nv,place,tone){
    const e=.002,first=[]
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,a=place(Math.min(1,u+e),v),b=place(Math.max(0,u-e),v),p=place(u,Math.min(1,v+e)),q=place(u,Math.max(0,v-e)),s=a.map((w,k)=>w-b[k]),t=p.map((w,k)=>w-q[k])
      const m=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...m)||1,o=place(u,v);if(tone)kit.tint(tone(o,u));first.push(vertex(o,m.map(w=>w/l),[o[0],o[1]]))
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;index.push(first[a],first[b],first[a+1],first[a+1],first[b],first[b+1])}
  }
  /** Flags that the sheet of src/seaView.js does not have, painted as faces: hoist at the top of the staff, height. They stream aft. */
  function banner(name,[x,y,z],h){
    const w=h*1.6,at=(u,v,e=0)=>[x-u*w,y-v*h-.1*h*u*Math.sin(u*2.4),z-.1*w*u-.045*w*Math.sin(u*8)+e],red=[.42,.02,.025],white=[.62,.6,.55],blue=[.03,.055,.2],gold=[.6,.4,.05],black=[.012,.012,.013]
    const patch=(colour,u0,u1,v0,v1,e=0)=>using({kind:5,colour},()=>{const n=Math.max(1,Math.round((u1-u0)*10));for(const s of e?[1,-1]:[0])for(let i=0;i<n;i++){const a=mix(u0,u1,i/n),b=mix(u0,u1,(i+1)/n);face([at(a,v0,s*e),at(b,v0,s*e),at(b,v1,s*e),at(a,v1,s*e)],null,[0,0,s||1])}})
    const shape=(colour,list,e)=>using({kind:5,colour},()=>{for(const s of [1,-1])for(let i=1;i<list.length-1;i++)face([list[0],list[i],list[i+1]].map(([u,v])=>at(u,v,s*e)),null,[0,0,s])})
    const star=(u,v,r,colour,e)=>{for(let k=0;k<5;k++){const p=(a,q)=>[u+q*Math.sin(a)*h/w,v-q*Math.cos(a)],a=k*2*Math.PI/5;shape(colour,[p(a,r),p(a+Math.PI/5,r*.4),[u,v],p(a-Math.PI/5,r*.4)],e)}}
    const pale=[.04,.13,.38],yellow=[.62,.45,.03],trade={reich:[0,black,white,red],germanTrade:[0,black,red,gold],netherlands:[0,red,white,pale],france:[1,pale,white,red],italy:[1,[.02,.25,.08],white,red],estonia:[0,[.02,.2,.5],black,white],luxembourg:[0,red,white,[.08,.4,.6]]},crosses={denmark:[red,white],norway:[red,white,blue],sweden:[pale,yellow],finland:[white,pale]}
    const stripes=()=>{for(let k=0;k<13;k++)patch(k%2?white:red,0,1,k/13,(k+1)/13)}
    if(centralFlag(name,{patch,shape,star,red,white,blue,gold,black}))return
    if(name==='poland'){patch(white,0,1,0,.5);patch(red,0,1,.5,1);shape(red,[[.4,.08],[.6,.08],[.6,.3],[.5,.42],[.4,.3]],.012);shape(white,[[.43,.14],[.57,.14],[.54,.3],[.5,.36],[.46,.3]],.02)}
    else if(name==='soviet'){patch(white,0,1,0,.8);patch([.12,.3,.5],0,1,.8,1);star(.26,.42,.27,red,.012);const c=[.72,.4];for(let k=0;k<9;k++){const p=(a,r)=>[c[0]+r*Math.cos(a)*h/w,c[1]+r*Math.sin(a)],a=-1.4+k*.4,b=a+.4;shape(red,[p(a,.2),p(b,.2),p(b,.15),p(a,.15)],.012)}shape(red,[[.62,.62],[.65,.65],[.78,.33],[.75,.3]],.014);shape(red,[[.7,.3],[.8,.24],[.83,.34],[.73,.4]],.016)}
    else if(name==='ussr'){patch(red,0,1,0,1);star(.2,.13,.06,gold,.012);const c=[.2,.33];for(let k=0;k<9;k++){const p=(a,r)=>[c[0]+r*Math.cos(a)*h/w,c[1]+r*Math.sin(a)],a=-1.4+k*.4,b=a+.4;shape(gold,[p(a,.12),p(b,.12),p(b,.09),p(a,.09)],.012)}shape(gold,[[.14,.45],[.16,.47],[.24,.28],[.22,.26]],.014);shape(gold,[[.18,.26],[.25,.22],[.27,.28],[.2,.32]],.016)}
    else if(name==='russia'){patch(white,0,1,0,1/3);patch([.02,.07,.32],0,1,1/3,2/3);patch(red,0,1,2/3,1)}
    else if(name==='germany'){patch(black,0,1,0,1/3);patch(red,0,1,1/3,2/3);patch(gold,0,.84,2/3,1);patch(gold,.84,1,2/3,1);shape(gold,[[.34,.2],[.56,.2],[.56,.56],[.45,.78],[.34,.56]],.012);shape(black,[[.45,.28],[.53,.36],[.49,.6],[.45,.68],[.41,.6],[.37,.36]],.02)}
    else if(name==='union1775'){stripes();patch(blue,0,.42,0,.54,.012);patch(white,0,.42,.21,.33,.018);patch(white,.17,.25,0,.54,.018);patch(red,0,.42,.24,.3,.024);patch(red,.19,.23,0,.54,.024)}
    // Flags of merchant ships
    else if(trade[name]){const [upright,...tones]=trade[name];tones.forEach((tone,i)=>{const a=i/tones.length,b=(i+1)/tones.length;upright?patch(tone,a,b,0,1):patch(tone,0,1,a,b)})}
    else if(crosses[name]){const [field,edge,inner]=crosses[name];patch(field,0,1,0,1);patch(edge,.28,.42,0,1,.01);patch(edge,0,1,.39,.61,.01);if(inner){patch(inner,.315,.385,0,1,.016);patch(inner,0,1,.445,.555,.016)}}
    else if(name==='redEnsign'){patch(red,0,1,0,1);patch(blue,0,.5,0,.5,.01);for(const a of [[0,0,.5,.5],[0,.5,.5,0]])shape(white,[[a[0],Math.max(0,a[1]-.05)],[a[0]+.04,a[1]],[a[2],Math.min(.5,a[3]+.05)],[a[2]-.04,a[3]]],.014);patch(white,.2,.3,0,.5,.018);patch(white,0,.5,.17,.33,.018);patch(red,.22,.28,0,.5,.024);patch(red,0,.5,.2,.3,.024)}
    else if(name==='japan'){patch(white,0,1,0,1);shape(red,Array.from({length:20},(_,i)=>[.5+.3*Math.cos(i*Math.PI/10)*h/w,.5+.3*Math.sin(i*Math.PI/10)]),.012)}
    else if(name==='liberia'){for(let k=0;k<11;k++)patch(k%2?white:red,0,1,k/11,(k+1)/11);patch(blue,0,.29,0,5/11,.012);star(.145,.23,.15,white,.02)}
    // Ensigns of the navies of China and, since 2022, of India
    else if(name==='china'){patch(red,0,1,0,1);for(let k=0;k<5;k++)patch(k%2?white:pale,0,1,.6+k*.08,.68+k*.08,.01);star(.2,.27,.17,yellow,.014);for(const x of [.42,.62])patch(yellow,x,x+.13,.2,.34,.014)}
    else if(name==='india'){patch(white,0,1,0,1);patch([.7,.2,.02],0,.5,0,.167,.01);patch([.02,.2,.05],0,.5,.333,.5,.01);shape(blue,Array.from({length:12},(_,i)=>[.25+.07*Math.cos(i*Math.PI/6)*h/w,.25+.07*Math.sin(i*Math.PI/6)]),.014);const ring=r=>Array.from({length:8},(_,i)=>[.75+r*Math.cos((i+.5)*Math.PI/4)*h/w,.68+r*Math.sin((i+.5)*Math.PI/4)]);shape(gold,ring(.27),.012);shape([.02,.05,.25],ring(.235),.018);shape(gold,ring(.1),.024)}
    else if(name==='panama'){patch(white,0,1,0,1);patch(red,.5,1,0,.5,.01);patch(blue,0,.5,.5,1,.01);star(.25,.25,.15,blue,.014);star(.75,.75,.15,red,.014)}
    else if(name==='bahamas'){patch([.02,.3,.36],0,1,0,1/3);patch(yellow,0,1,1/3,2/3);patch([.02,.3,.36],0,1,2/3,1);shape(black,[[0,0],[.45,.5],[0,1]],.012)}
    else if(name==='singapore'){patch(red,0,1,0,.5);patch(white,0,1,.5,1);shape(white,Array.from({length:16},(_,i)=>[.16+.16*Math.cos(i*Math.PI/8)*h/w,.25+.16*Math.sin(i*Math.PI/8)]),.012);shape(red,Array.from({length:16},(_,i)=>[.2+.15*Math.cos(i*Math.PI/8)*h/w,.25+.15*Math.sin(i*Math.PI/8)]),.016)}
    else{stripes();patch(blue,0,.42,0,.54,.012);for(let j=0;j<5;j++)for(let i=0;i<6;i++)star(.035+i*.07,.055+j*.108,.03,white,.02)}
  }
  return namedAll({flag:'banner',rail:'railing',ladder:'ladder',bollard:'bollards chock',hatch:'hatch lid',anchor:'anchor',buoy:'buoy',crew:'man'},{sheet,banner,steel,turned,ball,pipe,hoop,swept,railing,ladder,bollards,chock,hatch,lid,anchor,buoy,man,
    gun20:named('gun',gun20,()=>({cm:2})),gun37:named('gun',gun37,()=>({cm:3.7})),deckGun:named('gun',deckGun,()=>({cm:9}))})
}
