import {modelKit,mix,tint,PAINT,WOOD,CLOTH,METAL} from './modelKit.js'
import {range,between,hemp,rope,iron,pine} from './shipParts.js'
import {partsOf,person} from './sailModels.js'
import {drawnLines} from './skuldelevLines.js'
import {start} from './partMarks.js'

// The five Skuldelev ships, built plank by plank after the reconstructions of the Viking Ship Museum in Roskilde. docs/ships.md
// names the source of every measure and what is only estimated. The bow points to +x, starboard is +z, the water lies at y 0.
// size: length and beam. deep: from the lower edge of the keel to the gunwale amidships. under: draught. keel: its two ends.
// tall: height of the stems over the lower edge of the keel, aft and forward. planks: width and slope of each strake amidships,
// from the keel up. mast: its place, which is frame 0. gap: from frame to frame. floors, bitis, thwarts: the first and last frame.
// biti: the strake below the lower beams. The hulls of 2 and 5 follow the drawings in
// src/skuldelevLines.js, so that their planks here only give the widths. What the wrecks kept stands in `state`.
const spruce='#b98f5c',ochre=['#c99a35','#7c3a22']
const ships={
  skuldelev1:{size:[15.84,4.8],deep:2.1,under:1,keel:[-5.2,5],tall:[3.1,3.3],full:2.7,
    planks:[[.24,24],[.25,15],[.25,12],[.25,17],[.25,27],[.25,39],[.25,51],[.25,61],[.24,69],[.24,75],[.24,80],[.24,83]],thick:.03,
    colour:'#5b3b20',stem:'#4a2f1a',mast:.3,gap:.92,floors:[-6,6],bitis:[-6,6],biti:5,upper:9,stringers:[8],decks:[[-6,-3],[3,6]],keelson:[-2.4,2.6],
    rig:{top:12.4,yard:11,wide:10.4,area:90,cloth:'#cf9a5a',shrouds:5},oars:4,crew:7,cargo:true},
  skuldelev2:{size:[29.28,3.76],deep:1.77,under:.95,keel:[-11.6,11.2],tall:[3.5,3.3],full:2.5,
    planks:[[.24,46],[.23,30],[.23,17],[.23,12],[.23,14],[.23,21],[.23,33],[.23,47],[.22,59],[.22,69],[.22,77],[.22,83]],thick:.025,
    colour:'#6a4425',stem:'#50341d',paint:{11:'#a8332a',10:'#d0a035',9:'#2f5f8c'},mast:1.2,gap:.7,floors:[-21,16],bitis:[-19,15],biti:6,thwarts:[-16,13],stringers:[7,9],decks:[[-19,15]],keelson:[-5.3,8.8],
    rig:{top:13.6,yard:12.6,wide:12,area:112,cloth:'#e3d2a8',shrouds:6},rowers:[-16,13],reach:3.5,crew:5},
  skuldelev3:{size:[14,3.3],deep:1.5,under:.84,keel:[-4.6,4.4],tall:[2.55,2.65],full:2.4,
    planks:[[.27,27],[.29,19],[.3,18],[.32,29],[.3,46],[.29,61],[.29,72],[.28,79]],thick:.027,
    colour:'#583a22',stem:'#48301b',mast:.3,gap:.93,floors:[-6,6],bitis:[-5,5],biti:4,upper:6,stringers:[6],decks:[[-5,-2],[2,5]],keelson:[-1.9,2],
    rig:{top:9,yard:8.2,wide:7.2,area:45,cloth:'#ead9b4',shrouds:4},ports:[-4,-3,3,4,5],oars:5,crew:6,cargo:true},
  skuldelev5:{size:[17.3,2.47],deep:1.16,under:.54,keel:[-7.46,7.46],tall:[1.95,2.1],full:2.5,
    planks:[[.265,18],[.265,20],[.35,22],[.31,35],[.31,50],[.31,68],[.27,80]],thick:.026,
    colour:'#8a6136',stem:'#6d4a28',paint:{6:ochre[0],5:ochre[1],4:ochre[0],3:ochre[1]},mast:.235,gap:.9,floors:[-8,7],bitis:[-7,6],biti:4,thwarts:[-7,6],stringers:[4,5],decks:[[-7,6]],keelson:[-1.9,1.9],
    rig:{top:9,yard:8.1,wide:7.4,area:46,cloth:'#e9dbb8',shrouds:4},rowers:[-6.5,5.5],reach:2.9,shields:.82,carved:true,crew:4},
  skuldelev6:{size:[11.2,2.5],deep:1.12,under:.48,keel:[-3.9,3.9],tall:[1.95,2],full:2.3,
    planks:[[.24,28],[.26,19],[.27,14],[.27,38],[.27,56],[.26,68],[.24,78]],thick:.022,
    colour:'#8f673b',stem:'#7a552f',paint:{6:'#a87c48'},mast:.2,gap:.92,floors:[-4,4],bitis:[-4,4],biti:3,upper:6,stringers:[5],decks:[[-4,-2],[2,4]],keelson:[-1.3,1.3],
    rig:{top:7,yard:6.3,wide:5.6,area:26,cloth:'#e6d3a6',shrouds:3},oars:4,crew:4,cargo:true}
}
// 1: kept in the wreck, 0: rebuilt, .5: kept in part, or the place of what is kept is not told in the texts used. The limits are
// drawn at the nearest frame. part: planks (j the strake, side 1 starboard), floor, biti, knee, stringer, keel, keelson, stern, stem.
// planksOf lists for each side the lengths of the strakes, from the keel up, in frames as the drawings of the finds show them.
const planksOf={
  skuldelev2:{port:[[[-23,-19],[-2,8.6]],[[-23,-18.5],[-2,8.5]],[[-23,-14.2],[-7.2,-5],[-2,8.4]],[[-23,-14.2],[-7,-5],[0,8]],[[-23,-11.3],[1,2.5]],[[-23,-10.6]],[[-14,-11.4]],,,,,[[12.7,13]]],
    starboard:[[[-2,8.7]],[[-2,8.7]],[[-2.4,9.2]],[[-3.2,9.8]],[[-3,10.5]],[[1.5,10.7]]]},
  skuldelev5:{port:[[[-8.6,9]],[[-8.8,9]],[[-8.4,9]],[[-8.2,9]],[[-7.7,7.4]],[[-7.7,3.4]],[[-8.2,3.5]]],starboard:[[[-8,8]],[[-4.9,-2.3],[0,5.8]],[[.5,1.6]]]}
}
const lies=(name,f,side,j)=>+!!planksOf[name][side<0?'port':'starboard'][j]?.some(([a,b])=>f>=a&&f<=b)
const timbers2=new Set([-19,-15,-14,-13,-8,-6,-4,-2,0,1,2,3,4,5,6,7,11,13,14,16])
const state={
  skuldelev1:()=>.5,
  skuldelev2(part,f,side,j){
    if(part==='planks')return lies('skuldelev2',f,side,j)
    if(part==='keel')return +(f>=-2&&f<=8.7)
    if(part==='stern')return +(j<8)
    if(part==='floor')return +timbers2.has(f)
    if(part==='stringer')return +(side<0&&j===7&&(f>=-11&&f<=-5||f>=4.5&&f<=8.5))
    return +(part==='keelson'||part==='biti'&&f===-19)
  },
  skuldelev3:(part,f)=>part==='stern'||f<-5?0:1,
  skuldelev5(part,f,side,j){
    if(part==='planks')return lies('skuldelev5',f,side,j)
    if(part==='stern'||part==='keel'&&f<-8.6)return 0
    if(part==='knee'||part==='stringer')return side<0?1:0
    return 1
  },
  skuldelev6:part=>part==='stem'||part==='stern'?0:.5
}
const share={
  skuldelev1:['About 60% of the hull is left. The texts used do not say which planks.','Etwa 60 % des Rumpfs sind erhalten. Welche Planken, sagen die benutzten Texte nicht.'],
  skuldelev2:['About a quarter of the hull is left: planks of the bottom, the keelson, twenty floor timbers, and part of the port side aft with its stem.','Etwa ein Viertel des Rumpfs ist erhalten: Planken des Bodens, das Kielschwein, zwanzig Bodenwrangen und ein Teil der Backbordseite achtern mit ihrem Steven.'],
  skuldelev3:['About 75% of the hull is left, with the whole fore stem. The stern is lost.','Etwa 75 % des Rumpfs sind erhalten, dazu der ganze Vordersteven. Das Heck ist verloren.'],
  skuldelev5:['About half of the hull is left: the fore stem, most of the port side, and little of the starboard side.','Etwa die Hälfte des Rumpfs ist erhalten: der Vordersteven, der größte Teil der Backbordseite und wenig von Steuerbord.'],
  skuldelev6:['About 70% of the hull is left, without the stems. The texts used do not say which planks.','Etwa 70 % des Rumpfs sind erhalten, ohne die Steven. Welche Planken, sagen die benutzten Texte nicht.']
}

