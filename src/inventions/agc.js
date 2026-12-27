import {black,drum,gone,place,steel,upright} from './tools.js'
import {face,sevenSegments,words} from './panels.js'
export const motion=['Land on the Moon','Auf dem Mond landen'],look=[20,18,1.02]
const grey=['#8d918f','enamel'],dark=['#2c2f30','enamel'],pale=['#e4e2d8','shade'],green=['#8dffb4','shade'],amber=['#ffb347','shade'],alloy=['#b3a98d','metal'],gold=['#c9a24c','bright']
const END=34
/** The display unit in front, about 20 centimetres wide, and behind it the computer, 61 by 32 by 15 centimetres. */
export function draw(k){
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
      const signs=['UPLINK','TEMP','NO ATT','GIMBAL','STBY','PROG','KEY REL','RESTART','OPR ERR','TRACKER','','ALT','','VEL'],alarm=t=>t>13&&t<16||t>19&&t<21.5
      signs.forEach((sign,i)=>{const x=-.3+(i%2)*.17,z=-.375+Math.floor(i/2)*.058;k.box([x,.0115,z],[.158,.004,.05],['#b9b6aa','enamel']);if(sign==='PROG'||sign==='RESTART')k.moves(t=>alarm(t)&&(sign==='PROG'||t%1<.4)?place(x,.0142,z):gone(),()=>k.box([0,0,0],[.158,.003,.05],amber));words(k,sign,[x,.0168,z],.022,['#23221f','shade'])})
      // Figures on the right
      k.box([.205,.007,-.2],[.36,.006,.42],['#101512','lacquer'])
      const label=(text,x,z,w=.13)=>{k.box([x,.0115,z],[w,.003,.026],green);words(k,text,[x,.0135,z],.02,['#0d2415','shade'])}
      label('PROG',.3,-.385);label('VERB',.11,-.29);label('NOUN',.3,-.29);k.moves(t=>t%1<.6?place(.11,.0115,-.36):gone(),()=>{k.box([0,0,0],[.13,.003,.07],green);words(k,'COMP',[0,.002,-.014],.02,['#0d2415','shade']);words(k,'ACTY',[0,.002,.016],.02,['#0d2415','shade'])})
      const two=(x,z,value)=>[0,1].forEach(i=>sevenSegments(k,[x-.022+i*.044,.012,z],.046,green,t=>Math.floor(value(t)/(i?1:10))%10))
      // The last minutes of the landing, much shortened: programs 63, 64, 66 and 68, alarms 1202 and 1201
      const time=t=>Math.min(t,END),program=t=>t<10?63:t<18?64:t<31?66:68
      two(.3,-.342,program);two(.11,-.247,t=>alarm(t)?5:6);two(.3,-.247,t=>alarm(t)?9:t<10?63:t<18?64:t<31?60:43)
      const fall=t=>Math.max(0,1-time(t)/31),rows=[t=>alarm(t)?t<17?1202:1201:Math.round(fall(t)*fall(t)*3380+3),t=>alarm(t)?0:Math.round(fall(t)*1290),t=>alarm(t)?0:Math.round(fall(t)**2.2*33500)]
      rows.forEach((value,r)=>{const z=-.172+r*.075;k.box([.205,.0112,z-.038],[.3,.002,.003],green);if(r)k.moves(t=>alarm(t)?gone():place(.075,.012,z),()=>{k.box([0,0,0],[.026,.003,.005],green);k.box([0,0,0],[.005,.003,.026],green)});for(let i=0;i<5;i++)sevenSegments(k,[.115+i*.046,.012,z],.05,green,t=>alarm(t)&&r?-1:Math.floor(value(t)/10**(4-i))%10)})
      // Keys, nineteen of them
      const key=(text,x,z)=>{k.pad([x,.018,z],[.1,.03,.1],dark,[],.01);text.length<2?words(k,text,[x,.034,z],.05,pale):words(k,text,[x,.034,z],.021,pale)}
      const col=[-.372,-.248,-.124,0,.124,.248,.372].map(x=>x*1.02)
      key('VERB',col[0],.145);key('NOUN',col[0],.262);[['+','7','8','9','CLR','ENTR'],['-','4','5','6','PRO','RSET'],['0','1','2','3','KEY REL']].forEach((row,r)=>row.forEach((sign,i)=>{const x=col[i+1],z=.09+r*.115;if(sign==='+'){k.pad([x,.018,z],[.1,.03,.1],dark,[],.01);k.box([x,.034,z],[.034,.003,.008],pale);k.box([x,.034,z],[.008,.003,.034],pale)}else if(sign==='KEY REL'){key('KEY',x,z);words(k,'REL',[x,.034,z+.03],.021,pale)}else key(sign,x,z)}))
    })
  })
}
