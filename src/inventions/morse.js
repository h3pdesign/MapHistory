import * as T from 'three'
import {knock,wake} from './sound.js'
import {say} from '../labs/bench.js'
import {across,brass,copper,dark,drum,ease,gone,iron,oak,paper,place,post,steel,upright} from './tools.js'
export const motion=['Send a message','Nachricht senden'],look=[26,24,1.02]
const wire=['#3f6b4e','cloth'],code={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.'},UNIT=.14,PACE=.21
// The first message of the line from Washington to Baltimore, 24 May 1844
const first='WHAT HATH GOD WROUGHT',MARKS=30
/** A message as the moments when the key goes down and up, from a moment on. */
function keyed(words,from){
  const strokes=[]
  let end=from
  for(const sign of words)if(sign===' ')end+=UNIT*4;else{for(const s of code[sign]){const long=s==='-'?3:1;strokes.push([end,end+long*UNIT]);end+=(long+1)*UNIT}end+=UNIT*2}
  return {strokes,end:end+6}
}
export function draw(k,s){
  Object.assign(s,keyed(first,1.4))
  const round=t=>s.using?t:t%s.end
  const pressed=t=>{if(s.using)return s.down;const at=round(t);return s.strokes.reduce((m,[a,b])=>Math.max(m,ease(at,a-.03,a+.03)-ease(at,b-.03,b+.03)),0)}
  // The key
  k.at([-.72,0,.22],[],()=>{
    k.pad([0,.045,0],[.82,.09,.42],dark,[],.025);k.box([.02,.1,0],[.6,.022,.17],brass)
    for(const z of [-.075,.075]){k.box([.06,.17,z],[.06,.13,.022],brass);k.turned(drum(-.02,.02,.026),brass,{centre:[.06,.205,z*1.5],turn:[0,Math.PI/2,0],n:14})}
    k.moves(t=>place(.06,.205,0,[0,0,.055*pressed(t)-.02]),()=>{
      k.loft([[-.3,.02,.018],[-.12,.028,.024],[0,.04,.034],[.14,.028,.024],[.27,.022,.018]].map(([x,h,w])=>k.oval(0,0,0,h,w,14).map(([a,,b])=>[x,a,b])),brass,{smooth:true})
      across(k,drum(-.09,.09,.014),steel,[0,0,0],12);upright(k,[[-.075,.012],[.03,.012],[.04,.03],[.05,.03],[.055,0]],brass,[.22,0,0],14)
      upright(k,[[.015,.012],[.05,.012],[.055,.055],[.075,.075],[.095,.072],[.105,.05],[.108,0]],['#15110f','enamel'],[-.28,0,0],28);upright(k,drum(-.06,0,.011),brass,[-.2,0,0],10)
    })
    upright(k,drum(.1,.14,.024),brass,[-.14,0,0],16);upright(k,drum(.1,.122,.024),brass,[.28,0,0],16)
    for(const z of [-.14,.14])post(k,.33,.09,z,1)
  })
  // The register: a clockwork driven by a weight draws the paper past a point that a magnet presses into it.
  k.at([.42,0,-.05],[],()=>{
    k.pad([0,.05,0],[1.2,.1,.62],dark,[],.03);k.pad([0,.106,0],[1.1,.02,.52],oak)
    const Z=.13,wheels=[[.12,.42,.17,.5],[.3,.31,.09,-1.1],[.02,.27,.06,1.9]]
    for(const z of [-Z,Z]){
      k.pad([.16,.16,z],[.62,.1,.026],brass,[],.01);for(const x of [-.09,.41])k.box([x,.38,z],[.05,.4,.024],brass);k.pad([.16,.58,z],[.62,.06,.026],brass,[],.01)
      k.box([.12,.38,z],[.045,.4,.02],brass);for(const x of [-.09,.41])upright(k,[[0,.016],[.02,.028],[.045,.02],[.06,0]],brass,[x,.61,z],14)
    }
    for(const [x,y] of [[-.09,.16],[.41,.16],[-.09,.58],[.41,.58]])across(k,drum(-Z,Z,.013),brass,[x,y,0],12)
    wheels.forEach(([x,y,r,speed],n)=>k.moves(t=>place(x,y,0,[0,0,t*speed]),()=>{
      const z=[.0,-.045,.05][n],teeth=Math.round(r*300)
      k.ring([0,0,z],r-.012,.011,brass,[],56);for(let i=0;i<5;i++){const a=i*Math.PI*.4;k.bar([0,0,z],[Math.cos(a)*(r-.015),Math.sin(a)*(r-.015),z],.009,brass,.007,8)}
      for(let i=0;i<teeth;i++){const a=i/teeth*Math.PI*2;k.box([Math.cos(a)*r,Math.sin(a)*r,z],[.014,.009,.018],brass,[0,0,a])}
      across(k,drum(-.15,.15,.011),steel,[0,0,0],10);across(k,drum(z-.02,z+.02,.026),brass,[0,0,0],14)
      if(!n){across(k,[[-.1,0],[-.1,.08],[-.09,.066],[-.03,.066],[-.02,.08],[-.02,0]],oak,[0,0,0],26);across(k,drum(.15,.2,.015),steel,[0,0,0],10);k.box([.035,0,.2],[.12,.03,.014],brass);across(k,[[.2,0],[.2,.014],[.25,.02],[.275,0]],dark,[.085,0,0],12)}
    }))
    k.bar([.186,.42,-.06],[.186,.012,-.06],.006,['#8d7a58','cloth'],.006,6)
    // Paper reel on its arm, rollers and tape
    for(const z of [-.05,.05])k.box([.36,.79,z],[.03,.4,.016],brass)
    k.moves(t=>place(.36,.97,0,[0,0,-t*PACE/.2]),()=>{across(k,[[-.032,.035],[-.032,.2],[.032,.2],[.032,.035]],paper,[0,0,0],48);for(const z of [-.034,.034])k.ring([0,0,z],.11,.0025,['#cfc5ac','cloth'],[],36);across(k,[[-.04,0],[-.04,.05],[.04,.05],[.04,0]],oak,[0,0,0],20);across(k,drum(-.07,.07,.012),steel,[0,0,0],10)})
    for(const s of [-1,1])k.moves(t=>place(-.2,.44+s*.034,0,[0,0,-s*t*PACE/.03]),()=>{across(k,[[-.06,0],[-.06,.03],[-.006,.03],[-.004,.026],[.004,.026],[.006,.03],[.06,.03],[.06,0]],steel,[0,0,0],22);across(k,drum(-.12,.12,.009),steel,[0,0,0],10)})
    for(const z of [-.12,.12])k.box([-.16,.44,z],[.13,.13,.018],brass)
    const strip=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d);k.at([(a[0]+b[0])/2,(a[1]+b[1])/2,0],[0,0,Math.atan2(d[1],d[0])],()=>k.box([0,0,0],[l+.004,.004,.058],paper))}
    const way=[[.17,.95],[.0,.52],[-.1,.45],[-.2,.441],[-.44,.441],[-.56,.425],[-.68,.36],[-.76,.25],[-.8,.12],[-.86,.03],[-.95,.008],[-1.04,.008]]
    way.slice(1).forEach((p,i)=>strip(way[i],p))
    // Marks run along the level part of the tape and down its slope.
    const path=way.slice(3,9),lengths=path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[1]-path[i][1])),total=lengths.reduce((a,b)=>a+b)
    for(let n=0;n<MARKS;n++)k.moves(t=>{
      const at=round(t),own=s.strokes.findLast((o,i)=>i%MARKS===n&&o[0]<at)
      if(!own)return gone()
      const a=own[0],b=Math.min(own[1],at)
      let d=(at-(a+b)/2)*PACE
      if(d<.012||d>total-.02)return gone()
      let i=0;while(d>lengths[i])d-=lengths[i++]
      const [p,q]=[path[i],path[i+1]],f=d/lengths[i],angle=Math.atan2(q[1]-p[1],q[0]-p[0]);return place(p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,0,[0,0,angle+Math.PI]).scale(new T.Vector3(Math.max(.012,(b-a)*PACE*.8),1,1))
    },()=>k.box([0,.0035,0],[1,.004,.013],['#4a4034','shade']))
    // The two coils pull the anchor down, and its far end lifts the point against the paper.
    for(const z of [-.075,.075]){upright(k,[[.12,0],[.12,.07],[.135,.07],[.135,.058],[.265,.058],[.265,.07],[.28,.07],[.28,0]],dark,[-.44,0,z],28);for(let i=0;i<11;i++)k.ring([-.44,.142+i*.0115,z],.058,.0062,wire,[Math.PI/2,0,0],24);upright(k,drum(.1,.295,.024),iron,[-.44,0,z],16)}
    for(const z of [-.035,.035])k.box([-.3,.24,z],[.035,.27,.018],brass)
    k.moves(t=>place(-.3,.335,0,[0,0,.07*pressed(t)-.02]),()=>{k.box([-.06,0,0],[.44,.024,.036],brass);k.box([-.14,-.022,0],[.05,.024,.24],iron);across(k,drum(-.055,.055,.011),steel,[0,0,0],10);upright(k,[[0,.012],[.045,.01],[.062,.002],[.062,0]],steel,[.1,.01,0],10)})
    for(const z of [-.2,.2])post(k,-.53,.116,z,1);for(const s of [-1,1])k.tube([[-.53,.2,s*.2],[-.49,.15,s*.17],[-.45,.135,s*.12]],.006,copper,{n:6})
  })
  // Wire from the key to the register
  k.tube([[-.39,.17,.08],[-.33,.08,-.02],[-.3,.03,-.12],[-.24,.05,-.22],[-.11,.2,-.25]],.009,wire,{n:7,steps:7})
  k.tube([[-.39,.17,.36],[-.31,.06,.42],[-.24,.012,.4],[-.2,.06,.28],[-.11,.2,.15]],.009,wire,{n:7,steps:7})
}
/** A key to press by hand, or a message that is sent letter by letter. */
export function use(b,m){
  const {s}=m,letters=Object.fromEntries(Object.entries(code).map(([sign,own])=>[own,sign]))
  let hand=false,queue=null,words=first,rest=0,down=0
  Object.assign(s,{using:true,down:0,strokes:[]})
  const marks=b.reading(say('On the tape','Auf dem Streifen')),read=b.reading(say('Received','Empfangen'))
  // Reads the tape as a clerk did: a long mark is a dash, a long gap ends the letter.
  const decode=()=>{
    const signs=[];let word='',text='',before=null
    for(const [a,e] of s.strokes){
      const gap=before===null?0:a-before
      if(gap>UNIT*2.6){text+=letters[word]||'?';signs.push(word);word='';if(gap>UNIT*6)text+=' '}
      word+=(e===Infinity?m.clock:e)-a>UNIT*2?'-':'.';before=e
    }
    if(word){signs.push(word);if(before!==Infinity&&m.clock-before>UNIT*2.6)text+=letters[word]||'?'}
    marks(signs.slice(-5).join(' ').replaceAll('.','·').replaceAll('-','–')||'…');read(text.slice(-22)||'…')
  }
  const click=on=>{knock({f:on?2300:1500,long:.035,loud:on?.8:.45,q:3});if(on)knock({f:700,long:.06,loud:.5})}
  const press=()=>{wake();if(queue)stop();if(m.clock-rest>5)s.strokes=[];hand=true;down=1;click(true);s.strokes=[...s.strokes.slice(-150),[m.clock,Infinity]];b.tell(say('Short is a dot, long is a dash. Wait a moment after each letter: SOS is three short, three long, three short.','Kurz ist ein Punkt, lang ein Strich. Warte nach jedem Buchstaben einen Moment: SOS ist dreimal kurz, dreimal lang, dreimal kurz.'))}
  const release=()=>{if(!hand)return;hand=false;down=0;click(false);const last=s.strokes.at(-1);if(last)last[1]=Math.max(last[0]+.05,m.clock);rest=m.clock}
  const stop=()=>{queue=null;down=0;s.strokes=[];send.textContent=say('Send','Senden')}
  const start=()=>{
    wake();if(queue)return stop()
    release();s.strokes=[];queue=keyed(words.toUpperCase(),m.clock+.4).strokes;if(!queue.length)return stop()
    send.textContent=say('Stop','Anhalten')
    b.tell(say('Each press closes the circuit. In the receiver a magnet pulls down its arm, and the point marks the moving paper.','Jeder Druck schließt den Stromkreis. Im Empfänger zieht ein Magnet den Arm an, und die Spitze zeichnet auf das laufende Papier.'))
  }
  m.field(say('Your message','Deine Nachricht'),{value:first,max:40,only:/[a-z0-9 ]/gi},v=>{words=v},start)
  const send=b.button(say('Send','Senden'),start);send.classList.add('main')
  m.hold(say('Press the key','Taste drücken'),press,release)
  m.spot([-1,.2,.22],.17,press,{release})
  b.tell(say('Send a message, or hold the key yourself.','Sende eine Nachricht oder drücke selbst die Taste.'))
  let shown=0
  return past=>{
    // The clockwork stops a while after the last mark, as the clerk stopped it.
    const busy=hand||queue||s.strokes.length&&m.clock-rest<4.2
    if(busy)m.at(m.clock+past)
    if(queue){
      const next=queue[0]
      if(!down&&m.clock>=next[0]){down=1;s.strokes.push([next[0],Infinity]);click(true)}
      else if(down&&m.clock>=next[1]){down=0;s.strokes.at(-1)[1]=next[1];rest=m.clock;queue.shift();click(false);if(!queue.length){queue=null;send.textContent=say('Send again','Noch einmal senden')}}
    }
    const before=s.down;s.down+=(down-s.down)*Math.min(1,past*38);if(before!==s.down&&!busy)m.at()
    if((shown+=past)>.12){shown=0;decode()}
  }
}
