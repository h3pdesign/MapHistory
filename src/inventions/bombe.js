import {num,say} from '../labs/bench.js'
import {reflect,through} from '../enigmaCipher.js'
import {knock,steady,wake} from './sound.js'
import {black,brass,drum,place,steel,upright} from './tools.js'
import {face} from './panels.js'
export const motion=['Search for the setting','Nach der Einstellung suchen'],look=[24,9,1.02]
const bronze=['#6b4a2b','metallic'],body=['#2c2a28','enamel'],cream=['#e8dfc7','shade']
// Colours of the drums for the eight wheels of the Enigma, of which a run uses three
const colours=['#a52a21','#6d2430','#2f6b3c'].map(c=>[c,'enamel'])
export function draw(k,o){
  const W=2.0,H=1.72
  k.box([0,H/2+.06,0],[W,H,.5],body);k.box([0,.03,0],[W+.02,.06,.52],black);k.pad([0,H+.075,0],[W+.03,.05,.54],body,[],.012)
  for(const s of [-1,1])for(let i=0;i<14;i++)k.box([s*(W/2+.003),.3+i*.06,0],[.006,.022,.34],black)
  face(k,[0,H/2+.06,.252],()=>{
    k.box([0,0,0],[W-.06,.008,H-.08],bronze)
    // Three banks, each with three rows of twelve drums. The upper row runs fast.
    for(let b=0;b<3;b++)for(let r=0;r<3;r++)for(let c=0;c<12;c++){
      const x=(c-5.5)*.153,z=-H/2+.17+b*.545+r*.152,start=(b*36+r*12+c)*2.4
      const one=()=>{upright(k,[[0,.069],[.04,.069],[.048,.064],[.048,.045],[.042,.04],[.042,0]],colours[r],[0,0,0],26);for(let i=0;i<13;i++){const a=i/13*2*Math.PI;k.box([Math.sin(a)*.056,.0485,Math.cos(a)*.056],[i?.005:.012,.002,.012],cream,[0,a,0])}upright(k,[[.042,.018],[.056,.018],[.062,.01],[.062,0]],brass,[0,0,0],14);k.box([0,.063,-.004],[.004,.003,.024],black)}
      r===2||b===2&&r===1?k.at([x,.004,z],[0,start,0],one):k.moves(t=>place(x,.004,z,[0,start-(o.using?o.turn[r]:r?Math.floor(t*2.2/Math.PI/2*3)*Math.PI/13:t*6.6),0]),one)
    }
    // Between the second and third bank: the three drums that show where the machine stopped
    for(let i=0;i<3;i++)upright(k,[[0,.03],[.02,.03],[.024,0]],colours[i],[.72+i*.075,.004,.275],18)
    for(let i=0;i<2;i++)k.box([-.25+i*.2,.012,.275],[.12,.02,.035],steel)
  })
}
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',TURN=2*Math.PI/26,cribs=['WETTERVORHERSAGE','OBERKOMMANDOHEER','ANGRIFFUMSECHSUHR'],after='XFEINDIMNORDENXENDE'
const known=new Map()
/** The way through three rotors and the mirror without the cables, the right one moved on by step. The middle one stands still, as the Bombe took for granted. */
export function scrambler([l,m,r],step){
  const at=[l,m,(r+step)%26],id=(l*26+m)*26+at[2],order=['I','II','III'],wires=new Uint8Array(26)
  if(known.has(id))return known.get(id)
  for(let n=0;n<26;n++){let x=n;for(const i of [2,1,0])x=through(order[i],at[i],x);x=reflect(x);for(const i of [0,1,2])x=through(order[i],at[i],x,true);wires[n]=x}
  known.set(id,wires)
  return wires
}
/**
 * Turing's test with the diagonal board of Welchman. pairs are [clear,secret,scrambler] of each letter that is guessed. Asks what follows if the letter hub is
 * plugged to a. If all 26 plugs follow, the setting is impossible. Otherwise the machine stops, and the plugs that are left are given back.
 */