/** A smooth curve through measured places: x rising, y at each. */
function curveOf(xs,ys){
  const n=xs.length,m=range(n,i=>i&&i<n-1?(ys[i+1]-ys[i-1])/(xs[i+1]-xs[i-1]):i?(ys[i]-ys[i-1])/(xs[i]-xs[i-1]):(ys[1]-ys[0])/(xs[1]-xs[0]))
  return x=>{
    let i=0;while(i<n-2&&x>xs[i+1])i++
    const h=xs[i+1]-xs[i],u=Math.max(0,Math.min(1,(x-xs[i])/h)),v=1-u
    return v*v*(1+2*u)*ys[i]+u*v*v*h*m[i]+u*u*(1+2*v)*ys[i+1]-u*u*v*h*m[i+1]
  }
}
/** The same as linesOf, from the measured lines of a drawing. */
function drawnOf({under,planks},d){
  const n=planks.length,xs=d.x.map(v=>v/100),up=d.y.map(row=>curveOf(xs,row.map(v=>v/100-under))),wide=d.z.map(row=>curveOf(xs,row.map(v=>v/100))),tips=[xs[0],xs.at(-1)]
  const land=(j,t,side)=>{const x=t*Math.abs(tips[t<0?0:1]);return [x,up[j+1](x),side*wide[j](x)]},ends=tips.map(x=>range(n+1,j=>[x,up[j+1](x)]))
  return {n,land,ends,low:up[0],xs,at:(j,x,side)=>{const t=x/Math.abs(tips[x<0?0:1]);return Math.abs(t)<.985?land(j,t,side):null}}
}

