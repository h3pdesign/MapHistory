import {cannons,guns} from './land/artillery.js'
import {cannonOf,gunShot} from './recorded.js'
import {band,clamp,dice,noise,rate,TAU} from './soundTools.js'

// Read the same dimensions that draw the model. A number in a designation
// can be a year, a shot weight or a bore, so never parse it as a measurement.
export function modelBore(model){
  const c=cannons[model]
  if(c?.profile==='gatling'||c?.profile==='mitrailleuse')return .013
  return c?.calibre??guns[model]?.cal
}

// Illustrative sound design, not measured acoustics. A short howitzer has
// a hollow double thump, a long gun has a cutting report and a brake adds
// a sideways slap. Keep the barrel resonance audible above phone bass rolloff.
export function artilleryShot({cal,black=false,naval=false,speed=0,model},seed=1){
  const old=cannons[model],steel=guns[model],spec=old||steel
  const bore=clamp(modelBore(model)??cal??.12,.01,.55)
  const powder=spec?!!old:black,ratio=spec?spec.barrel/bore:naval?46:30
  const short=old?.howitzer||old?.unicorn||steel?.tilt>=.3&&ratio<32
  const key=dice([model,bore].join('/'))()*997+seed
  const real=powder?cannonOf((bore/.053)**3,key,{short}):gunShot(bore*1000,key,{want:.44,sharp:short?.6:naval?.8:1.1,most:naval?5:3.5})
  if(real)return real
  const reach=clamp((ratio-6)/44,0,1.3),mass=Math.sqrt(bore/.46)
  const snap=short?.46:powder?.66:steel?1:clamp((speed||780)/800,.5,1.35)
  const timbre=dice((model||'')+' barrel'),random=dice([model,bore,seed].join('/'))
  const pitch=(.89+.22*timbre())*(.99+.02*random())
  const body=clamp(119*(.1/bore)**.64,42,340)*pitch*(short?.72:1)
  const ring=clamp(615*(.1/bore)**.47*(1.34-reach*.64),230,2400)*pitch
  const tail=(.16+2.6*mass**1.65)*(short?1.26:naval?1.18:powder?1.09:1)
  const samples=new Float32Array(Math.ceil(rate*(tail+.08)))
  function burst(at,hz,q,length,gain,rise=.002){
    const start=Math.round(at*rate),n=Math.min(samples.length-start,Math.ceil(length*rate))
    const d=band(noise(n,random),hz,q)
    const drop=Math.exp(-6/n),level=gain*Math.sqrt(rate*q/hz)*.48
    let amp=level
    for(let i=0;i<n;i++,amp*=drop)samples[start+i]+=d[i]*amp*Math.min(1,i/(rate*rise))
  }
  burst(0,clamp((2300+3600*reach)*snap*pitch,700,8500),.7,.024+.095*mass,snap*(.46+.33*reach),.0004)
  burst(.003,ring,1.3,.14+tail*.3,.69,.003)
  burst(.007,body,.78,tail,.58+mass*.42,.009)
  burst(.018,body*2.85,1.1,tail*.72,.23+.31*mass,.015)
  if(short)burst(.055+mass*.08,ring*.63,2.4,.42*tail,.53,.012)
  if(steel?.brake)burst(.014,ring*2.6,.8,.13,.49)
  // Recoil of a wooden carriage or steel mount and its return.
  const recoil=.065+mass*.17+.05*timbre()
  burst(recoil,ring*(powder?.57:1.75),3,.085+mass*.21,powder?.32:.23)
  burst(recoil*1.52,ring*(naval?1.32:.76),4,.12,.15)
  let phase=0
  for(let i=0;i<samples.length;i++){
    const t=i/rate
    phase+=TAU*body*(.67+1.26*Math.exp(-t*29))/rate
    const wave=Math.sin(phase)+.36*Math.sin(phase*2.07)
    const v=samples[i]+.67*wave*Math.min(1,t/.004)*Math.exp(-t*20/tail)
    samples[i]=.94*Math.tanh(v)*Math.min(1,(samples.length-i-1)/320)
  }
  return samples
}
