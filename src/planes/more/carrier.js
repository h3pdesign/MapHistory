import {aircraft,seahawkBody} from '../../carrierAircraft.js'
import {airscrew,ball,box,canopy,colour,turned,wheel} from '../../navalPlaneParts.js'
import {rotor} from './sovietLarge.js'
import {rows} from './carrierData.js'

const sides=[1,-1]
const grey=(top='#929da5',under='#c3c9cc')=>({top:[top],side:top,under,frame:'#464e55',limit:-.34,spinner:'#656c70'})
// Coordinates on the carrier count forward from the middle and up from
// the deck. Gallery stations run aft from the nose, centred on the fuselage.
function form({deck,length:L,span,crew},swept){
  const d=aircraft[deck],nose=d.rings[0][0],aft=Math.min(d.tail[2][0],d.tail[3][0],d.rings.at(-1)[0],d.nozzles?.[0][0]??0)
  const x=f=>(nose-f)*L/(nose-aft),y=h=>h-2.2,section=([f,h,w,r,k=2])=>[x(f),w,r,y(h),k]
  const [fin,q,lean]=d.fins,wing=swept||d.deployed||d.wing
  const panel=(points,height,width,rise=0)=>{
    const [a,b,c,e]=points,inner=a[1],outer=width??b[1]
    return [[inner,x(a[0]),x(e[0])-x(a[0]),y(height),.085],[outer,x(b[0]),x(c[0])-x(b[0]),y(height)+rise,.065]]
  }
  const main=panel(wing,d.wingHigh||2.15,span/2)
  if(d.root){
    const [[f,z]]=d.root
    main.unshift([z,x(f),main[0][1]+main[0][2]-x(f),main[0][3],.056])
  }else main[0][0]=Math.min(main[0][0],.49)
  if(deck==='phantom'){
    const [a,b]=main
    main.splice(1,0,a.map((v,i)=>v+(b[i]-v)*.68))
    b[3]+=.42
  }
  const stabilizer=panel(d.tail,d.tailHigh||2.1,undefined,deck==='phantom'?-.92:0)
  stabilizer[0][0]=Math.min(stabilizer[0][0],.33)
  const fins=[{z:q,round:.06,s:[[y(fin[0][1]),x(fin[0][0]),x(fin[3][0])-x(fin[0][0]),0,.07],[y(fin[1][1]),x(fin[1][0]),x(fin[2][0])-x(fin[1][0]),0,.07]]}]
  if(d.dome)fins.push({...fins[0],z:1.5})
  const glass=d.canopy.map(section).map(([a,w,r,h])=>[a,w,r*1.52,h-r*.52])
  const paint=deck==='lightning'?grey('#555f6a','#747e8b'):deck==='skyhawk'||deck==='phantom'?grey('#b2b4b1','#ebeae1'):grey()
  return {L,span,paint,body:d.rings.map(section),round:.052,tailRound:.05,wing:main,tail:stabilizer,fins:lean?[]:fins,
    signs:{kind:'usa',wing:[span*.353,.51,.36],body:[L*.575,.02,.28],letters:[{text:'NAVY',x:L*.701,y:.08,h:.225,colour:'#404851'}]},
    extra(kit){
      const {mounted,rod,materials:{dark,steel}}=kit,skin=colour(kit,'skin')
      // Splayed fins: shear each vertical aerofoil away from the centreline.
      if(lean)for(const side of sides){
        const [points,idx]=kit.blade(fins[0].s,{upright:true,z:q*side,round:.07})
        for(const p of points)p[2]+=side*lean*(p[1]-fins[0].s[0][0])
        kit.skin(points,idx)
      }
      canopy(kit,{s:glass,bars:mounted?[]:[0,1],hoops:mounted?[]:crew===1?[1]:[1,2,3],frame:.023})
      if(!mounted){
        for(const i of crew>1?[1,2]:[2])for(const offset of crew===4?[-.31,.31]:[0]){
          const [a,,,h]=glass[i]
          box(kit,a+.2,h+.19,offset,[.24,.39,.33],dark)
          ball(kit,a+.075,h+.306,offset,[.143,.154,.128],steel)
        }
        // Arresting hook retracted against the underside.
        rod([L*.72,-.63,0],[L*.946,-.61,0],.047,steel)
        rod([L*.946,-.61,0],[L*.933,-.735,0],.057,dark)
      }
      if(d.pod){const [f,h,l,r]=d.pod;ball(kit,x(f),y(h),0,[l,r,r],skin)}
      for(const side of sides){
        if(d.engines){
          const [z,h,w,r,a,b]=d.engines
          kit.skin(...kit.rings([[x(a),w*.94,r*.94,y(h),3],[x(a-1),w,r,y(h),3],[x(b+1),w,r,y(h)],[x(b),w*.82,r*.8,y(h)]],{z:z*side,around:mounted?8:28}))
          if(!d.props)ball(kit,x(a),y(h),z*side,[.03,r*.83,w*.84],dark)
          if(deck==='prowler')ball(kit,x(b),y(h),z*side,[.06,r*.67,w*.72],dark)
        }else{
          const z={hornet:1.22,lightning:1.16,phantom:1.08,skyhawk:.74}[deck],f={hornet:2.48,lightning:3.26,phantom:3.18,skyhawk:1.94}[deck]
          const a=x(f),v=deck==='hornet'?-.42:-.04,r=deck==='skyhawk'?.34:.53
          kit.skin(...kit.rings([[a,r*.69,r,v,3.8],[a+.57,r*.74,r,v,3.4],[a+2.56,r*.46,r*.52,v]],{z:z*side,around:mounted?9:24}))
          box(kit,a-.01,v,z*side,[.034,r*1.69,r*1.08],dark)
        }
        if(d.props){const [f,z,h,r]=d.props;airscrew(kit,{x:x(f),y:y(h),z:side*z,r,blades:4,spinner:[.24,.48]})}
        if(d.dome)rod([x(-.45),1,side*.73],[x(-1.6),3.12,side*.53],.126,skin)
        if(!mounted)for(const [f,z,long,r] of d.stores||[]){
          if(!z&&side<0||z>=span/2)continue
          const a=x(f)
          box(kit,a,-.46,z*side,[long*.42,.508,.1],skin)
          ball(kit,a,-.748,z*side,[long/2,r,r],colour(kit,'under'))
        }
      }
      if(d.dome){const [f,h,r]=d.dome;ball(kit,x(f),y(h),0,[r,.47,r],skin);ball(kit,x(f),y(h),0,[r+.028,.194,r+.028],dark)}
      for(const [f,z,r] of d.nozzles||[])for(const side of z?sides:[1]){
        const a=x(f)
        turned(kit,[[a-1.25,r],[a-.32,r*.94],[a,r*.81],[a-.13,r*.68],[a-.3,.001]],{y:-.15,z:z*side,material:dark})
      }
      for(const [f,z] of d.wheels)for(const side of z?sides:[1]){
        const a=x(f),r=z?.37:.292
        rod([a,r-2.2,z*side],[a-.17,z?-.25:-.55,z*side*.8],.094,steel,8)
        if(mounted)box(kit,a,r-2.2,z*side,[r*1.64,r*2,.24],dark)
        else{
          rod([a,r-1.97,z*side],[a+.59,-.34,z*side*.68],.043,steel)
          wheel(kit,a,r-2.2,z*side,r,.186)
        }
      }
    }}
}

