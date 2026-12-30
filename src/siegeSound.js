import {string} from './bowSound.js'

// The sounds of the engines from before the cannon, made in the browser like those of src/gunSound.js, which plays them: timber, iron catches, ropes and
// the blow with which the arms are stopped. big: size of the engine from 0 to 1, a large one sounds deeper. long: seconds, for creak and swish.
export function siegeSound(context,at,out,{white,brown},kind,{big=.3,long=1}){
  const pitch=(1-.55*big)*(.95+Math.random()*.1)
  let end=at
  const noise=(buffer,type,from,to,s,length,level,attack=.002,q=1)=>{
    const n=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain()
    n.buffer=buffer;n.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(from,at+s);f.frequency.exponentialRampToValueAtTime(to,at+s+length)
    g.gain.setValueAtTime(0,at+s);g.gain.linearRampToValueAtTime(level,at+s+attack);g.gain.exponentialRampToValueAtTime(.0004,at+s+length)
    n.connect(f).connect(g).connect(out);n.start(at+s,Math.random());n.stop(at+s+length+.01);end=Math.max(end,at+s+length)
  }
  // Struck wood or iron rings with a few tones that do not fit each other.
  const struck=(tones,s,length,level)=>tones.forEach((tone,i)=>{
    const o=context.createOscillator(),g=context.createGain(),l=length/(1+i*.7)
    o.type='sine';o.frequency.setValueAtTime(tone*pitch,at+s);o.frequency.exponentialRampToValueAtTime(tone*pitch*.985,at+s+l)
    g.gain.setValueAtTime(0,at+s);g.gain.linearRampToValueAtTime(level/(1+i*.6),at+s+.002);g.gain.exponentialRampToValueAtTime(.0004,at+s+l)
    o.connect(g).connect(out);o.start(at+s);o.stop(at+s+l+.01);end=Math.max(end,at+s+l)
  })
  if(kind==='click'){struck([1900,3130,4700],0,.05,.22);noise(white,'highpass',2600,1800,0,.02,.5);struck([330],.004,.05,.35)}
  if(kind==='knock'){
    struck([210,395,640],0,.16,.46);noise(white,'lowpass',1500,300,0,.05,.66)
    noise(brown,'bandpass',480*pitch,170*pitch,.012,.22,.38,.01)
  }
  if(kind==='snap'){
    // The cord hums, the arms strike the frame, and the whole engine jumps.
    string(context,at,out,{pitch:105*pitch,loud:.8,long:.35+big*.25});end=at+.65
    struck([150,268,410],.02,.24+big*.2,.62);noise(white,'lowpass',2400,240,.018,.09,.9);noise(brown,'lowpass',240,60,.02,.4+big*.5,1.12)
    noise(white,'bandpass',1300*pitch,470*pitch,.068,.18,.33,.012,2.4)
    struck([246,520],.1+.05*big,.11,.14)
  }
  if(kind==='swish')noise(white,'bandpass',500*pitch,1500*pitch,0,.3+big*.45,.5,.14+big*.2,1.4)
  if(kind==='thud'){
    noise(white,'bandpass',1700*pitch,340*pitch,0,.12,.48)
    noise(brown,'lowpass',300*pitch,50,0,.5+big*.5,1.6,.006);struck([74,121],.004,.28,.5)
    noise(white,'lowpass',730*pitch,230*pitch,.04,.32+big*.17,.46,.026)
  }
  if(kind==='creak'){
    // Timber and rope under load slip a little at a time, faster in the middle.
    if(long>.06)noise(brown,'bandpass',220*pitch,560*pitch,0,long,.22,long*.45,2)
    for(let s=0;s<long;){const u=s/long,rate=16+34*Math.sin(u*Math.PI);noise(white,'bandpass',(430+260*u+Math.random()*120)*pitch,(400+240*u)*pitch,s,.045,4.2*(.4+Math.random()*.6)*Math.sin((.08+u*.9)*Math.PI),.001,9);s+=(1+Math.random()*.6)/rate}
  }
  const last=context.createConstantSource?.()
  if(last){last.offset.value=0;last.connect(out);last.onended=()=>out.disconnect();last.start(at);last.stop(end+.05)}
}
