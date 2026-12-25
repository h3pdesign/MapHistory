/**
 * The hull of the Resolution as measured on the Admiralty plans at Greenwich.
 * ZAZ6559: "Marquis of Granby her Body taken off in the Single Dock", Deptford, November 1771.
 * ZAZ6560: "A Draught of His Majesty's Sloop Resolution as Fitted at this Port", 1772. ZAZ6561: lower deck. ZAZ6562: upper deck.
 * All four are drawn at 1:48. The points below are pixels of the museum's pictures, 1,280 wide, and become feet here:
 * x forward from the after end of the lower deck, z up from the top of the keel. One pixel is about an inch and a half of the ship.
 */
const WIDE={profile:1090,lower:1070,upper:1050}
/** Pixels to the foot: picture 1,280 pixels wide, a quarter of an inch on paper to the foot. */
export const scale=Object.fromEntries(Object.entries(WIDE).map(([k,mm])=>[k,1280/mm*6.35]))
const AFT=331,BASE=392,MIZZEN=458
export const feet=(px,py)=>[(px-AFT)/scale.profile,(BASE-py)/scale.profile]
export const fx=px=>feet(px,0)[0]
export const fz=py=>feet(0,py)[1]
/** Lengthwise places on the deck plans are tied to the masts, which stand on all three drawings. */
export const lowerX=px=>fx(685)+(px-773)/scale.lower
export const platformX=px=>fx(MIZZEN)+(px-162)/scale.lower
export const upperX=px=>fx(685)+(px-741)/scale.upper
export const roundX=px=>fx(MIZZEN)+(px-244)/scale.upper

/** The table of principal dimensions on both side views, and what Cook and the yard wrote. In feet. */
export const recorded={deck:110+8/12,keel:93.5,breadth:30+5.5/12,hold:13+1.5/12,tons:462,draughtBefore:17,draughtAfter:15+10/12}
/** Masts and yards in the table on ZAZ6560: length in yards and inches, thickness in inches. */
const spar=(yards,inches,thick)=>({feet:yards*3+inches/12,thick})
export const spars={
  main:spar(24,11,21.75),mainTop:spar(15,22.5,14),mainGallant:spar(7,27,7.5),mainYard:spar(16,25,14.25),mainTopYard:spar(12,24,10.5),mainGallantYard:spar(9,8,6),
  fore:spar(22,20,21),foreTop:spar(15,16,14),foreGallant:spar(7,18,7.5),foreYard:spar(15,23.5,14),foreTopYard:spar(11,17,10),foreGallantYard:spar(9,0,6),
  mizzen:spar(21,4,15),mizzenTop:spar(9,20,8.5),mizzenTopYard:spar(9,20,7.5),crossjack:spar(12,23,10),gaff:spar(9,19,9.5),
  bowsprit:spar(15,7,23.5),jibboom:spar(11,27,10.5),spritsailYard:spar(12,24,10)}

/** Frames of the body plan, from the after ones to the bow: place on the side view and outline from the keel up. */
const CENTRE=140
const outline=(at,side,points)=>({x:fx(at),points:[[.45,0],...points.map(([x,y])=>[side*(x-CENTRE)/scale.profile,(391-y)/scale.profile])]})
export const frames=[
  outline(394,-1,[[139,384],[137,362],[133,340],[125,325],[112,310],[100,300],[92,292],[77,280],[66,262],[61,248],[60,235],[62,222],[68,205],[74,190],[81,160],[90,130]]),
  outline(458,-1,[[136,381],[130,361],[121,344],[113,333],[100,320],[87,311],[72,298],[61,283],[57,270],[56,250],[57,232],[60,219],[66,199],[70,186],[77,160],[86,130]]),
  outline(523,-1,[[137,388],[123,370],[107,356.5],[92,346],[72,332],[57,314],[50,297],[47,280],[47,250],[50,234],[56,217],[61,200],[64,187],[72,160]]),
  outline(590,-1,[[137,389],[115,377],[95,367],[75,357],[61,347],[51,330],[44,310],[42,290],[42,250],[46,234],[53,215],[58,200],[61,187],[64,172]]),
  outline(655,-1,[[137,390],[112,382],[90,374.5],[68,366],[54,355],[43,337],[38,315],[37,290],[37,250],[42,233],[49,215],[54,200],[57,187],[59,175]]),
  outline(722,-1,[[137,391],[85,380.5],[62,371.5],[49,361],[41,347],[36,330],[34,300],[34,252],[38,238],[46,218],[51,200],[54,187]]),
  outline(787,-1,[[137,391.5],[88,386],[70,383],[56,376],[46,366],[37,352],[32,340],[30,320],[29,290],[29,250],[33,240],[41,225],[46,208],[49,187]]),
  outline(848,1,[[146,391],[196,385],[206,383.5],[222,378],[238,362],[247,345],[251,330],[252,290],[251,254],[248,243],[241,228],[235,210],[232,187]]),
  outline(906,1,[[146,391],[190,384],[218,377],[235,361],[245,344],[250,325],[251.5,290],[251,254],[247,242],[240,228],[234,210],[231,187]]),
  outline(972,1,[[146,390.5],[170,386],[195,380],[216,372],[235,356],[245,340],[250,316],[250,290],[249,254],[245,240],[238,226],[232,208],[229,187]]),
  outline(1040,1,[[146,389],[170,379.5],[195,369],[212,361],[230,347],[240,332],[245,310],[247,283],[246,252],[242,238],[235,222],[230,206],[227,187]]),
  outline(1083,1,[[146,383],[165,370],[190,355],[206,346],[222,336],[231,325],[238,303],[241,283],[241,255],[238,238],[231,220],[226,204],[223,187]]),
  outline(1105,1,[[145,378],[150,364],[165,352],[185,341],[202,332],[212,325],[222,315],[230,300],[234,283],[235,262],[234,242],[230,224],[223,204],[220,187]])]

