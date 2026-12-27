import {num,say} from '../labs/bench.js'
import {knock,ring,wake} from './sound.js'
import {black,drum,gone,place,steel,upright} from './tools.js'
import {face,sevenSegments,words} from './panels.js'
export const motion=['Land on the Moon','Auf dem Mond landen'],look=[20,18,1.02]
const grey=['#8d918f','enamel'],dark=['#2c2f30','enamel'],pale=['#e4e2d8','shade'],green=['#8dffb4','shade'],amber=['#ffb347','shade'],alloy=['#b3a98d','metal'],gold=['#c9a24c','bright']
const END=34,COLUMNS=[-.372,-.248,-.124,0,.124,.248,.372].map(x=>x*1.02),KEYS=[['+','7','8','9','CLR','ENTR'],['-','4','5','6','PRO','RSET'],['0','1','2','3','KEY REL']]
const SIGNS=['UPLINK','TEMP','NO ATT','GIMBAL','STBY','PROG','KEY REL','RESTART','OPR ERR','TRACKER','','ALT','','VEL'],signAt=i=>[-.3+(i%2)*.17,-.375+Math.floor(i/2)*.058]
const digits=(n,wide)=>[...String(n).padStart(wide,'0')].map(Number)
/** The last minutes of the landing, much shortened: programs 63, 64, 66 and 68, alarms 1202 and 1201. Figures as they stand on the display after t seconds. */
export function landing(t){
  const alarm=t>13&&t<16||t>19&&t<21.5,fall=Math.max(0,1-Math.min(t,END)/31),prog=t<10?63:t<18?64:t<31?66:68
  const rows=alarm?[t<17?1202:1201,null,null]:[Math.round(fall*fall*3380+3),Math.round(fall*1290),Math.round(fall**2.2*33500)]
  return {alarm,prog:digits(prog,2),verb:digits(alarm?5:6,2),noun:digits(alarm?9:t<10?63:t<18?64:t<31?60:43,2),rows:rows.map((v,r)=>v===null?null:{sign:r?'+':'',digits:digits(v,5)}),lit:alarm?t%1<.4?['PROG','RESTART']:['PROG']:[]}
}
/** The display unit in front, about 20 centimetres wide, and behind it the computer, 61 by 32 by 15 centimetres. */
export function draw(k,o){
  // One look at the display for all its figures
  let seen=null,at=NaN
  const now=t=>{if(o.using)return o.show;if(t!==at){at=t;seen=landing(t)}return seen}
  // Computer: two trays with cooling plate, screws and plugs
  k.at([.1,0,-.5],[],()=>{
    k.pad([0,.25,0],[1.95,.2,1.0],alloy,[],.012);k.pad([0,.46,0],[1.95,.2,1.0],alloy,[],.012);k.box([0,.355,0],[1.99,.02,1.04],steel);k.box([0,.12,0],[2.02,.05,1.06],alloy)
    for(let i=0;i<13;i++)for(const s of [-1,1])for(const y of [.25,.46]){k.box([(i-6)*.15,y,s*.505],[.02,.17,.014],alloy);k.turned(drum(0,.008,.011),steel,{centre:[(i-6)*.15+.05,y+.075,s*.5],turn:[0,s>0?-Math.PI/2:Math.PI/2,0],n:6})}
    for(let i=0;i<12;i++)for(let j=0;j<6;j++)if((i%4===0)||j===0||j===5)upright(k,drum(0,.008,.012),steel,[(i-5.5)*.166,.56,(j-2.5)*.18],6)
    // Modules with ropes of memory are pushed in from the side.
    for(let i=0;i<6;i++){k.box([1.0,.46,(i-2.5)*.155],[.05,.17,.13],gold);k.box([1.035,.46,(i-2.5)*.155],[.03,.03,.06],dark)}
  })
  k.tube([[.35,.3,.03],[.45,.26,.14],[.4,.2,.26],[.3,.25,.3]],.035,['#d9d4c4','cloth'],{n:12,steps:7})
  // Display and keys
  k.at([0,0,.62],[],()=>{
    const S=.88
    k.pad([0,S/2+.05,-.16],[S,S+.04,.34],grey,[],.02);for(const x of [-.36,.36])k.box([x,.025,-.16],[.06,.05,.3],dark)
    face(k,[0,S/2+.05,.012],()=>{
      k.pad([0,0,0],[S,.012,S+.03],grey,[],.006)
      for(const x of [-.4,.4])for(const z of [-.41,.41])upright(k,drum(.004,.012,.012),steel,[x,0,z],6)
      // Lamps on the left
      k.box([-.215,.007,-.2],[.36,.006,.42],dark)
      SIGNS.forEach((sign,i)=>{const [x,z]=signAt(i);k.box([x,.0115,z],[.158,.004,.05],['#b9b6aa','enamel']);if(sign)k.moves(t=>now(t).lit.includes(sign)?place(x,.0142,z):gone(),()=>k.box([0,0,0],[.158,.003,.05],amber));words(k,sign,[x,.0168,z],.022,['#23221f','shade'])})
      // Figures on the right
      k.box([.205,.007,-.2],[.36,.006,.42],['#101512','lacquer'])
      const label=(text,x,z,w=.13)=>{k.box([x,.0115,z],[w,.003,.026],green);words(k,text,[x,.0135,z],.02,['#0d2415','shade'])}
      label('PROG',.3,-.385);label('VERB',.11,-.29);label('NOUN',.3,-.29);k.moves(t=>(o.using?o.busy:t%1<.6)?place(.11,.0115,-.36):gone(),()=>{k.box([0,0,0],[.13,.003,.07],green);words(k,'COMP',[0,.002,-.014],.02,['#0d2415','shade']);words(k,'ACTY',[0,.002,.016],.02,['#0d2415','shade'])})
      const two=(x,z,name)=>[0,1].forEach(i=>sevenSegments(k,[x-.022+i*.044,.012,z],.046,green,t=>now(t)[name][i]))
      two(.3,-.342,'prog');two(.11,-.247,'verb');two(.3,-.247,'noun')
      for(let r=0;r<3;r++){
        const z=-.172+r*.075;k.box([.205,.0112,z-.038],[.3,.002,.003],green)
        for(const [w,d,signs] of [[.026,.005,'+-'],[.005,.026,'+']])k.moves(t=>{const s=now(t).rows[r]?.sign;return s&&signs.includes(s)?place(.075,.012,z):gone()},()=>k.box([0,0,0],[w,.003,d],green))
        for(let i=0;i<5;i++)sevenSegments(k,[.115+i*.046,.012,z],.05,green,t=>now(t).rows[r]?.digits[i]??-1)
      }
      // Keys, nineteen of them
      const key=(text,x,z)=>{k.pad([x,.018,z],[.1,.03,.1],dark,[],.01);text.length<2?words(k,text,[x,.034,z],.05,pale):words(k,text,[x,.034,z],.021,pale)}
      const col=COLUMNS
      key('VERB',col[0],.145);key('NOUN',col[0],.262);KEYS.forEach((row,r)=>row.forEach((sign,i)=>{const x=col[i+1],z=.09+r*.115;if(sign==='+'){k.pad([x,.018,z],[.1,.03,.1],dark,[],.01);k.box([x,.034,z],[.034,.003,.008],pale);k.box([x,.034,z],[.008,.003,.034],pale)}else if(sign==='KEY REL'){key('KEY',x,z);words(k,'REL',[x,.034,z+.03],.021,pale)}else key(sign,x,z)}))
    })
  })
}
/** The keys work as they did: a verb says what to do, a noun with what. Some of them are known here, for the others the lamp for a wrong entry lights. */
export function use(b,m){
  const {s}=m,none=[-1,-1],show={prog:digits(0,2),verb:none,noun:none,rows:[null,null,null],lit:[]};Object.assign(s,{using:true,show,busy:false})
  let field=null,typed='',test=0,clock=0,watch=false,land=-1,held=false,wrong=false,mission=102*3600+33*60,queue=[],wait=0,seen=''
  const doing=b.reading(say('The computer','Der Rechner')),height=b.reading(say('Height','Höhe')),down=b.reading(say('Sinking','Sinkt'))
  const about=()=>b.tell(say('Verb and noun, like a short sentence: VERB 35 ENTR tests the lamps, VERB 16 NOUN 36 ENTR shows the time, VERB 37 ENTR 63 ENTR starts the landing. Press the keys on the model or take a button.','Verb und Hauptwort, wie ein kurzer Satz: VERB 35 ENTR prüft die Lampen, VERB 16 NOUN 36 ENTR zeigt die Zeit, VERB 37 ENTR 63 ENTR beginnt die Landung. Drücke die Tasten am Modell oder nimm einen Knopf.'))
  const pair=text=>[0,1].map(i=>text[i]===undefined?-1:+text[i]),fail=()=>{wrong=true;b.tell(say('OPR ERR: this order is not known here. RSET puts the lamp out.','OPR ERR: Diesen Befehl gibt es hier nicht. RSET löscht die Lampe.'))}
  const enter=()=>{
    if(field==='prog'){
      const p=typed;field=null;watch=false
      if(p==='63'){show.prog=pair(p);land=0;held=false;b.tell(say('Program 63: the engine brakes the landing craft. The rows show speed, sinking and height. The three minutes before the Moon pass here in half a minute.','Programm 63: Das Triebwerk bremst die Landefähre. Die Zeilen zeigen Tempo, Sinken und Höhe. Die letzten Minuten vor dem Mond vergehen hier in einer halben.'))}
      else if(p==='00'){land=-1;show.prog=pair(p);show.verb=show.noun=none;show.rows=[null,null,null];b.tell(say('Program 00, called “Pooh” by the astronauts: the computer waits.','Programm 00, von den Astronauten „Pooh“ genannt: Der Rechner wartet.'))}else fail()
      typed='';return
    }
    const verb=show.verb.join(''),noun=show.noun.join('');field=null;typed=''
    if(verb==='35'){test=4.5;b.tell(say('All lamps on. So the crew saw whether one had failed.','Alle Lampen an. So sah die Mannschaft, ob eine ausgefallen war.'))}
    else if((verb==='16'||verb==='06')&&noun==='36'){land=-1;watch=verb==='16';time();b.tell(say('Hours, minutes and hundredths of seconds since the start in Florida.','Stunden, Minuten und Hundertstelsekunden seit dem Start in Florida.'))}
    else if(verb==='37'){field='prog';show.noun=none}
    else if((verb==='05'||verb==='06')&&noun==='09'){land=-1;watch=false;show.rows=[{sign:'',digits:digits(1202,5)},{sign:'',digits:digits(1201,5)},null];b.tell(say('Alarms 1202 and 1201: too many tasks at once. The computer dropped the less important ones and went on steering.','Alarme 1202 und 1201: zu viele Aufgaben auf einmal. Der Rechner ließ die unwichtigeren fallen und steuerte weiter.'))}
    else fail()
  }
  const time=()=>{const t=mission+clock;show.rows=[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t*100)%6000].map(v=>({sign:'+',digits:digits(v,5)}))}
  const press=key=>{
    knock({f:1500,long:.03,loud:.5,q:2})
    if(key==='RSET'){wrong=false;if(held){held=false;land=land<17?16:21.5;b.tell(say('Mission control says: “We’re go on that alarm.” The landing goes on.','Die Bodenstation sagt: „Weitermachen trotz Alarm.“ Die Landung geht weiter.'))}}
    else if(key==='VERB'||key==='NOUN'){if(land>=0&&land<END)land=-1;watch=false;field=key.toLowerCase();typed='';show[field]=none}
    else if(key==='ENTR')enter()
    else if(key==='CLR'){typed='';if(field)show[field==='prog'?'noun':field]=none}
    else if(/\d/.test(key)&&field&&typed.length<2){typed+=key;show[field==='prog'?'noun':field]=pair(typed)}
    m.at()
  }
  const at=(x,z)=>[x,.49-z,.68],spot=(key,x,z)=>m.spot(at(x,z),.058,()=>{wake();queue=[];press(key)},{ring:key==='VERB'})
  spot('VERB',COLUMNS[0],.145);spot('NOUN',COLUMNS[0],.262);KEYS.forEach((row,r)=>row.forEach((key,i)=>spot(key,COLUMNS[i+1],.09+r*.115)))
  const send=list=>{wake();queue=list.split(' ');wait=0}
  b.button(say('Land on the Moon','Auf dem Mond landen'),()=>send('VERB 3 7 ENTR 6 3 ENTR')).classList.add('main')
  b.button(say('Test the lamps','Lampen prüfen'),()=>send('VERB 3 5 ENTR'));b.button(say('Show the time','Zeit zeigen'),()=>send('VERB 1 6 NOUN 3 6 ENTR'));b.button(say('Last alarms','Letzte Alarme'),()=>send('VERB 0 5 NOUN 0 9 ENTR'))
  const reset=b.button('RSET',()=>{wake();press('RSET')});about()
  return past=>{
    clock+=past;if(queue.length&&(wait-=past)<0){wait=.38;press(queue.shift())}
    if(land>=0&&land<END){
      const before=landing(land),next=held?land:land+past;const now=landing(next);if(now.alarm&&!before.alarm){held=true;ring({f:900,long:.5,loud:.18,type:'square'});b.tell(say('Program alarm! The computer has too much to do. Armstrong and Aldrin ask whether to go on. Press RSET.','Programmalarm! Der Rechner hat zu viel zu tun. Armstrong und Aldrin fragen, ob sie weitermachen sollen. Drücke RSET.'))}
      land=next;const {prog,verb,noun,rows}=now;Object.assign(show,{prog,verb,noun,rows})
      if(land>=END){height('0 m');down('0 m/s');b.tell(say('“Contact light. Okay, engine stop.” On 20 July 1969 they came down with fuel for less than a minute more.','„Kontaktlicht. Okay, Triebwerk aus.“ Am 20. Juli 1969 setzten sie auf, mit Treibstoff für nicht einmal eine Minute mehr.'))}
    }else if(watch)time()
    const flying=land>=0&&land<END;if(flying&&!held){const f=Math.max(0,1-land/31);height(num(f**2.2*33500*.3048)+' m');down(num(f*129*.3048,1)+' m/s')}else if(land<0){height('–');down('–')}
    if(test>0)test-=past
    const blink=clock%1<.4;show.lit=test>0?SIGNS:[...held?['PROG',...blink?['RESTART']:[]]:[],...wrong&&clock%.6<.35?['OPR ERR']:[]];s.busy=test>0||queue.length>0||flying&&clock%1<.6||watch&&clock%1<.15
    s.show=test>0?{prog:[8,8],verb:[8,8],noun:[8,8],rows:[0,1,2].map(()=>({sign:'+',digits:[8,8,8,8,8]})),lit:show.lit}:show
    reset.classList.toggle('main',held);doing(held?say('Alarm','Alarm'):flying?say('steers the landing','steuert die Landung'):test>0?say('tests its lamps','prüft seine Lampen'):field?say('waits for your entry','wartet auf deine Eingabe'):say('waits','wartet'))
    const look=JSON.stringify([s.show,s.busy]);if(look!==seen){seen=look;m.at()}
  }
}
