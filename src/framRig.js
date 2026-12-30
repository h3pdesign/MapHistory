import {boomSails,nest,railAt,rigged,spars,staySails} from './shipyard/fram/plan.js'
import {mix,tint,WOOD,METAL} from './modelKit.js'
import {between,iron,shipParts} from './shipParts.js'
import {start} from './partMarks.js'
import {plainSail,squareSail,flagAt,ENSIGN} from './voyageModels.js'

// Archer's plate III, in feet from the stern and above the bottom planking.
// The chain plates and stays follow the profile in shipyard/fram/ship.js.
const ft=.3048,X=x=>(x-64)*ft,Y=h=>(h-13.68)*ft,point=([x,h])=>[X(x),Y(h),0]
const radius=spar=>spar.thick*ft/24 // diameters on the drawing are inches
// The main topmast is stepped on the forward face of the lower mast.
const offset=.38,topX=X(rigged.main.x)+offset
const anchor=([x,h])=>h>rigged.main.cap&&Math.abs(x-rigged.main.x)<1 ? [topX,Y(h),0]:point([x,h])
const eyes={mizzen:[27,28.3,34.2,34.9],main:[47.8,50.2,52.8,55.1,60.3],fore:[82.5,85,87.6,90.1,95]}
const tip=[153.6,34.7],stays=[
  [[59.9,119],tip],[[59.9,107.8],tip],[[94.2,68.6],[121.6,29]],[[94.2,78.6],[136,29.8]],
  [[59.2,118.6],[32.6,96.4]],[[59.2,107.4],[32.6,96.6]],[[94,73.5],[59.9,82.3]],
  [tip,[140.6,20.2]],[[140.6,20.2],[119,20.3]],[[140,23],[117.6,23.6]],[[137.8,30],[123.8,16.6]]
]

