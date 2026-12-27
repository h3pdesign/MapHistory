import {num,say} from '../labs/bench.js'
import {knock,steady,wake} from './sound.js'
import {black,drum,iron,oak,place,gone,steel,upright} from './tools.js'
import {face,lamps} from './panels.js'
export const motion=['Run the program','Das Programm laufen lassen'],look=[16,12,1.02]
const post=['#4b5250','enamel'],plate=['#a3a8a4','metal'],glass=['#cbd8d8','metal'],glow=['#ff9f45','shade'],green=['#7dffb0','shade'],RACK=.34,H=.94
/** A chassis with valves standing on its front. */
function chassis(k,y,h,seed,spots){
  k.box([0,.006,y],[RACK-.05,.012,h-.012],plate)
  const rows=Math.max(1,Math.round(h/.055)),n=7
  for(let r=0;r<rows;r++)for(let i=0;i<n;i++){
    const x=(i-3)*.038,z=y+(r-(rows-1)/2)*.05
    if((i*3+r*5+seed)%7<4){upright(k,[[.01,.0125],[.022,.0125],[.024,.0105],[.062,.0105],[.072,0]],glass,[x,0,z],8);spots.push([x,.07,z])}
    else if((i+r)%2)upright(k,drum(.01,.035,.011),['#7b5a2d','enamel'],[x,0,z],10)
    else k.box([x,.02,z],[.022,.02,.03],['#2d3335','enamel'])
  }
}
export function draw(k,o){
  for(let u=0;u<7;u++)k.at([(u-3)*RACK,0,-.05],[],()=>{
    for(const s of [-1,1])k.box([s*(RACK/2-.012),H/2,0],[.022,H,.05],post);for(const y of [.02,H-.01])k.box([0,y,0],[RACK,.03,.07],post)
    face(k,[0,H/2,.005],()=>{
      const spots=[]
      if(u===3){
        // The tube that shows what lies in the memory, below it the switches for the 32 bits
        chassis(k,-.36,.13,2,spots);k.box([0,.006,-.12],[RACK-.05,.012,.3],['#3a4140','enamel'])
        upright(k,[[.01,.122],[.03,.122],[.034,.112],[.024,.108],[.02,.105],[.02,0]],black,[0,0,-.13],44);upright(k,drum(.02,.0225,.102),['#0c1f16','lacquer'],[0,0,-.13],44)
        // The program lies still in the upper rows, the numbers below change.
        const dot=(r,c)=>k.box([(c-15.5)*.0047,.0234,-.13+(r-15.5)*.0047],[(r*7+c*5)%3?.0022:.0038,.001,.0022],green)
        k.moves(()=>o.using?gone():place(0,0,0),()=>{for(let r=0;r<17;r++)for(let c=0;c<32;c++)if((r*13+c*(r+3)*7)%5<2)dot(r,c)})
        for(let g=0;g<8;g++)k.moves(t=>{if(o.using)return gone();const s=Math.floor(t/.12),q=Math.sin(s*(3.7+g)+g*9.1)*43758.5;return q-Math.floor(q)<.5?place(0,0,0):gone()},()=>{for(let r=18;r<24;r++)for(let c=0;c<32;c++)if((r*11+c*5)%8===g)dot(r,c)})
        k.box([0,.006,.18],[RACK-.05,.012,.27],['#2d3332','enamel'])
        for(let r=0;r<4;r++)for(let c=0;c<8;c++)upright(k,[[.01,.009],[.016,.009],[.018,.004],[.036,.006],[.038,0]],(r*8+c)%5?steel:['#a33327','enamel'],[(c-3.5)*.033,0,.085+r*.046],10)
        for(let c=0;c<4;c++)upright(k,[[.01,.013],[.026,.012],[.028,0]],black,[(c-1.5)*.06,0,.285],16);chassis(k,.385,.1,5,spots)
      }else{let y=-H/2+.05;for(let i=0;y<H/2-.08;i++){const h=[.12,.17,.12,.22,.12][(i+u*2)%5],s=Math.min(h,H/2-.05-y);chassis(k,y+s/2,s,u*3+i,spots);y+=s+.008}}
      lamps(k,spots,.0075,glow,{groups:2,pace:.5,share:.97,seed:u+1})
      for(let i=0;i<4;i++)k.tube([[-.13,.012,-.38+i*.2],[-.145,.045,-.3+i*.2],[-.13,.012,-.2+i*.2]],.004,[['#7a2f26','#2a2927','#3f5a46','#9c8a52'][(i+u)%4],'cloth'],{n:6,steps:5})
    })
  })
  // Boxes in which the storage tubes lie, screened against trams and other machines
  for(const [x,w] of [[-.34,.26],[.34,.26]]){k.box([x,.34,.13],[w,.17,.24],['#8f9591','metal']);k.turned(drum(0,.05,.075),iron,{centre:[x,.34,.25],turn:[0,-Math.PI/2,0],n:28});k.box([x,.13,.13],[w-.08,.26,.18],post)}
  k.box([0,H+.03,-.09],[7*RACK,.03,.05],post);for(let i=0;i<4;i++)k.tube([[-1.15,H+.055,-.1+i*.012],[-.4,H+.06,-.1+i*.012],[.4,H+.055,-.1+i*.012],[1.15,H+.06,-.1+i*.012]],.007,black,{n:6})
  k.at([.02,0,.5],[0,.5,0],()=>{k.box([0,.2,0],[.17,.018,.17],oak);for(const x of [-.07,.07])for(const z of [-.07,.07])k.box([x,.1,z],[.015,.2,.015],oak)})
}
// The seven orders of the machine. Each word has 32 bits: the line in the lowest five, the order in bits 13 to 15.
const ORDERS=['JMP','JRP','LDN','STO','SUB','SUB','CMP','STP']
/** The search for the highest factor, written for this model after the first program of 21 June 1948: it takes the divisor away again and again. */
export function program(n){
  const code=[[0,0],[2,20],[4,21],[6,0],[0,26],[3,22],[2,22],[4,21],[6,0],[7,0],[2,21],[4,24],[3,22],[2,22],[3,21],[0,25]],store=new Int32Array(32)
  code.forEach(([order,line],i)=>{store[i]=order<<13|line});store[20]=-n;store[21]=n-1;store[24]=-1;store[25]=0;store[26]=1
  return {store,line:0,sum:0,done:0,over:false}
}
/** One order: the count goes on by one, and the word there is carried out. */
export function step(b){
  b.line=b.line+1&31;const word=b.store[b.line],at=word&31,order=word>>13&7;b.done++
  if(order===0)b.line=b.store[at]&31;else if(order===1)b.line=b.line+b.store[at]&31;else if(order===2)b.sum=-b.store[at]|0;else if(order===3)b.store[at]=b.sum;else if(order<6)b.sum=b.sum-b.store[at]|0;else if(order===6){if(b.sum<0)b.line=b.line+1&31}else b.over=true
}
/** The memory of 32 words is the picture on the screen, and one sees it work. */
export function use(b,m){
  m.s.using=true
  const paces=[2,20,700,20000,400000],hum=steady({tone:50,f:200,q:1});let n=84,pace=1,baby,run=false,due=0
  const trying=b.reading(say('Trying','Versucht')),orders=b.reading(say('Orders done','Befehle ausgeführt')),then=b.reading(say('Time in 1948','Zeit im Jahr 1948')),next=b.reading(say('Order','Befehl'))
  const tube=m.lights([0,H/2+.13,-.02],[.16,.16],1500)
  const paint=(c,z)=>{
    c.fillStyle='#07140d';c.fillRect(0,0,z,z);const w=z/36
    for(let r=0;r<32;r++)for(let q=0;q<32;q++){const on=baby.store[r]>>>q&1;c.fillStyle=r===baby.line&&!baby.over?on?'#eaffef':'#4d9a6c':on?'#7dffb0':'#1f4a33';c.fillRect((q+2)*w,(r+2)*w+(on?w*.2:w*.36),on?w*.82:w*.3,on?w*.52:w*.24)}
  }
  const screen=m.inset(say('The memory','Der Speicher'),paint,{round:false})
  const show=()=>{
    const word=baby.store[baby.line+1&31];trying(num(baby.store[21]));orders(num(baby.done));const s=baby.done/700;then(s<100?num(s,1)+' s':num(s/60)+' min');next(baby.over?say('Stop','Halt'):ORDERS[word>>13&7]+((word>>13&7)<6?' '+(word&31):''))
    screen();const c=tube.c;tube.clear();c.save();c.beginPath();c.arc(0,0,.08,0,7);c.clip();c.translate(-.076,-.076);c.scale(.152/300,.152/300);paint(c,300);c.restore();tube.changed()
  }
  const about=()=>b.tell(say('Each row is a word of 32 dots, a wide dot is a one. Above lies the program, below the numbers, and the bright row is at work. The first stored program of all looked for the highest factor of a number in this way.','Jede Zeile ist ein Wort aus 32 Punkten, ein breiter Punkt ist eine Eins. Oben liegt das Programm, unten die Zahlen, und die helle Zeile arbeitet gerade. Das erste gespeicherte Programm der Welt suchte so den größten Teiler einer Zahl.'))
  const load=()=>{baby=program(n);run=false;go.textContent=say('Run the program','Programm starten');show();about()}
  const start=()=>{wake();if(baby.over)load();run=!run;go.textContent=run?say('Stop','Anhalten'):say('Go on','Weiter')}
  b.choice(say('Number','Zahl'),[84,97,1001,262144].map(v=>[v,num(v)]),n,v=>{n=v;load()})
  b.slider(say('Speed','Tempo'),{min:0,max:4,value:pace,show:v=>num(paces[v])+say(' orders a second',' Befehle je Sekunde')+(v===2?say(' (as in 1948)',' (wie 1948)'):'')},v=>{pace=v})
  const go=b.button('',start);go.classList.add('main');b.button(say('One order','Ein Befehl'),()=>{wake();if(run)start();if(baby.over)load();step(baby);knock({f:2400,long:.02,loud:.3});show()})
  m.spot([0,H/2+.13,0],.13,start);b.onEnd(()=>hum.stop());load()
  return past=>{
    hum.set(run?.05:.015,1);if(!run)return
    m.at(m.clock+past);due+=past*paces[pace];if(due<1)return
    for(;due>=1&&!baby.over;due--)step(baby)
    show()
    if(baby.over){
      run=false;due=0;go.textContent=say('Run again','Noch einmal');const f=baby.store[21]
      b.tell(f===1?say(`Only 1 divides ${num(n)}: it is a prime number.`,`Nur 1 teilt ${num(n)}: Es ist eine Primzahl.`):say(`The highest factor of ${num(n)} is ${num(f)}, found with ${num(baby.done)} orders.`,`Der größte Teiler von ${num(n)} ist ${num(f)}, gefunden mit ${num(baby.done)} Befehlen.`)+(n>2e5?say(' This was the great test of June 1948: it ran for 52 minutes and gave the right answer.',' Das war die große Probe vom Juni 1948: Sie lief 52 Minuten und lieferte das richtige Ergebnis.'):''))
    }
  }
}