/** The same number of points at equal steps along a curve. */
export function resample(points,count){
  const length=[0]
  for(let i=1;i<points.length;i++)length.push(length[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
  let k=0
  return Array.from({length:count},(_,i)=>{
    const at=length.at(-1)*i/(count-1)
    while(k<points.length-2&&length[k+1]<at)k++
    const part=(at-length[k])/(length[k+1]-length[k]||1)
    return points[k].map((v,j)=>v+(points[k+1][j]-v)*part)
  })
}
/** Rounds a measured line without leaving its points. */
export function round(points,steps=6){
  const out=[]
  for(let i=0;i<points.length-1;i++){
    const a=points[i-1]||points[i],b=points[i],c=points[i+1],d=points[i+2]||c
    for(let s=0;s<steps;s++){
      const t=s/steps
      out.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)))
    }
  }
  return [...out,points.at(-1)]
}
/** Height of a line given by points at a place along the ship. */
export function lineAt(points,x){
  if(x<=points[0][0])return points[0][1]
  for(let i=1;i<points.length;i++)if(x<=points[i][0]){
    const [a,b]=[points[i-1],points[i]]
    return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
  }
  return points.at(-1)[1]
}
const line=points=>round(points.map(p=>feet(...p)))
/** Long lines of the side view. */
export const lines={
  // Upper edge of the ship's side with Banks's works, and lowered at Sheerness after the green lines on the plan.
  railBefore:line([[282,138],[340,145],[400,152],[500,162],[570,167],[632,170],[660,177],[690,180],[720,183],[780,185],[850,186],[910,187.5],[960,188],[1010,187],[1060,184],[1110,181.5],[1130,180]]),
  railAfter:line([[283,147],[330,152],[400,161],[500,173],[570,177],[632,179.5]]),
  gangAfter:line([[640,184],[670,187.5],[700,190]]),
  waistAfter:line([[716,212],[750,213],[850,213.5],[904,213.5]]),
  foreAfter:line([[912,187.5],[960,188],[1010,187],[1060,184],[1110,181.5],[1130,180]]),
  bowRail:line([[1142,179],[1166,176]]),
  moulding:line([[345,175],[400,181],[460,187.5],[540,194.5],[620,200],[700,203.5],[780,206],[900,207],[960,206],[1040,204.5],[1100,201.5],[1134,199.5]]),
  strake:line([[351,192],[400,199],[460,203.5],[540,210],[620,215],[700,219.5],[780,222],[850,223],[940,223],[1000,222],[1040,221],[1100,217],[1138,214]]),
  waleTop:line([[331,251],[400,259],[480,267],[560,274],[640,280],[720,283.5],[800,284.5],[880,284],[960,281],[1040,275.5],[1100,267],[1156,255]]),
  waleFoot:line([[336,263],[345,272],[360,275.5],[400,280],[460,286],[540,293],[620,299],[700,303],[780,305],[850,305],[920,303.5],[1000,299],[1060,293],[1110,286],[1152,278]]),
  gunDeck:line([[310,227],[350,230],[400,232],[480,234.5],[560,236],[700,237],[848,237],[1000,236],[1060,234],[1158,231]]),
  quarterDeck:line([[290,166],[340,172],[400,178],[460,183],[530,187.5],[620,190.5],[700,191]]),
  sparDeck:line([[700,191],[850,191.5],[905,192]]),
  forecastle:line([[905,192],[1000,191.5],[1060,189.5],[1160,184]]),
  roof:line([[281,125.5],[340,129],[400,132.5],[460,136],[504,139]]),
  lowerDeck:line([[350,263],[435,268],[520,272],[610,276],[740,278.5],[900,278.5],[1000,278],[1060,277.5],[1150,275]]),
  afterPlatform:line([[440,315],[520,318],[588,320]]),
  forePlatform:line([[1043,319],[1130,319]]),
  floor:line([[400,362],[440,361],[520,358],[588,363],[660,372],[740,376],[850,377.5],[930,376],[1000,374],[1043,370],[1080,362],[1105,349],[1125,332]]),
  keelson:line([[400,374],[500,374],[590,376],[660,380],[850,382],[960,381],[1043,379],[1080,371],[1110,356]])}
