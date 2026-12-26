// Watt's double-acting engine as a mechanism: where each part stands at an angle of the planet wheel, and how steam, load and governor drive it.
// Lengths are centimetres in the plane of the drawing with y downwards and the axle of the beam at 0,0. Pressures are kilopascals above nothing.
const TAU=2*Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))

/** Half the beam, half the stroke, connecting rod, links of the parallel motion, and the centre of the sun wheel. */
export const size={arm:200,throw:61,rod:300,link:61,sun:[-194.5,300],bore:47.6,pistonRod:169,pumpRod:380,teeth:24,ball:45}
export const boiler=122,condenser=12,atmosphere=101.3
/** Rest angle of the governor's arms, and the angles at which it begins to close the throttle and has closed it. */
const arms=[.42,.5,.82]

// The meeting point of two circles, on the left of the way from a to b when side is 1.
function meet(a,ra,b,rb,side){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),along=(ra*ra-rb*rb+d*d)/(2*d),off=side*Math.sqrt(Math.max(0,ra*ra-along*along))
  return [a[0]+(along*dx+off*dy)/d,a[1]+(along*dy-off*dx)/d]
}
/** All joints at an angle of the planet wheel about the sun wheel. */
export function joints(turn){
  const {arm,rod,link,sun,teeth}=size
  const planet=[sun[0]+size.throw*Math.cos(turn),sun[1]+size.throw*Math.sin(turn)]
  const left=meet([0,0],arm,planet,rod,-1),end=[-left[0],-left[1]],half=[end[0]/2,end[1]/2],anchor=[arm,link]
  const corner=meet(half,link,anchor,arm/2,-1)
  // The four links form a parallelogram, so the head of the piston rod repeats the straight way of the pump rod at twice its size.
  const head=[end[0]+corner[0]-half[0],end[1]+corner[1]-half[1]],pump=[head[0]/2,head[1]/2]
  const lean=Math.atan2(planet[1]-left[1],planet[0]-left[0])
  // The planet wheel is fixed to its rod and cannot spin, therefore the sun wheel makes two turns for one.
  return {planet,left,end,half,anchor,corner,head,pump,tilt:Math.atan2(end[1],end[0]),lean,wheel:2*turn-lean+Math.PI-Math.PI/teeth,piston:head[1]+size.pistonRod,bucket:pump[1]+size.pumpRod}
}
// The ends of the stroke, found once.
const ways=Array.from({length:3600},(_,i)=>joints(i*TAU/3600).piston)
export const top=Math.min(...ways),bottom=Math.max(...ways),topTurn=ways.indexOf(top)*TAU/3600,bottomTurn=ways.indexOf(bottom)*TAU/3600
const between=(v,a,b)=>((v-a)%TAU+TAU)%TAU<((b-a)%TAU+TAU)%TAU
/** Whether the piston is on its way down. */
export const falling=turn=>between(turn,topTurn,bottomTurn)

/** Pegs on the plug rod push the valve lever over near each end of the stroke. It runs from -1, steam above the piston, to 1, steam below. */
const push=8
export function lever(turn){
  const at=(joints(turn).piston-top)/2,way=(bottom-top)/2
  return falling(turn)?2*clamp((at-(way-push))/push)-1:1-2*clamp((push-at)/push)
}
/** How far the two pairs of valves are open: steam above with outlet below, and the reverse. */
export const valves=turn=>{const v=lever(turn);return {down:clamp((-v-.35)/.65),up:clamp((v-.35)/.65)}}

const area=Math.PI*(size.bore/200)**2,spare=.08,metre=y=>y/100
/** The engine running. machines is the number of the 43 polishing machines at work. */
export function createEngine(){
  const s={turn:topTurn+.3,speed:TAU*25/60,balls:.62,open:.6,above:boiler,below:condenser,machines:32,power:7,flow:{steam:0,above:0,below:0,out:0,outAbove:0,outBelow:0,water:0},trace:[],wheel:0}
  const inertia=9000,friction=1050,perMachine=66
  let cycle={work:0,time:0}
  // One small step. free lets the speed follow steam and load, otherwise the wheel is turned by hand.
  function step(dt,free){
    const a=joints(s.turn),next=s.turn+s.speed*dt,b=joints(next),{down,up}=valves(s.turn),move=metre(b.piston-a.piston)
    const heads=[metre(a.piston-top)+spare,metre(bottom-a.piston)+spare]
    // Steam passes the throttle and a valve one after the other.
    const inlet=lift=>lift&&1/(1/(.1+2.6*s.open)+1/(9*lift)),outlet=lift=>9*lift
    const side=(p,room,grow,into,from)=>{
      const k=(inlet(into)+outlet(from))*dt/room,goal=k?(inlet(into)*boiler+outlet(from)*condenser)/(inlet(into)+outlet(from)):p
      const pressed=clamp(p-p*grow/room,condenser*.9,boiler*1.25)
      return goal+(pressed-goal)*Math.exp(-k)
    }
    s.above=side(s.above,heads[0],move,down,up)
    s.below=side(s.below,heads[1],-move,up,down)
    const force=(s.above-s.below)*1000*area,work=force*move
    if(free){
      const lever=metre(b.piston-a.piston)/(s.speed*dt),load=friction+perMachine*s.machines
      s.speed=Math.max(.35,s.speed+(force*lever-load)/inertia*dt)
      const spin=1.97*s.speed,want=Math.acos(clamp(9.81/(size.ball/100*spin*spin),Math.cos(1.1),Math.cos(arms[0])))
      s.balls+=(want-s.balls)*(1-Math.exp(-dt/.5))
    }
    s.open=clamp((arms[2]-s.balls)/(arms[2]-arms[1]),.03,1)
    const swept=Math.abs(move)*100,f=s.flow
    if(down){f.above+=swept;f.outBelow+=swept}
    if(up){f.below+=swept;f.outAbove+=swept}
    f.steam+=swept*Math.max(down,up);f.out+=swept*Math.max(down,up);f.water+=s.speed*dt*20
    const round=between(topTurn,s.turn,next)
    s.turn=next%TAU
    cycle.work+=work;cycle.time+=dt
    s.trace.push([(a.piston-top)/(bottom-top),s.above])
    if(round){
      s.power+=(cycle.work/cycle.time/1000-s.power)*.7
      cycle={work:0,time:0}
      s.last=s.trace;s.trace=[]
    }
  }
  const fine=.004
  return {
    state:s,
    run(seconds){for(let left=Math.min(seconds,.2);left>1e-6;left-=fine)step(Math.min(fine,left),true)},
    /** Turns the engine forward to an angle by hand at an even speed. */
    turnTo(turn){
      let way=((turn-s.turn)%TAU+TAU)%TAU
      for(;way>1e-6;way-=.01){const by=Math.min(.01,way);step(by/s.speed,false)}
    }
  }
}
