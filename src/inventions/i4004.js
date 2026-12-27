import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {drum,upright} from './tools.js'
import {words} from './panels.js'
export const look=[24,34,1.02]
const ceramic=['#f1efe8','enamel'],gold=['#dfb04a','bright'],trace=['#a7a79f','shade']
/** The first package of white ceramic with sixteen gilded legs. The lid lies beside it, so that the chip can be seen. */
export function draw(k){
  const L=1.9,W=.72,Y=.42,wide=.98
  k.pad([0,Y,0],[L,.1,W],ceramic,[],.012)
  for(let i=0;i<8;i++)for(const s of [-1,1]){
    const x=(i-3.5)*.236
    k.box([x,Y+.002,s*(W/2+.035)],[.12,.022,.1],gold);k.box([x,Y-.1,s*(wide/2-.055)],[.12,.2,.02],gold);k.loft([[[x-.06,Y-.2,s*.427],[x+.06,Y-.2,s*.427],[x+.06,Y-.2,s*.447],[x-.06,Y-.2,s*.447]],[[x-.026,Y-.41,s*.43],[x+.026,Y-.41,s*.43],[x+.026,Y-.41,s*.445],[x-.026,Y-.41,s*.445]]],gold)
    // Grey tracks under the glaze lead to the middle.
    const inner=[(i-3.5)*.06,s*.17],outer=[x,s*W/2*.97],d=[outer[0]-inner[0],outer[1]-inner[1]],l=Math.hypot(...d)
    k.box([(inner[0]+outer[0])/2,Y+.0515,(inner[1]+outer[1])/2],[l,.003,.036],trace,[0,-Math.atan2(d[1],d[0]),0])
  }
  k.pad([0,Y+.053,0],[.52,.012,.44],gold,[],.004);k.box([0,Y+.06,0],[.4,.004,.32],['#8d8f8c','enamel'])
  // The chip itself, 3 by 4 millimetres in truth, with blocks of circuits
  k.box([0,Y+.07,0],[.27,.016,.2],['#5b6f86','lacquer'])
  const blocks=[[-.085,-.05,.08,.08],[-.02,-.055,.04,.07],[.07,-.05,.11,.08],[-.08,.045,.09,.07],[.01,.05,.07,.06],[.09,.045,.06,.075]]
  blocks.forEach(([x,z,w,d],n)=>{k.box([x,Y+.079,z],[w,.002,d],[['#8a9e6b','#a68a5e','#6f8fa8','#9c7f98','#7da08e','#a89a63'][n],'lacquer']);for(let i=1;i<9;i++)k.box([x-w/2+w*i/9,Y+.0806,z],[w/26,.0012,d*.92],['#d8d3bf','bright'])})
  for(let i=0;i<8;i++)for(const s of [-1,1]){const a=(i-3.5)*.032,b=(i-3.5)*.055;k.box([a,Y+.0805,s*.093],[.014,.003,.01],gold);k.tube([[a,Y+.082,s*.093],[(a+b)/2,Y+.115,s*.12],[b,Y+.066,s*.15]],.0028,gold,{n:6,steps:4})}
  // Lid and mark
  k.pad([.72,.012,.8],[.52,.018,.44],gold,[0,.3,0],.004);k.at([.72,.022,.8],[0,.3,0],()=>{words(k,'INTEL',[0,0,-.06],.075,['#5d4412','shade']);words(k,'C4004',[0,0,.07],.085,['#5d4412','shade'])})
  upright(k,drum(0,.004,.018),['#77776f','shade'],[-L/2+.07,Y+.05,-.1],16)
}
const PHASES=['A1','A2','A3','M1','M2','X1','X2','X3']
/** Two numbers of four figures wait in the small memories 0 to 3 and 4 to 7, the last figure first. The program adds them figure by figure. */
export function adding(a,z){
  const rom=[0xf1];for(let i=0;i<4;i++)rom.push(0xa0|i,0x84+i,0xfb,0xb0|i)
  return {rom,at:0,sum:0,carry:0,file:[a,z].flatMap(n=>[...String(n).padStart(4,'0')].reverse().map(Number)),done:0,over:false}
}
/** One order in the eight beats of the chip. */
export function order(chip){
  const word=chip.rom[chip.at++],r=word&15,f=chip.file;chip.done++
  if(word===0xf1)chip.carry=0
  else if(word===0xfb){if(chip.sum>9||chip.carry){if(chip.sum+6>15)chip.carry=1;chip.sum=chip.sum+6&15}}
  else if(word>>4===8){const n=chip.sum+f[r]+chip.carry;chip.sum=n&15;chip.carry=n>>4}
  else if(word>>4===10)chip.sum=f[r]
  else if(word>>4===11)[chip.sum,f[r]]=[f[r],chip.sum]
  chip.over=chip.at>=chip.rom.length
}
export const totalOf=chip=>chip.file.slice(0,4).reduceRight((n,d)=>n*10+d,chip.carry)
/** The chip was made for a desk calculator. Every number crosses its four legs in pieces of four bits. */
export function use(b,m){
  const Y=.42,paces=[1.5,6,40];let a=1971,z=2308,chip,beat=0,run=false,pace=1,due=0
  const now=b.reading(say('Order','Befehl')),sum=b.reading(say('In the adder','Im Addierwerk')),result=b.reading(say('Result','Ergebnis')),took=b.reading(say('On the real chip','Auf dem echten Chip'))
  const view=m.lights([0,Y+.09,0],[2,1.1],480,[-Math.PI/2,0,0]),legs=[-3.5,-2.5,-1.5,-.5].map(i=>i*.236)
  const name=word=>word===0xf1?'CLC':word===0xfb?'DAA':({8:'ADD ',10:'LD ',11:'XCH '})[word>>4]+(word&15)
  // What crosses the four legs in each beat: the address in three pieces, the order in two, then the work inside
  const bus=()=>{const word=chip.rom[chip.at]??0;return [chip.at&15,chip.at>>4&15,0,word>>4,word&15,chip.sum,chip.file[word&7],chip.sum][beat]}
  const show=()=>{
    const word=chip.rom[chip.at];view.clear();const c=view.c
    c.fillStyle='#4a4a44';c.font='600 .042px Inter Variable,Inter,sans-serif';c.textAlign='center';legs.forEach((x,i)=>c.fillText('D'+i,x,.315));c.fillText('SYNC',.5*.236*7-.0,-.29)
    if(!chip.over){
      const value=bus();legs.forEach((x,i)=>{if(value>>i&1)view.dot(x,.4,.042,'#ff5a36')});if(beat===7)view.dot(.5*.236*7,-.4,.042,'#5cc8ff')
      // Which part of the chip is at work: addresses, orders, small memories, adder
      const [x,y,w,h]=[[-.02,-.055,.04,.07],[-.02,-.055,.04,.07],[-.02,-.055,.04,.07],[-.085,-.05,.08,.08],[-.085,-.05,.08,.08],[.07,-.05,.11,.08],[-.08,.045,.09,.07],[.01,.05,.07,.06]][beat];c.fillStyle='#ffe9a0';c.globalAlpha=.75;c.fillRect(x-w/2,y-h/2,w,h);c.globalAlpha=1
    }
    view.changed();now(chip.over?say('done','fertig'):name(word)+' · '+PHASES[beat]);sum(chip.sum.toString(2).padStart(4,'0')+' = '+chip.sum);result(chip.over?`${num(a)} + ${num(z)} = ${num(totalOf(chip))}`:'…');took(num(chip.done*10.8)+' µs')
  }
  const about=()=>b.tell(say('The first processor on one chip was made for a Japanese desk calculator. It holds only four bits at a time, enough for one figure, so a number crosses the four legs D0 to D3 piece by piece. A red leg carries a one.','Der erste Prozessor auf einem Chip entstand für eine japanische Tischrechenmaschine. Er fasst nur vier Bit auf einmal, genug für eine Ziffer, darum läuft eine Zahl stückweise über die vier Beine D0 bis D3. Ein rotes Bein trägt eine Eins.'))
  const tick=()=>{if(chip.over)return;if(++beat===8){order(chip);beat=0}if(chip.over){run=false;go.textContent=say('Add again','Noch einmal addieren');b.tell(say(`Done with ${chip.done} orders. The real chip did about 92,000 a second, with 2,300 transistors. DAA turns a sum above nine back into a figure and a carry.`,`Fertig nach ${chip.done} Befehlen. Der echte Chip schaffte rund 92.000 in der Sekunde, mit 2.300 Transistoren. DAA macht aus einer Summe über neun wieder eine Ziffer und einen Übertrag.`))}}
  const load=()=>{chip=adding(a,z);beat=0;run=false;go.textContent=say('Add','Addieren');show();about()}
  const start=()=>{wake();if(chip.over)load();run=!run;go.textContent=run?say('Stop','Anhalten'):say('Go on','Weiter')}
  b.slider(say('First number','Erste Zahl'),{min:0,max:9999,value:a},v=>{a=v;load()});b.slider(say('Second number','Zweite Zahl'),{min:0,max:9999,value:z},v=>{z=v;load()})
  b.choice(say('Speed','Tempo'),[[0,say('Slow','Langsam')],[1,say('Faster','Schneller')],[2,say('Fast','Schnell')]],pace,v=>{pace=v})
  const go=b.button('',start);go.classList.add('main');b.button(say('One beat','Ein Takt'),()=>{wake();if(run)start();if(chip.over)load();tick();knock({f:3000,long:.015,loud:.25});show()})
  m.spot([0,Y+.08,0],.2,start);load()
  return past=>{if(!run)return;due+=past*paces[pace];if(due<1)return;for(;due>=1;due--)tick();if(pace<2)knock({f:3000,long:.012,loud:.12});show()}
}