export const water=fz(282.5)
/** Rail of the ship's side at a place, before and after Sheerness. */
export function railAt(x,banks){
  if(banks)return lineAt(lines.railBefore,x)
  if(x<=fx(632))return lineAt(lines.railAfter,x)
  if(x<=fx(702))return lineAt(lines.gangAfter,x)
  if(x<fx(908))return lineAt(lines.waistAfter,x)
  return lineAt(lines.foreAfter,x)
}
const COUNT=60
const shapes=frames.map(f=>({x:f.x,points:resample(round(f.points),COUNT)}))
export const reach=[frames[0].x,frames.at(-1).x]
/** Outline of half the hull at any place between the first and the last measured frame: [half breadth, height]. */
export function section(x){
  const at=Math.max(reach[0],Math.min(reach[1],x))
  let i=1
  while(i<shapes.length-1&&shapes[i].x<at)i++
  const [a,b]=[shapes[i-1],shapes[i]],part=(at-a.x)/(b.x-a.x)
  return a.points.map((p,k)=>p.map((v,j)=>v+(b.points[k][j]-v)*part))
}
export function halfAt(curve,z){
  for(let i=1;i<curve.length;i++)if(curve[i][1]>=z){
    const [a,b]=[curve[i-1],curve[i]]
    return a[0]+(b[0]-a[0])*(z-a[1])/((b[1]-a[1])||1)
  }
  return curve.at(-1)[0]
}
/** A curve cut off at a height. */
export function upTo(curve,z){
  const below=curve.filter(p=>p[1]<z)
  return [...below,[halfAt(curve,z),z]]
}
/** The inner face of the side: frames and planking are about a foot thick low down and thinner towards the rail. */
export function inside(curve){
  return curve.map(([y,z],i)=>{
    const a=curve[Math.max(0,i-1)],b=curve[Math.min(curve.length-1,i+1)],n=Math.hypot(b[0]-a[0],b[1]-a[1])||1,thick=1.05-.5*Math.min(1,Math.max(0,(z-15)/12))
    return [y-(b[1]-a[1])/n*thick,z+(b[0]-a[0])/n*thick]
  }).filter(p=>p[0]>.2)
}

/** Half outlines of the decks: [x, half breadth]. */
const half=(map,centre,unit,points)=>points.map(([x,y])=>[map(x),(centre-y)/unit])
export const outlines={
  lower:round(half(lowerX,187,scale.lower,[[413,187],[414,165],[419,135],[430,116],[450,106],[500,95],[560,86],[620,79],[700,74],[800,71.5],[900,71],[1000,71],[1080,74],[1140,80],[1185,91],[1217,109],[1238,136],[1249,160],[1255,187]])),
  platform:round(half(platformX,188,scale.lower,[[36,184],[60,158],[80,140],[120,116.5],[160,103],[200,93],[260,84],[310,80],[366,78]])),
  upper:round(half(upperX,173.5,scale.upper,[[329,111],[400,101],[500,90],[600,81],[700,74.5],[800,70.5],[900,68],[960,67.5],[1040,69],[1100,73],[1150,78],[1185,85],[1208,97],[1224,116],[1234,140],[1239,166],[1239.5,173.5]])),
  round:round(half(roundX,174,scale.upper,[[46,127],[100,121],[170,112.5],[240,106],[291,101.5]]))}
/** Beams of the upper deck, drawn in red on ZAZ6562. */
export const beams=[365,390,415,444,468,493,523,548,577,609,645,676,715,760,962,998,1031,1052,1068,1093,1125,1157,1191].map(upperX)
/** Gun ports on each side, by their after edge. */
export const ports=[403,497,582,660,765,831,895,1025].map(px=>fx(px))
export const portSize=2.05
/** Lower edge of a port: the ports follow the deck. */
export const portFoot=x=>lineAt(lines.gunDeck,x)+1.25
export const masts={mizzen:fx(457.5),main:fx(685),fore:fx(1035)}
export const heels={mizzen:fz(338),main:fz(378),fore:fz(352)}

/** What the drawings made from these numbers measure, beside the figures written in 1771 and 1772. */
export function check(){
  const widest=Math.max(...frames.flatMap(f=>f.points.map(p=>p[0]))),beam=2*widest+5.5/12,x=fx(850)
  return {deck:fx(1156)-fx(331),breadth:beam,hold:lineAt(lines.lowerDeck,x)-lineAt(lines.floor,x),
    tons:recorded.keel*recorded.breadth*recorded.breadth/2/94,
    deckPlan:lowerX(1250)-lowerX(420),planBreadth:2*Math.max(...outlines.lower.map(p=>p[1]))}
}
