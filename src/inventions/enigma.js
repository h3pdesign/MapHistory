import {say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {black,brass,drum,ease,gone,letter,oak,place,steel,upright} from './tools.js'
import {encipher,path,turn} from '../enigmaCipher.js'
export const motion=['Type a message','Eine Nachricht tippen'],look=[20,34,1]
const white=['#e9e5da','enamel'],metal=['#26282a','iron'],rows=['QWERTZUIO','ASDFGHJK','PYXCVBNML'],PACE=.9
// Keys pressed and lamps that light: enciphered with the wiring of the real rotors I, II and III, from the position in the windows and with the cables drawn below.
const PLUGS='WG UM SV OJ PR XK',typed='WETTER',START='MAP',{text:shown,windows}=encipher(typed,{start:START,plugs:PLUGS})
const X=(row,i)=>-.44+i*.11+[0,.03,0][row],lampZ=row=>-.12+row*.115,keyZ=row=>.3+row*.125,TOP=.5
export function draw(k,o){
  const press=t=>{const s=t%PACE;return t>0?ease(s,.05,.2)-ease(s,.55,.7):0},count=t=>Math.floor(t/PACE)%typed.length
  // Box of oak with the lid open behind and the flap down in front
  for(const s of [-1,1])k.box([s*.62,.27,.1],[.035,.54,1.42],oak);k.box([0,.27,-.6],[1.24,.54,.035],oak);k.box([0,.02,.1],[1.24,.04,1.42],oak)
  k.at([0,.55,-.61],[-.28,0,0],()=>{k.box([0,.62,-.03],[1.275,1.24,.03],oak);for(const s of [-1,1])k.box([s*.62,.62,.03],[.035,1.24,.12],oak);for(const y of [.018,1.222])k.box([0,y,.03],[1.24,.035,.12],oak);k.box([0,.68,-.01],[.92,.7,.006],['#e7dfc9','shade']);for(let i=0;i<11;i++)k.box([-.03*(i%3),.97-i*.055,-.005],[.72-.06*(i%3),.008,.003],['#5b5348','shade'])})
  k.at([0,.03,.83],[.02,0,0],()=>{k.box([0,0,.24],[1.275,.03,.46],oak);k.box([0,.017,.24],[.6,.005,.26],['#e7dfc9','shade'])})
  k.pad([0,TOP-.02,.08],[1.2,.03,1.3],metal,[],.01);for(const x of [-.57,.57])for(const z of [-.53,.18,.68])upright(k,drum(0,.008,.014),steel,[x,TOP-.005,z],12)
  // Rotors: the edge with its notches comes through the lid beside a small window.
  k.pad([0,TOP+.03,-.4],[1.02,.09,.32],black,[],.03)
  for(let r=0;r<3;r++)k.moves(t=>place(-.22+r*.2,TOP-.02,-.4,[o.using?o.rotors[r]*Math.PI/13:r===2?(Math.floor(t/PACE)+(t>0?ease(t%PACE,.05,.2):0))*Math.PI/13:.1*r,0,0]),()=>{k.turned(drum(-.022,.022,.142),steel,{n:52});for(let i=0;i<26;i++){const a=i*Math.PI/13;k.box([0,Math.cos(a)*.145,Math.sin(a)*.145],[.044,.014,.017],steel,[a,0,0])}})
  for(let r=0;r<3;r++){k.box([-.29+r*.2,TOP+.078,-.4],[.06,.006,.07],steel);k.box([-.29+r*.2,TOP+.081,-.4],[.042,.004,.05],white);if(r<2)k.moves(()=>o.using?gone():place(0,0,0),()=>letter(k,START[r],[-.29+r*.2,TOP+.084,-.4],.032,['#22201e','shade']))}
  ;[START,...windows].forEach((seen,i)=>k.moves(t=>!o.using&&i===(t<=0?0:count(t)+(t%PACE>.12?1:0)||(t>PACE?typed.length:0))?place(0,0,0):gone(),()=>letter(k,seen[2],[.11,TOP+.084,-.4],.032,['#22201e','shade'])))
  for(const x of [-.43,.4])upright(k,[[0,.03],[.02,.03],[.025,.018],[.03,0]],brass,[x,TOP+.075,-.4],18);upright(k,[[0,.045],[.02,.045],[.03,.02],[.05,0]],black,[.45,TOP+.06,-.29],22)
  // Lamps under round windows
  k.pad([0,TOP+.005,-.005],[1.06,.03,.38],black,[],.012)
  rows.forEach((row,r)=>[...row].forEach((sign,i)=>{const p=[X(r,i),TOP+.02,lampZ(r)];upright(k,[[0,0],[0,.043],[.006,.043],[.006,.036],[.003,.036],[.003,0]],['#55524c','enamel'],p,26);letter(k,sign,[p[0],TOP+.0245,p[2]],.044,white)}))
  ;[...new Set(shown)].forEach(sign=>{const r=rows.findIndex(row=>row.includes(sign)),i=rows[r].indexOf(sign),p=[X(r,i),TOP+.0245,lampZ(r)];k.moves(t=>!o.using&&shown[count(t)]===sign&&press(t)>.6?place(...p):gone(),()=>{upright(k,drum(0,.0025,.036),['#ffd25e','shade'],[0,0,0],26);letter(k,sign,[0,.003,0],.044,['#3a2708','shade'])})})
  // Keys
  rows.forEach((row,r)=>[...row].forEach((sign,i)=>{
    const p=[X(r,i),TOP,keyZ(r)],one=()=>{upright(k,drum(-.03,.06,.009),steel,[0,0,0],10);upright(k,[[.055,0],[.055,.04],[.075,.042],[.08,.038],[.08,.034]],steel,[0,0,0],24);upright(k,drum(.066,.0775,.035),['#1b1a1a','enamel'],[0,0,0],24);letter(k,sign,[0,.0785,0],.042,white)}
    k.moves(t=>place(p[0],p[1]-.034*(o.using?o.down===sign?o.press:0:typed[count(t)]===sign?press(t):0),p[2]),one)
  }))
  // Plugboard in front: pairs of sockets, some of them joined by cables
  k.box([0,.26,.795],[1.2,.44,.03],black)
  const socket=(r,i)=>[X(r,i),.4-r*.14,.812];rows.forEach((row,r)=>[...row].forEach((_,i)=>{const [x,y,z]=socket(r,i);for(const s of [-1,1])k.turned(drum(-.006,.004,s>0?.013:.01),brass,{centre:[x,y+s*.024,z],turn:[0,-Math.PI/2,0],n:12})}))
  for(const [a,b,sag] of [[[0,1],[1,4],.1],[[0,6],[2,7],.13],[[1,1],[2,4],.12],[[0,8],[1,6],.11],[[2,0],[0,3],.15],[[2,2],[1,7],.13]]){
    const A=socket(...a),B=socket(...b);for(const [x,y,z] of [A,B])k.pad([x,y,z+.035],[.034,.085,.06],['#2a2725','enamel'],[],.01)
    k.tube([[A[0],A[1],A[2]+.06],[A[0],A[1]-.03,A[2]+.12],[(A[0]+B[0])/2,Math.max(.09,Math.min(A[1],B[1])-sag),A[2]+.17],[B[0],B[1]-.03,B[2]+.12],[B[0],B[1],B[2]+.06]],.0095,['#2f2b28','cloth'],{n:8,steps:7})
  }
}
/** The keys, lamps and rotors of the real machine. The same setting turns the secret text back into the clear one. */
export function use(b,m){
  const {s}=m,A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',where=Object.fromEntries(rows.flatMap((row,r)=>[...row].map((sign,i)=>[sign,[r,i]])))
  let start=[...START].map(x=>A.indexOf(x)),stand=start.slice(),plugs=PLUGS,text='',secret='',queue='',wait=0,lamp='',glow=0,goal=0
  Object.assign(s,{using:true,rotors:stand.slice(),down:'',press:0})
  const read=b.reading(say('Typed','Getippt')),out=b.reading(say('Enciphered','Verschlüsselt')),last=t=>(t.length>15?'… ':'')+t.slice(-15).replace(/(.{5})(?=.)/g,'$1 ')||'–'
  const windows=m.lights([-.09,TOP+.0835,-.4],[.46,.05],1200,[-Math.PI/2,0,0]),light=m.lights([0,TOP+.0275,-.005],[1.06,.38],700,[-Math.PI/2,0,0])
  const write=(c,sign,x,y,size,colour)=>{c.fillStyle=colour;c.font=`600 ${size}px Inter Variable,Inter,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(sign,x,y)}
  const show=()=>{windows.clear();stand.forEach((n,r)=>write(windows.c,A[n],-.2+r*.2,0,.042,'#22201e'));windows.changed();read(last(text));out(last(secret))}
  const shine=()=>{light.clear();if(lamp&&glow>0){const [r,i]=where[lamp],x=X(r,i),y=lampZ(r)+.005;light.dot(x,y,.036,'#ffd25e',Math.min(1,glow*3));write(light.c,lamp,x,y,.05,'#3a2708')}light.changed()}
  const press=sign=>{wake();knock({f:900,long:.05,loud:.7});knock({f:2200,long:.02,loud:.35,delay:.05});stand=turn(stand);lamp=A[path(A.indexOf(sign),stand,{plugs}).at(-1)];text+=sign;secret+=lamp;s.down=sign;goal=1;glow=9;show();shine()}
  const release=()=>{goal=0;glow=Math.min(glow,.35);knock({f:1500,long:.02,loud:.3})}
  const reset=()=>{stand=start.slice();text=secret=queue='';lamp='';show();shine()}
  const about=()=>b.tell(say('Hold a key and a lamp shows the secret letter. The rotors turn with every key, so the same letter becomes another one each time, but never itself.','Halte eine Taste, und eine Lampe zeigt den geheimen Buchstaben. Die Walzen drehen sich mit jeder Taste, darum wird derselbe Buchstabe jedes Mal zu einem anderen, aber nie zu sich selbst.'))
  rows.forEach((row,r)=>[...row].forEach((sign,i)=>m.spot([X(r,i),TOP+.08,keyZ(r)],.054,()=>{queue='';press(sign)},{release,ring:sign==='G'})))
  const send=words=>{reset();queue=words.toUpperCase().replace(/[^A-Z]/g,'');wait=.2}
  const field=m.field(say('Your message','Deine Nachricht'),{value:'TREFFEN IM MUSEUM',max:60,only:/[a-z ]/gi},()=>{},()=>{about();send(field.value)})
  b.button(say('Encipher','Verschlüsseln'),()=>{wake();about();send(field.value)}).classList.add('main')
  b.button(say('Decipher it','Entschlüsseln'),()=>{if(!secret)return;wake();b.tell(say('The rotors stand at the start again, and the secret text is typed in. The same machine with the same setting gives the clear text back.','Die Walzen stehen wieder am Anfang, und der Geheimtext wird eingetippt. Dieselbe Maschine mit derselben Einstellung gibt den Klartext zurück.'));send(secret)})
  ;['I','II','III'].forEach((name,i)=>b.slider(say('Start of rotor ','Start der Walze ')+name,{min:0,max:25,value:start[i],show:v=>A[v]},v=>{start[i]=v;reset()}))
  b.choice(say('Plugboard','Steckerbrett'),[[PLUGS,say('Six cables','Sechs Kabel')],['',say('No current through the cables','Kabel ohne Strom')]],plugs,id=>{plugs=id;reset()})
  show();about()
  return past=>{
    if(queue&&(wait-=past)<0){if(goal){release();wait=.12}else{press(queue[0]);queue=queue.slice(1);wait=.42}}else if(!queue&&goal&&text&&wait>-1&&(wait-=past)<-1)release()
    let moved=false;if(s.press!==goal){s.press+=Math.sign(goal-s.press)*Math.min(Math.abs(goal-s.press),past*14);moved=true}
    stand.forEach((n,i)=>{const from=s.rotors[i],way=((n-from)%26+39)%26-13;if(Math.abs(way)>.002){s.rotors[i]=from+way*Math.min(1,past*18);moved=true}else s.rotors[i]=n})
    if(moved)m.at();if(glow>0&&!goal){glow-=past;shine()}
  }
}