/** The hull as curves: land(j,t,side) is the seam above strake j, t runs from -1 at the stern to 1 at the bow. */
function linesOf({size:[L,B],deep,under,keel,tall,full,planks}){
  const n=planks.length,top=.11,ys=[0],zs=[0]
  for(const [w,a] of planks){const r=a*Math.PI/180;ys.push(ys.at(-1)+w*Math.sin(r));zs.push(zs.at(-1)+w*Math.cos(r))}
  const half=j=>.05+zs[j]/zs[n]*(B/2-.05),high=j=>top+ys[j]/ys[n]*(deep-top)-under
  const stem=(y,e)=>{const h=Math.max(0,Math.min(1,(y+under)/tall[e]));return mix(keel[e],e?L/2:-L/2,(1-(1-h)**2.2)**.66)}
  // The seams meet the stem closer together the lower they are.
  const ends=[0,1].map(e=>range(n+1,j=>{const y=mix(top*.6,tall[e]*.985,(j/n)**1.12)-under;return [stem(y,e),y]}))
  function land(j,t,side){
    const e=t<0?0:1,a=Math.abs(t),k=j/n,[x,y]=ends[e][j]
    return [x*a,mix(high(j),y,a**mix(4.2,2.7,k)),side*mix(half(j)*(1-a**mix(1.9,full,k))**mix(1.35,1.02,k),.028,a**8)]
  }
  /** The same seam at a place along the ship, or null beyond its end. */
  const at=(j,x,side)=>{const t=x/Math.abs(ends[x<0?0:1][j][0]);return Math.abs(t)<.985?land(j,t,side):null}
  return {n,land,at,stem,ends}
}

