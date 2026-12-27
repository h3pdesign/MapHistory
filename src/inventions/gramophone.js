import {num,say} from '../labs/bench.js'
import {record,wake} from './sound.js'
import {across,black,brass,drum,iron,oak,place,steel,upright} from './tools.js'
export const motion=['Turn the crank','Kurbel drehen'],look=[34,20,1]
export function draw(k){
  const P=[-.28,0],D=[.52,.1]
  k.pad([.02,.06,0],[1.75,.12,.98],oak,[],.03);k.pad([.02,.13,0],[1.62,.03,.86],oak,[],.012);k.ball([.0,.075,.492],[.2,.028,.004],brass,{n:24})
  // Turntable with felt and a disc of hard rubber, driven by a belt from the crank wheel
  upright(k,drum(.14,.25,.03),steel,[...[P[0]],0,P[1]],16)
  k.moves(t=>place(P[0],.24,P[1],[0,-t*4.4,0]),()=>{
    upright(k,[[0,0],[0,.36],[.02,.37],[.035,.365],[.035,0]],iron,[0,0,0],56);upright(k,drum(.035,.043,.36),['#6d2a2c','cloth'],[0,0,0],56)
    upright(k,[[.043,0],[.043,.335],...Array.from({length:46},(_,i)=>[i%2?.058:.0555,.333-i*.0044]),[.057,.12],[.057,0]],['#1b1a1c','enamel'],[0,0,0],72);upright(k,drum(.057,.0585,.115),['#c9a24e','paint'],[0,0,0],44)
    for(const a of [0,1,2])k.at([0,.059,0],[0,a*2.1,0],()=>k.box([.075,0,0],[.012,.002,.05],['#3a2a1a','shade']));upright(k,[[.057,.012],[.09,.01],[.1,0]],steel,[0,0,0],12)
  })
  k.moves(t=>place(D[0],.24,D[1],[0,-t*1.9,0]),()=>{
    upright(k,[[-.09,0],[-.09,.02],[-.02,.02],[-.02,.05],[0,.05],[0,.17],[.01,.18],[.026,.165],[.03,.18],[.04,.17],[.04,0]],iron,[0,0,0],44);for(let i=0;i<5;i++)k.at([0,.042,0],[0,i*1.2566,0],()=>k.box([.09,0,0],[.12,.004,.018],['#8b2f2c','enamel']))
    k.box([.07,.05,0],[.17,.014,.028],steel);upright(k,[[.05,.012],[.08,.012],[.085,.03],[.11,.034],[.17,.026],[.2,.032],[.215,0]],['#2a1a10','wood'],[.14,0,0],20)
  })
  for(const s of [-1,1])k.bar([P[0],.256,s*.355],[D[0]-.0,.263,D[1]+s*.165],.006,['#3b2b1d','leather'],.006,6)
  // Arm of wood on a pillar behind, that carries the horn with the needle
  upright(k,[[.14,0],[.14,.07],[.16,.07],[.17,.035],[.5,.028],[.53,.045],[.56,.045],[.57,0]],brass,[.46,0,-.33],24)
  const N=[-.42,.315,.1]
  k.bar([.46,.55,-.33],[-.36,.47,.02],.02,oak,.016,10);k.box([-.37,.47,.02],[.06,.05,.05],brass)
  // Sound box: a round case with a sheet of mica, a needle below
  k.at([N[0],N[1]+.13,N[2]],[0,.42,0],()=>{across(k,[[-.035,0],[-.035,.03],[-.028,.1],[.022,.1],[.022,.086],[-.01,.084],[-.01,0]],brass,[0,0,0],40);across(k,drum(-.004,.002,.086),['#d9d2bd','lens'],[0,0,.016],36);k.bar([0,-.12,.026],[0,0,.026],.005,steel,.004,8);k.ball([0,0,.026],.01,brass,{n:10});k.bar([0,-.145,.03],[0,-.1,.026],.003,steel,.005,8)})
  // Horn of black sheet iron with a brass mouth
  k.frame([N[0]+.0,N[1]+.13,N[2]-.03],[.72,.56,-.42],[0,1,0],()=>{
    const rows=[[0,.022],[.12,.025],[.25,.036],[.4,.056],[.55,.085],[.7,.125],[.84,.185],[.93,.25]];k.turned([...rows,[.925,.24],...rows.slice(0,-1).reverse().map(([x,r])=>[x,r-.006])],black,{n:48});k.turned([[.84,.188],[.93,.254],[.965,.3],[.97,.298],[.93,.246],[.84,.181]],brass,{n:48});k.ring([.968,0,0],.299,.008,brass,[0,Math.PI/2,0],56);for(const [x,r] of [[.25,.038],[.55,.087]])k.ring([x,0,0],r,.005,brass,[0,Math.PI/2,0],28)
  })
  k.bar([.46,.55,-.33],[.02,.72,-.12],.009,brass,.009,8)
}
/** Turning by hand: the speed of the crank makes the pitch. The records are recordings of the time, from the music of this site. */
export function use(b,m){
  const pieces={banjo:say('Banjo, 1908','Banjo, 1908'),hallelujah:say('Choir, 1916','Chor, 1916'),polonaise:say('Piano, before 1918','Klavier, vor 1918')},about={
    banjo:say('“Persian Lamb Rag” by Percy Wenrich, played by Vess L. Ossman in 1908. Library of Congress.','„Persian Lamb Rag“ von Percy Wenrich, gespielt von Vess L. Ossman 1908. Library of Congress.'),
    hallelujah:say('The Hallelujah chorus by Handel, sung by the Columbia Oratorio Chorus in 1916. Library of Congress.','Händels „Halleluja“, gesungen vom Columbia Oratorio Chorus 1916. Library of Congress.'),
    polonaise:say('A polonaise by Chopin, played by Leopold Godowsky before 1918. Library of Congress.','Eine Polonaise von Chopin, gespielt von Leopold Godowsky vor 1918. Library of Congress.')}
  let piece='banjo',sound=null,on=false,now=0,goal=1,turn=0
  const speed=b.reading(say('Turns a minute','Umdrehungen je Minute')),stop=()=>{sound?.stop();sound=null}
  const load=async()=>{const mine=++turn;stop();key.disabled=true;try{const made=await record(piece);if(mine===turn&&on)sound=made;else made?.stop()}catch{b.tell(say('The record could not be loaded.','Die Platte konnte nicht geladen werden.'))}key.disabled=false}
  const go=()=>{wake();on=!on;key.textContent=on?say('Stop','Anhalten'):say('Turn the crank','Kurbel drehen');if(on){b.tell(about[piece]);if(!sound)load()}}
  b.choice(say('Record','Platte'),Object.entries(pieces),piece,id=>{piece=id;b.tell(about[id]);if(on){wake();load()}else stop()})
  b.slider(say('How fast you turn','Wie schnell du drehst'),{min:40,max:120,step:2,value:78,show:v=>num(v)+say(' a minute',' je Minute')},v=>{goal=v/78})
  const key=b.button(say('Turn the crank','Kurbel drehen'),go);key.classList.add('main')
  m.spot([.66,.42,.1],.2,go)
  b.tell(say('The first gramophones had no spring. Whoever turned too fast heard the singer far too high.','Die ersten Grammophone hatten keine Feder. Wer zu schnell drehte, hörte den Sänger viel zu hoch.'))
  b.onEnd(()=>{turn++;stop()})
  document.addEventListener('visibilitychange',hush);b.onEnd(()=>document.removeEventListener('visibilitychange',hush))
  function hush(){if(document.hidden)sound?.speed(0)}
  return past=>{
    now+=((on?goal:0)-now)*Math.min(1,past*1.7);if(!on&&now<.01)now=0
    if(now)m.at(m.clock+past*now*1.86)
    sound?.speed(now);speed(num(now*78))
  }
}
