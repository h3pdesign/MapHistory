import * as T from 'three'

// Aircraft of the carrier battles for the yard of steelShip.js. The nose points to +x, starboard is +z, the wheels or floats stand at y 0.
// They are drawn a little larger than life, so that they can be seen beside the ships.
export const enlarged=1.4
// body: [metres behind the nose, half width, half height, height of the middle]. wing: [behind the nose, chord at the root, chord at the tip, span, height, dihedral in metres at the tip]. tail and fin likewise.
const usa42={top:[.12,.17,.22],under:[.42,.45,.45],mark:'star'},usa44={top:[.03,.06,.13],side:[.1,.17,.25],under:[.62,.64,.62],mark:'bar'},japan42={top:[.36,.37,.31],under:[.36,.37,.31],mark:'sun'},green={top:[.045,.095,.06],under:[.36,.37,.33],mark:'sun'}
const planes={
  sbd:{L:10.1,look:usa42,body:[[0,.2,.2,2],[.25,.66,.66,2],[1.3,.7,.72,2],[2.6,.62,.86,2.05],[5.2,.5,.8,2.1],[8,.26,.45,2.15],[10.1,.05,.2,2.2]],wing:[2.6,2.9,1.2,12.7,1.45,.75],tail:[8.4,1.5,.8,4.6,2.3],fin:[8.1,2,1,3.9],glass:[2.7,6.4,.42,3.35],bomb:[3.3,1.05,.2,1.6]},
  tbd:{L:10.7,look:usa42,body:[[0,.2,.2,2.2],[.25,.68,.68,2.2],[1.4,.72,.75,2.2],[3,.66,1,2.2],[6,.55,.9,2.25],[8.8,.26,.42,2.3],[10.7,.05,.2,2.4]],wing:[2.7,3.4,1.7,15.2,1.7,.6],tail:[8.9,1.7,1,5.6,2.5],fin:[8.7,2,1.2,4.2],glass:[2.6,7,.45,3.6],torpedo:[2.8,1.1]},
  f4f:{L:8.8,look:usa42,body:[[0,.2,.2,1.9],[.2,.66,.66,1.9],[1.2,.74,.78,1.9],[3,.66,1,1.95],[5.6,.4,.7,2.05],[8.8,.05,.2,2.15]],wing:[1.9,2.5,1.6,11.6,1.9,.35],tail:[7.3,1.4,.8,4.2,2.3],fin:[7.1,1.7,.8,3.5],glass:[2.7,4.4,.38,3.2]},
  f6f:{L:10.2,look:usa44,body:[[0,.25,.25,2.1],[.25,.76,.78,2.1],[1.4,.84,.9,2.1],[3.4,.74,1.15,2.15],[6.4,.45,.8,2.25],[10.2,.05,.2,2.35]],wing:[2.3,3,1.7,13.1,1.4,.75],tail:[8.4,1.7,1,5.2,2.5],fin:[8.2,2,1,4],glass:[3.1,5,.4,3.65]},
  tbf:{L:12.2,look:usa44,body:[[0,.25,.25,2.5],[.3,.78,.8,2.5],[1.6,.84,.95,2.5],[4,.8,1.4,2.45],[7,.6,1.25,2.55],[9.4,.28,.6,2.8],[12.2,.05,.2,2.9]],wing:[2.9,3.6,1.8,16.5,2.2,.9],tail:[10,1.9,1.1,6.3,3],fin:[9.8,2.3,1.2,5],glass:[3,7.6,.5,4.3]},
  sb2c:{L:11.2,look:usa44,body:[[0,.25,.25,2.2],[.3,.74,.74,2.2],[1.6,.78,.85,2.2],[3.4,.72,1.15,2.2],[6.4,.58,1.05,2.3],[9,.3,.6,2.5],[11.2,.05,.2,2.6]],wing:[2.7,3.4,1.6,15.2,1.6,.7],tail:[9.2,1.9,1.1,5.6,2.7],fin:[8.8,2.4,1.2,4.7],glass:[3.2,7.2,.44,3.8],bomb:[3.5,1.1,.2,1.6]},
  zero:{L:9.1,look:japan42,cowl:[.02,.022,.025],body:[[0,.18,.18,1.9],[.2,.55,.55,1.9],[1.2,.6,.62,1.9],[2.8,.56,.8,1.9],[5.4,.36,.6,1.95],[9.1,.04,.14,2.05]],wing:[1.9,2.5,1.3,12,1.55,.65],tail:[7.3,1.4,.8,4.4,2.15],fin:[7.1,1.7,.8,3.4],glass:[2.4,4.9,.36,3.05]},
  zero44:{L:9.1,look:green,cowl:[.02,.022,.025],body:[[0,.18,.18,1.9],[.2,.55,.55,1.9],[1.2,.6,.62,1.9],[2.8,.56,.8,1.9],[5.4,.36,.6,1.95],[9.1,.04,.14,2.05]],wing:[1.9,2.5,1.3,11,1.55,.6],tail:[7.3,1.4,.8,4.4,2.15],fin:[7.1,1.7,.8,3.4],glass:[2.4,4.9,.36,3.05],bomb:[2.6,1.05,.2,1.5]},
  val:{L:10.2,look:japan42,cowl:[.02,.022,.025],spats:1,body:[[0,.18,.18,2.2],[.2,.64,.64,2.2],[1.3,.68,.7,2.2],[3,.6,.88,2.2],[6,.42,.66,2.3],[10.2,.05,.16,2.45]],wing:[2.5,3,1.3,14.4,1.75,.7],tail:[8.3,1.6,.8,4.8,2.5],fin:[7.7,2.3,1,4],glass:[2.8,6.6,.4,3.45],bomb:[3.2,1.3,.18,1.4]},
  kate:{L:10.3,look:green,cowl:[.02,.022,.025],body:[[0,.18,.18,2.2],[.2,.6,.6,2.2],[1.3,.64,.68,2.2],[3,.6,.9,2.2],[6.4,.44,.7,2.3],[10.3,.05,.16,2.4]],wing:[2.3,3.2,1.5,15.5,1.75,.75],tail:[8.5,1.6,.9,5.6,2.45],fin:[8.2,2,1,3.9],glass:[2.6,7,.42,3.5],torpedo:[2.6,1.15]},
  judy:{L:10.2,look:green,body:[[0,.12,.12,2],[.4,.48,.55,2],[1.8,.55,.68,2],[3.4,.52,.85,2.05],[6.4,.4,.65,2.15],[10.2,.05,.16,2.3]],wing:[2.7,2.7,1.2,11.5,1.55,.6],tail:[8.5,1.5,.8,4.3,2.35],fin:[8.2,1.9,.9,3.7],glass:[3,6.6,.38,3.3],bomb:[3.3,1.05,.2,1.6]},
  b26:{L:17.8,look:{top:[.12,.14,.09],under:[.42,.43,.42],mark:'star'},pods:3,body:[[0,.3,.3,2.4],[.5,.75,.8,2.4],[2.5,1,1.1,2.5],[7,1.05,1.15,2.5],[11.5,.8,.95,2.6],[15.5,.45,.6,2.75],[17.8,.1,.25,2.8]],wing:[5.4,3.7,1.8,19.8,3,.2],tail:[14.8,2,1.1,7.6,3],fin:[14.2,2.8,1.4,6],glass:[3,5,.7,4.1],torpedo:[4.5,.9]},
  swordfish:{L:11,look:{top:[.14,.17,.17],side:[.37,.4,.4],under:[.4,.43,.43],mark:'roundel'},cowl:[.09,.095,.095],gear:1,body:[[0,.16,.16,2.15],[.14,.6,.6,2.15],[.85,.66,.66,2.15],[1.36,.48,.62,2.12],[2.6,.5,.78,2.1],[5.8,.48,.72,2.12],[8.6,.24,.42,2.2],[11,.05,.18,2.3]],wing:[2.35,1.9,1.75,13,1.4,.3],upper:[2,1.95,1.75,13.9,3.5,.3],tail:[9,1.5,1,4.6,2.4],fin:[8.7,2.1,1.1,3.95],cockpits:[[3.95,.5],[5.1,.42],[6.1,.42]]},
  seafox:{L:10.8,look:{top:[.3,.31,.3],under:[.42,.43,.42],mark:'roundel'},floats:1,body:[[0,.15,.15,3.2],[.4,.45,.5,3.2],[2,.5,.7,3.2],[4,.5,.75,3.2],[7,.32,.5,3.25],[10.8,.05,.16,3.4]],wing:[2,1.9,1.7,12.2,2.8,.25],upper:[1.5,1.9,1.7,12.2,4.9,.25],tail:[9,1.5,1,4,3.5],fin:[8.9,1.8,1,4.9],glass:[4.4,6,.4,4.2]},
  kingfisher:{L:10.2,look:usa44,float:1,body:[[0,.2,.2,3.2],[.2,.56,.56,3.2],[1.1,.6,.62,3.2],[2.6,.52,.78,3.2],[6,.38,.62,3.25],[10.2,.05,.2,3.45]],wing:[2.3,2.5,2,10.9,2.75,.35],tail:[8.3,1.6,1.1,4,3.45],fin:[8,2,1.1,5],glass:[2.5,6.6,.4,4.45]},
  jake:{L:11.3,look:green,floats:1,body:[[0,.2,.2,3.1],[.3,.66,.66,3.1],[1.5,.7,.72,3.1],[3,.55,.78,3.15],[6.5,.4,.62,3.2],[11,.05,.2,3.4]],wing:[2.5,2.5,1.9,14.5,2.75,.35],tail:[9,1.6,1.1,4.6,3.6],fin:[8.7,2,1.2,4.9],glass:[2.8,6.4,.42,4.35]},
  ar196:{L:11,look:{top:[.13,.16,.13],side:[.16,.2,.2],under:[.36,.42,.45],mark:'cross'},prop:1.16,sign:.68,
    // Measures of the fine model in navalPlaneForms.js: blunt cowling, floats that reach ahead of the propeller, slanting legs
    floats:[[.05,.04,.06,.49],[.2,.17,.17,.47],[.5,.3,.26,.45],[1.8,.45,.42,.46],[4,.45,.46,.63],[4.06,.42,.37,.72],[6.2,.23,.28,1],[7.1,.07,.19,1.15],[7.65,.03,.24,1.2]],
    legs:[[[2.9,2.35,.5],[2.9,.93,1.28],.27],[[3.75,2.4,1.45],[2.98,.98,1.4],.15],[[3.8,2.4,1.45],[4.9,1.12,1.4],.15],[[5.05,2.36,.52],[5.02,1.13,1.3],.18]],
    body:[[1,.05,.05,2.8],[1.16,.2,.2,2.8],[1.32,.5,.5,2.8],[1.5,.64,.64,2.8],[2.25,.65,.65,2.8],[2.32,.56,.61,2.77],[3.5,.55,.62,2.77],[5.75,.55,.6,2.78],[7.2,.455,.53,2.9],[8.9,.31,.42,2.89],[10.1,.11,.23,2.97],[10.4,.03,.12,3]],
    wing:[3.1,2.7,1.75,12.4,2.42,.48],tail:[9.35,1.6,1,4.66,3.07],fin:[8.85,1.8,.85,5],glass:[3.1,6.4,.38,3.85]},
  seagull:{L:9.58,look:usa42,float:1,body:[[.8,.52,.52,3],[2,.56,.65,3],[5,.4,.5,3],[9.58,.04,.12,3.2]],wing:[2.6,1.8,1.65,9.4,2.52,.1],upper:[2,2,1.8,10.97,4.35,.1],tail:[7.6,1.6,.95,4,3.25],fin:[7.5,2,.8,4.8],glass:[2.9,5.3,.33,4]},
  aeromarine:{L:9.27,look:usa42,body:[[0,.32,.38,1.6],[2,.42,.55,1.6],[5,.35,.4,1.6],[9.27,.05,.09,1.7]],wing:[2,1.7,1.7,11.3,1.1,.2],upper:[1.7,1.7,1.7,14.33,2.85,.2],tail:[7.8,1.35,.95,4,1.75],fin:[7.9,1.3,.85,3.1]},
  bomb:{L:2,arm:1},torpedo:{L:5.5,arm:1}
}
// Low-detail forms for the Akitsushima's flying boat Kawanishi H8K and a biplane for the Wakamiya
Object.assign(planes,{emily:{L:28.13,look:green,pods:[[4.9,4.6,2.6],[9.6,4.8,2.7]],body:[[0,.15,.5,2.3],[1.4,1,1.5,2.3],[5.5,1.5,2.3,2.6],[12.6,1.4,2.15,2.8],[18,.85,1.35,3.5],[25,.35,.65,4.4],[28,.06,.25,4.7]],wing:[7.6,4.6,1.9,38,5,.5],tail:[24,2.8,1.7,12,5.8],fin:[23,4.2,2.2,8.8],glass:[3.2,6.4,.9,5]},
    farman:{L:10.14,look:{top:[.42,.38,.27],under:[.42,.38,.27],mark:'sun'},floats:1,body:[[0,.1,.1,3.1],[.6,.35,.45,3.1],[3,.4,.5,3.1],[4,.2,.25,3.2],[10.14,.04,.06,3.8]],wing:[2,1.6,1.6,11.1,2.8,.05],upper:[2,1.6,1.6,15.5,4.6,.05],tail:[8.52,1.57,1.29,4.1,3.8],fin:[9.21,.93,.69,4.8]}})