function helicopter({length:L,span}){
  const origin=4.7,x=f=>origin-f,y=h=>h-1.6
  return {L,span,paint:grey(),body:seahawkBody.map(([f,h,w,r,k=2])=>[x(f),w,r,y(h),k]),
    wing:[[0,13.07,.945,.8],[2.1,13.13,.731,.8]],round:.08,
    fins:[{round:.12,s:[[.9,12.5,1.56,0,.12],[3,14.18,.82,0,.07]]}],
    windows:[{x:2.04,w:.85,h:.64,y:.29},{x:3.4,w:.83,h:.64,y:.28,n:2,step:1.27}],
    signs:{kind:'usa',body:[6.23,.12,.32],letters:[{text:'NAVY',x:8.45,y:.52,h:.31,colour:'#3c4248'}]},
    extra(kit){
      const {rod,materials:{dark,steel},mounted}=kit
      kit.cabin({s:[[.04,.24,.14,.12],[.45,.849,.412,.362],[1.45,1.067,.49,.52],[1.77,.985,.41,.62]],square:3,bars:[0,.16,.25,.34,.5]})
      for(const side of sides){
        const z=side*.593
        kit.skin(...kit.rings([[2.8,.33,.32,1.34],[3.36,.5,.5,1.38],[5.94,.459,.445,1.38],[7.09,.28,.284,1.14]],{z,around:mounted?8:22}))
        ball(kit,2.77,1.34,z,[.083,.284,.28],dark)
        rod([3.3,-.24,z],[3.2,-1.23,1.38*side],.085,steel)
        if(!mounted)wheel(kit,3.2,-1.23,1.38*side,.37,.229)
        else box(kit,3.2,-1.23,1.38*side,[.55,.74,.233],dark)
      }
      rod([10.1,.375,0],[10.1,-1.3,0],.077,steel)
      if(!mounted)wheel(kit,10.1,-1.3,0,.3,.162)
      else box(kit,10.1,-1.3,0,[.45,.6,.18],dark)
      rod([4.5,1.18,0],[4.5,2.3,0],.178,steel)
      rod([14.51,2.8,0],[14.51,2.8,.41],.113,steel)
      rotor(kit,[4.5,2.3,0],span/2,4,{chord:.486,droop:.032})
      rotor(kit,[14.51,2.8,.41],1.68,4,{chord:.243,side:1,hub:.5})
    }}
}

export const carriers=Object.fromEntries(rows.map(row=>[row.id,row.deck==='seahawk'?helicopter(row):form(row)]))
export const deckForms=Object.fromEntries(rows.map(row=>[row.deck,carriers[row.id]]))

// A deck uses the gallery airframe with the panels above the hinge raised.
// The Hawkeye twists its panels aft and the helicopter stows its blades,
// both retain their purpose-made parked silhouettes in superCarrier.js.
function parked(name,open){
  const d=aircraft[name]
  if(!d||d.dome)return
  if(d.deployed)return form({...rows.find(r=>r.deck===name),span:d.wing[1][1]*2},d.wing)
  if(!d.fold)return open
  const hinge=d.fold[0],end=open.wing.at(-1),inner=open.wing.at(-2),t=(hinge-inner[0])/(end[0]-inner[0])
  const joint=inner.map((v,i)=>v+(end[i]-v)*t)
  return {...open,wing:[...open.wing.slice(0,-1),joint],extra(kit){
    open.extra(kit)
    for(const side of sides){
      const [points,idx]=kit.blade([joint,end],{side,round:.05})
      for(const p of points){
        const height=p[1]-joint[3],reach=p[2]*side-hinge
        p[1]=joint[3]+reach*.993-height*.118
        p[2]=side*(hinge-height*.993-reach*.118)
      }
      kit.skin(points,idx)
    }
  }}
}
export const parkedForms=Object.fromEntries(Object.entries(deckForms).map(([name,open])=>[name,parked(name,open)]))
