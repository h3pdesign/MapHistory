import {landKit} from './kit.js'
import {gunKit,looks} from './gunKit.js'
import {cannons,metalOf,outlineOf} from './cannons.js'
import {start} from '../partMarks.js'

// The guns on wooden carriages of cannons.js as they are seen from near in the register. The measures come from there, what a kind of gun or only one of them has from the table below.
// carriage: cheeks (two long cheeks of wood), block (short cheeks on one beam), plates (cheeks of iron). up lifts the barrel above its usual height over the axle, trail is the length behind the axle.
const {dark,steel,wood,leather,rope,brass,copper,black,canvas}=looks,TAU=Math.PI*2,sides=[-1,1],lerp=(a,b,f)=>a+(b-a)*f
const french={chest:'roof'},british={loop:true,boxes:true},old={strakes:true,bands:3,drum:true},american={sights:true},steelKrupp={carriage:'plates',seats:true}
const cannonFit={
  'fr-12':french,'fr-8':french,'fr-6':{...french,bands:1},'fr-4':french,'fr-24':{bands:2,strakes:true},'gb-9':british,'gb-6':british,'gb-howitzer':british,
  'at-6':{bench:true},'half-cartaun':{...old,crest:true},'se-3':{...old,trail:2.05},'en-culverin':{...old,crest:true},'en-saker':{...old,crest:true},'en-falcon':old,'pr-12-heavy':{bands:2,crest:true},'pr-3':{crest:true},'pr-6':{crest:true},'ru-unicorn':{crest:true},'ru-12':{sights:true},'ru-6':{sights:true},
  'en-pocket-pistol':{...old,crest:true,wreaths:true,iron:true},'cn-verbiest':{...old,studs:true},'se-leather':{...old,trail:2.05,bound:true},'ru-shuvalov':{crest:true},
  'us-napoleon':american,'us-ordnance':american,'us-parrott-10':american,'us-parrott-20':american,'us-whitworth':american,'fr-lahitte':{sights:true},'gb-armstrong':{sights:true,boxes:true},'pr-c64':{sights:true,seats:true},'de-c73':steelKrupp,
  'fr-bange':{carriage:'plates',up:.5,high:true,tilt:.15},'fr-long-tom':{carriage:'plates',up:.5,high:true,tilt:.15},'gb-screw':{carriage:'plates',trail:1.7}
}