/** The mesh, without the sheet of sailcloth, on whose upper left quarter the sail is drawn. */
export function skuldelevModel(name){
  const spec=ships[name],kit=modelKit(),{size:[L,B],deep,under,keel,tall,planks,thick,mast,gap,rig}=spec,drawn=drawnLines[name],{n,land,at,stem,ends,low,xs}=drawn?drawnOf(spec,drawn):linesOf(spec),parts=partsOf(kit),marks=[]
  const wood=(colour,draw)=>kit.using({kind:WOOD,colour:typeof colour==='string'?tint(colour):colour},draw),paint=parts.paint
  /** Draws a part and keeps how much of it was found. */
  const part=(value,draw)=>{const from=kit.size();draw();marks.push([from,kit.size(),value])}
  const kept=(...what)=>state[name](...what),frame=x=>(x-mast)/gap,place=f=>mast+f*gap
  let seed=name.charCodeAt(9)*77;const random=()=>(seed=seed*16807%2147483647)/2147483647

  /* ---- keel, stems and strakes ---- */
  if(drawn){
    // Keel and lower stems between the lowest seam and the lower edge, then the tall heads of the stems
    for(let i=0;i<xs.length-1;i++)part(kept('keel',frame((xs[i]+xs[i+1])/2)),()=>wood(spec.stem,()=>{
      const nu=Math.max(2,Math.round((xs[i+1]-xs[i])*2)),at=u=>mix(xs[i],xs[i+1],u),t=x=>x/Math.abs(ends[x<0?0:1][0][0])
      for(const s of [1,-1])kit.sheet(nu,1,(u,v)=>{const x=at(u),p=land(0,t(x),s);return [x,mix(low(x),p[1]+.01,v),s*mix(.03,Math.abs(p[2])+.004,v)]})
      kit.sheet(nu,1,(u,v)=>[at(u),low(at(u)),mix(-.03,.03,v)])
    }))
    for(const [outer,inner,seen] of [[drawn.aft,drawn.aftIn,0],[drawn.fore,drawn.foreIn,kept('stem',99)]]){
      const line=points=>{const x=curveOf(points.map((_,i)=>i),points.map(p=>p[0]/100)),y=curveOf(points.map((_,i)=>i),points.map(p=>p[1]/100-under));return u=>[x(u*(points.length-1)),y(u*(points.length-1))]},a=line(outer),b=line(inner),w=u=>mix(.034,.022,u)
      for(const [u0,u1,value] of [[0,.45,seen],[.45,1,0]])part(value,()=>wood(spec.stem,()=>{
        const u=q=>mix(u0,u1,q);for(const s of [1,-1])kit.sheet(8,1,(q,v)=>[...between(a(u(q)),b(u(q)),v),s*w(u(q))])
        for(const f of [a,b])kit.sheet(8,1,(q,v)=>[...f(u(q)),mix(-1,1,v)*w(u(q))]);if(u1===1)kit.sheet(1,1,(q,v)=>[...between(a(1),b(1),q),mix(-1,1,v)*w(1)])
      }))
    }
  }else{part(kept('keel',0),()=>wood(spec.stem,()=>{
    const w=.07,low=-under
    kit.prism([[keel[0],-.03],[keel[1],-.03],[keel[1],.03],[keel[0],.03]],[[keel[0]-.1,-w],[keel[1]+.1,-w],[keel[1]+.1,w],[keel[0]-.1,w]],low,low+.12)
  }))
  for(const e of [0,1])part(kept(e?'stem':'stern',e?99:-99),()=>wood(spec.stem,()=>{
    // The front edge of the stem, up to a slender tip
    const dir=e?1:-1,high=k=>-under+tall[e]*k
    kit.bar(range(25,i=>{const k=i/24;return [stem(high(k),e)+dir*.02,high(k)+(i===24?.14:0),0]}),k=>mix(.062,.034,k),6)
  }))}
  // Each strake is made of planks, each stands with its lower edge over the one below. The ends belong to the stepped stems.
  for(const side of [1,-1])for(let j=0;j<n;j++){
    const skin=(t,v,out=1)=>{
      const a=land(j,t,side),b=land(j+1,t,side),dy=b[1]-a[1],dz=Math.abs(b[2])-Math.abs(a[2]),l=Math.hypot(dy,dz)||1,low=mix(-Math.min(.15,.028/l),1,v),o=thick*(1-v)*out+.001
      return [mix(a[0],b[0],low),mix(a[1],b[1],low)-dz/l*o,side*(Math.abs(mix(a[2],b[2],low))+dy/l*o)]
    }
    const reach=e=>Math.abs((ends[e][j][0]+ends[e][j+1][0])/2),x=t=>t*reach(t<0?0:1),step=drawn?[0,1].map(e=>Math.abs(drawn.steps[e][j])/100/reach(e)):[1-(.09+.035*(j%2)+.012*j)*17/L,1-(.085+.03*(j%2)+.011*j)*17/L]
    // Where planks meet, and where what was found begins and ends
    const cuts=[-1,-step[0]],long=mix(4.6,5.8,random());for(let q=-step[0]*reach(0)+mix(1.6,long,random());q<step[1]*reach(1)-1.2;q+=mix(4.4,5.8,random()))cuts.push(q/reach(q<0?0:1))
    const joints=cuts.slice(2);cuts.push(step[1],1)
    const limits=[];for(let f=-23;f<22;f+=.1)if(kept('planks',f,side,j)!==kept('planks',f+.1,side,j)){const q=place(f+.05);const t=q/reach(q<0?0:1);if(t>-step[0]&&t<step[1])limits.push(t)}
    const all=[...new Set([...cuts,...limits])].sort((a,b)=>a-b),shades=all.map(()=>mix(.84,1.1,random()));let shade=0
    for(let i=0;i<all.length-1;i++){
      const [a,b]=[all[i],all[i+1]],end=i===0?'stern':i===all.length-2?'stem':null,mid=x((a+b)/2);if(!limits.includes(a))shade=i
      const colour=end?tint(spec.stem):tint(spec.paint?.[j]||spec.colour,shades[shade]),nu=Math.max(drawn&&end?14:6,Math.round((b-a)*L*1.1)),t=u=>mix(a,b,u)
      part(end?kept(end,end==='stem'?99:-99,side,j):kept('planks',frame(mid),side,j),()=>{
        kit.using({kind:spec.paint?.[j]&&!end?PAINT:WOOD,colour},()=>kit.sheet(nu,1,(u,v)=>skin(t(u),v),(u,v,p)=>[p[0],p[1]*3+p[2]]))
        kit.using({kind:PAINT,colour:colour.map(c=>c*.34)},()=>kit.sheet(nu,1,(u,v)=>skin(t(u),0,mix(1,-.1,v))))
        // Clench nails along the lap, with their roves inside
        kit.using({kind:METAL,colour:iron},()=>{const many=Math.floor((x(b)-x(a))/.2);for(let k=0;k<many;k++)for(const inner of [0,1]){
          const u=t((k+.5)/many),d=.009,h=.03/planks[j][0],c=(du,dv)=>{const p=skin(u+du*d/reach(u<0?0:1),h+dv*d/planks[j][0],1);p[2]+=side*(inner?-thick*1.35:.003);return p}
          kit.face([c(-1,-1),c(1,-1),c(1,1),c(-1,1)],null,[0,0,inner?-side:side])
        }})
        // The scarf at the after end of the plank
        if(joints.includes(a))kit.using({kind:PAINT,colour:colour.map(c=>c*.3)},()=>kit.face([[0,.03],[.012,.03],[.012+.05,.97],[.05,.97]].map(([d,v])=>{const p=skin(a+d/reach(a<0?0:1),v);p[2]+=side*.002;return p}),null,[0,0,side]))
      })
    }
  }
  // The gunwale
  for(const side of [1,-1])part(spec.paint||name==='skuldelev1'?0:kept('planks',0,side,n-1),()=>wood(spec.stem,()=>kit.bar(range(41,i=>{const p=land(n,mix(-.975,.975,i/40),side);p[2]-=side*.012;p[1]+=.004;return p}),.026,6)))

  /* ---- frames and beams ---- */
  /** A crooked timber across the ship: path of [y,z] on the planks, its depth inwards and its width along the ship. */
  function rib(x,path,depth,w){
    const m=path.length,inner=path.map((p,i)=>{
      const a=path[Math.max(0,i-1)],b=path[Math.min(m-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let ny=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l
      if(ny*(deep-p[0])-nz*p[1]<0){ny=-ny;nz=-nz}
      const d=depth(i/(m-1));return [p[0]+ny*d,p[1]+nz*d]
    })
    for(let i=0;i<m-1;i++){
      const q=[path[i],path[i+1],inner[i+1],inner[i]]
      for(const s of [1,-1])kit.face(q.map(([y,z])=>[x+s*w/2,y,z]),null,[s,0,0])
      kit.face([[x-w/2,...inner[i]],[x+w/2,...inner[i]],[x+w/2,...inner[i+1]],[x-w/2,...inner[i+1]]],null,[0,1,-Math.sign(path[i][1]+path[i+1][1])*.6])
    }
    for(const i of [0,m-1])kit.face([[x-w/2,...path[i]],[x+w/2,...path[i]],[x+w/2,...inner[i]],[x-w/2,...inner[i]]],null,[0,1,0])
  }
  const row=(x,from,to,side)=>range(to-from+1,i=>at(from+i,x+Math.sign(x)*.1,side)).filter(Boolean).map(p=>[p[1]+.012,p[2]-Math.sign(p[2])*.03])
  const beamAt=(f,j)=>{const x=place(f),p=at(j,x,1);return p&&{x,y:p[1],z:Math.abs(p[2])-.02}},whole=([a,b])=>range(b-a+1,i=>a+i)
  /** Half the inner breadth at a height. */
  const inside=(x,y)=>{for(let j=1;j<=n;j++){const a=at(j-1,x,1),b=at(j,x,1);if(a&&b&&y<=b[1])return mix(a[2],b[2],Math.max(0,(y-a[1])/(b[1]-a[1])))-.03}return 0}
  const timber=tint(spec.colour,1.25),floorTop=f=>-under+.24
  for(const f of whole(spec.floors)){
    const x=place(f),right=row(x,1,spec.biti,1),left=row(x,1,spec.biti,-1),foot=at(0,x,1);if(right.length<2||!foot||right[0][1]<.13)continue
    part(kept('floor',f),()=>wood(timber,()=>rib(x,[...left.reverse(),[foot[1]+.05,0],...right],k=>.06+.09*Math.max(0,1-Math.abs(k-.5)*3.2),.11)))
    if(f<spec.bitis[0]||f>spec.bitis[1])continue
    const low=beamAt(f,spec.biti);if(!low)continue
    // The lower beam with a knee at each side
    part(kept('biti',f),()=>wood(tint(spec.colour,1.4),()=>kit.box(low.x,low.y-.05,0,name==='skuldelev6'?.15:.1,.055,low.z*2)))
    for(const side of [1,-1]){
      const path=row(x,spec.biti,Math.min(n,spec.upper||n-1),side);if(path.length>1)part(kept('knee',f,side),()=>wood(timber,()=>rib(x,path,k=>mix(.2,.05,k**.6),.075)))
      if(spec.cargo){const up=row(x,spec.upper-1,n,side);if(up.length>1)part(name==='skuldelev3'?kept('knee',f,side):0,()=>wood(timber,()=>rib(x+.09,up,()=>.05,.07)))}
    }
    // Posts from the floor to the beam
    part(kept('biti',f),()=>wood(timber,()=>kit.spar([x,-under+.2,0],[x,low.y-.05,0],.035,.035,5)))
    // The upper beams of the cargo ships leave the hold open
    if(spec.upper&&name!=='skuldelev6'&&Math.abs(f)>1){const u=beamAt(f,spec.upper);if(u)part(name==='skuldelev3'?kept('biti',f):0,()=>wood(tint(spec.colour,1.4),()=>kit.box(u.x,u.y-.05,0,.12,.06,u.z*2)))}
  }
  // Light frames of the sides between the floor timbers
  if(!spec.rowers)for(let f=spec.floors[0]+.5;f<spec.floors[1];f++)for(const side of [1,-1]){const path=row(place(f),spec.biti-1,n-1,side);if(path.length>1)part(name==='skuldelev3'?kept('knee',f,side):0,()=>wood(timber,()=>rib(place(f),path,()=>.055,.07)))}
  for(const j of spec.stringers)for(const side of [1,-1]){
    const run=range(33,i=>at(j,mix(place(spec.floors[0]),place(spec.floors[1]),i/32),side)).filter(Boolean).map(p=>[p[0],p[1]-.04,p[2]-side*.08])
    // Split at what was found
    for(let i=0;i<run.length-1;i+=4)part(kept('stringer',frame(run[i][0]),side,j),()=>wood(timber,()=>kit.bar(run.slice(i,i+5),.032,4)))
  }
  part(kept('keelson',0),()=>wood(tint(spec.stem,1.5),()=>{
    const [a,b]=spec.keelson,w=.13,y=floorTop()-.02,ring=k=>[[a,-.05*k],[mast-1,-w*k],[mast,-w*1.45*k],[mast+1,-w*k],[b,-.05*k],[b,.05*k],[mast+1,w*k],[mast,w*1.45*k],[mast-1,w*k],[a,.05*k]]
    kit.prism(ring(1),ring(.8),y,u=>y+mix(.22,.06,Math.min(1,Math.abs(u-mast)/(u<mast?mast-a:b-mast))))
  }))

  start('mast')
  /* ---- what no wreck kept: mast, yard and side rudder ---- */
  const gunwale=(x,side)=>at(n,x,side),deckAt=x=>at(spec.biti,x,1)?.[1]??0,thin=L*.0042+.03
  part(0,()=>{
    wood(pine,()=>kit.spar([mast,floorTop()+.05,0],[mast,rig.top,0],thin*1.35,thin*.72,12))
    start('rudder')
    const x=ends[0][n][0]*.76,p=gunwale(x,1),z=p[2]+.13,head=p[1]+.42,foot=-under-.28,wide=L*.013+.16,k=.09
    const shape=[[-.05,head],[.05,head],[.05,p[1]-.25],[.1,.12],[wide*.42,foot+.18],[wide*.3,foot],[-wide*.5,foot+.03],[-wide*.62,foot+.35],[-.12,.15],[-.05,p[1]-.25]].map(([d,y])=>[x+d-(p[1]-y)*k,y])
    wood('#8a5c30',()=>{
      const mid=shape.length/2;for(const s of [1,-1])for(let i=0;i<mid-1;i++){const o=shape.length-1-i;kit.face([shape[i+1===mid?mid-1:i+1],shape[o-1],shape[o],shape[i]].map(([a,y])=>[a,y,z+s*mix(.045,.016,i/mid)]),null,[0,0,s])}
      shape.forEach((q,i)=>{const r=shape[(i+1)%shape.length],d=(q,k)=>mix(.045,.016,Math.min(k,shape.length-1-k)/mid);kit.face([[...q,z-d(q,i)],[...r,z-d(r,(i+1)%shape.length)],[...r,z+d(r,(i+1)%shape.length)],[...q,z+d(q,i)]],null,[q[0]-x,0,0])})
      kit.spar([x,p[1]-.22,p[2]-.02],[x,p[1]-.22,z],.1,.075,10)
      kit.spar([x-.01,head-.09,z+.05],[x+.5,head-.05,z-Math.min(1.1,B*.32)],.026,.02,6)
    })
    paint(rope,()=>kit.bar(range(13,i=>{const a=i/6*Math.PI;return [x+Math.cos(a)*.085,p[1]-.04+Math.sin(a)*.02,z-.02+Math.sin(a)*.09]}),.014,4))
  })
  start('hull')
  const hullEnd=kit.index.length

  /* ---- all that follows is left out of the view of what was found ---- */
  start('mast')
  // The yard is braced round a little, so that the sail does not hide the ship.
  const high=rig.area/rig.wide,turn=.3,cos=Math.cos(turn),sin=Math.sin(turn),swing=(d,y,z)=>[mast+thin+d*cos-z*sin,y,z*cos+d*sin]
  const cloth=(u,v)=>{const z=(u-.5)*rig.wide*mix(1,1.03,v);return swing(.06+rig.wide*.13*Math.sin(Math.PI*(.12+.88*v))**.8*(1-(2*u-1)**2*.62),rig.yard-.1-v*high+(v>.9?.35*(1-(2*u-1)**2)*(v-.9)*10:0),z)}
  wood(pine,()=>{const tip=s=>swing(0,rig.yard,s*rig.wide*.52),mid=swing(0,rig.yard,0);for(const s of [1,-1])kit.spar(mid,tip(s),thin*.8,thin*.4,8)})
  kit.using({kind:CLOTH,colour:tint(rig.cloth)},()=>kit.sheet(22,18,cloth,(u,v)=>[.01+.48*u,.99-.48*v]))
  paint(hemp,()=>{const r=.012+rig.wide*.0008;kit.bar(range(17,i=>cloth(i/16,1)),r,4);for(const u of [0,1])kit.bar(range(13,i=>cloth(u,i/12)),r,4)})
  for(let i=0;i<=rig.wide*2.4;i++){const u=i/Math.floor(rig.wide*2.4),p=cloth(u,0),q=swing(-.03,rig.yard+thin,(u-.5)*rig.wide);kit.line(p,q,hemp)}
  const cord=(a,b,r)=>paint(rope,()=>kit.spar(a,b,r,r,5)),head=[mast,rig.top-.25,0],stay=.012+L*.0004
  for(const t of [.965,-.96]){const p=land(n,t,1);cord(head,[p[0],p[1]-.05,0],t>0?stay:stay*.8)}
  for(const side of [1,-1])for(let i=0;i<rig.shrouds;i++){
    // Shrouds with a wooden toggle at the lower end
    const p=gunwale(mast-.15-i*L*.026-(i?L*.012:0),side);p[1]-=.1;p[2]-=side*.05;const a=between(p,head,.075)
    cord(a,head,stay);for(const d of [-.03,.03])kit.line([p[0]+d,p[1],p[2]],a,hemp);wood('#7a5530',()=>kit.spar([a[0],a[1]-.09,a[2]],[a[0],a[1]+.09,a[2]],.022,.022,5))
  }
  for(const s of [1,-1]){
    const corner=cloth(s>0?1:0,1),tip=swing(0,rig.yard,s*rig.wide*.5),aft=gunwale(ends[0][n][0]*.6,s),fore=gunwale(ends[1][n][0]*(s>0?.45:.62),s)
    kit.line(corner,aft,hemp);kit.line(corner,fore,hemp);kit.line(tip,gunwale(ends[0][n][0]*.78,s),hemp)
  }
  cord([mast-thin,rig.yard+.1,0],[mast-L*.13,deckAt(mast-2)+.1,.25],stay*.8)
  paint(rope,()=>kit.bar(range(9,i=>{const a=i/8*2*Math.PI;return swing(-thin+Math.cos(a)*thin*1.9,rig.yard-.05,Math.sin(a)*thin*1.9)}),.03,5))

  start('deck')
  // Loose deck planks on the lower beams
  wood(spruce,()=>{for(const [a,b] of spec.decks)for(let f=a;f<b;f++){
    const p=beamAt(f,spec.biti),q=beamAt(f+1,spec.biti);if(!p||!q)continue
    const w=Math.min(p.z,q.z)-.05,many=Math.max(2,Math.round(w*2/.26)),x=(p.x+q.x)/2;if(f<=0&&f+1>0&&spec.cargo)continue
    for(let i=0;i<many;i++){const z=mix(-w,w,(i+.5)/many);if(Math.abs(z)<.15&&Math.abs(x-mast)<gap*.6)continue;kit.using({colour:tint(spruce,mix(.75,1.05,random()))},()=>kit.box(x,u=>mix(p.y,q.y,(u-p.x)/gap)+.006,z,gap-.012,.022,w*2/many-.014))}
  }})
  if(spec.thwarts)wood(tint(spec.colour,1.35),()=>{for(const f of whole(spec.thwarts)){const p=beamAt(f,spec.biti);if(p&&f)kit.box(p.x,p.y+.27,0,.19,.035,inside(p.x,p.y+.23)*2)}})

  start('oar')
  // Oars through their ports in the upper strake
  const coats=['#7a3b2a','#2e4a66','#8a8053','#5a3f2a','#6a6a4a'],hats=['helmet',null,'cap',null]
  const portAt=(x,side)=>{const a=at(n-1,x,side),b=at(n,x,side);return between(a,b,.42)}
  const hole=(p,side)=>paint('#0d0a08',()=>{for(const o of [thick*.75,-thick*.8])kit.face(range(10,i=>{const a=i/5*Math.PI;return [p[0]+Math.cos(a)*.052,p[1]+Math.sin(a)*.052,p[2]+side*o]}),null,[0,0,side])})
  const blade=(q,c,w)=>{for(const e of [.013,-.013])kit.face([q,[mix(q[0],c[0],.3)-w,mix(q[1],c[1],.3),mix(q[2],c[2],.3)],[c[0]-w,c[1],c[2]],[c[0]+w,c[1],c[2]],[mix(q[0],c[0],.3)+w,mix(q[1],c[1],.3),mix(q[2],c[2],.3)]].map(p=>[p[0],p[1]+e,p[2]]),null,[0,Math.sign(e),0])}
  for(const f of spec.ports||[])for(const side of [1,-1]){const p=at(n,place(f),side)&&portAt(place(f),side);if(p)hole(p,side)}
  if(spec.rowers)for(const side of [1,-1])range(spec.rowers[1]-spec.rowers[0]+1,i=>i).forEach(i=>{
    const x=place(spec.rowers[0]+i),p=portAt(x-.28,side),q=[p[0]-.5,-.04,p[2]+side*spec.reach],a=between(p,q,-.3),end=between(p,q,1.16)
    hole(p,side);wood('#d2aa70',()=>{kit.spar(a,q,.03,.026,6);blade(between(p,q,.8),end,.065)})
    const seat=beamAt(spec.rowers[0]+i,spec.biti);person(kit,x+.3,seat.y+.3,a[2]*.92,coats[(i*3+(side>0?1:0))%5],{sit:true,hold:true,dir:-1,hat:hats[(i+(side>0?2:0))%4],legs:'#5b4a3a'})
    if(spec.shields){
      start('shield')
      // Between two oars
      const x=p[0]+gap/2,g=gunwale(x,side),r=spec.shields/2,c=[x,g[1]+.1,g[2]+side*(thick+.05)],face=(q,o)=>range(20,k=>[c[0]+Math.cos(k/10*Math.PI)*q,c[1]+Math.sin(k/10*Math.PI)*q,c[2]+side*o]),[one,two]=[['#b3382a','#e0b545'],['#e0b545','#26262a']][i%2]
      paint(one,()=>kit.spar([c[0],c[1],c[2]],[c[0],c[1],c[2]+side*.02],r,r,20))
      paint(two,()=>{for(const k of [0,10])kit.face([[c[0],c[1],c[2]+side*.024],...range(6,m=>face(r*.96,.024)[(k+m)%20])],null,[0,0,side])})
      paint('#a9814a',()=>kit.bar([...face(r,.012),face(r,.012)[0]],.013,4))
      kit.using({kind:METAL,colour:tint('#b9b4a6')},()=>kit.ball(c[0],c[1],c[2]+side*.03,.075,.075,.055,8))
    }
  })
  start('oar')
  if(spec.oars)wood('#c9a067',()=>range(spec.oars,i=>{const x=mast+(i%2?-1:1)*L*.02,z=(i%2?-1:1)*(B*.27+.09*(i>>1)),y=deckAt(place(spec.decks[1][0]))+.07+.05*(i>>1);kit.spar([x-L*.21,y,z],[x+L*.16,y,z],.028,.026,6);blade([x+L*.14,y,z],[x+L*.22,y,z*.93],.06)}))
  start('hull')
  // A tendril is carved outside on the sixth strake to port, between frames 5A and 6A.
  if(spec.carved)wood('#e6c98d',()=>kit.bar(range(41,i=>{const u=i/40,x=mix(place(-6),place(-5),u),a=at(5,x,-1),b=at(6,x,-1),p=between(a,b,.5+.26*Math.sin(u*9.5)+.1*Math.sin(u*23));p[2]-=thick;return p}),k=>.011*Math.sin(Math.PI*mix(.12,.95,k)),4))

  start('cargo')
  if(spec.cargo){
    const y=-under+.3,k=B/4.8,l=Math.min(3.4,L*.16)
    for(const [x,z,s] of [[-.75,.5,1],[-.7,-.45,.9],[.55,.55,.9],[.6,-.5,1],[1.05,0,.8]])paint(['#a08457','#8c7348','#b39a6b'][Math.round(s*10)%3],()=>{kit.box(mast+x*l*.75,y,z*B*.42,.95*k+.2,.75*k*s,.75*k+.1,{cut:.1})})
    for(const [x,z] of [[-.25,.62],[-.2,-.6],[1.15,.62]])parts.barrel(mast+x*l*.75,y,z*B*.42,.2+.07*k);parts.coil(place(spec.decks[1][0])+.5,deckAt(place(spec.decks[1][0]))+.05,.2,.2)
  }
  start('deck')
  const steer=ends[0][n][0]*.76+.55,stand=(f,z,i,more)=>{const x=place(f),b=beamAt(f,spec.biti);if(b)person(kit,x,b.y+.03,Math.sign(z)*Math.min(Math.abs(z),b.z*.7),coats[i%5],{hat:hats[i%4],skirt:true,legs:'#5b4a3a',...more})}
  stand(frame(steer),.2,1,{hold:true,dir:1})
  const [aft,fore]=[spec.decks[0],spec.decks.at(-1)];for(let i=1;i<spec.crew;i++){const back=i%2,k=(i>>1)/Math.max(1,spec.crew>>1);stand(spec.rowers?back?spec.rowers[0]-1-(i>>1):spec.rowers[1]+(i>>1):back?mix(aft[0]+1,aft[1],k):mix(fore[0]+.3,fore[1]-.6,k),(i%3-1)*.5||.35,i,{arm:i===2,dir:i%3?1:-1})}

  // Half the breadth at the water at 33 places from stern to bow, so that the sea of the stand stays out of the open hull
  const water=range(33,i=>{const x=mix(-L/2,L/2,i/32);for(let j=0;j<n;j++){const a=at(j,x,1),b=at(j+1,x,1);if(a&&b&&a[1]<=0&&b[1]>0)return mix(a[2],b[2],-a[1]/(b[1]-a[1]))}return 0})
  const made=kit.made(),list=new Float32Array(kit.size());for(const [a,b,v] of marks)list.fill(v,a,b)
  const plain=Object.assign(document.createElement('canvas'),{width:2,height:2})
  return {...made,side:plain,length:L,beam:B,wide:spec.rowers?B+spec.reach*2.5:Math.max(B+L*.34,rig.wide*.98),water,finds:{parts:list,end:hullEnd,lift:under+L*.02,text:share[name]}}
}
