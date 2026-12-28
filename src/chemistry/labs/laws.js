// The laws behind the experiments of the chemistry laboratory, without any drawing, so that src/chemistry.test.js can check them. docs/chemistry.md names the sources.
export const R=8.314462,F=96485.332
/** Volume of a mole of gas at 20 °C and 1.013 bar, in cm³. */
export const MOLAR=24055

/** Gas or metal set free by a current: amount in moles after Faraday. z electrons for each piece. */
export const freed=(amperes,seconds,z)=>amperes*seconds/(z*F)

/** Standard potentials in volts, charge of the ions, colour of the metal and of its solution. */
export const metals={
  Mg:[-2.372,2,'#d7dbdc','#dfeef0'],Zn:[-.762,2,'#a9b4bb','#e3eff2'],Fe:[-.447,2,'#7d8387','#cfe3b8'],Ni:[-.257,2,'#c3bfb2','#7fce9a'],Sn:[-.138,2,'#cfd3d4','#e6eff0'],
  Pb:[-.126,2,'#6f7780','#e3ecee'],Cu:[.342,2,'#c9733f','#3f9fe0'],Ag:[.7996,1,'#e8eaea','#e8f0f2']
}
/** Voltage of a cell at 25 °C after Nernst; the concentrations in mol/l. */
export const voltage=(base,noble,lean=1,rich=1)=>metals[noble][0]-metals[base][0]+R*298.15/F*(Math.log(rich)/metals[noble][1]-Math.log(lean)/metals[base][1])

/** Two half cells side by side, 1 mol/l each, but weak mol/l around the nobler metal (around the right one if both are the same). The anode is the side with the lower potential, which can change when the ions are few. Gives the side of the anode (0 left, 1 right), the volts and the ions of both sides; without a voltage anode is -1. */
export function halves(left,right,weak=1){
  const thin=metals[left][0]>metals[right][0]?0:1,ions=[thin?1:weak,thin?weak:1],volts=voltage(left,right,...ions)
  return {anode:Math.abs(volts)<1e-9?-1:volts>0?0:1,volts:Math.abs(volts),ions}
}

/** Boiling mixtures of ethanol and water: vapour pressures after Antoine (mmHg, °C), van Laar for how the two disturb each other, his second number set so that the mixture that no distilling can part comes out as measured (95.6 % by mass). x is the mole fraction of ethanol. */
const A12=1.6798,A21=.955
const antoine={ethanol:t=>10**(8.1122-1592.864/(t+226.184)),water:t=>10**(8.07131-1730.63/(t+233.426))}
export function boil(x){
  const y=1-x,a=x<=0?A12:x>=1?0:A12*(A21*y/(A12*x+A21*y))**2,b=x<=0?0:x>=1?A21:A21*(A12*x/(A12*x+A21*y))**2
  let low=70,high=101
  const parts=t=>[x*Math.exp(a)*antoine.ethanol(t),y*Math.exp(b)*antoine.water(t)]
  for(let i=0;i<40;i++){const t=(low+high)/2,[p,q]=parts(t);if(p+q>760)high=t;else low=t}
  const [p,q]=parts(low);return {t:low,vapour:p/(p+q)}
}
export const massOf=x=>x*46.07/(x*46.07+(1-x)*18.015),molesOf=m=>m/46.07/(m/46.07+(1-m)/18.015)
const strength=[[0,0],[.05,6.2],[.1,12.4],[.2,24.5],[.3,36.2],[.4,47.4],[.5,57.8],[.6,67.7],[.7,76.9],[.8,85.5],[.9,93.3],[.956,97.2],[1,100]]
const between=(rows,x)=>{const i=Math.max(1,rows.findIndex(r=>r[0]>=x)),[a,p]=rows[i-1],[b,q]=rows[i];return p+(q-p)*(x-a)/(b-a)}
/** Per cent by volume, as on a bottle, from the share of the mass; and back. */
export const volumeOf=m=>between(strength,Math.max(0,Math.min(1,m)))
export const massFrom=v=>between(strength.map(([a,b])=>[b,a]),v)

/** Grams of salt that 100 g of water hold at 0, 20, 40 ... 100 °C. */
export const salts={vitriol:[23.1,32,44.6,61.8,83.8,114],alum:[3,5.9,11.7,24.75,71,154],nitre:[13.9,31.6,61.3,106,167,245],salt:[35.7,35.9,36.4,37,38,39.2]}
export const holds=(id,celsius)=>{const k=Math.max(0,Math.min(4.9999,celsius/20)),i=k|0,own=salts[id];return own[i]+(own[i+1]-own[i])*(k-i)}

/** N₂O₄ ⇌ 2 NO₂: the constant in bar at a temperature in kelvin. */
export const splitting=kelvin=>Math.exp(-57200/(R*kelvin)+175.8/R)
/** Share of the double molecules that are split. moles counts them as if none were, litres is the room they have. */
export function share(moles,litres,kelvin){
  const c=splitting(kelvin)/(R*kelvin/100)*litres/moles // K = 4a²n/((1-a)V)
  return (-c+Math.sqrt(c*c+16*c))/8
}

/** Liquids in a dish at 20 °C: surface tension in N/m, density in g/cm³, angle in degrees at which a drop meets glass. */
export const liquids={mercury:[.4865,13.53,140],water:[.0728,.998,20]}
/** Height in mm of a wide pool that lies on glass: gravity flattens it, surface tension holds it together. */
export const poolHeight=id=>{const [pull,dense,angle]=liquids[id];return 2e3*Math.sqrt(pull/(dense*1e3*9.81))*Math.sin(angle*Math.PI/360)}
/** Swings in a second of a flat drop, radius in mm, whose edge has n tips (Rayleigh and Lamb, for a cylinder). .42 N/m is the surface tension of mercury under dilute acid. */
export const beats=(n,radius,pull=.42)=>Math.sqrt(n*(n*n-1)*pull/(13530*(radius/1e3)**3))/(2*Math.PI)
/** Share of a ball that lies below a level, which stands depth radii above the ball's lowest point. */
export const sunk=depth=>{const d=Math.max(0,Math.min(2,depth));return d*d*(3-d)/4}

/** Speed of a chemical wave in mm a minute after Field and Noyes: 0.04 cm/s times the root of acid times bromate, both in mol/l. */
export const waveSpeed=(acid,bromate=.3)=>24*Math.sqrt(acid*bromate)
const mass={Zn:65.38,Pb:207.2,Cu:63.546,Ag:107.868}
/** Grams that grow and grams of the wire that dissolve when so many moles of ions become metal. */
export const displaced=(wire,ion,moles)=>metals[wire][0]<metals[ion][0]?{grown:moles*mass[ion],dissolved:moles*metals[ion][1]/metals[wire][1]*mass[wire]}:{grown:0,dissolved:0}
/** Seconds until iodate and hydrogen sulphite (mol/l) turn starch blue, and never if the sulphite can use up all the iodate: IO₃⁻ + 3 HSO₃⁻ → I⁻ + 3 SO₄²⁻ + 3 H⁺. */
export const blueAfter=(iodate,sulphite,celsius)=>sulphite>=3*iodate?Infinity:.005/(iodate*sulphite)*Math.exp(28970/R*(1/(celsius+273.15)-1/296.15))