/** fine below 1 leaves out bolts, chains and what lies on the ground, for the battles. */
export function fineCannon(id,fine=1){
  const c=cannons[id],bronze=metalOf(c),f=cannonFit[id]||{},k=landKit(fine),W=[[c.wood],'paint'],kit=gunKit(k,W),{at,loft,box,bar,tube,ball,turned,ring,pad}=k,{crisp,sheet,hex,rivets,crown,girder,hand,chain}=kit
  const R=c.wheel/2,cal=c.calibre,L=c.barrel,half=c.track/2,kind=f.carriage||(c.block?'block':'cheeks'),modern=c.profile,many=['mitrailleuse','gatling'].includes(modern),rough=fine<1
  const q=modern==='bange'?.36:c.howitzer||c.unicorn?.42:.43,b=-L*q,m=b+L,wall=cal*(c.howitzer?.78:.92),outline=modern&&outlineOf(c,b,wall),t=R+.24+(f.up||0),tilt=f.tilt??(c.howitzer?.2:.045),rt=cal*.44,gap=many?.24:cal*1.35+.05,T=-(f.trail||(kind==='block'?2.25:2.35+L*.12)),small=Math.min(1,c.wheel/1.3)
  const rod=['#54585c','iron']

  start('wheel')
  // Wheels and axle
  for(const s of sides)kit.wheel([0,R,s*half],s,{kind:'cart',r:R,n:c.wheel>1.5?14:f.strakes?10:12,strakes:!!f.strakes||c.wood==='#c29a3c',look:W,w:.078*small})
  const bed=[[-half+.2,.05],[-gap-.09,.078],[gap+.09,.078],[half-.2,.05]];loft(bed.map(([z,h])=>[[-h*.85,R-h,z],[h*.85,R-h,z],[h*.85,R+h,z],[-h*.85,R+h,z]]),kind==='plates'?dark:W);bar([0,R,-half+.05],[0,R,half-.05],.033,dark,.033,16)
  if(kind!=='plates')for(const s of sides)for(const z of [gap+.16,half-.24])if(z<half-.2)for(const [x,y,a,h] of [[.075,0,.006,.15],[-.075,0,.006,.15],[0,.08,.15,.006],[0,-.08,.15,.006]])box([x,R+y,s*z],[a,h,.035],dark)

  start('carriage')
  // What a cheek is made of: a plank with a rounded front, a strip of iron along its upper edge, bands and bolts
  const thick=(kind==='block'?.072:.088)*Math.min(1,.55+cal*4),yAt=line=>x=>{let i=1;while(i<line.length-1&&x<line[i][0])i++;const [a,e]=[line[i-1],line[i]];return a[1]+(e[1]-a[1])*(x-a[0])/((e[0]-a[0])||1)}
  const notch=kit.circle(rt+.004,9,0,t+.01,0,-Math.PI),saddle=(line)=>{const out=[];for(const p of line)out.push(...p==='notch'?notch:[p]);return out}
  /** An iron band around a cheek at x, w broad. */
  function band(x,w,top,low,z,s=1){const y=yAt(top)(x),u=yAt(low)(x),e=.006,h=thick/2;for(const o of sides){box([x,(y+u)/2,z+o*(h+e/2)],[w,y-u+e*2,e],dark);for(const p of [.16,.84])hex([x,lerp(u,y,p),z+o*(h+e)],[0,0,o],.012,dark)}for(const p of [y,u])box([x,p,z],[w,e*2,thick+e*2],dark,[0,0,Math.atan2(yAt(top)(x+.05)-yAt(top)(x-.05),.1)])}
  /** The strip along the edge from one place to the next. */
  const strip=(points,z,h=.006)=>loft(points.map(([x,y])=>[[x,y-h,z-thick*.52],[x,y-h,z+thick*.52],[x,y+h,z+thick*.52],[x,y+h,z-thick*.52]]),dark)
  /** Cap over the trunnion with its bolts, wedges and chain. */
  function cap(s,z){
    const y=t+.01,w=thick+.012,o=rt+.017,flat=.05+rt
    at([0,0,z-w/2],[],()=>sheet([[flat+.05,y-.012],[flat+.05,y+.012],[o+.012,y+.012],...kit.circle(o,14,0,y,.12,Math.PI-.12),[-o-.012,y+.012],[-flat-.05,y+.012],[-flat-.05,y-.012],[-rt-.003,y-.004],...kit.circle(rt+.003,12,0,y,0,Math.PI).toReversed(),[rt+.003,y-.004]],w,dark))
    for(const e of sides){bar([e*(flat+.015),y+.012,z],[e*(flat+.015),y+.055,z],.012,dark,.011,10);box([e*(flat+.015),y+.036,z],[.012,.018,w*.9],steel)}
    box([0,y-.03-rt,z],[flat*2,.014,w],dark);const r=rt*.92;crown0(s,z,r)
    chain([flat+.02,y+.02,z+s*w*.5],[flat+.05,y-.13,z+s*w*.52],dark,.011,.0)
  }
  // The end of the trunnion
  const crown0=(s,z,r)=>at([0,t+.01,z],[0,-s*Math.PI/2,0],()=>crisp([[thick*.5,r],[thick*.5+.03,r],[thick*.5+.036,r*.9],[thick*.5+.036,0]],bronze,{n:26}))
  const washers=(list,z,s)=>{for(const [x,y,r=.024] of list){at([x,y,z],[0,-s*Math.PI/2,0],()=>crisp([[thick*.5,r],[thick*.5+.006,r*.95],[thick*.5+.006,r*.5],[thick*.5+.018,r*.42],[thick*.5+.02,0]],dark,{n:14}))}}

  const under=x=>t+.01+x*Math.tan(tilt)-(outline?outline[0][1]:cal/2+wall)*.98
  /** The screw under the breech, with four arms to turn it by. */
  function screw(x,y0,plain){
    const y1=under(x);if(y1-y0<.05)return
    crisp([[y0-.05,0],[y0-.05,.032],[y0+.02,.036],[y0+.02,.02],...Array.from({length:Math.max(2,Math.round((y1-y0-.06)/.022))},(_,i)=>[[y0+.024+i*.022,.017],[y0+.035+i*.022,.022]]).flat(),[y1-.02,.018],[y1-.02,.034],[y1,.034],[y1,0]],plain?dark:brass,{centre:[x,0,0],turn:[0,0,Math.PI/2],n:18})
    // turn lays x upright; the arms lie flat
    for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;bar([x,y0+.035,0],[x+Math.cos(a)*.1,y0+.035,Math.sin(a)*.1],.009,dark,.008,8);ball([x+Math.cos(a)*.105,y0+.035,Math.sin(a)*.105],.015,dark,{n:10})}
  }
  const xs=b*.72,wide=gap-thick/2
  let railTop
  if(kind==='cheeks'){
    const top=[[.5,t-.13],[.46,t-.05],[.4,t-.004],[-.2,t+.002],[-.33,t-.03],[-.44,t-.1],[-.62,R+.04],[-.8,R-.0],[-1.45,lerp(R,.25,.46)],[T+.16,.245],[T-.02,.2],[T-.12,.11]],low=[[.5,R+.02],[.34,R-.045],[.09,R-.09],[-.2,R-.1],[-.8,R-.215],[-1.45,lerp(R-.23,.03,.5)],[T+.22,.05],[T+.04,.008],[T-.06,.03],[T-.12,.11]]
    const body=[...top.slice(0,3),'notch',...top.slice(3),...low.slice(0,-1).toReversed()]
    for(const s of sides){
      const z=s*gap
      at([-.7,0,z],[0,s*.022,0],()=>at([.7,0,0],[],()=>{at([0,0,-thick/2],[],()=>sheet(saddle(body),thick,W))
        strip(top.slice(6),0);strip(top.slice(0,3),0);strip([[T+.4,.04],[T+.04,.004],[T-.07,.026],[T-.13,.11],[T-.03,.204],[T+.16,.25]],0,.007)
        for(const x of [.44,-.56,-.98,T*.62,T*.8])band(x,.042,top,low,0)
        washers([[.28,t-.14],[.1,R+.06],[-.2,R+.05],[-.38,R+.02],[-.76,R-.1],[-1.18,yAt(top)(-1.18)-.09],[T*.71,yAt(top)(T*.71)-.08]],0,s)
        // Hook for the drag rope, ring for the lever
        tube([[-.3,R-.02,s*thick*.5],[-.3,R-.03,s*(thick*.5+.05)],[-.34,R-.07,s*(thick*.5+.07)],[-.36,R-.03,s*(thick*.5+.06)]],[.012,.012,.011,.006],dark,{n:7});ring([T*.72,yAt(top)(T*.72)+.03,0],.035,.008,dark,[0,0,0],16);ring([T+.14,.14,s*(thick*.5+.02)],.04,.009,dark,[0,0,0],16)
      }))
      cap(s,z)
    }
    const beam=(x,y,a,h)=>{const g=wide+(x<-.7?(-.7-x)*.022:0);box([x,y,0],[a,h,g*2],W);for(const s of sides)hex([x,y,s*(g+thick)],[0,0,s],.016,dark)}
    beam(.3,R+.1,.13,.17);beam(-.62,R-.08,.12,.13);beam(-1.45,yAt(top)(-1.45)-.12,.13,.13);const end=wide+(-.7-T)*.022+thick/2
    loft([[T+.42,.222,.06],[T+.14,.225,.05],[T-.02,.18,.07],[T-.08,.13,.1]].map(([x,y,h])=>[[x,y,-end+.03],[x,y,end-.03],[x,y-h,end-.03],[x,y-h,-end+.03]]),W)
    // Plate with the hole for the pin of the limber, handles at the end
    crisp([[.0,.034],[.0,.075],[.012,.072],[.012,.034]],dark,{centre:[T+.14,.225,0],turn:[0,0,Math.PI/2],n:24});crisp([[0,0],[.002,.036]],black,{centre:[T+.14,.232,0],turn:[0,0,Math.PI/2],n:18});for(const s of sides)tube([[T+.34,.21,s*(end-.02)],[T+.3,.25,s*(end+.09)],[T+.08,.21,s*(end+.09)],[T+.04,.17,s*(end-.02)]],[.012,.012,.012,.012],dark,{n:7})
    screw(xs,R+.02);box([xs,R-.01,0],[.16,.05,wide*2],W);for(const s of sides)box([xs,R+.017,s*wide*.6],[.13,.006,.03],dark)
    if(f.chest&&!c.plain){
      // The small chest between the cheeks holds the first rounds; its lid is a roof of sheet
      const x=-1.13,y=yAt(top)(x),e=wide-.012,a=.26;at([x,y,0],[0,0,Math.atan2(yAt(top)(-.85)-yAt(top)(-1.4),.55)],()=>{box([0,-.02,0],[a*2,.2,e*2],W);loft([-a-.025,a+.025].map(q=>[[q,.075,-e-.0],[q,.075,e],[q,.135,0]]),[['#5d3f2c'],'paint']);for(const q of [-a-.028,-.09,.09,a+.018])loft([0,.012].map(d=>[[q+d,.079,-e-.004],[q+d,.079,e+.004],[q+d,.141,0]]),dark);for(const s of sides)tube([[-.12,.02,s*e],[-.08,-.03,s*(e+.03)],[.08,-.03,s*(e+.03)],[.12,.02,s*e]],[.009,.009,.009,.009],dark,{n:6})})
    }
    if(f.bench){const x=-1.12,y=yAt(top)(x),e=wide+thick;at([x,y+.04,0],[0,0,Math.atan2(yAt(top)(-.7)-yAt(top)(-1.5),.8)],()=>{box([0,-.05,0],[.92,.14,e*1.7],W);k.pad([0,.06,0],[.94,.13,e*1.75],leather,[],.055);for(let i=0;i<9;i++)for(const s of sides)hex([-.42+i*.105,.035,s*e*.875],[0,0,s],.009,brass);for(const x of [-.25,.25])box([x,.0,0],[.04,.255,e*1.8],[['#3b2415'],'paint'])})}
    railTop=x=>yAt(top)(x)
  }else if(kind==='block'){
    const top=[[.37,t-.12],[.34,t-.03],[.29,t],[-.17,t+.004],[-.27,t-.03],[-.36,t-.13],[-.52,R+.03],[-.7,R-.05]],low=[[.37,R-.02],[.12,R-.09],[-.12,R-.09],[-.6,R-.19],[-.7,R-.17]],body=[...top.slice(0,3),'notch',...top.slice(3),...low.toReversed()]
    for(const s of sides){const z=s*gap;at([0,0,z-thick/2],[],()=>sheet(saddle(body),thick,W));at([0,0,z],[],()=>{strip(top.slice(0,3),0);strip(top.slice(3),0);washers([[.24,t-.1],[.24,R+.06],[-.22,R+.05],[-.42,R-.02],[-.6,R-.09]],0,s);for(const x of [.12,-.12])band(x,.036,[[1,R+.09],[-1,R+.09]],[[1,R-.092],[-1,R-.092]],0)});cap(s,z)}
    // The beam: chamfered edges, a rounded end with the ring for the hook of the limber
    const sec=[[.2,R-.02,.15,.095],[-.35,R-.06,.17,.1],[-.7,R-.1,.17,.1],[-1.4,lerp(R-.1,.2,.5),.145,.088],[T+.25,.19,.13,.078],[T,.135,.11,.06]]
    loft(sec.map(([x,y,h,w])=>{const e=.018;return [[x,y+h/2,-w+e],[x,y+h/2,w-e],[x,y+h/2-e,w],[x,y-h/2+e,w],[x,y-h/2,w-e],[x,y-h/2,-w+e],[x,y-h/2+e,-w],[x,y+h/2-e,-w]]}),W)
    const mid=x=>{let i=1;while(i<sec.length-1&&x<sec[i][0])i++;const [a,e]=[sec[i-1],sec[i]],p=(x-a[0])/(e[0]-a[0]);return a.map((v,j)=>lerp(v,e[j],p))}
    for(const x of [-.86,-1.5,T+.3]){const [,y,h,w]=mid(x);box([x,y,0],[.04,h+.01,w*2+.01],dark,[0,0,.16])}
    for(const s of sides)for(const x of [.24,-.42]){const [,y,,w]=mid(x);box([x,y,s*(w+gap-thick/2)/2],[.09,.1,gap-thick/2-w+.002],W)}
    loft([[T+.34,.1,.262],[T+.05,.068,.21],[T-.04,.05,.17]].map(([x,w,y])=>[[x,y-.012,-w],[x,y-.012,w],[x,y,w],[x,y,-w]]),dark);loft([[T+.34,.1,.127],[T+.05,.068,.085],[T-.04,.05,.085]].map(([x,w,y])=>[[x,y-.012,-w],[x,y-.012,w],[x,y,w],[x,y,-w]]),dark);ring([T-.12,.13,0],.058,.021,dark,[Math.PI/2,0,0],26)
    for(const s of sides)tube([[T+.36,.19,s*.08],[T+.32,.21,s*.16],[T+.12,.17,s*.16],[T+.08,.14,s*.06]],[.012,.012,.012,.012],dark,{n:7});ring([T+.5,.3,0],.045,.01,dark,[0,Math.PI/2,0],18);ring([T+.86,.36,0],.036,.009,dark,[0,Math.PI/2,0],18)
    screw(Math.max(xs,-.66),R+.04)
    // Chain to lock a wheel on a slope, with its shoe
    chain([-.7,R-.17,-.1],[-.1,R-.1,-gap-.1],dark,.016,.16)
    railTop=x=>x>-.7?R-.02:mid(x)[1]+.07
  }else{
    // Two plates of iron with edges bent outwards, joined by struts
    const S=[[c.wood],'paint'],high=f.high,top=high?[[.3,t-.1],[.2,t+.03],[-.16,t+.03],[-.5,t-.24],[T*.55,.72],[T,.28]]:[[.3,t-.12],[.2,t+.02],[-.17,t+.02],[-.4,t-.14],[T*.5,lerp(t,.2,.52)],[T,.22]],low=high?[[.3,R-.02],[.1,R-.14],[-.3,R-.14],[T*.55,.34],[T,.05]]:[[.3,R+.04],[.12,R-.09],[-.2,R-.09],[T*.5,lerp(R-.1,.04,.5)],[T,.03]]
    for(const s of sides){
      const slope=s*(high?.0:-.035),z0=s*gap
      at([0,0,z0],[0,slope,0],()=>{at([0,0,-.006],[],()=>sheet([...top.slice(0,2),...kit.circle(rt+.004,9,0,t+.01,0,-Math.PI),...top.slice(2),...low.toReversed()],.012,S,high?[[[-.12,t-.35],[.12,t-.35],[.14,R+.12],[-.3,R+.12]]]:[[-.3,R+.03,.05]]))
        const flange=line=>loft(line.map(([x,y])=>[[x,y-.006,-.006*s],[x,y-.006,s*.055],[x,y+.006,s*.055],[x,y+.006,-.006*s]]),S);flange(top.slice(0,2));flange(top.slice(2));flange(low)
        for(const line of [top.slice(2),low])for(let i=1;i<line.length;i++)rivets([line[i-1][0],line[i-1][1]+(line===low?.035:-.035),s*.006],[line[i][0],line[i][1]+(line===low?.035:-.035),s*.006],[0,0,s],.09,.01,S)
        sheet(kit.circle(rt+.06,24,0,t+.01),.02,S,[[0,t+.01,rt]]);at([0,0,s*.026],[],()=>{for(let i=0;i<8;i++){const a=i/8*TAU;hex([Math.cos(a)*(rt+.035),t+.01+Math.sin(a)*(rt+.035),0],[0,0,s],.009,dark)}});for(const [x,y] of [[-.55,.0],[T*.7,0],[T*.88,0]])hex([x,(yAt(top)(x)+yAt(low)(x))/2,s*.006],[0,0,s],.022,dark,.02)})
      at([0,t+.01,z0],[0,-s*Math.PI/2,0],()=>crisp([[-.02,rt+.03],[.05,rt+.03],[.05,rt*.9],[.065,rt*.85],[.065,0]],dark,{n:26}))
    }
    const g=x=>gap-(high?0:-x*.035)-.006;for(const x of [.2,-.45,T*.55,T*.78]){const y=(yAt(top)(x)+yAt(low)(x))/2;bar([x,y,-g(x)],[x,y,g(x)],.028,S,.028,14)}
    loft([[T*.8,.004],[T,.0]].map(([x])=>{const y=yAt(top)(x)-.012,w=g(x);return [[x,y,-w],[x,y,w],[x,y-.01,w],[x,y-.01,-w]]}),S);for(const x of high?[-1.0]:[-.8]){const y=(yAt(top)(x)+yAt(low)(x))/2;pad([x,y,0],[.4,.2,g(x)*1.9],S,[],.02)}
    loft([0,.016].map(d=>[[T+.03-d,.24,-g(T)-.05],[T+.03-d,.24,g(T)+.05],[T-.1-d,-.05,g(T)+.07],[T-.1-d,-.05,-g(T)-.07]]),S);ring([T-.13,.23,0],.055,.018,dark,[Math.PI/2,0,0],24);box([T-.03,.23,0],[.14,.05,.07],dark)
    for(const s of sides)tube([[T+.4,yAt(top)(T+.4)-.05,s*(g(T)+.03)],[T+.36,yAt(top)(T+.36)-.03,s*(g(T)+.13)],[T+.12,.26,s*(g(T)+.13)],[T+.08,.2,s*(g(T)+.03)]],[.012,.012,.012,.012],dark,{n:7})
    if(high){
      // Toothed arc under the breech with its crank, and the strut to the platform that brakes the gun
      for(const s of sides){const r=Math.min(-b*.7,.95),n=26,arc=Array.from({length:n*2+1},(_,i)=>{const a=Math.PI+.02+i/(n*2)*.85,p=r+(i%2?0:.018);return [Math.cos(a)*p,t+Math.sin(a)*p]});at([0,0,s*cal*.75-.012],[],()=>sheet([...arc,...kit.circle(r-.05,12,0,t,Math.PI+.02,Math.PI+.87).toReversed()],.024,dark))}
      hand([-.62,R+.42,-gap-.1],.17,'z',{spokes:4,s:-1});bar([-.62,R+.42,-gap-.1],[-.62,R+.42,gap],.02,dark);hand([-.62,R+.42,gap+.1],.17,'z',{spokes:4})
      // Many rivets, a step and a bar for the brakes in front, stops for the trail lever behind
      for(const s of sides){const z=s*(gap+.006);rivets([.22,R+.05,z],[.14,t-.12,z],[0,0,s],.085,.013,S);rivets([-.36,R+.05,z],[-.24,t-.12,z],[0,0,s],.085,.013,S);rivets([-.3,R+.08,z],[.16,R+.08,z],[0,0,s],.085,.013,S);k.box([.42,R+.02,s*(gap+.16)],[.3,.03,.3],W);k.bar([.2,R+.0,s*(gap+.05)],[.56,R-.0,s*(gap+.05)],.02,dark);const a=.32;k.at([Math.cos(a)*(R+.03),R+Math.sin(a)*(R+.03),s*half],[0,0,a],()=>k.box([0,0,0],[.06,.26,.1],dark));k.box([T*.86,yAt(top)(T*.86)+.03,s*(gap-.05)],[.16,.1,.08],S)}
      k.bar([R+.07,R+.34,-half-.05],[R+.07,R+.34,half+.05],.024,dark);for(const s of sides)k.bar([R+.07,R+.34,s*gap],[.2,R+.2,s*gap],.018,dark)
      for(const s of sides){k.tube([[-1.2,.66,s*(gap+.05)],[-1.2,.7,s*(gap+.2)],[-1.5,.62,s*(gap+.2)],[-1.5,.55,s*(gap+.05)]],[.012,.012,.012,.012],dark,{n:6})}
      bar([.1,R-.18,0],[1.1,.12,0],.055,S,.055,20);crisp([[0,0],[0,.07],[.12,.07],[.14,.03],[.35,.03],[.35,0]],steel,{centre:[1.05,.12,0],turn:[0,0,-.5],n:18});k.stays(()=>{crisp([[0,0],[.0,.2],[.03,.2],[.06,.08],[.12,.07],[.12,0]],dark,{centre:[1.35,0,0],turn:[0,0,Math.PI/2],n:28})})
    }else screw(Math.max(xs,-.6),R+.05,true)
    railTop=x=>yAt(top)(x)
  }
  start('seat')
  // Seats on the axle for two men
  if(f.seats)for(const s of sides){const z=s*(gap+half-.05)/2;box([-.02,R+.2,z],[.3,.025,.3],W);bar([.05,R+.05,z],[.05,R+.2,z],.012,dark);bar([-.1,R+.05,z],[-.1,R+.2,z],.012,dark);tube([[-.17,R+.2,z-s*.14],[-.19,R+.42,z-s*.14],[-.19,R+.42,z+s*.14],[-.17,R+.2,z+s*.14]],[.01,.01,.01,.01],dark,{n:6});box([.24,R-.24,z],[.13,.02,.26],W);for(const o of sides)bar([.1,R+.18,z+o*.12],[.25,R-.24,z+o*.12],.009,dark)}
  if(f.boxes)for(const s of sides){const z=s*(gap+half-.05)/2;box([-.0,R+.17,z],[.34,.19,Math.min(.3,half-gap-.2)],W);box([0,R+.275,z],[.37,.022,Math.min(.33,half-gap-.17)],W);for(const x of [-.11,.11])box([x,R+.18,z],[.03,.215,Math.min(.335,half-gap-.165)],dark)}
  if(f.iron)for(const s of sides)for(let i=0;i<7;i++){const x=-1-i*.17;ring([x,railTop(x)-.1,s*(gap+thick*.5+.022)],.05,.009,dark,[],16)}

  start('barrel')
  // Barrel. The outline runs through bands that stand out, each with a round middle between two fillets
  at([0,t+.01,0],[0,0,tilt],()=>{
    k.muzzle([m,0,0],many?.013:cal,many?'burst':'gun')
    if(outline){fineModern();return}
    const face=x=>cal/2+wall*x,shape=c.unicorn?[[0,.99],[.3,.88],[.31,.76],[.71,.68],[.72,.66],[1,.56]]:c.howitzer?[[0,.99],[.3,.94],[.31,.86],[.58,.82],[.59,.76],[1,.76]]:[[0,.99],[.29,.92],[.3,.86],[.57,.78],[.58,.73],[1,.58]]
    const rad=p=>{let i=1;while(i<shape.length-1&&p>shape[i][0])i++;const [a,e]=[shape[i-1],shape[i]];return face(lerp(a[1],e[1],(p-a[0])/(e[0]-a[0])))}
    const bands=[[.075,.05],[.105,.03],[.295,.07],[.325,.03],[.575,.06],[.6,.03],...f.bands>1?[[.03,.03],[.27,.03],[.55,.03],[.68,.035]]:[],...f.bands>2?[[.16,.035],[.42,.045],[.45,.025],[.77,.035]]:[],...f.studs?[[.21,.09],[.37,.09],[.5,.09],[.66,.09],[.8,.09]]:[]].sort((a,e)=>a[0]-e[0])
    const rows=[],h=wall*.07,put=(x,r)=>rows.push([x,r])
    const base=face(1.1);put(b,base*.97);put(b+cal*.05,base);put(b+cal*.24,base);put(b+cal*.24,face(1.03));put(b+cal*.34,face(1.02));put(b+cal*.38,rad(.03))
    const end=1-cal*1.55/L
    for(const [p,w] of bands){const x=b+L*p,v=cal*w*4,r=rad(p);if(x<b+cal*.45||x+v>b+L*end-.02)continue;if(rough){for(const [d,o] of [[-.5,0],[-.4,1],[.4,1],[.5,0]])put(x+v*d,r+h*1.1*o);continue}put(x-v*.5,rad(p-.004));put(x-v*.5,r+h*.5);put(x-v*.3,r+h*.5);put(x-v*.18,r+h*1.15);put(x+v*.18,r+h*1.15);put(x+v*.3,r+h*.5);put(x+v*.5,r+h*.5);put(x+v*.5,rad(p+.004))}
    const e=b+L*end,re=rad(end),lip=face(c.howitzer?.92:f.bands>2?.78:.84);put(e,re);put(e,re+h);put(e+cal*.05,re+h*1.8);put(e+cal*.12,re+h*1.8);put(e+cal*.17,re+h);put(e+cal*.17,re*.995);put(m-cal*1.05,re*1.0);put(m-cal*.7,lerp(re,lip,.35));put(m-cal*.4,lerp(re,lip,.86));put(m-cal*.27,lip);put(m-cal*.16,lip);put(m-cal*.14,lip*.94);put(m-cal*.07,lip*.93);put(m-cal*.02,lip*.86);put(m,lip*.84)
    if(c.oval){
      // The barrel of the secret howitzer spreads to an oval mouth
      const flat=x=>Math.max(0,(x+cal*.4)/(m+cal*.4)),oval=([x,r])=>{const g=flat(x),u=lerp(1,1.22,g),v=lerp(1,.8,g);return Array.from({length:36},(_,i)=>{const a=i/36*TAU;return [x,Math.cos(a)*r*v,Math.sin(a)*r*u]})}
      let part=[];for(let i=0;i<rows.length;i++){part.push(oval(rows[i]));const n=rows[i+1];if(part.length>1&&n&&(Math.abs(n[0]-rows[i][0])<.02||Math.abs(rows[i][0]-rows[i-1][0])<.02)){loft(part,bronze,{smooth:true,cap:false});part=[oval(rows[i])]}}if(part.length>1)loft(part,bronze,{smooth:true})
      ball([m-.002,0,0],[.008,c.oval[1]/2,c.oval[0]/2],black,{n:28})
    }else{crisp(rows,bronze,{n:46});kit.bore(m,cal,bronze,{grooves:0,edge:.06})}
    // Behind: a rounded back in steps and the knob
    const s=cal,back=[[b-s*1.42,0],[b-s*1.4,s*.14],[b-s*1.28,s*.29],[b-s*1.1,s*.345],[b-s*.92,s*.3],[b-s*.8,s*.2],[b-s*.72,s*.17],[b-s*.66,s*.2],[b-s*.64,s*.27],[b-s*.56,s*.27],[b-s*.54,s*.22],[b-s*.42,s*.34],[b-s*.36,face(.62)],[b-s*.28,face(.7)],[b-s*.28,face(.78)],[b-s*.14,face(.88)],[b-s*.1,face(.97)],[b,base*.97]]
    crisp(back,bronze,{n:36});if(f.loop)ring([b-s*.62,s*.42,0],s*.27,s*.085,bronze,[0,Math.PI/2,0],24)
    const up=p=>rad(p)
    if((!c.howitzer||f.bench)&&!f.bound&&!(f.loop)&&!c.plain)for(const s of sides){
      // Handles above the centre of weight, in the shape of dolphins
      const r=up(q),z=s*cal*.44,y=Math.sqrt(Math.max(.0001,r*r-z*z));tube([[cal*1.0,y-.004,z],[cal*.86,y+cal*.34,z*1.08],[cal*.3,y+cal*.56,z*1.12],[-cal*.3,y+cal*.56,z*1.12],[-cal*.86,y+cal*.34,z*1.08],[-cal*1.0,y-.004,z]],[cal*.17,cal*.14,cal*.12,cal*.12,cal*.14,cal*.17].map(v=>v*.9),bronze,rough?{n:6,steps:2}:{n:10,steps:4});for(const o of sides)ball([o*cal*1.0,y+cal*.05,z],[cal*.2,cal*.12,cal*.15],bronze,{n:12})}
    vent(b+cal*.8,up(.06))
    const lying=(x,r,draw)=>at([x,r,0],[0,0,-Math.atan2(up((x-b)/L)-up((x-b)/L+.1),L*.1)],draw)
    /** Arms of the owner in relief: a shield in a wreath under a crown. */
    const arms=(x,s)=>lying(x,up((x-b)/L),()=>{ring([0,-s*.05,0],s*.62,s*.07,bronze,[Math.PI/2,0,0],26);for(let i=0;i<14;i++){const a=i/14*TAU;ball([Math.cos(a)*s*.62,-s*.02-Math.abs(Math.sin(a))*s*.09,Math.sin(a)*s*.62],[s*.13,s*.06,s*.08],bronze,{n:8})}ball([0,0,0],[s*.36,s*.07,s*.28],bronze,{n:16});for(const z of [-1,0,1])ball([s*.88,s*.0-Math.abs(z)*s*.06,z*s*.22],[s*.16,s*.09,s*.09],bronze,{n:8});box([s*.76,0,0],[s*.07,s*.09,s*.6],bronze)})
    if(f.crest&&!rough){arms(b+L*.19,cal*(c.howitzer?.72:.62));if(L>1.5&&!c.howitzer)arms(b+L*.68,cal*.4)}
    if(f.wreaths)for(let i=0;i<9;i++){const p=.2+i*.085,r=up(p),x=b+L*p;for(let j=0;j<18;j++){const a=j/18*TAU;ball([x+(j%2?.02:-.02),Math.cos(a)*r,Math.sin(a)*r],[.045,.014,.018],bronze,{n:7})}}
    if(f.studs)for(const p of [.21,.37,.5,.66,.8])for(let j=0;j<12;j++){const a=(j+.5)/12*TAU,r=up(p)+h;ball([b+L*p,Math.cos(a)*r,Math.sin(a)*r],.013,bronze,{n:8})}
    // The light barrel was a thin tube wound with cord under leather, held by rings
    if(f.bound){for(const p of [.14,.36,.5,.66,.84]){const x=b+L*p,r=up(p);for(let i=0;i<5;i++)ring([x+(i-2)*.013,0,0],r+.004,.007,rope,[0,Math.PI/2,0],26)}for(let i=0;i<34;i++){const x=b+L*(.12+i/34*.74),r=up((x-b)/L);hex([x,r,0],[0,1,0],.006,brass)}}
    if(f.sights){box([m-cal*.22,lip+cal*.06,0],[cal*.12,cal*.2,cal*.06],bronze);box([b+cal*.12,base+.03,0],[.012,.07,.05],brass);for(const s of sides)box([b+cal*.12,base+.085,s*.02],[.01,.06,.008],brass)}
    trunnions(up(q))
  })
  function trunnions(r){bar([0,0,-gap-thick*.2],[0,0,gap+thick*.2],rt,bronze,rt,26);for(const s of sides)at([0,0,0],[0,-s*Math.PI/2,0],()=>crisp([[r*.7,rt*1.55],[gap-thick/2-.006,rt*1.55],[gap-thick/2-.006,rt]],bronze,{n:26}))}
  /** The hole for the fire in its copper plug, on a raised shell or plate. */
  function vent(x,r){at([x,r,0],[],()=>{pad([0,-.004,0],[cal*.5,.018,cal*.3],bronze,[],.007);turned([[0,.014],[.013,.013],[.013,0]],copper,{turn:[0,0,Math.PI/2],n:14});turned([[.013,.0045],[.0145,.004],[.0145,0]],black,{turn:[0,0,Math.PI/2],n:10})})}

  function fineModern(){
    const r0=outline[0][1],at0=p=>b+L*p,rAt=p=>{let i=1;while(i<outline.length-1&&at0(p)>outline[i][0])i++;const [a,e]=[outline[i-1],outline[i]];return lerp(a[1],e[1],(at0(p)-a[0])/(e[0]-a[0]))}
    if(modern==='mitrailleuse'){
      // Twenty-five barrels in five rows inside a bronze casing
      crisp([[b,0],...outline,[m,0]],bronze,{n:46});const n=.027
      for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){crisp([[m,.0118],[m+.005,.0112],[m+.005,.0068]],steel,{centre:[0,i*n,j*n],n:14});turned([[m+.004,.007],[m+.0045,0]],black,{centre:[0,i*n,j*n],n:10})}
      // Frame for the plate with the cartridges, the block with its pins and the screw that presses it on
      for(const s of sides){at([0,0,s*.115-.0175],[],()=>sheet([[b+.2,-.1],[b+.2,.1],[b-.4,.1],[b-.44,.05],[b-.44,-.05],[b-.4,-.1]],.035,bronze));rivets([b-.36,.075,s*.133],[b+.14,.075,s*.133],[0,0,s],.1,.01,dark);rivets([b-.36,-.075,s*.133],[b+.14,-.075,s*.133],[0,0,s],.1,.01,dark)}
      box([b-.025,.005,0],[.03,.19,.185],brass);tube([[b-.025,.1,-.06],[b-.025,.15,-.05],[b-.025,.15,.05],[b-.025,.1,.06]],[.009,.009,.009,.009],brass,{n:8});for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)bar([b-.04,i*n,j*n],[b-.05,i*n,j*n],.0095,copper,.0095,10)
      box([b-.2,0,0],[.2,.19,.19],rod);for(const y of [-.06,.06])box([b-.2,y,0],[.21,.012,.2],steel);box([b-.42,0,0],[.05,.2,.24],bronze);crisp([[b-.72,0],[b-.72,.022],[b-.68,.028],...Array.from({length:14},(_,i)=>[[b-.66+i*.026,.022],[b-.647+i*.026,.029]]).flat(),[b-.29,.026]],steel,{n:18})
      crisp([[b-.45,0],[b-.45,.125],[b-.41,.125],[b-.41,.11]],bronze,{n:32});box([b-.71,.06,0],[.035,.17,.05],rod);bar([b-.72,.13,0],[b-.9,.13,0],.017,dark,.019,14)
      hand([b-.2,.02,.19],.07,'z',{spokes:3});box([at0(.95),rAt(.95)+.02,0],[.02,.05,.014],bronze);box([b+.1,.13,.06],[.03,.09,.03],brass);trunnions(rAt(q));return
    }
    if(modern==='gatling'){
      crisp([[b-.02,0],[b-.02,r0*.9],...outline,[at0(.38),0]],bronze,{n:40});for(const x of [.02,.16,.33])crisp([[at0(x)-.008,r0],[at0(x)-.008,r0*1.07],[at0(x)+.008,r0*1.07],[at0(x)+.008,r0]],bronze,{n:40})
      for(let i=0;i<6;i++){const a=i*Math.PI/3,y=Math.cos(a)*.044,z=Math.sin(a)*.044;crisp([[at0(.36),.0165],[at0(.62),.0155],[at0(.94),.0135],[m,.013],[m,.0072]],rod,{centre:[0,y,z],n:18});turned([[m-.004,.0072],[m-.003,0]],black,{centre:[0,y,z],n:10})}
      for(const x of [.61,.93]){crisp([[at0(x),0],[at0(x),.069],[at0(x)+.022,.069],[at0(x)+.022,0]],bronze,{n:34});crown(at0(x)+.022,.022,6,.005,dark)}bar([at0(.36),0,0],[m+.025,0,0],.012,steel);hex([m+.025,0,0],[1,0,0],.016,steel)
      // Frame of the barrels, hopper with a case of cartridges, crank
      for(const s of sides)at([0,-.0,s*.105-.012],[],()=>sheet([[at0(.02),-.05],[at0(.02),.035],[at0(.98),.018],[at0(.98),-.03]],.024,bronze,[[[at0(.4),-.022],[at0(.4),.012],[at0(.9),.004],[at0(.9),-.016]]]))
      box([at0(.96),-.005,0],[.03,.05,.22],bronze);loft([[.09,.05,.04],[.17,.075,.06]].map(([y,a,w])=>[[at0(.24)-a,y,-w+.03],[at0(.24)+a,y,-w+.03],[at0(.24)+a,y,w+.03],[at0(.24)-a,y,w+.03]]),bronze);box([at0(.24),.29,.03],[.08,.25,.034],[['#8d8a80'],'metal']);box([at0(.24),.3,.03],[.02,.252,.038],brass)
      const x=b+.1;crisp([[0,.04],[.05,.04],[.06,.026],[.12,.026],[.12,0]],bronze,{centre:[x,0,.09],turn:[0,-Math.PI/2,0],n:20});bar([x,0,.2],[x,-.17,.2],.014,rod,.012,10);bar([x,-.17,.2],[x,-.17,.32],.013,wood,.019,12);hex([x,-.17,.32],[0,0,1],.012,dark);box([b+.02,r0+.045,0],[.012,.08,.04],brass);box([at0(.95),.085,0],[.014,.035,.008],steel);trunnions(r0);return
    }
    const G={smooth:id==='fr-lahitte'?6:0,ordnance:7,parrott:5,armstrong:20,krupp:16,whitworth:6,bange:28,screw:8}[modern],row=outline
    crisp(row,bronze,{n:46})
    if(modern==='whitworth'){
      // The bore has six sides
      crisp([[m,row.at(-1)[1]],[m+.001,cal*.62]],bronze,{n:36});at([m-.02,0,0],[0,Math.PI/2,0],()=>sheet(kit.circle(cal*.56,6),.0235,black))
    }else kit.bore(m,cal,bronze,{grooves:G,edge:.05})
    const knobbed=['smooth','ordnance','parrott','screw'].includes(modern),s=cal
    if(knobbed)crisp([[b-s*1.4,0],[b-s*1.37,s*.17],[b-s*1.2,s*.33],[b-s*1.0,s*.375],[b-s*.8,s*.31],[b-s*.66,s*.23],[b-s*.5,s*.23],[b-s*.34,s*.42],[b-s*.26,s*.7],[b-s*.12,r0*.9],[b,r0*.985],[b,r0]],bronze,{n:36})
    if(modern==='smooth'){for(const p of [.02,.31])crisp([[at0(p)-.012,rAt(p)],[at0(p)-.012,rAt(p)*1.025],[at0(p)+.012,rAt(p)*1.025],[at0(p)+.012,rAt(p)]],bronze,{n:46});for(let i=0;i<9;i++)bar([m-.001,row.at(-1)[1]*.84,(i-4)*.011],[m+.0008,row.at(-1)[1]*.84,(i-4)*.011],.0035,dark,.0035,6)}
    if(modern==='parrott'){crisp([[at0(.171),rAt(.18)*1.04],[at0(.171),rAt(.16)*1.012],[at0(.163),rAt(.16)*1.012]],bronze,{n:46})}
    if(['ordnance','parrott'].includes(modern))for(const o of sides)box([b-.01,-r0*.6,o*s*.5],[.05,.04,.03],bronze)
    if(modern==='armstrong'){
      // A hollow screw behind presses a block that is lifted out at the top
      for(const p of [.03,.19])crisp([[at0(p)-.014,rAt(p)],[at0(p)-.014,rAt(p)+.008],[at0(p)+.014,rAt(p)+.008],[at0(p)+.014,rAt(p)]],bronze,{n:46});crisp([[b-.17,cal*.56],[b-.17,cal*.8],[b-.1,cal*.8],...Array.from({length:5},(_,i)=>[[b-.095+i*.019,cal*.74],[b-.086+i*.019,cal*.8]]).flat(),[b,cal*.8]],steel,{n:34});turned([[b-.169,cal*.565],[b-.12,cal*.5],[b-.12,0]],black,{n:24})
      for(let i=0;i<2;i++){const a=i*Math.PI+.5;tube([[b-.135,Math.cos(a)*cal*.7,Math.sin(a)*cal*.7],[b-.15,Math.cos(a)*.17,Math.sin(a)*.17],[b-.22,Math.cos(a)*.23,Math.sin(a)*.23]],[.015,.013,.012],dark,{n:9});ball([b-.225,Math.cos(a)*.235,Math.sin(a)*.235],.022,dark,{n:10})}
      box([b+.13,rAt(.07)*.82,0],[.09,.14,.085],steel);for(const o of sides)tube([[b+.13,rAt(.07)*.82+.06,o*.03],[b+.13,rAt(.07)*.82+.12,o*.045],[b+.13,rAt(.07)*.82+.13,0]],[.007,.007,.007],dark,{n:6});at([b+.13,rAt(.07)-.002,0],[],()=>box([0,0,0],[.12,.006,.11],black))
    }
    if(modern==='whitworth'){
      crisp([[b-.09,0],[b-.09,cal*1.35],[b-.075,cal*1.5],[b-.004,cal*1.5],[b-.004,cal*1.2]],rod,{n:34});for(let i=0;i<12;i++){const a=i/12*TAU;box([b-.04,Math.cos(a)*cal*1.5,Math.sin(a)*cal*1.5],[.06,.012,.012],rod,[a,0,0])}for(const o of sides){bar([b-.05,0,o*cal*1.4],[b-.05,0,o*cal*3],.012,rod,.012,10);ball([b-.05,0,o*cal*3.05],.02,rod,{n:10})}
      bar([b-.05,-.07,cal*1.95],[b-.05,.07,cal*1.95],.014,bronze);box([b+.03,0,cal*1.8],[.15,.08,.035],bronze)
    }
    if(modern==='bange'){
      for(const p of [.125,.18,.235])crisp([[at0(p)-.004,rAt(p)*1.004],[at0(p),rAt(p)*.985],[at0(p)+.004,rAt(p)*1.004]],dark,{n:46})
      crisp([[b,r0*.98],[b-.03,r0*.9],[b-.03,cal*.72],[b-.02,cal*.7]],steel,{n:38});crisp([[b-.02,cal*.7],[b-.075,cal*.66],[b-.075,cal*.3],[b-.1,cal*.26],[b-.1,0]],steel,{n:34});crown(b-.075,cal*.48,8,.011,dark,-1)
      box([b-.05,0,cal*1.12],[.05,.12,cal*.85],rod);bar([b-.03,-.13,cal*1.5],[b-.03,.13,cal*1.5],.026,rod,.026,14);tube([[b-.1,cal*.05,0],[b-.13,cal*.7,-cal*.1],[b-.12,cal*1.25,-cal*.12]],[.018,.015,.013],dark,{n:9});ball([b-.12,cal*1.3,-cal*.12],.026,dark,{n:12});tube([[b-.08,-cal*.3,-cal*.4],[b-.15,-cal*.3,-cal*.42],[b-.15,cal*.25,-cal*.42],[b-.08,cal*.25,-cal*.4]],[.011,.011,.011,.011],dark,{n:7})
      const r=rAt(q)*.97;tube([[-.17,r,0],[-.15,r+.09,0],[-.08,r+.125,0],[.08,r+.125,0],[.15,r+.09,0],[.17,r,0]],[.024,.022,.02,.02,.022,.024],bronze,{n:10,steps:4})
    }
    if(modern==='screw'){const x=at0(.4);crown(x+L*.036,rAt(.4)*.93,10,.007,dark);for(let i=0;i<10;i++){const a=i/10*TAU;box([x,Math.cos(a)*rAt(.4),Math.sin(a)*rAt(.4)],[L*.05,.012,.016],bronze,[a,0,0])}}
    if(modern==='krupp'){
      // The block that closes the breech slides out to the left, moved by a screw with a cross handle
      const x=b+cal*1.55,h=cal*2.35,w=cal*3.1;at([x,0,-w/2],[],()=>sheet(kit.rounded(cal*2.1,h,cal*.3,4),w,bronze));at([x+cal*.1,0,-w/2-cal*.6],[],()=>sheet(kit.rounded(cal*1.35,cal*1.7,cal*.6,6),cal*1.0,steel))
      const z=-w/2-cal*.6;at([x+cal*.1,0,z],[0,Math.PI/2,0],()=>crisp([[0,cal*.3],[cal*.35,cal*.28],[cal*.35,cal*.16],[cal*.7,cal*.16],[cal*.7,0]],rod,{n:20}));for(const a of [.5,.5+Math.PI])bar([x+cal*.1,0,z-cal*.55],[x+cal*.1+Math.cos(a)*cal*1.05,Math.sin(a)*cal*1.05,z-cal*.6],cal*.12,rod,cal*.15,10);chain([x+cal*.8,cal*.9,z+cal*.7],[x-cal*.9,cal*.9,z+cal*.7],dark,.01,.07);turned([[b-.001,0],[b-.0005,cal*.56]],black,{n:26});crisp([[b-.006,cal*.56],[b-.006,cal*.72],[b,cal*.76]],steel,{n:30})
    }
    if(!['krupp','bange','armstrong'].includes(modern))vent(b+cal*(modern==='whitworth'?3:1),rAt(cal/L));if(f.sights){box([at0(modern==='krupp'||modern==='armstrong'?.45:.97),rAt(modern==='krupp'||modern==='armstrong'?.45:.97)+.012,0],[.018,.035,.009],steel);const x=b+.012;if(knobbed){box([x,r0+.05,0],[.01,.11,.045],brass);bar([x-.006,r0+.09,0],[x+.007,r0+.09,0],.008,black)}else{bar([x+.02,r0*.7,r0*.75],[x+.02,r0+.12,r0*.75],.01,brass);box([x+.02,r0+.12,r0*.75-.01],[.012,.02,.05],brass)}}
    trunnions(rAt(q))
  }

  tools()
  function tools(){
    start('rammer')
    // Sponge and rammer in their hooks beside the carriage, bucket under the axle, lever at the trail
    const side=gap+thick+.07,l0=Math.max(-1.85,T+.35),p=[l0,railTop(l0)-.03,side],e=[.42,R+(kind==='plates'?.13:.1),side],way=e.map((v,i)=>v-p[i]),d=Math.hypot(...way),u=way.map(v=>v/d),on=l=>e.map((v,i)=>v+u[i]*l)
    if(!f.high&&!many){bar(p,e,.017,wood,.017,12);bar(on(-.02),on(.02),cal*.36,wood,cal*.42,16);bar(on(.02),on(.2),cal*.43,['#d6ccb4','fur'],cal*.4,18);bar(on(-d-.02),on(-d+.12),cal*.42,wood,cal*.3,16);for(const l of [-.45,-d*.55,-d+.5]){const [x,y,z]=on(l);ring([x,y,z],.024,.006,dark,[0,Math.PI/2,0],14);bar([x,y,z-.02],[x,y,gap+thick*.3],.007,dark,.007,6)}}
    const y=R-.36;at([.19,y,modern?-.24:0],[0,0,Math.PI/2],()=>{crisp([[0,0],[0,.098],[.24,.112],[.24,.1],[.05,.09]],f.strakes?leather:['#6d4c2e','wood'],{n:22});for(const x of [.03,.19])crisp([[x-.012,.1],[x-.012,.107+x*.04],[x+.012,.108+x*.04],[x+.012,.1]],dark,{n:22})});tube([[.19,y+.23,(modern?-.24:0)-.108],[.19,y+.36,modern?-.24:0],[.19,y+.23,(modern?-.24:0)+.108]],[.007,.007,.007],dark,{n:6})
    const z=kind==='block'?0:gap*.4;tube([[T+.55,railTop(T+.55)+.06,z],[T+.1,.33,z],[T-.55,.52,z]],[.03,.028,.017],wood,{n:12});crisp([[0,.03],[0,.034],[.03,.034],[.03,.03]],dark,{centre:[T+.1,.33,z],turn:[0,0,-.24],n:16})
    // Rope to draw the gun, wound between two hooks
    if(['smooth','ordnance','parrott','whitworth'].includes(modern)||f.loop)for(let i=0;i<4;i++){const z=(i-1.5)*.034;tube([[-1.0,railTop(-1.0)+.03,z],[-1.35,railTop(-1.35)+.035,z*1.15],[-1.7,railTop(-1.7)+.03,z]],[.013,.013,.013],rope,{n:7})}
    if(fine===1)k.stays(ground)
  }
  /** What lies beside the gun. */
  function ground(){
    const z=half+.6,ball0=['#2f3133','iron'],stand=kit.stand
    if(modern==='mitrailleuse'){
      for(const x of [.2,.55,-.2]){box([x,.02,z],[.22,.04,.22],bronze);for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)stand([x+i*.035,.04,z+j*.035],()=>crisp([[0,.0095],[.055,.0095],[.055,.008],[.075,.0065],[.085,.002],[.086,0]],x<0?brass:copper,{n:10}))}
      return
    }
    if(modern==='gatling'){for(let i=0;i<3;i++){box([.1+i*.16,.11,z+i%2*.1],[.09,.22,.036],[['#8d8a80'],'metal']);box([.1+i*.16,.225,z+i%2*.1],[.094,.014,.04],brass)}kit.crate([.2,0,z+.35],[.55,.22,.32]);return}
    if(modern&&modern!=='smooth'||id==='fr-lahitte'){
      const l=cal*(modern==='bange'?2.9:2.6),studs=['krupp','bange'].includes(modern)
      for(let i=0;i<5;i++)stand([.45-i*cal*1.45,0,z+(i%2)*cal*.9],()=>{const r=cal*.485;crisp([[0,0],[0,r*.92],[cal*.1,r],[l*.6,r]],ball0,{n:22});turned([[l*.6,r],[l*.74,r*.9],[l*.88,r*.6],[l*.94,r*.34]],ball0,{n:22});crisp([[l*.94,r*.34],[l*.96,r*.34],[l*.96,r*.22],[l,r*.2],[l,0]],brass,{n:14});for(const x of studs?[.12,.5]:[.1])crisp([[l*x,r*1.01],[l*x,r*1.05],[l*(x+.1),r*1.05],[l*(x+.1),r*1.01]],studs?copper:['#8f9192','metal'],{n:22})})
      for(let i=0;i<3;i++)stand([.35-i*cal*1.7,0,z+cal*2.6],()=>turned([[0,0],[0,cal*.42],[cal*.15,cal*.47],[cal*1.5,cal*.46],[cal*1.75,cal*.24],[cal*1.9,cal*.3],[cal*1.95,0]],canvas,{n:16}));return
    }
    start('ammo')
    // A pile of round shot in a wooden frame, and rounds with the shot tied to its bag of powder or loose powder with its ladle
    const r=cal*.485,x0=.42,n=3;for(const o of sides){box([x0-cal,.018,z+cal*.86+o*cal*1.55],[cal*3.6,.036,.04],wood);box([x0-cal+o*cal*1.75,.018,z+cal*.86],[.04,.036,cal*3.1],wood)}
    for(let l=0;l<n;l++)for(let i=0;i<n-l;i++)for(let j=0;j<n-l-i;j++)ball([x0-(i+j/2+l/2)*cal,r+l*cal*.816,z+(j*.866+l*.289)*cal],r,ball0,{n:18})
    const x1=x0-cal*4.6
    if(!f.strakes)for(let i=0;i<3;i++)stand([x1-i*cal*1.35,0,z+(i%2)*cal*.8],()=>{turned([[0,0],[0,cal*.4],[cal*.12,cal*.47],[cal*1.45,cal*.47],[cal*1.55,cal*.43]],canvas,{n:18});crisp([[cal*1.55,cal*.43],[cal*1.55,cal*.47],[cal*1.95,cal*.5],[cal*1.95,cal*.3]],wood,{n:18});ball([cal*2.2,0,0],r,ball0,{n:16});for(const e of [0,Math.PI/2])at([cal*2.2,0,0],[e,0,0],()=>ring([0,0,0],r*1.01,.003,steel,[],20))})
    else{const y=.19;stand([x1-.05,0,z+.05],()=>{crisp([[0,0],[0,.125],[.06,.142]],wood,{n:22});turned([[.06,.142],[.17,.152],[.28,.142]],wood,{n:22});crisp([[.28,.142],[.34,.125],[.34,.112],[.325,.112],[.325,0]],wood,{n:22});for(const x of [.03,.085,.255,.31])crisp([[x-.012,.13],[x-.012,.131+.05*(.17-Math.abs(x-.17))+.012],[x+.012,.131+.05*(.17-Math.abs(x-.17))+.012],[x+.012,.13]],[['#a88a57'],'wood'],{n:22})})
      // Ladle of copper for loose powder
      bar([x1-.5,.02,z-.12],[x1+1.0,.03,z+.42],.015,wood,.015,10);at([x1-.5,.03,z-.12],[0,-2.79-.0,0],()=>loft([0,cal*2].map(x=>Array.from({length:9},(_,i)=>{const a=Math.PI+i/8*Math.PI;return [x,Math.sin(a)*cal*.4+cal*.4,Math.cos(a)*cal*.42]})),copper))}
    start('rammer')
    // The stick with the slow match, set in the ground
    const s=[-.55,0,z+.12];bar(s,[s[0]-.05,.78,s[2]],.013,wood,.012,10);for(let i=0;i<5;i++)ring([s[0]-.03-i*.003,.45+i*.022,s[2]],.02,.007,rope,[Math.PI/2,.12*(i%2?1:-1),0],14);for(const o of sides)tube([[s[0]-.05,.76,s[2]],[s[0]-.05,.83,s[2]+o*.03],[s[0]-.05,.9,s[2]+o*.012],[s[0]-.05,.92,s[2]+o*.04]],[.008,.007,.006,.004],dark,{n:7})
  }
  return k.made(1.6)
}
