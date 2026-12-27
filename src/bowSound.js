// The sounds of bows and crossbows, made in the browser like those of src/gunSound.js, which plays them.
/** A string that is let go: the tone falls as it comes to rest, and it slaps the wood. pitch in Hz, long: how long it hums. */
export function string(context,at,out,{pitch=150,loud=1,long=.28}={}){
  for(const [of,level,type] of [[1,.55,'triangle'],[2.02,.22,'sine'],[3.1,.1,'sine']]){
    const tone=context.createOscillator(),g=context.createGain()
    tone.type=type;tone.frequency.setValueAtTime(pitch*of*1.7,at);tone.frequency.exponentialRampToValueAtTime(pitch*of,at+.05)
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level*loud,at+.004);g.gain.exponentialRampToValueAtTime(.0005,at+long/of**.6)
    tone.connect(g).connect(out);tone.start(at);tone.stop(at+long+.02)
  }
}
/** Each kind: seconds that it lasts, and what is heard. tap is a knock, hiss air or cloth, creak wood under load. */
const kinds={
  arrow:[.75,({tap,hiss})=>{string(...tap.at,{pitch:125,loud:.8});tap(0,420,.03,.55);hiss(.012,2900,900,.42,.34,.05)}],
  bolt:[.7,({tap,hiss})=>{tap(0,2300,.012,.5);string(...tap.at,{pitch:88,loud:1,long:.22});tap(.008,210,.07,1);tap(.016,900,.025,.5);hiss(.015,3400,1200,.3,.3,.03)}],
  // Iron on iron and on a wooden shield
  clash:[.6,({tap})=>{tap(0,240+Math.random()*120,.035,.8);const ring=2300+Math.random()*1500;tap(.006,ring,.045,.3);tap(.01,ring*1.52,.06,.16)}],
  // The arrow strikes far off
  hit:[.3,({tap})=>{tap(0,170,.05,.7);tap(.004,900,.015,.3)}],
  quiver:[.5,({tap,hiss})=>{hiss(0,1500,3200,.3,.16,.14);for(const [s,p] of [[.03,2100],[.09,1700],[.2,2500]])tap(s,p,.01,.12)}],
  nock:[.15,({tap})=>{tap(0,1900,.011,.9);tap(.035,1200,.014,.5)}],
  // Wood and string take the load, slower and slower
  bend:[1.05,({creak})=>creak(.95,30,13,.32)],
  span:[1,({creak,tap})=>{tap(0,1300,.015,.15);creak(.85,42,18,.3)}],
  latch:[.2,({tap})=>{tap(0,2600,.012,1.1);tap(.03,1500,.018,.9)}]
}
export const bowSounds=Object.keys(kinds)
/** One of the sounds above. white: a second or more of noise to make it from. */
export function bowSound(context,at,out,white,kind){
  const [long,draw]=kinds[kind],pitch=.94+Math.random()*.12
  const noise=(from,to,type,q,a,length,level,attack)=>{
    const s=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain()
    s.buffer=white;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(from*pitch,a);f.frequency.exponentialRampToValueAtTime(to*pitch,a+length)
    g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(level,a+attack);g.gain.exponentialRampToValueAtTime(.0004,a+length)
    s.connect(f).connect(g).connect(out);s.start(a,Math.random());s.stop(a+length+.01)
  }
  const tap=(s,tone,length,level)=>noise(tone,tone*.8,'bandpass',4,at+s,length*5,level*3,.001)
  tap.at=[context,at,out]
  const hiss=(s,from,to,length,level,attack)=>noise(from,to,'bandpass',1.3,at+s,length,level,attack)
  // Many small cracks, unevenly spaced
  const creak=(length,first,last,level)=>{for(let s=0;s<length;s+=(1+Math.random()*.9)/(first+(last-first)*s/length))tap(s,520+Math.random()*380+300*s/length,.006+Math.random()*.006,level*(.35+Math.random()*.65))}
  draw({tap,hiss,creak})
  const end=context.createConstantSource?.()
  if(end){end.offset.value=0;end.connect(out);end.onended=()=>out.disconnect();end.start(at);end.stop(at+long+.3)}
}