export function framRig(kit,hull,look){
  const {setUp,ratlines,block,cord}=shipParts(kit,{u:.5}),colour=tint(look.colour||'#f3ebd7')
  const wood=draw=>kit.using({kind:WOOD,colour:tint('#ad7d48')},draw)
  const metal=draw=>kit.using({kind:METAL,colour:iron},draw)
  const rail=(x,s)=>[X(x),Y(railAt(x)),s*hull.half(hull.s(X(x)),Y(railAt(x)))]
  // The head is a narrow hem, to keep the surface normals defined at the tip.
  const triangle=([a,b,c])=>plainSail(kit,[a,b,between(a,c,.003),c],{colour,belly:.063})

  start('bowsprit')
  wood(()=>{
    kit.spar(point([111,22.4]),point(tip),radius(spars.bowsprit),.095,14)
    kit.spar(point([138,30.4]),point([140.6,20.2]),7*ft/24,5*ft/24)
  })
  for(const [a,b] of stays)cord(anchor(a),anchor(b),.016)
  for(const side of [-1,1])cord(point([138,30.4]),rail(113,side),.019)

  for(const [name,m] of Object.entries(rigged)){
    start('mast')
    const x=X(m.x),foot=hull.deckAt(x)-.12,r=radius(m.low)
    wood(()=>{
      kit.spar([x,foot,0],[x,Y(m.tree),0],r,.79*r,16)
      kit.spar([x,Y(m.tree),0],[x,Y(m.cap),0],.79*r,m.top?.69*r:.39*r,16)
      if(m.top)kit.spar([x+offset,Y(m.tree)-.09,0],[x+offset,Y(m.topCap),0],radius(m.top),.074,14)
      kit.box(x,Y(m.tree),0,.8,.14,1.58)
    })
    metal(()=>{
      for(const h of [m.tree-1,m.tree+.7,m.cap-.38]){
        const w=(h<m.tree?r*.82:m.cap-h<1?r*(m.top?.72:.42):r*.81)
        kit.tube(x,0,w,w,Y(h),Y(h)+.072,{lid:false,n:16})
      }
      if(m.top)for(const h of [m.tree,m.cap-.45])kit.box(x+.15,Y(h),0,.86,.12,.43,{cut:.06})
    })
    for(const side of [-1,1]){
      const head=[x-.03,Y(m.tree),side*r*.74]
      const lower=eyes[name].map(q=>setUp(rail(q,side),head,.019))
      ratlines(lower.slice(0,-1),head,{gap:1.3*ft})
    }

    // Swing each gaff, boom and sail together round its mast to clear the
    // funnel. The profile supplies all four sail corners and both spar ends.
    const sail=boomSails[name],angle=.235
    const swung=([q,h])=>[x+(q-m.x)*ft*Math.cos(angle),Y(h),(m.x-q)*ft*Math.sin(angle)]
    const [near,end]=sail.boom.map(swung),throat=swung(sail.throat),peak=swung(sail.peak)
    const rb=radius(spars[name+'Boom']),rg=radius(spars[name+'Gaff'])
    wood(()=>{kit.spar(near,end,rb,rb*.75,12);kit.spar(throat,peak,rg,rg*.7,12)})
    plainSail(kit,[throat,swung(sail.tack),peak,swung(sail.clew)],{colour,belly:.064})
    if(sail.topsail){
      const [head,clew,tack]=sail.topsail.map(swung)
      triangle([head,clew,tack])
      kit.line(head,[m.top?topX:x,Y(m.truck)-.12,0])
      kit.line(clew,peak);kit.line(tack,throat)
    }
    for(const [t,h] of [[.88,75.3],[.68,72.2],[.48,69]]){
      const a=between(throat,peak,t),b=[x-.14,Y(h+(m.top?7:0)),0]
      block(a);block(b);kit.line(a,b)
    }
    kit.line(between(near,end,.92),[x-.1,Y(m.tree-2),0])
    const sheet=between(near,end,.72)
    block(sheet)
    for(const z of [-.04,.04])kit.line(sheet,[sheet[0]+z,hull.deckAt(sheet[0]),z])
  }
  for(const [a,q] of [[[59.9,107.8],47],[[59.9,119],45.4],[[94,88],80.5]]){
    for(const side of [-1,1])cord(anchor(a),rail(q,side),.014)
  }

  // The forward mast carries two square sails in addition to its gaff sail.
  const fore=rigged.fore
  let lowerTips
  for(const [i,[,yard]] of fore.yards.entries()){
    const low=i?fore.at[0]+.9:Math.max(...Array.from({length:7},(_,j)=>railAt(fore.x-spars.foreYard.feet*.3+4*j)))+fore.clear
    const r=radius(yard),width=yard.feet*ft
    const {tips,feet}=squareSail(kit,X(fore.x),Y(fore.at[i])-r,Y(low),width-6*r,(spars.foreYard.feet-2.6)*ft*(i?.95:.94),{colour,yard:r,belly:.13,turn:.16})
    for(const [j,side] of [1,-1].entries()){
      kit.line(tips[j],[X(fore.x),Y(fore.tree),0])
      kit.line(tips[j],[X(rigged.main.x),Y(fore.at[i]-3),side*.2])
      kit.line(feet[j],i?lowerTips[j]:rail(83,side))
    }
    lowerTips=tips
  }
  for(const sail of Object.values(staySails)){
    const [head,clew,tack]=sail.map(point)
    triangle([head,clew,tack])
    const forward=head[0]>X(fore.x)
    const high=forward?point([94,sail[0][1]>63.5?78.6:74]):anchor([59.9,sail[0][1]>110?119:107.8])
    kit.line(head,high)
    kit.line(tack,forward?point([sail[2][0],22.4+(sail[2][0]-111)*.2915]):point([94,sail[2][1]]))
    kit.line(clew,forward?rail(110,1):point([59.9,82.3]))
  }

  // Tapered open lookout barrel and its two iron hoops.
  const [[a,b],[c,d]]=nest,x=X((a+c)/2),r=(c-a)*ft/2
  wood(()=>{
    kit.tube(x,0,r*.76,r*.76,Y(b),Y(d),{lid:false,n:20,taper:1/.76})
    kit.tube(x,0,r*.76,r*.76,Y(b),Y(b)+.06,{n:20})
  })
  for(let i=0;i<16;i++){
    const q=i*Math.PI/8,at=(w,h)=>[x+w*Math.cos(q),Y(h),w*Math.sin(q)]
    kit.line(at(r*.76,b),at(r,d))
  }
  metal(()=>{
    for(const h of [110.7,115.5]){
      const w=mix(r*.76,r,(h-b)/(d-b))+.013
      kit.tube(x,0,w,w,Y(h),Y(h)+.116,{lid:false,n:20,taper:1.018})
      kit.spar([x+w-.03,Y(h)+.06,0],[topX,Y(h)+.06,0],.042)
    }
  })
  start('flag')
  wood(()=>kit.spar(point([3.4,24]),point([1.6,39]),.055,.035))
  if(look.flag)flagAt(kit,point([1.9,38.6]),11*ft/1.5,ENSIGN)
  return {height:Y(rigged.main.truck),fore:X(tip[0])}
}
