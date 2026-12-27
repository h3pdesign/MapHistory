import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {brass,dark,drum,ease,iron,oak,place,steel,upright} from './tools.js'
import {steps,words} from './panels.js'
export const motion=['Calculate square numbers','Quadratzahlen berechnen'],look=[28,15,1.02]
const figure=['#dcc07a','bright'],cut=['#2b2113','shade'],bronze=['#a8772f','bright'],PACE=2.2,LAYERS=6,square=n=>(n+1)**2
export function draw(k,o){
  const W=1.5,D=1.0,LOW=.2,HIGH=1.62
  k.pad([0,.06,0],[1.72,.12,1.22],dark,[],.03)
  for(const y of [LOW,HIGH]){k.pad([0,y,0],[W,.05,D],bronze,[],.012);for(const z of [-.36,.36])k.pad([0,y+(y>1?.05:-.045),z],[W-.1,.05,.07],iron,[],.01)}
  for(const x of [-.68,.68])for(const z of [-.42,.42]){upright(k,[[0,.045],[.05,.045],[.08,.026],[.7,.032],[1.31,.026],[1.34,.045],[1.4,.045]],steel,[x,LOW+.02,z],20);upright(k,[[0,.04],[.03,.04],[.05,.02],[.075,.026],[.1,0]],brass,[x,HIGH+.025,z],16)}
  // Three axes: the squares, their differences and the second difference, which is always 2.
  const f=n=>(o.rule||square)(n),values=[f,n=>f(n+1)-f(n),n=>f(n+2)-2*f(n+1)+f(n)]
  values.forEach((value,c)=>{
    const x=-.46+c*.46
    upright(k,drum(LOW,HIGH+.12,.022),steel,[x,0,.12],16)
    for(let l=0;l<LAYERS;l++){
      const y=LOW+.13+l*.215,power=10**l,digit=n=>Math.floor(value(n)/power)
      // The later columns turn first, then hand on what they hold.
      k.moves(t=>place(x,y,.12,[0,-steps(t-(1-c)*.35,PACE,digit,ease)*Math.PI/5,0]),()=>{
        upright(k,[[0,.05],[0,.15],[.012,.155],[.075,.155],[.087,.15],[.087,.05]],figure,[0,0,0],50)
        for(let d=0;d<10;d++)k.at([0,.045,0],[0,d*Math.PI/5,0],()=>k.at([0,0,.156],[Math.PI/2,0,0],()=>words(k,d,[0,0,0],.05,cut)))
        for(let d=0;d<40;d++){const a=d/40*2*Math.PI;k.box([Math.sin(a)*.158,.105,Math.cos(a)*.158],[.012,.028,.018],bronze,[0,a,0])}
        upright(k,drum(.087,.122,.152),bronze,[0,0,0],40)
      })
      // A pointer shows which figure counts.
      k.box([x,y+.045,.315],[.02,.012,.05],steel);k.bar([x+.2,y+.045,.33],[x,y+.045,.33],.006,steel,.006,6)
    }
    k.bar([x+.2,LOW,.33],[x+.2,HIGH,.33],.012,steel,.012,10)
  })
  // Axes behind with arms in a spiral, which carry the tens one after the other
  for(let c=0;c<3;c++){
    const x=-.46+c*.46
    k.moves(t=>place(x,0,-.24,[0,steps(t,PACE,n=>n,ease)*2*Math.PI,0]),()=>{
      upright(k,drum(LOW,HIGH+.1,.02),steel,[0,0,0],14)
      for(let l=0;l<LAYERS*2;l++){const a=l*.42;k.box([Math.sin(a)*.06,LOW+.12+l*.108,Math.cos(a)*.06],[.022,.026,.13],figure,[0,a,0]);upright(k,drum(-.022,.022,.042),bronze,[0,LOW+.12+l*.108,0],16)}
    })
  }
  // Gears on top and the handle
  const gear=(r,n,h=.035)=>{upright(k,drum(0,h,r-.016),figure,[0,0,0],44);for(let i=0;i<n;i++){const a=i/n*2*Math.PI;k.box([Math.sin(a)*r,h/2,Math.cos(a)*r],[.017,h,.034],figure,[0,a,0])}}
  const turn=t=>steps(t,PACE,n=>n,ease)*2*Math.PI
  for(let c=0;c<3;c++)k.moves(t=>place(-.46+c*.46,HIGH+.12,-.24,[0,(c%2?-1:1)*turn(t)+(c%2?Math.PI/40:0),0]),()=>gear(.225,40))
  k.moves(t=>place(0,HIGH+.17,-.24,[0,-turn(t),0]),()=>{upright(k,drum(-.05,.09,.03),steel,[0,0,0],16);k.box([.24,.07,0],[.52,.025,.05],iron);upright(k,[[0,.018],[.02,.03],[.1,.036],[.16,.028],[.17,0]],oak,[.48,.08,0],20)})
}
/** One turn of the handle adds each column to the one before it, and the next number of the table is there. */
export function use(b,m){
  const rules={square:['x²',square,1],babbage:['x² + x + 41',n=>n*n+n+41,0],triangle:['x (x + 1) : 2',n=>(n+1)*(n+2)/2,1]}
  let which='square',speed=0,now=0,single=false,seen=0
  const rule=()=>rules[which],n=()=>Math.floor(m.clock/PACE+.55+1e-6),x=b.reading('x'),y=b.reading(say('Result','Ergebnis')),d=b.reading(say('Differences','Differenzen'))
  const table=m.inset(say('The table','Die Tafel'),(c,z)=>{
    c.fillStyle='#efe6cf';c.fillRect(0,0,z,z);c.fillStyle='#2b2113';c.font='600 27px Georgia,serif';c.textBaseline='middle';c.textAlign='left';c.fillText('x',26,26);c.textAlign='right';c.fillText(rule()[0],z-20,26);c.fillRect(16,46,z-32,2)
    const from=Math.max(0,n()-6);c.font='27px Georgia,serif';for(let i=from;i<=n();i++){const q=72+(i-from)*35;c.textAlign='left';c.fillText(num(i+rule()[2]),26,q);c.textAlign='right';c.fillText(num(rule()[1](i)),z-20,q)}
  },{round:false})
  const show=()=>{const f=rule()[1],i=n();x(num(i+rule()[2]));y(num(f(i)));d(num(f(i+1)-f(i))+' · '+num(f(i+2)-2*f(i+1)+f(i)));table()}
  const words=()=>b.tell(which==='babbage'?say('Babbage liked to show this rule to his guests: for x from 0 to 39 every result is a prime number. The machine only adds, it never multiplies.','Diese Formel zeigte Babbage gern seinen Gästen: Für x von 0 bis 39 ist jedes Ergebnis eine Primzahl. Die Maschine addiert nur, sie multipliziert nie.')
    :say('The left column holds the result, the middle one the difference to the next, the right one the difference of the differences, which never changes. Adding twice gives the next number of the table, without a mistake.','Links steht das Ergebnis, in der Mitte der Abstand zum nächsten, rechts der Abstand der Abstände, der immer gleich bleibt. Zweimal addieren ergibt die nächste Zahl der Tafel, ohne Fehler.'))
  const reset=()=>{m.s.rule=rule()[1];seen=0;single=false;m.at(0);show();words()}
  b.choice(say('Rule','Formel'),Object.entries(rules).map(([id,[name]])=>[id,name]),which,id=>{which=id;reset()})
  const slider=b.slider(say('Turn the handle','Die Kurbel drehen'),{min:0,max:3,step:.25,value:0,show:v=>num(v*60/PACE)+say(' turns a minute',' Umdrehungen je Minute')},v=>{wake();speed=v})
  const once=()=>{wake();if(!speed)single=true}
  b.button(say('One turn','Eine Umdrehung'),once).classList.add('main');b.button(say('From the start','Von vorn'),reset)
  m.spot([0,1.95,-.24],.6,once);reset()
  return past=>{
    now+=(speed-now)*Math.min(1,past*3);if(!speed&&now<.02)now=0
    let on=past*now;if(single){on=Math.max(on,past);const end=(Math.floor(m.clock/PACE+1e-6)+1)*PACE;if(m.clock+on>=end){on=end-m.clock;single=false}}
    if(!on)return
    m.at(m.clock+on);const i=n();if(i!==seen){seen=i;knock({f:1100,long:.05,loud:.5});knock({f:1500,long:.04,loud:.4,delay:.09});show();if(rule()[1](i)>999000)reset()}
  }
}