export function plugsFor(pairs,hub){
  const live=new Uint8Array(676),next=[],links=Array.from({length:26},()=>[])
  for(const [a,b,wires] of pairs){links[a].push([b,wires]);links[b].push([a,wires])}
  const on=(a,w)=>{if(!live[a*26+w]){live[a*26+w]=1;next.push(a*26+w)}}
  on(hub,0);while(next.length){const n=next.pop(),a=n/26|0,w=n%26;on(w,a);for(const [b,wires] of links[a])on(b,wires[w])}
  const row=a=>live.subarray(a*26,a*26+26),many=row(hub).reduce((n,v)=>n+v,0)
  if(many===26)return null
  const plugs=Array(26).fill(-1);for(let a=0;a<26;a++){const all=row(a),n=all.reduce((q,v)=>q+v,0),w=n===1?all.indexOf(1):n===25?all.indexOf(0):-1;if(w>=0){plugs[a]=w;plugs[w]=a}}
  return plugs
}
/** How many rings the links of the guess form around the letter hub. Each ring makes false alarms rarer. */
function rings(pairs,hub){
  const seen=new Set([hub]);for(let n=0;n!==seen.size;){n=seen.size;for(const [x,y] of pairs)if(seen.has(x)||seen.has(y)){seen.add(x);seen.add(y)}}
  return new Set(pairs.filter(([x])=>seen.has(x)).map(p=>[...p].sort().join())).size-seen.size+1
}
/** A true search: one word of the message is guessed, and the machine tries all 17,576 positions of the rotors for it. */
export function use(b,m){
  const {s}=m,ALL=17576,hum=steady({tone:52,f:330,q:.7});Object.assign(s,{using:true,turn:[0,0,0]})
  let crib=cribs[0],secret='',key=[],pairs=[],hub=0,at=0,stops=[],speed=2,run=false,now=0,found=false,plugged=null
  const tried=b.reading(say('Tried','Geprüft')),stood=b.reading(say('Position','Stellung')),halted=b.reading(say('Stops','Halte'))
  const place=n=>[n/676|0,(n/26|0)%26,n%26],name=n=>place(n).map(i=>A[i]).join(' ')
  const cipher=(text,pos,plugs)=>[...text].map((sign,i)=>{const swap=n=>plugs[n]<0?n:plugs[n];return A[swap(scrambler(pos,i+1)[swap(A.indexOf(sign))])]}).join('')
  const menu=m.inset(say('What the guess tells','Was die Vermutung verrät'),(c,z)=>{
    c.fillStyle='#10201f';c.fillRect(0,0,z,z);const signs=[...new Set(pairs.flatMap(([x,y])=>[x,y]))],spot=n=>{const a=signs.indexOf(n)/signs.length*2*Math.PI-1.57;return [z/2+Math.cos(a)*z*.38,z/2+Math.sin(a)*z*.38]}
    c.strokeStyle='#d8b765';c.lineWidth=2.5;for(const [x,y] of pairs){c.beginPath();c.moveTo(...spot(x));c.lineTo(...spot(y));c.stroke()}
    c.textAlign='center';c.textBaseline='middle';c.font='700 19px Inter Variable,Inter,sans-serif';for(const n of signs){const [x,y]=spot(n);c.fillStyle=n===hub?'#e3b95a':'#efe7d2';c.beginPath();c.arc(x,y,15,0,7);c.fill();c.fillStyle='#1d1605';c.fillText(A[n],x,y+1)}
  },{round:false})
  const show=()=>{tried(num(at)+say(' of ',' von ')+num(ALL));stood(name(Math.min(ALL-1,at)));halted(num(stops.length));s.turn=[at*TURN*.37%(2*Math.PI),(at/26|0)*TURN,0]}
  const fresh=()=>{
    // Another day: other rotors, ten other cables
    const letters=[...A].map((_,i)=>i).sort(()=>Math.random()-.5),plugs=Array(26).fill(-1);for(let i=0;i<20;i+=2){plugs[letters[i]]=letters[i+1];plugs[letters[i+1]]=letters[i]}
    key=[0,1,2].map(()=>Math.floor(Math.random()*26));plugged=plugs;encode()
  }
  const compose=()=>{secret=cipher(crib,key,plugged);const often=Array(26).fill(0);pairs=[...crib].map((sign,i)=>[A.indexOf(sign),A.indexOf(secret[i])]);for(const p of pairs)for(const n of p)often[n]++
    hub=often.indexOf(Math.max(...often))}
  const encode=()=>{
    // In Bletchley they chose messages whose links form rings, so this one is chosen too.
    for(let i=0;i<4000;i++){compose();if(rings(pairs,hub)>3)break;key=[0,1,2].map(()=>Math.floor(Math.random()*26))}
    secret=cipher(crib+after,key,plugged);at=0;stops=[];run=found=false;go.textContent=say('Start the search','Suche starten');menu();show();m.at()
    b.tell(say(`Heard on the radio: ${secret.match(/.{1,5}/g).join(' ')}. One guesses that it begins with ${crib}. Each pair of letters links two letters of the picture, and the machine looks for a position in which all links fit.`,`Aus dem Funk: ${secret.match(/.{1,5}/g).join(' ')}. Man vermutet, dass es mit ${crib} beginnt. Jedes Buchstabenpaar verbindet zwei Buchstaben im Bild, und die Maschine sucht eine Stellung, in der alle Verbindungen passen.`))
  }
  const start=()=>{wake();if(found||at>=ALL)return fresh();run=!run;go.textContent=run?say('Stop','Anhalten'):say('Go on','Weiter')}
  const test=()=>{
    const pos=place(at),plugs=plugsFor(pairs.map(([x,y],i)=>[x,y,scrambler(pos,i+1)]),hub);at++
    if(!plugs)return false
    const text=cipher(secret,pos,plugs);stops.push(at-1);found=String(pos)===String(key);run=false
    knock({f:500,long:.18,loud:1});knock({f:1700,long:.06,loud:.7,delay:.05});go.textContent=found?say('Next message','Nächste Nachricht'):say('Go on','Weiter')
    const wires=plugs.filter((w,i)=>w>i).length
    b.tell(found?say(`Stop at ${name(at-1)}! Typed into an Enigma with the ${wires} cables found so far, the message reads: ${text}. The gaps show which cables are missing. With all ten: ${cipher(secret,key,plugged)}.`,`Halt bei ${name(at-1)}! In eine Enigma mit den ${wires} schon gefundenen Kabeln getippt, lautet die Nachricht: ${text}. An den Lücken erkennt man, welche Kabel fehlen. Mit allen zehn: ${cipher(secret,key,plugged)}.`):say(`Stop at ${name(at-1)}, but the test gives only ${text.slice(0,24)}. A false alarm, the search goes on.`,`Halt bei ${name(at-1)}, aber die Probe ergibt nur ${text.slice(0,24)}. Ein falscher Alarm, die Suche geht weiter.`))
    return true
  }
  b.choice(say('Guessed word','Vermutetes Wort'),cribs.map(t=>[t,t]),crib,t=>{crib=t;encode()})
  b.slider(say('Speed','Tempo'),{min:0,max:4,value:speed,show:v=>num([60,300,900,2500,6000][v])+say(' positions a second',' Stellungen je Sekunde')},v=>{speed=v})
  const go=b.button('',start);go.classList.add('main');b.button(say('Another message','Andere Nachricht'),()=>{wake();fresh()})
  m.spot([0,.4,.32],.5,start);b.onEnd(()=>hum.stop());fresh();let rest=0,due=0
  return past=>{
    now+=((run?1:0)-now)*Math.min(1,past*5);if(!run&&now<.01)now=0;hum.set(now*.09,.8+speed*.12)
    if(!run){if(!found&&stops.length&&at<ALL&&(rest+=past)>2.6){rest=0;run=true;go.textContent=say('Stop','Anhalten')}return}
    rest=0;due+=past*[60,300,900,2500,6000][speed]
    // Never more work than a picture allows
    const until=performance.now()+9;while(due>=1){due--;if(test()){due=0;break}if(at>=ALL){run=false;go.textContent=say('Next message','Nächste Nachricht');b.tell(say('All positions tried without success. The guess was wrong.','Alle Stellungen ohne Erfolg geprüft. Die Vermutung war falsch.'));break}if(!(at%20)&&performance.now()>until){due=0;break}}
    show();m.at()
  }
}
