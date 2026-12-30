import {bodywork,hole,span} from './bodywork.js'
import {amber,black,chrome,dark,lamp,red,rolling,seat,steel,steering,wheel} from './parts.js'

// Half-sections around a body, from the rear centre to the nose. Widths
// taper at the sills and shoulders. The end stations wrap past the axles.
function shellLines(rear,front,w,base,waist,tail,nose,round){
  const stations=[rear+.2,rear+.42,rear*.47,0,front*.46,front-.42,front-.2]
  const rise=x=>tail*(Math.max(0,-x/-rear)**3)+nose*(Math.max(0,x/front)**3)
  const ring=(v,width,inset)=>{
    const y=x=>base+(waist-base+rise(x))*v,z=w*width
    const end=(x,k)=>[[x-k*inset,y(x),0,x+k*.65],[x-k*(inset+.012),y(x),z*.63,x+k*.22],[x-k*(inset+.053),y(x),z*.89,x]]
    return [...end(rear,-1),...stations.map(x=>[x,y(x),z*(1-.042*(x/(x<0?rear:front))**4)]),...end(front,1).reverse()]
  }
  return [ring(0,.87,.13),ring(.23,.974,.035),ring(.53,1,0),ring(.81,1,.005),ring(.966,.965,.045),
    ring(1,.82,.08+round),[rear,rear*.65,0,front*.65,front].map(x=>[x-Math.sign(x)*(.11+round)*(x/(x<0?rear:front))**6,waist+.022+rise(x),0,x===rear?rear-.65:x===front?front+.65:x])]
}

// Front and rear rake are independent. Parameter t stays fixed at each
// pillar from sill to roof so the glass follows the shape of the cabin.
function cabinLines([back,front,rearTop,frontTop,shrink,round=false],w,low,high){
  const row=(v,k,width)=>{
    const a=back+(rearTop-back)*k,b=front+(frontTop-front)*k,y=low+(high-low)*v,r=w*width
    return [[a,y,0,0],[a+.018,y,r*.58,.7],[a+.07,y,r*.9,1.2],[a+(b-a)*.22,y,r,2],[(a+b)/2,y,r,3],[b-(b-a)*.2,y,r,4],[b-.07,y,r*.9,4.4],[b-.018,y,r*.6,4.7],[b,y,0,5]]
  }
  return [row(0,0,1),row(.27,.21,1-shrink*.2),row(.56,.48,1-shrink*.49),row(.83,round?.66:.78,1-shrink*.8),row(round?.923:.947,1,1-shrink),row(.98,1.06,.64),[0,1,2.5,4,5].map(t=>[rearTop+(frontTop-rearTop)*(.06+.88*t/5),high,0,t])]
}

export function coachwork({length,width,height,base,waist,tail=0,nose=0,round=.025,axles,tyre,cabin,windows,paint,roof,trim=chrome,seatX,doors,cloth=['#28282a','leather'],flare,details}){
  const front=length/2-.078,rear=-front,w=width/2,[back,screen]=cabin,[r,wide,rim]=tyre
  const lines=shellLines(rear,front,w,base,waist,tail,nose,round)
  const panes={
    back:[hole([0,1.23],[.5,3.55],.09,.24,{ends:'b'}),{middle:'a',trim}],
    front:[hole([4.32,5],[.49,3.58],.07,.21,{ends:'a'}),{middle:'b',trim}]
  }
  for(const [a,b] of windows)panes[a]=[hole([a,b],[.47,3.56],.09,.25),{trim}]
  const arches=axles.map(([x])=>({x,y:r,r:r+.045,high:r+.052,lip:flare?.028:.009,look:flare||paint}))
  const body={lines,arches,below:3.85,creases:round<.04?[3]:[],open:{from:back+.09,to:screen-.09,z:w*.71,lo:4.2}}
  const cabinSkin={lines:cabinLines(cabin,w*.931,waist-.041,height),panes,layers:roof?[{look:paint,to:3.7},{look:roof,from:3.7}]:undefined}
  const own=bodywork({paint,body,cabin:cabinSkin}),{kit,both,seam,handle,s,c,draw}=own,{pad,box,bar,ball,tube}=kit
  box([0,base,0],[length-.46,.045,width*.73],dark)
  for(const [x,track] of axles)bar([x,r,-track/2],[x,r,track/2],.04,dark)
  // Door joints, trim and right-hand driving position
  for(const [a,b] of doors){
    seam([[a,waist-.045],[a,base+.14],[a+.045,base+.085],[b-.04,base+.085],[b,base+.13],[b,waist-.045]])
    handle(a+.118,waist-.118,.125,trim)
  }
  draw.trim(s,span(rear+.21,front-.21,50).map(t=>[t,3.09]),.007,trim,{off:.006})
  both(z=>{
    seat(kit,[seatX,base+.17,w*.448*z],w*.625,cloth,{back:height-waist+.043,deep:.42,thick:.094,pleats:6})
    const mount=c.at(4.23,.54),mirror=[mount[0]-.04,mount[1]+.067,z*(w-.019)]
    bar([mount[0],mount[1],z*mount[2]],mirror,.012,trim)
    pad(mirror,[.056,.087,.113],trim,[0,-z*.24,0],.021)
    pad([mirror[0]-.028,mirror[1],mirror[2]],[.012,.07,.095],steel,[0,-z*.24,0],.005)
    const p=(u,v)=>{const [x,y,a]=c.at(u,v);return [x+.009,y,z*a]}
    tube([p(4.56,.37),p(4.74,.94),p(4.96,1.12)],.005,black,{n:5})
    pad([rear-.004,base+.21,w*.765*z],[.048,.078,.115],red,[],.009)
  })
  pad([screen-.17,waist-.065,0],[.255,.17,w*1.52],black,[],.034)
  steering(kit,[seatX+.32,waist-.018,w*.448],.166,{look:black,metal:trim,column:.33,lean:.53})
  bar([seatX+.15,base,0],[seatX+.105,base+.39,0],.012,steel)
  ball([seatX+.105,base+.39,0],.035,black)
  tube([[rear+.86,base-.024,-w*.46],[rear+.27,base+.025,-w*.46],[rear-.035,base+.035,-w*.46]],.03,steel)
  for(const end of [rear,front]){
    const sign=Math.sign(end),y=base+.17+(end===rear?tail:nose)*.28
    pad([end+sign*.012,y,0],[.125,.094,width*.958],trim,[],.033)
    pad([end+sign*.075,y,0],[.012,.09,.34],black,[],.005)
  }
  const grille=(y,half,h,n,vertical=false)=>{
    pad([front+.003,y,0],[.044,h,2*half],dark,[],.015)
    for(let i=1;i<=n;i++){
      const q=2*i/(n+1)-1
      box([front+.025,y+(vertical?0:q*h/2),vertical?q*half:0],[.013,vertical?h:.009,vertical?.012:half*2],trim)
    }
  }
  const lamps=(y,offset,size,tilt=0)=>both(z=>{
    lamp(kit,[front+.026,y,z*offset],size,{tilt,bowl:paint,ringed:trim,dome:.32})
    pad([front-.012,y-size-.046,z*offset],[.044,.049,.112],amber,[],.012)
  })
  details({...own,front,rear,w,grille,lamps,paint,trim,waist,base})
  const pair=wheel({r,wide,rim,colour:tyre[3]||steel,n:tyre[4]||8,capR:rim*.53,...tyre[5]})
  return rolling(kit.made(),axles.flatMap(([x,track])=>[[x,r,track/2,pair],[x,r,-track/2,pair]]))
}
