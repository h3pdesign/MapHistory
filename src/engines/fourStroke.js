// A four-stroke engine as a simple model: slider crank, gas in the cylinder, heat of the fuel, losses to the walls.
// Angles run over two turns from 0, the piston at the top before the intake. Pressures are bar above nothing.
export const TAU=2*Math.PI,round=2*TAU
const gamma=1.35,room=300,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))

/** Place of the piston from 0 at the top to 1 at the bottom. long is the connecting rod over the crank. */
export const slide=(turn,long)=>(1-Math.cos(turn)+long-Math.sqrt(long*long-Math.sin(turn)**2))/2
/** Opening of a valve from 0 to 1 between two angles, which may lie across the start of the round. */
export function lift(turn,from,to){
  const f=((turn-from)%round+round)%round/(((to-from)%round+round)%round)
  return f<1?Math.min(1,1.7*Math.sin(Math.PI*f)**1.2):0
}
export const strokeOf=turn=>Math.floor((turn%round+round)%round/Math.PI)

/**
 * o: bore and stroke in metres, long, ratio of compression, turns per minute, inertia, inlet and outlet the openings of the valves at an angle, fire the pair of angles between which the fuel burns,
 * burn(f) the share of the fuel burnt, wall the loss of heat, heat the heat of a full charge in bar times the swept volume,
 * charge(state) the share of it for the next stroke, load(state) the resisting torque in newton metres.
 */
export function createFourStroke(o){
  const swept=Math.PI*o.bore**2/4*o.stroke,rest=1/(o.ratio-1)
  const s={turn:.3,speed:o.rpm*TAU/60,pressure:1,mass:1+rest,heat:room,at:0,fuel:.7,share:.7,power:0,burning:false,trace:[],flow:{in:0,out:0,fuel:0,water:0},...o.state}
  let work=0,span=0
  function step(dt){
    const now=s.turn,next=now+s.speed*dt,x=slide(now,o.long),y=slide(next,o.long),v=x+rest,w=y+rest
    const inlet=o.inlet(now),outlet=o.outlet(now),before=s.pressure
    s.pressure*=(v/w)**gamma
    // Open valves bring the pressure towards that of the air outside.
    const pass=(inlet+outlet)*o.breath*dt/w
    if(pass){
      const goal=1+(s.pressure-1)*Math.exp(-pass),fresh=goal>s.pressure&&inlet?room:s.heat
      s.mass=Math.max(.02,s.mass+(goal-s.pressure)*w*room/fresh/gamma)
      s.pressure=goal
    }
    const [from,to]=o.fire
    if(now<from&&next>=from)s.share=s.fuel
    const part=a=>o.burn(clamp((a-from)/(to-from)))
    s.burning=now>=from&&now<=to
    if(next>from&&now<to)s.pressure+=(gamma-1)*o.heat*s.share*(part(next)-part(now))/w
    s.heat=s.pressure*w/s.mass*room
    s.pressure=Math.max(.3,s.pressure-(gamma-1)*o.wall*(s.heat-o.wallHeat)*dt/w)
    s.heat=s.pressure*w/s.mass*room
    const force=((before+s.pressure)/2-1)*1e5*swept*(y-x)
    work+=force;span+=dt
    s.speed=Math.max(o.rpm*TAU/60*.2,s.speed+(force/(s.speed*dt)-o.load(s))/o.inertia*dt)
    s.fuel=o.charge(s,dt)
    s.flow.in+=inlet*Math.abs(y-x)*60;s.flow.out+=outlet*Math.abs(y-x)*60;s.flow.water+=s.speed*dt*4
    s.trace.push([y,s.pressure])
    s.at=y
    if(next>=round){
      s.power=s.last?s.power+(work/span/1000-s.power)*.5:work/span/1000
      work=span=0
      s.last=s.trace;s.trace=[]
    }
    s.turn=next%round
  }
  const fine=.012
  return {
    state:s,
    run(seconds){for(let left=seconds;left>1e-7;){const by=Math.min(left,fine/s.speed);step(by);left-=by}},
    /** Turns the engine forward to an angle, at the speed it has. */
    turnTo(turn){
      const speed=s.speed
      for(let way=((turn-s.turn)%round+round)%round;way>1e-6;){const by=Math.min(way,fine);step(by/s.speed);s.speed=speed;way-=by}
    }
  }
}
