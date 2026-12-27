import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {black,drum,steel,upright} from './tools.js'
import {words} from './panels.js'
export const look=[20,40,1.02]
const board=['#2f6b4a','lacquer'],pcb=['#3b7a57','lacquer'],gold=['#d9ae4a','bright'],chip=['#1d1e20','enamel'],white=['#e8ebe4','shade']
/** The bare board that the buyer had to complete, 40 by 24 centimetres. The order of the parts follows the original, some small ones are left out. */
export function draw(k){
  const W=2.0,D=1.18,Y=.11,top=Y+.016
  k.box([0,Y,0],[W,.03,D],board);for(const x of [-.95,.95])for(const z of [-.54,.54]){upright(k,drum(0,.1,.03),['#a58a5c','wood'],[x,0,z],14);upright(k,drum(0,.01,.024),steel,[x,top,z],12)}
  const ic=(x,z,legs,look=chip,w=.075)=>{
    const l=legs/2*.0255+.006
    k.box([x,top+.022,z],[w,.03,l],look);upright(k,drum(0,.002,.008),['#55575a','shade'],[x,top+.036,z-l/2+.012],10)
    for(let i=0;i<legs/2;i++)for(const s of [-1,1])k.box([x+s*(w/2+.006),top+.012,z+(i-(legs/2-1)/2)*.0255],[.012,.024,.011],steel)
    for(const s of [-1,1])k.box([x+s*(w/2+.02),top,z],[.012,.003,l*.96],gold)
  }
  // Rows A to D: logic for the picture above, processor, memory and input below
  for(let r=0;r<2;r++)for(let c=0;c<14;c++)ic(-.87+c*.107,-.42+r*.27,[14,16,14,16,14,14,16][(c+r*3)%7])
  ;['A','B','C','D'].forEach((s,r)=>words(k,s,[-.965,top+.002,-.42+r*.27],.045,white))
  const cream=['#e9e4d6','enamel']
  ic(-.8,.2,40,cream,.16);ic(-.55,.2,40,chip,.15);k.box([-.8,top+.039,.2],[.09,.004,.09],gold);words(k,'6502',[-.8,top+.0425,.32],.03,black)
  for(let c=0;c<2;c++)ic(-.36,.06+c*.27,16,['#d8b25a','bright'])
  for(let r=0;r<2;r++)for(let c=0;c<8;c++)ic(-.2+c*.098,.1+r*.27,16)
  // Socket for a card, plugs for keyboard and picture
  k.box([.68,top+.055,.22],[.075,.11,.62],['#2f5d86','enamel']);k.box([.68,top+.112,.22],[.022,.003,.58],black);for(let i=0;i<22;i++)for(const s of [-1,1])k.box([.68+s*.02,top+.113,.22+(i-10.5)*.026],[.01,.004,.01],gold)
  k.box([-.94,top+.018,.2],[.045,.03,.24],black);for(let i=0;i<4;i++)upright(k,drum(0,.07,.007),steel,[.92,top,-.05+i*.05],8)
  // Power supply: big blue capacitors, a cooler of black metal
  const blue=['#3f77b5','lacquer'];for(const [x,z,r,l] of [[.86,-.38,.075,.3],[.7,-.38,.075,.3],[.92,.3,.045,.2]]){k.turned([[-l/2,0],[-l/2,r*.94],[-l/2+.012,r],[l/2-.012,r],[l/2,r*.94],[l/2,0]],blue,{centre:[x,top+r,z],turn:[0,Math.PI/2,0],n:28});k.turned(drum(-.002,.002,r*.86),steel,{centre:[x,top+r,z+l/2],turn:[0,Math.PI/2,0],n:24});for(const s of [-1,1])k.box([x,top+r,z+s*l*.3],[r*2.01,r*.05,.01],['#e6e9ec','enamel'])}
  k.box([.86,top+.01,.52],[.2,.012,.1],black);for(let i=0;i<5;i++)k.box([.78+i*.04,top+.06,.52],[.007,.1,.1],black);k.box([.86,top+.025,.5],[.045,.02,.05],steel)
  // Small parts and tracks
  for(let i=0;i<26;i++){const x=-.86+i*.058,z=-.285+(i%3)*.01;k.turned([[-.02,.004],[-.014,.0085],[.014,.0085],[.02,.004]],[['#c79b62','#b9503a','#d9c9a0'][i%3],'enamel'],{centre:[x,top+.009,z],n:10});k.bar([x-.032,top+.008,z],[x+.032,top+.008,z],.0025,steel,.0025,6)}
  for(let i=0;i<14;i++){upright(k,drum(0,.02,.012),['#d3873f','enamel'],[-.85+i*.107+.05,top,-.01],10)}
  for(let i=0;i<40;i++){const z=-.555+(i%2)*1.105+(i%5)*.006,x=-.88+i*.043;k.box([x,top,z],[.03+(i%4)*.02,.002,.006],pcb)}
  for(let i=0;i<30;i++)k.box([-.12+(i%10)*.075,top,.235+(Math.floor(i/10)-1)*.012],[.06,.002,.005],pcb)
  words(k,'APPLE COMPUTER 1',[-.42,top+.002,.545],.06,white);words(k,'PALO ALTO CA. COPYRIGHT 1976',[.32,top+.002,.55],.036,white)
}
const hex=(n,wide)=>n.toString(16).toUpperCase().padStart(wide,'0')
/** The processor 6502 with the orders that short programs use. Letters go out through FFEF, as on the Apple. A word it does not know ends the program. */
export function mos6502(echo){
  const mem=new Uint8Array(65536),p={mem,a:0,x:0,y:0,pc:0,sp:255,zero:0,minus:0,carry:0,running:false}
  const set=v=>{v&=255;p.zero=+(v===0);p.minus=v>>7;return v},get=()=>{const v=mem[p.pc];p.pc=p.pc+1&65535;return v},word=()=>get()|get()<<8,jump=yes=>{const d=get();if(yes)p.pc=p.pc+(d<128?d:d-256)&65535},than=(q,v)=>{p.carry=+(q>=v);set(q-v)}
  p.run=at=>{p.pc=at;p.sp=255;p.running=true}
  p.next=()=>{
    if(p.pc===0xffef){echo(p.a);p.pc=(mem[256+p.sp+1]|mem[256+p.sp+2]<<8)+1&65535;p.sp+=2;return}
    const o=get();switch(o){
      case 0xa9:p.a=set(get());break;case 0xa5:p.a=set(mem[get()]);break;case 0xad:p.a=set(mem[word()]);break;case 0xbd:p.a=set(mem[word()+p.x&65535]);break;case 0xb5:p.a=set(mem[get()+p.x&255]);break
      case 0xa2:p.x=set(get());break;case 0xa0:p.y=set(get());break;case 0x85:mem[get()]=p.a;break;case 0x8d:mem[word()]=p.a;break;case 0x95:mem[get()+p.x&255]=p.a;break
      case 0xaa:p.x=set(p.a);break;case 0x8a:p.a=set(p.x);break;case 0xa8:p.y=set(p.a);break;case 0x98:p.a=set(p.y);break;case 0xe8:p.x=set(p.x+1);break;case 0xca:p.x=set(p.x-1);break;case 0xc8:p.y=set(p.y+1);break;case 0x88:p.y=set(p.y-1);break
      case 0x18:p.carry=0;break;case 0x38:p.carry=1;break;case 0x69:{const n=p.a+get()+p.carry;p.carry=n>>8;p.a=set(n);break}case 0xe9:{const n=p.a-get()-1+p.carry;p.carry=+(n>=0);p.a=set(n);break}
      case 0x29:p.a=set(p.a&get());break;case 0x09:p.a=set(p.a|get());break;case 0x49:p.a=set(p.a^get());break;case 0xe6:{const z=get();mem[z]=set(mem[z]+1);break}
      case 0xc9:than(p.a,get());break;case 0xe0:than(p.x,get());break;case 0xc0:than(p.y,get());break
      case 0xd0:jump(!p.zero);break;case 0xf0:jump(p.zero);break;case 0x90:jump(!p.carry);break;case 0xb0:jump(p.carry);break;case 0x10:jump(!p.minus);break;case 0x30:jump(p.minus);break
      case 0x4c:p.pc=word();if(p.pc===0xff1f)p.running=false;break;case 0x20:{const to=word(),back=p.pc-1&65535;mem[256+p.sp]=back>>8;mem[255+p.sp]=back&255;p.sp-=2;p.pc=to;break}
      case 0x60:if(p.sp>=254)p.running=false;else{p.pc=(mem[256+p.sp+1]|mem[256+p.sp+2]<<8)+1&65535;p.sp+=2}break;case 0xea:break
      default:p.running=false
    }
    if(p.sp<2)p.running=false
  }
  return p
}
/** What the small built-in program made of a line: numbers are places, a point goes on to one, a colon writes, R runs. Gives back the lines to show. */
export function monitor(cpu,line,memo){
  const out=[];let first=null,mode='look'
  const show=(from,to)=>{for(let at=from;at<=to;){let row=hex(at,4)+':';do row+=' '+hex(cpu.mem[at++],2);while(at<=to&&at%8);out.push(row)}}
  for(const [bit] of line.toUpperCase().matchAll(/[0-9A-F]+|[.:R]/g)){
    if(bit==='.')mode='range';else if(bit===':'){mode='write';memo.at=first??memo.at}
    else if(bit==='R'){const at=first??memo.at;show(at,at);cpu.run(at);return out}
    else{const n=parseInt(bit.slice(-4),16);if(mode==='write'){cpu.mem[memo.at]=n&255;memo.at=memo.at+1&65535}else if(mode==='range'){show((memo.at+1)&65535,Math.min(n,memo.at+256));memo.at=n;mode='look'}else{first=memo.at=n;if(!new RegExp(bit+'\\s*[:R]').test(line.toUpperCase()))show(n,n)}}
  }
  return out
}
/** Keyboard and television, which the buyer had to add. The board greets with a backslash and waits for a line. */
export function use(b,m){
  const COLS=40,ROWS=11,screen=Object.assign(document.createElement('canvas'),{width:820,height:300,className:'useScreen'}),c=screen.getContext('2d'),lines=['\\',''],memo={at:0};let queue='',due=0,typed=[],time=0,blink=false
  const cpu=mos6502(v=>{queue+=v&127?String.fromCharCode(v&127):''})
  screen.setAttribute('role','img');screen.setAttribute('aria-label',say('Television with the text of the computer','Fernseher mit dem Text des Computers'))
  const paint=()=>{c.fillStyle='#04100a';c.fillRect(0,0,820,300);c.fillStyle='#b9ffd0';c.font='24px ui-monospace,Menlo,Consolas,monospace';c.textBaseline='top';const from=Math.max(0,lines.length-ROWS);lines.slice(from).forEach((row,r)=>[...row].forEach((sign,i)=>c.fillText(sign,14+i*19.8,12+r*25.6)));if(blink)c.fillText('@',14+lines.at(-1).length*19.8,12+(Math.min(ROWS,lines.length)-1)*25.6)}
  // Sixty letters a second, no more
  const put=sign=>{if(sign==='\r'||sign==='\n'){lines.push('')}else if(sign>=' '&&sign<'\x7f'){if(lines.at(-1).length>=COLS)lines.push('');lines[lines.length-1]+=sign.toUpperCase()}while(lines.length>40)lines.shift()}
  const enter=text=>{if(!text.trim())return;wake();knock({f:1800,long:.03,loud:.5});stop();const out=monitor(cpu,text,memo);queue+=text+'\r'+out.map(row=>'\r'+row).join('')+(out.length?'\r':'')+(cpu.running?'\r':'');state()}
  const stop=()=>{cpu.running=false;queue=''},heard=b.reading(say('The processor','Der Prozessor')),state=()=>heard(cpu.running?say('runs a program','führt ein Programm aus'):say('waits for a line','wartet auf eine Zeile'))
  const field=m.field(say('Your line','Deine Zeile'),{max:80,only:/[0-9a-f.:r ]/gi},()=>{knock({f:2400,long:.02,loud:.35})},()=>{enter(field.value);field.value=''})
  const list=(...rows)=>()=>{stop();typed=rows.slice()}
  b.button(say('Enter','Eingeben'),()=>{enter(field.value);field.value=''}).classList.add('main')
  b.button(say('Test of the handbook','Test aus dem Handbuch'),()=>{b.tell(say('With this line of numbers every buyer tested the board. 0R starts it: the program prints all signs, one after the other, without end.','Mit dieser Zeile Zahlen prüfte jeder Käufer die Platine. 0R startet sie: Das Programm schreibt alle Zeichen hintereinander, ohne Ende.'));list('0:A9 0 AA 20 EF FF E8 8A 4C 2 0','0R')()})
  const greet=[...say('HELLO MUSEUM','HALLO MUSEUM')].map(s=>hex(s.charCodeAt(0),2)).join(' ')
  b.button(say('A greeting','Ein Gruß'),()=>{b.tell(say('Each pair is one step or one letter: 48 is H. A program had to be typed in again after each switching off, until a cassette recorder could keep it.','Jedes Paar ist ein Schritt oder ein Buchstabe: 48 ist H. Nach jedem Ausschalten musste man das Programm neu tippen, bis ein Kassettenrekorder es behalten konnte.'));list('300:A2 0 BD 20 3 F0 7 20 EF FF E8 4C 2 3 4C 1F FF','320:'+greet+' 0','300R')()})
  b.button('RESET',()=>{wake();stop();typed=[];lines.push('\\','');state();paint()})
  m.add(screen);m.spot([-.55,.2,.2],.16,()=>{wake();list('0.F')()});state();paint()
  b.tell(say('The Apple I came as a bare board. Its built-in program fits into 256 bytes and knows only this: 300.30F shows memory, 300: A9 writes, 300R runs. Letters and figures are numbers from 0 to F.','Der Apple I kam als nackte Platine. Sein eingebautes Programm passt in 256 Byte und kann nur dies: 300.30F zeigt den Speicher, 300: A9 schreibt, 300R startet. Buchstaben und Ziffern sind Zahlen von 0 bis F.'))
  return past=>{
    time+=past;due+=past*60;let more=false
    for(;due>=1;due--){for(let i=0;i<400&&cpu.running&&!queue;i++)cpu.next();if(!queue)continue;put(queue[0]);queue=queue.slice(1);more=true}
    if(!queue&&!cpu.running&&typed.length&&due<1){if((time%1)<past*1.5||typed.waited){typed.waited=false;enter(typed.shift())}}
    const on=time%.8<.4;if(on!==blink){blink=on;more=true;state()}if(more)paint()
  }
}