// American types in British service
for(const [name,from] of [['martlet','f4f'],['hellcat','f6f'],['avenger','tbf']])planes[name]={...planes[from],look:{top:[.09,.12,.12],side:[.17,.21,.22],under:[.4,.43,.43],mark:'roundel'}}
export const aircraftTypes=Object.keys(planes).filter(id=>!planes[id].arm)
export const isPlane=kind=>kind in planes
export const planeLength=kind=>planes[kind].L*enlarged

/** One aircraft: detail 0 is a shape for the distance. */
export function buildPlane(name,detail){
  const c=planes[name],pos=[],nor=[],col=[],index=[],n=[6,10,16][Math.min(detail,2)]
  const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
  const nose=c.L*.42,put=(p,m,k)=>{pos.push((nose-p[0])*enlarged,p[1]*enlarged,p[2]*enlarged);nor.push(...m);col.push(...k);return pos.length/3-1}
  // Points are [metres behind the nose, height, starboard]. The side that faces away from `inner` is the outside.
  function face(points,colour,inner){
    const m=unit(cross(sub(points[1],points[0]),sub(points.at(-1),points[0]))),real=[-m[0],m[1],m[2]],mid=points[0].map((_,i)=>points.reduce((s,p)=>s+p[i],0)/points.length)
    let out=[-real[0],-real[1],-real[2]].map(v=>-v)
    const away=sub(mid,inner);if(out[0]*-away[0]+out[1]*away[1]+out[2]*away[2]<0)out=out.map(v=>-v)
    const k=points.map(p=>put(p,out,colour));for(let i=1;i<k.length-1;i++)index.push(k[0],k[i],k[i+1])
  }
  // A body of rings with rounded shading
  function round(rings,shadeOf,z=0){
    const at=rings.map(([x,a,b,y])=>Array.from({length:n},(_,i)=>{const q=i/n*2*Math.PI,s=Math.sin(q),d=Math.cos(q);return put([x,y+b*s,z+a*d],unit([0,s/Math.max(b,.05),d/Math.max(a,.05)]),shadeOf(x,s))}))
    for(let r=0;r<at.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n;index.push(at[r][i],at[r][j],at[r+1][j],at[r][i],at[r+1][j],at[r+1][i])}
  }
  if(c.arm){
    const r=name==='bomb'?.24:.28
    round([[0,.02,.02,0],[c.L*.12,r,r,0],[c.L*.7,r,r,0],[c.L,.05,.05,0]],()=>[.12,.13,.12])
    for(const a of [0,1])face([[c.L*.8,a?-r:0,a?0:-r],[c.L,a?-r:0,a?0:-r],[c.L,a?r:0,a?0:r],[c.L*.8,a?r:0,a?0:r]],[.1,.1,.1],[c.L,-9*(1-a),-9*a])
    return made()
  }
  const {top,under,side=top,mark}=c.look,skin=s=>s>.45?top:s<-.45?under:side
  round(c.body,(x,s)=>c.cowl&&x<1.35?c.cowl:skin(s))
  function slab([x,root,tip,span,y,up=0],colours=[top,under]){
    for(const s of [1,-1]){
      const cut=(k,chord,thick)=>{const z=s*span/2*k,h=y+up*Math.max(0,(k-.25)/.75),front=x+(root-chord)*.35;return [[front,h,z],[front+chord*.3,h+thick,z],[front+chord,h,z],[front+chord*.3,h-thick*.6,z]]}
      const list=[cut(0,root,root*.075),cut(.3,root*.94,root*.07),cut(.92,tip+(root-tip)*.1,tip*.06),cut(1,tip*.55,.03)]
      for(let k=0;k<3;k++){const a=list[k],b=list[k+1],mid=[a[1][0],(a[0][1]+b[0][1])/2,(a[0][2]+b[0][2])/2]
        face([a[0],b[0],b[1],a[1]],colours[0],mid);face([a[1],b[1],b[2],a[2]],colours[0],mid);face([a[0],b[0],b[3],a[3]],colours[1],mid);face([a[3],b[3],b[2],a[2]],colours[1],mid)}
    }
  }
  slab(c.wing);slab([...c.tail]);if(c.upper)slab(c.upper)
  // The fin
  {const [x,low,high,y]=c.fin,base=c.tail[4];for(const s of [1,-1])face([[x,base,0],[x+low*.55,y,0],[x+low*.55+high,y,0],[x+low+.35,base+.3,0],[x+low+.2,base-.1,0]],side,[x,base,-s*9])}
  // Canopy
  if(c.glass){const [a,b,w,y]=c.glass,low=y-.62;round([[a,.05,.05,low+.1],[a+.6,w,y-low,low],[b-.8,w,(y-low)*.95,low],[b,.06,.08,low]],(x,s)=>s>.2?[.05,.075,.085]:side)}
  // Propeller
  if(detail)for(let k=0;k<3;k++){const q=k/3*2*Math.PI+.4,r=1.55,y=c.body[0][3],a=c.prop??-.12,d=[Math.sin(q),Math.cos(q)],e=[Math.cos(q)*.11,-Math.sin(q)*.11];face([[a,y+e[0],e[1]],[a,y+d[0]*r+e[0],d[1]*r+e[1]],[a,y+d[0]*r-e[0],d[1]*r-e[1]],[a,y-e[0],-e[1]]],[.03,.03,.03],[9+a,y,0])}
  // Engines on the wings
  if(c.pods)for(const s of [1,-1])for(const [z,x=0,y=0] of typeof c.pods==='number'?[[c.pods]]:c.pods)round([[3.1,.1,.1,2.9],[3.3,.75,.75,2.9],[4.8,.8,.8,2.9],[7.6,.6,.65,2.95],[10,.08,.1,3]].map(([a,b,h,at])=>[a+x,b,h,at+y]),skin,s*z)
  // Undercarriage that stays out, floats and struts
  const box=(x,y,z,l,h,w,k)=>{const at=(i,j,m)=>[x+l/2*i,y+h/2*j,z+w/2*m],mid=[x,y,z];for(const s of [1,-1]){face([at(s,-1,-1),at(s,1,-1),at(s,1,1),at(s,-1,1)],k,mid);face([at(-1,s,-1),at(1,s,-1),at(1,s,1),at(-1,s,1)],k,mid);face([at(-1,-1,s),at(1,-1,s),at(1,1,s),at(-1,1,s)],k,mid)}}
  if(c.spats)for(const s of [1,-1]){box(3.1,1.15,s*1.9,.9,1.4,.3,under);round([[2.4,.05,.1,.5],[2.9,.24,.42,.5],[3.6,.2,.36,.55],[4.4,.04,.1,.7]],()=>under,s*1.9)}
  // A leg between two points [behind the nose, height, off the middle], flat like a wing
  const leg=([x,y,z],[x2,y2,z2],l,s)=>{const w=l*.18,a=[[-l/2,0],[0,w],[l/2,0],[0,-w]].map(([p,q])=>[[x+p,y,s*(z+q)],[x2+p,y2,s*(z2+q)]]),mid=[(x+x2)/2,(y+y2)/2,s*(z+z2)/2];a.forEach(([p,q],i)=>{const [p2,q2]=a[(i+1)%4];face([p,p2,q2,q],side,mid)})}
  if(c.legs)for(const s of [1,-1]){round(c.floats,q=>q>.3?side:under,s*1.4);for(const [a,b,l] of c.legs)leg(a,b,l,s)}
  else if(c.floats)for(const s of [1,-1]){round([[.6,.05,.1,.95],[1.4,.42,.45,.6],[4,.45,.5,.55],[7.8,.08,.14,.9]],()=>[.4,.41,.4],s*1.4);for(const x of [2.4,4.2])box(x,1.8,s*1.1,.16,1.9,.12,under);if(c.upper)for(const x of [2.1,3.1])box(x+.1,3.9,s*4.4,.1,2.1,.08,under)}
  // One large float below the body and a small one under each wing
  if(c.float){round([[-.3,.05,.12,.95],[.9,.5,.5,.62],[4.2,.52,.55,.55],[8.6,.08,.14,.95]],()=>under);for(const x of [2.2,4.4])box(x,1.8,0,.7,1.7,.14,under);for(const s of [1,-1]){round([[2.4,.04,.08,1.35],[2.9,.2,.24,1.3],[4,.18,.22,1.3],[4.9,.04,.08,1.4]],()=>under,s*4.1);box(3.4,2.1,s*4.1,.5,1.5,.08,under)}}
  // Marks on wings and sides, two centimetres above the skin
  let slope=0
  const disc=(x,y,z,r,flat,s,colour,lift,many=14)=>face(Array.from({length:many},(_,i)=>{const q=i/many*2*Math.PI;return flat?[x+r*Math.cos(q),y+s*lift+slope*r*Math.sin(q),z+r*Math.sin(q)]:[x+r*Math.cos(q),y+r*Math.sin(q),z+s*lift]}),colour,flat?[x,y-s*9,z]:[x,y,z-s*9])
  // A biplane on fixed wheels: legs, struts between the wings, open cockpits with the heads of the crew
  if(c.gear){
    const rubber=[.03,.03,.03],[,,,,low]=c.wing,[,,,,high]=c.upper
    for(const s of [1,-1]){
      for(const side of [1,-1])disc(2.5,.46,s*1.35,.46,false,side,rubber,.12)
      box(2.5,.46,s*1.35,.62,.62,.2,rubber);box(2.5,1.05,s*1.2,.2,1.1,.1,under);box(3.3,1.02,s*.85,.12,.9,.08,under)
      for(const [z,up] of [[2.7,.08],[5.7,.26]])for(const x of [2.55,3.55])box(x,(low+high)/2+up,s*z,.13,high-low,.06,side)
      for(const x of [2.3,3.3])box(x,3.15,s*.55,.1,.75,.06,side)
    }
  }
  for(const [x,r] of c.cockpits||[]){
    disc(x,2.86,0,r,true,1,[.03,.03,.03],.03)
    face([[x-r-.1,2.8,-.32],[x-r+.08,3.2,-.26],[x-r+.08,3.2,.26],[x-r-.1,2.8,.32]],[.2,.24,.25],[9,0,0])
    round([[x-.02,.02,.02,3.08],[x+.05,.14,.15,3.08],[x+.2,.14,.15,3.08],[x+.28,.02,.02,3.08]],()=>[.1,.055,.03])
  }
  const star=(x,y,z,r,flat,s,lift)=>{const p=Array.from({length:10},(_,i)=>{const q=i/10*2*Math.PI,k=i%2?r*.4:r;return flat?[x-k*Math.cos(q),y+s*lift+slope*k*Math.sin(q),z+k*Math.sin(q)]:[x+k*Math.sin(q),y+k*Math.cos(q),z+s*lift]}),mid=flat?[x,y+s*lift,z]:[x,y,z+s*lift];for(let i=0;i<10;i++)face([mid,p[i],p[(i+1)%10]],[.8,.8,.78],flat?[x,y-s*9,z]:[x,y,z-s*9])}
  const bar=(x,y,z,r,flat,s,lift)=>{const at=(i,j)=>flat?[x+j*r*.3,y+s*lift+slope*i*r*1.9,z+i*r*1.9]:[x+i*r*1.9,y+j*r*.3,z+s*lift];face([at(-1,-1),at(1,-1),at(1,1),at(-1,1)],[.8,.8,.78],flat?[x,y-s*9,z]:[x,y,z-s*9])}
  const blue=[.02,.035,.1],red=[.5,.03,.025]
  const sign=(x,y,z,r,flat,s,lift)=>{
    if(mark==='sun')return disc(x,y,z,r,flat,s,red,lift)
    if(mark==='cross'){for(const [k,colour] of [[1,[.8,.8,.78]],[.72,[.02,.02,.02]]])for(const turned of [0,1]){const a=turned?r*k:r*.36*k,b=turned?r*.36*k:r*k,q=lift+(k<1?.02:0),at=(i,j)=>flat?[x+i*a,y+s*q+slope*j*b,z+j*b]:[x+i*a,y+j*b,z+s*q];face([at(-1,-1),at(1,-1),at(1,1),at(-1,1)],colour,flat?[x,y-s*9,z]:[x,y,z-s*9])}return}
    if(mark==='roundel'){disc(x,y,z,r,flat,s,blue,lift);disc(x,y,z,r*.42,flat,s,red,lift+.02);return}
    if(mark==='bar')bar(x,y,z,r,flat,s,lift-.01)
    disc(x,y,z,r,flat,s,blue,lift);star(x,y,z,r*.95,flat,s,lift+.02)
  }
  for(const w of [c.upper||c.wing,c.wing].slice(0,c.upper?2:1)){const [x,root,tip,span,y,up]=w;for(const s of [1,-1])for(const over of [1,-1]){
    if(c.upper&&(over>0)!==(w===c.upper))continue
    if(mark==='bar'&&s*over>0)continue
    const k=.7;slope=s*up/.75/(span/2);sign(x+root*.42,y+up*(k-.25)/.75,s*span/2*k,c.sign||Math.min(root,tip+1)*.36,true,over,over>0?root*.078:root*.05)
  }}
  {const x=c.L*.66,at=c.body.findIndex(r=>r[0]>x),a=c.body[at-1],b=c.body[at],k=(x-a[0])/(b[0]-a[0]),w=a[1]+(b[1]-a[1])*k,y=a[3]+(b[3]-a[3])*k,r=(a[2]+(b[2]-a[2])*k)*.72;for(const s of [1,-1])sign(x,y,0,r,false,s,w+.06)}
  return made()
  function made(){
    // Wind every triangle to match its normals.
    for(let i=0;i<index.length;i+=3){
      const p=k=>pos.slice(3*index[i+k],3*index[i+k]+3),f=cross(sub(p(1),p(0)),sub(p(2),p(0)));let same=0
      for(let k=0;k<3;k++)for(let j=0;j<3;j++)same+=f[j]*nor[3*index[i+k]+j]
      if(same<0)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
    }
    const many=pos.length/3,mesh=new T.BufferGeometry(),turn=new Float32Array(many*4)
    for(let i=0;i<many;i++)turn[i*4+2]=9
    for(const [key,array,size,norm] of [['position',new Float32Array(pos),3],['normal',new Float32Array(nor),3],['uv',new Float32Array(many*2),2],['aColour',new Uint8Array(col.map(v=>Math.round(v*255))),3,true],['aKind',new Uint8Array(many).fill(5),1],['aMount',turn,4]])mesh.setAttribute(key,new T.BufferAttribute(array,size,!!norm))
    mesh.setIndex(index)
    return {mesh,lines:null}
  }
}
