import {num,say} from '../labs/bench.js'
import {knock,steady,wake} from './sound.js'
import {black,drum,gone,place,steel,upright} from './tools.js'
import {face,words} from './panels.js'
export const motion=['Run a program','Ein Programm laufen lassen'],look=[20,16,1.02]
const blue=['#3f6f96','metallic'],panel=['#24272a','enamel'],pale=['#dcdcd4','shade'],off=['#4c1512','lacquer'],on=['#ff4a32','shade'],W=1.72,H=.7,FRONT=H/2+.05
const X=i=>.72-i*.072-Math.floor(i/3)*.024,FIRST=[1,0,0,1,1,0,1,0,0,0,1,0,0,0,0,1],KEYS=['STOP','STEP','EXAMINE','DEPOSIT','RESET','PROTECT','AUX','AUX']
export function draw(k,o){
  k.pad([0,H/2+.05,-.1],[W,H,1.6],blue,[],.015);for(const x of [-.72,.72])for(const z of [-.75,.55])upright(k,drum(0,.05,.045),black,[x,0,z],16)
  for(const s of [-1,1])for(let i=0;i<9;i++)k.box([s*(W/2+.001),.24+i*.042,-.45],[.004,.018,.5],black)
  face(k,[0,H/2+.05,.705],()=>{
    k.pad([0,0,0],[W-.02,.012,H-.02],['#c7cac8','enamel'],[],.004);k.box([0,.007,-.03],[W-.08,.004,H-.16],panel);words(k,'ALTAIR 8800',[-.4,.0075,.302],.045,['#22303c','shade']);words(k,'COMPUTER',[.35,.0075,.302],.045,['#22303c','shade'])
    // A counter runs through the memory: the lamps of address and data follow it.
    const count=t=>Math.floor(t/.12),lamp=(x,z,bit)=>{upright(k,[[.008,.0125],[.013,.0125],[.018,.009],[.02,0]],off,[x,0,z],14);k.moves(t=>!o.using&&bit(t)?place(x,.0085,z):gone(),()=>upright(k,[[0,.0128],[.006,.0126],[.012,.0092],[.0135,0]],on,[0,0,0],14))}
    for(let i=0;i<16;i++)lamp(X(i),-.09,t=>count(t)>>i&1);words(k,'A',[X(15)-.06,.0095,-.09],.03,pale)
    for(let i=0;i<8;i++)lamp(X(i),-.23,t=>(count(t)*73+41>>2)%256>>i&1);words(k,'D',[X(7)-.06,.0095,-.23],.03,pale)
    for(let i=0;i<10;i++)lamp(-.76+i*.068,-.23,t=>i<6?(count(t)+i)%(i+2)===0:i===9&&t<=0);words(k,'STATUS',[-.46,.0095,-.17],.028,pale)
    for(let i=0;i<2;i++)lamp(-.76+i*.068,-.09,t=>i===1&&t<=0)
    // Switches with their figures
    // up(t): 1 up, -1 down, 0 in the middle
    const lever=(x,z,up)=>{upright(k,[[.008,.017],[.014,.017],[.016,.011],[.02,0]],steel,[x,0,z],6);k.moves(t=>place(x,.012,z,[-.42*up(t),0,0]),()=>k.bar([0,0,0],[0,.057,0],.0065,steel,.0095,10))}
    for(let i=0;i<16;i++){lever(X(i),.04,()=>(o.using?o.bits>>i&1:FIRST[i])?1:-1);words(k,i,[X(i),.0095,-.012],.021,pale)}
    ;KEYS.forEach((name,i)=>{lever(-.36+i*.135,.17,()=>o.using&&o.pushed===i?o.way:0);words(k,name,[-.36+i*.135,.0095,.118],.0215,pale)})
    lever(-.76,.17,()=>1);words(k,'ON',[-.76,.0095,.118],.024,pale)
    for(let i=0;i<5;i++)k.box([X(i*3+1),.0092,.092],[.19,.001,.003],pale)
  })
}
/** The processor Intel 8080, as far as small programs need it. next() carries out one order and adds to seen how long each address lamp was lit. */
export function i8080(){
  const mem=new Uint8Array(65536),r=new Uint8Array(8),p={mem,r,pc:0,sp:0,carry:0,zero:0,sign:0,even:0,halted:false,input:()=>0,seen:new Float32Array(16),time:0,data:0,read:0}
  // Registers B C D E H L, memory through HL, A
  const pair=n=>n===3?p.sp:r[n*2]<<8|r[n*2+1],write=(n,v)=>{v&=65535;if(n===3)p.sp=v;else{r[n*2]=v>>8;r[n*2+1]=v&255}},hl=()=>pair(2)
  const light=(at,long)=>{for(let i=0;i<16;i++)if(at>>i&1)p.seen[i]+=long;p.time+=long},load=at=>{light(at,3);return p.data=mem[at]},save=(at,v)=>{light(at,3);p.data=mem[at]=v}
  const fetch=()=>{const v=load(p.pc);p.pc=p.pc+1&65535;return v},word=()=>fetch()|fetch()<<8,get=n=>n===6?load(hl()):r[n],put=(n,v)=>{if(n===6)save(hl(),v);else r[n]=v}
  const flags=v=>{p.zero=+(v===0);p.sign=v>>7;let n=v;n^=n>>4;n^=n>>2;n^=n>>1;p.even=1-(n&1);return v},when=n=>[!p.zero,p.zero,!p.carry,p.carry,!p.even,p.even,!p.sign,p.sign][n]
  const reckon=(how,v)=>{const a=r[7];let n;if(how===0||how===1)n=a+v+(how?p.carry:0);else if(how===2||how===3||how===7)n=a-v-(how===3?p.carry:0);else n=how===4?a&v:how===5?a^v:a|v;p.carry=+(n<0||n>255);n=flags(n&255);if(how!==7)r[7]=n}
  p.next=()=>{
    if(p.halted){light(p.pc,4);return}
    const o=fetch(),n=o>>3&7,q=o>>4&3;light(p.pc-1&65535,1)
    if(o===0x76)p.halted=true
    else if(o>>6===1)put(n,get(o&7))
    else if(o>>6===2)reckon(n,get(o&7))
    else if((o&0xc7)===0xc6)reckon(n,fetch())
    else if((o&0xcf)===1)write(q,word())
    else if((o&0xcf)===9){const v=hl()+pair(q);p.carry=v>>16;write(2,v);light(p.pc,6)}
    else if((o&0xcf)===3)write(q,pair(q)+1);else if((o&0xcf)===0xb)write(q,pair(q)-1)
    else if((o&0xc7)===4)put(n,flags(get(n)+1&255));else if((o&0xc7)===5)put(n,flags(get(n)-1&255));else if((o&0xc7)===6)put(n,fetch())
    else if(o===2||o===0x12)save(pair(q),r[7]);else if(o===0xa||o===0x1a)r[7]=load(pair(q));else if(o===0x32)save(word(),r[7]);else if(o===0x3a)r[7]=load(word())
    else if(o===7){p.carry=r[7]>>7;r[7]=r[7]<<1|p.carry}else if(o===0xf){p.carry=r[7]&1;r[7]=r[7]>>1|p.carry<<7}else if(o===0x2f)r[7]=~r[7]
    else if(o===0xc3)p.pc=word();else if((o&0xc7)===0xc2){const at=word();if(when(n))p.pc=at}
    else if(o===0xdb){const at=fetch();light(at<<8|at,3);r[7]=p.data=p.input()}else if(o===0xd3)fetch()
  }
  return p
}
export const programs={
  // The first program of the handbook: it takes the numbers at 128 and 129 and puts their sum at 130.
  sum:[0x3a,128,0,0x47,0x3a,129,0,0x80,0x32,130,0,0xc3,0,0],
  // “Kill the Bit” by Dean McDaniel, 1975: a light runs along A15 to A8, and the switch below it has to hit it.
  game:[0x21,0,0,0x16,0x80,1,0x0e,0,0x1a,0x1a,0x1a,0x1a,9,0xd2,8,0,0xdb,0xff,0xaa,0x0f,0x57,0xc3,8,0],
  count:[0x3c,0x32,64,0,0x11,0,0,0x13,0x7a,0xfe,8,0xc2,7,0,0x3a,64,0,0xc3,0,0]
}
/** Bit by bit through the switches: this is how the owner of an Altair entered a program. */
export function use(b,m){
  const {s}=m,cpu=i8080(),hum=steady({tone:55,f:180,q:.9});Object.assign(s,{using:true,bits:0,pushed:-1,way:0})
  let at=0,run=false,what='game',lit=new Float32Array(16),push=0,first=77,second=52
  const board=m.lights([0,FRONT,.7285],[W,H],620),bits=(n,wide)=>n.toString(2).padStart(wide,'0'),place=b.reading(say('Address','Adresse')),there=b.reading(say('What lies there','Was dort steht')),found=b.reading(say('Result','Ergebnis'))
  const lamps=()=>{
    board.clear();const on='#ff4a32',data=run?cpu.data:cpu.mem[at]
    for(let i=0;i<16;i++)board.dot(X(i),-.09,.0125,on,run?Math.min(1,lit[i]*2.6)**.7:at>>i&1)
    for(let i=0;i<8;i++)board.dot(X(i),-.23,.0125,on,data>>i&1)
    // Status: reads memory, first beat of an order, waits, halted
    for(const [i,power] of [[2,run?.8:1],[4,run?.4:1],[8,1]])board.dot(-.76+i*.068,-.23,.0125,on,power);if(cpu.halted)board.dot(-.76+6*.068,-.23,.0125,on);if(!run)board.dot(-.76,-.09,.0125,on)
    board.changed();place(run?'…':num(at)+' = '+bits(at,16).replace(/(.{8})/,'$1 '));there(run?'…':bits(cpu.mem[at],8)+' = '+cpu.mem[at])
    const left=[...bits(cpu.r[2],8)].filter(x=>x==='1').length;found(what==='game'?left?left+say(left>1?' lights left':' light left',left>1?' Lichter übrig':' Licht übrig'):say('You have won!','Gewonnen!'):what==='sum'?cpu.mem[128]+' + '+cpu.mem[129]+' = '+cpu.mem[130]:what==='count'?cpu.mem[64]:'–')
  }
  const act=(i,way=1)=>{s.pushed=i;s.way=way;push=.18;wake();knock({f:2300,long:.025,loud:.5,q:3})}
  const stop=()=>{run=false;at=cpu.pc;go.textContent=say('Run','Starten')}
  const go=b.button(say('Run','Starten'),()=>{act(0,run?1:-1);if(run)stop();else{cpu.halted=false;cpu.pc=at;run=true;go.textContent='STOP'}lamps()});go.classList.add('main')
  const step=()=>{act(1);if(run)return;cpu.halted=false;cpu.pc=at;cpu.next();at=cpu.pc;lamps()}
  const examine=next=>{act(2,next?-1:1);if(run)return;at=next?at+1&65535:s.bits;lamps()}
  const deposit=next=>{act(3,next?-1:1);if(run)return;if(next)at=at+1&65535;cpu.mem[at]=s.bits&255;lamps()}
  const reset=()=>{act(4);cpu.pc=at=0;cpu.halted=false;lamps()}
  b.button('SINGLE STEP',step);b.button('EXAMINE',()=>examine(false));b.button('EXAMINE NEXT',()=>examine(true));b.button('DEPOSIT',()=>deposit(false));b.button('DEPOSIT NEXT',()=>deposit(true));b.button('RESET',reset)
  // The sixteen switches once more below the model, large enough for a finger and for the keyboard
  const row=Object.assign(document.createElement('div'),{className:'useBits'}),keys=Array.from({length:16},(_,j)=>{const i=15-j,key=Object.assign(document.createElement('button'),{type:'button',textContent:i});key.setAttribute('aria-label',say('Switch ','Schalter ')+i);key.onclick=()=>flip(i);row.append(key);return key}).reverse()
  row.setAttribute('role','group');row.setAttribute('aria-label',say('Switches','Schalter'))
  const flip=i=>{wake();knock({f:2600,long:.02,loud:.5,q:3});s.bits^=1<<i;keys[i].setAttribute('aria-pressed',String(!!(s.bits>>i&1)));m.at()}
  keys.forEach(key=>key.setAttribute('aria-pressed','false'))
  for(let i=0;i<16;i++)m.spot([X(i),FRONT-.04,.75],.05,()=>flip(i),{ring:i===8})
  const keyAt=i=>[-.36+i*.135,FRONT-.17,.75];m.spot(keyAt(0),.06,()=>go.click(),{ring:false});[step,()=>examine(false),()=>deposit(false),reset].forEach((f,i)=>m.spot(keyAt(i+1),.06,f,{ring:false}))
  const words={game:()=>say('“Kill the Bit” of 1975: a light runs along the upper lamps A15 to A8. Flip the switch right below it at the moment it passes, then flip it back. A miss adds another light.','„Kill the Bit“ von 1975: Ein Licht läuft über die oberen Lampen A15 bis A8. Kippe den Schalter genau darunter, wenn es vorbeikommt, dann wieder zurück. Ein Fehltreffer bringt ein weiteres Licht.'),
    sum:()=>say('The first program of the handbook adds the numbers at 128 and 129 and puts the sum at 130. Press RUN, then STOP, set the switches 7 and 1 and press EXAMINE: the lamps show the result in zeros and ones.','Das erste Programm des Handbuchs addiert die Zahlen in 128 und 129 und legt die Summe in 130 ab. Drücke Starten, dann STOP, stelle die Schalter 7 und 1 und drücke EXAMINE: Die Lampen zeigen das Ergebnis in Nullen und Einsen.'),
    count:()=>say('A loop counts upwards at address 64. Stop it and look with SINGLE STEP how the lamps walk through the orders.','Eine Schleife zählt in der Adresse 64 hoch. Halte sie an und sieh mit SINGLE STEP, wie die Lampen durch die Befehle wandern.'),
    none:()=>say('Empty memory, as after switching on. Set a number with the switches 0 to 7, DEPOSIT writes it, DEPOSIT NEXT goes on to the next place.','Leerer Speicher wie nach dem Einschalten. Stelle mit den Schaltern 0 bis 7 eine Zahl ein, DEPOSIT schreibt sie, DEPOSIT NEXT geht zur nächsten Stelle.')}
  const load=id=>{what=id;run=false;go.textContent=say('Run','Starten');cpu.mem.fill(0);cpu.r.fill(0);if(id==='game')cpu.r[2]=0x80;cpu.pc=at=0;cpu.halted=false;(programs[id]||[]).forEach((v,i)=>{cpu.mem[i]=v});cpu.mem[128]=id==='sum'?first:0;cpu.mem[129]=id==='sum'?second:0;for(const el of both)el.input.parentElement.hidden=id!=='sum';b.tell(words[id]());lamps()}
  b.choice(say('Program','Programm'),[['game','Kill the Bit'],['sum',say('Add two numbers','Zwei Zahlen addieren')],['count',say('Count','Zählen')],['none',say('Empty','Leer')]],what,load)
  const both=[[say('First number','Erste Zahl'),first,v=>{first=v}],[say('Second number','Zweite Zahl'),second,v=>{second=v}]].map(([name,value,set])=>b.slider(name,{min:0,max:127,value},v=>{set(v);cpu.mem[128]=first;cpu.mem[129]=second;lamps()}))
  m.add(row);cpu.input=()=>s.bits>>8;b.onEnd(()=>hum.stop());load(what)
  return past=>{
    hum.set(.012,1);if(push>0&&(push-=past)<=0){s.pushed=-1;m.at()}else if(push>0&&push+past>.17)m.at()
    if(!run)return
    // Two million beats a second, as the real one
    cpu.seen.fill(0);cpu.time=0;const until=past*2e6;while(cpu.time<until)cpu.next()
    for(let i=0;i<16;i++)lit[i]+=(cpu.seen[i]/cpu.time-lit[i])*Math.min(1,past*30)
    lamps()
  }
}
