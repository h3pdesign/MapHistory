import {dice,level,rate} from './soundTools.js'
import {lay} from './recorded.js'
import {sheet} from './smallArms.js'

// Short illustrative sound effects for silent exhibits. The same identifier
// gives the same timing and timbre on the web and Apple TV. Mono, 32 kHz.
export function modelFoley(kind,id){
  const key=String(id),roll=dice(kind+' '+key),s=sheet(rate,2.2,Math.floor(dice([...key].reverse().join('')+kind)()*65000)),pitch=.74+roll()*.52
  const tap=(at,hz,decay,gain)=>s.tap(at,hz*pitch,decay,gain)
  const brush=(at,low,high,decay,gain,rise=.01)=>s.hiss(at,decay,gain,low*pitch,high*pitch,rise)
  const air=()=>{brush(0,84,510,.7,.21,.33);brush(.5,370,1350,.38,.07,.29)}
  const steps=(pace,count,weight)=>{
    for(let i=0;i<count;i++){
      const t=.1+i*pace+.045*roll()
      if(lay(s.d,'step',t,weight,{seed:roll()*99,tune:.9+.2*roll()}))continue
      tap(t,125+roll()*48,.022,weight);brush(t,140,1100,.036,.43,.003)
      brush(t+.052,630,3600,.048,.12+.07*roll())
    }
  }
  const water=()=>{
    if(lay(s.d,'splash',.02,.9,{seed:roll()*99,tune:pitch,long:2.1}))return
    brush(.02,75,620,.58,.35,.17)
    for(let i=0;i<16;i++){
      const t=.1+roll()*1.5
      tap(t,530+roll()*1150,.015+roll()*.024,.09+.14*roll());brush(t,420,3100,.036,.06)
    }
  }
  const gears=()=>{
    const pace=.1+.045*roll()
    for(let i=0;i<11;i++){
      const t=.04+i*pace
      tap(t,410+roll()*35,.024,i%2?.28:.49);tap(t+.032,1780,.011,.16)
      brush(t+.012,330,1900,.042,.11)
    }
  }
  if(kind==='castle'||kind==='city'){
    air();steps(.35+roll()*.075,5,.5)
    if(kind==='castle'){
      // A latch and a heavy door, with a stone courtyard's short reflections.
      tap(.09,1390,.033,.29);tap(.15,370,.05,.62)
      for(let i=0;i<31;i++)tap(.23+i*.017+roll()*.006,530-i*6,.009,.08+.08*roll())
      s.echoes(.14,.08,1400)
    }else{
      brush(.18,230,1100,.57,.23,.23)
      for(let i=0;i<13;i++)tap(.6+.078*i+roll()*.025,230+roll()*67,.028,.18)
    }
  }else if(kind==='body'||kind==='life'){
    if(/meal|kidney|womb|egg|sperm|germ/i.test(key))water()
    else if(/elbow|reflex|bone|knee|joint/i.test(key)){brush(.04,160,850,.34,.19,.16);tap(.4,185,.03,.57);tap(.48,430,.018,.25)}
    else{
      const cycle=.72+roll()*.18
      for(let i=0;i<3;i++){
        const t=.06+i*cycle
        tap(t,84,.05,.63);tap(t+.18,123,.037,.34);brush(t,74,260,.055,.32)
      }
      brush(.08,320,1400,.48,/breath|lung/i.test(key)?.34:.1,.25)
      brush(.93,145,920,.38,.15,.19)
    }
  }else if(kind==='animal')steps(.24+roll()*.16,5,.4+.5*roll())
  else if(kind==='swim')water()
  else if(kind==='fly'){
    const pace=.17+roll()*.17
    for(let i=0;i<5;i++){brush(.05+i*pace,135,950,.083,.46,.028);brush(.11+i*pace,1300,5200,.052,.09,.019)}
  }else if(kind==='element'&&/^(H|He|N|O|F|Ne|Cl|Ar|Kr|Xe|Rn)$/.test(key)){
    tap(.05,1700,.015,.26);brush(.08,1300,6900,.42,.18,.04);brush(.17,360,1200,.32,.11,.08)
  }else if(kind==='element'&&/^(Hg|Br)$/.test(key))water()
  else if(kind==='element'||kind==='wood'||kind==='stone'){
    // A material study: short dull knocks on wood, sharper chips on stone,
    // a longer irregular ring for a specimen under glass.
    const [hz,decay,high]=kind==='wood'?[260,.042,1100]:kind==='stone'?[680,.023,3800]:[1390,.15,4700]
    for(const t of [.09,.35+.21*roll(),1.04+.12*roll()]){
      tap(t,hz,.92*decay,.6);tap(t+.002,hz*2.69,decay*.5,.17)
      brush(t,350,high,.03,.24,.002);brush(t+.045,500,high,.075,.05)
    }
  }else if(kind==='rocket'){
    brush(0,280,4100,.52,.24,.06);brush(.09,48,380,.87,.9,.13)
    for(let i=0;i<58;i++)s.blast(.17+roll()*1.49,.001+roll()*.005,roll()*.24)
  }else if(kind==='craft'){
    // Internal mechanisms and pressure venting, not sound travelling in space.
    if(key.includes('rover')){gears();brush(.06,150,1800,.61,.16,.12)}
    else{tap(.07,480,.038,.45);tap(.16,230,.048,.64);brush(.19,800,4000,.37,.14,.08);brush(.22,170,850,.38,.22,.11)}
  }else if(kind==='battle'||kind==='naval'){
    if(kind==='naval')water();else steps(.28,5,.72)
    for(let i=0;i<4;i++){const t=.24+roll()*1.25;if(lay(s.d,'sword',t,.7,{seed:roll()*99,tune:.9+.2*roll()}))continue;tap(t,270+roll()*150,.038,.35);tap(t+.006,2100+roll()*430,.073,.12);brush(t,550,3400,.035,.16)}
  }else if(kind==='machine'&&/microscope|telescope|reflector|fakhri/.test(key)){
    // Turn the focus ring twice and ease the glass tube against its stop.
    for(const t of [.09,.82]){
      brush(t,360,2400,.17,.13,.06)
      for(let i=0;i<8;i++)tap(t+i*.028,590+roll()*75,.009,.12)
      tap(t+.25,310,.016,.39);tap(t+.253,2410,.06,.12)
    }
  }else if(kind==='machine'&&key==='leo-weather'){
    air();tap(.17,430,.029,.28);tap(.92,390,.031,.24)
  }else gears()
  const data=level(s.d,.09)
  for(let i=0;i<rate*.12;i++)data[data.length-1-i]*=i/(rate*.12)
  data[0]=0
  return data
}
