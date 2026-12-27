import {num,say} from '../labs/bench.js'
import {place,stretch} from '../inventions/tools.js'
import {drum,minutes,person,rad,turnBy,upright} from './parts.js'
export const look=[14,16,1.25]
// Forty metres of radius are two here. The opening for the light is in the south, on the left.
const C=[-1.02,1.46],R=2,LAT=39.67,TILT=23.51
const sand=['#cdb083','shade'],pale=['#dcc59c','shade'],rock=['#86694c','shade'],deep=['#6d543d','shade'],marble=['#efebe0','shade'],blue=['#1f5f8b','enamel'],turquoise=['#2f9c9a','enamel'],night=['#27384a','shade']
const on=h=>[C[0]+Math.cos(h*rad)*R,C[1]-Math.sin(h*rad)*R]
export function draw(k,s){
  Object.assign(s,{high:50})
  // Ground, cut open along the trench
  k.box([0,-.4,-.78],[2.9,.8,1.36],rock);k.box([0,.005,-.78],[2.9,.02,1.36],['#b99f73','shade']);k.box([0,-.77,.02],[2.9,.06,.24],deep)
  const floor=x=>{const q=(x-C[0])/R;return q<0?-.6:C[1]-Math.sqrt(1-q*q)*R}
  // The rock under the arc, and the wall of brick that carries it above the ground
  const column=(x0,x1,y0,y1,Y0,Y1,look)=>k.loft([-.1,.14].map(z=>[[x0,y0,z],[x1,y1,z],[x1,Y1,z],[x0,Y0,z]]),look),under=x=>x<-1.06||x>.95?0:floor(x)-.035,edges=[-1.45,-1.061,...Array.from({length:41},(_,i)=>-1.05+i*.05),.951,1.45]
  for(let i=1;i<edges.length;i++){
    const x0=edges[i-1],x1=edges[i],a=under(x0),b=under(x1)
    column(x0,x1,-.74,-.74,Math.min(a,0),Math.min(b,0),rock)
    if(a>0||b>0)column(x0,x1,0,0,Math.max(a,0),Math.max(b,0),sand)
  }
  // Two rails of marble with steps between them
  for(let i=0;i<70;i++){const h=20+(i+.5),a=on(h);k.at([...a,.02],[0,0,-h*rad],()=>{for(const z of [-.085,.085])k.box([.012,0,z],[.045,R*rad*1.02,.05],marble)})}
  for(let i=0;i<96;i++){const h=20+(i+.5)*70/96,[x,y]=on(h);k.box([x,y-.012,.02],[.026,.03,.12],pale)}
  for(let h=20;h<=90;h+=5){const [x,y]=on(h);for(const z of [-.085,.085])k.at([x,y,.02+z],[0,0,-h*rad],()=>k.box([-.0115,0,0],[.003,h%10?.004:.009,.05],night))}
  // The round building, of which only the half behind the trench is drawn: three storeys of niches
  const N=22,W=1.2
  for(let i=0;i<N;i++){
    const a=Math.PI+(i+.5)/N*Math.PI,x=Math.cos(a)*W,z=Math.sin(a)*W-.12,wide=W*Math.PI/N
    k.at([x,0,z],[0,-a+Math.PI/2,0],()=>{
      // Local z points outwards.
      k.box([0,.76,0],[wide*1.03,1.52,.07],sand)
      for(let f=0;f<3;f++)for(const e of [-1,1]){const y=.08+f*.5,tall=.33;k.box([0,y+tall/2,e*.036],[wide*.62,tall,.006],blue);k.at([0,y+tall,e*.036],[0,0,Math.PI/4],()=>k.box([0,0,0],[wide*.44,wide*.44,.006],blue));k.box([0,y+tall*.42,e*.04],[wide*.4,tall*.84,.006],night);k.box([0,.505+f*.5,e*.037],[wide*1.02,.03,.008],turquoise)}
      k.box([0,1.545,0],[wide*1.04,.05,.09],pale)
    })
  }
  // The gate in the south with the opening high up
  for(const z of [-.17,.13])k.box([-1.17,.78,z],[.17,1.56,.13],sand);k.box([-1.17,.68,-.02],[.15,1.36,.18],sand);k.box([-1.17,1.6,-.02],[.19,.16,.45],pale);for(const y of [1.38,1.52])k.box([-1.075,y,-.02],[.02,.02,.17],turquoise);k.box([-1.075,.66,-.02],[.012,1.2,.13],blue)
  k.ball([C[0],C[1],.02],.012,['#fff3c4','gem'],{n:10})
  // Sunlight through the opening to its place on the arc
  k.moves(()=>stretch(C,on(s.high)),()=>k.bar([0,0,.02],[1,0,.02],.004,['#ffe08a','gem'],.013,10))
  k.moves(()=>stretch([C[0]-Math.cos(s.high*rad)*.75,C[1]+Math.sin(s.high*rad)*.75],C),()=>k.bar([.2,0,.02],[1,0,.02],.013,['#ffe08a','gem'],.013,10))
  k.moves(()=>place(...on(s.high),.02,[0,0,-s.high*rad]),()=>k.turned(drum(-.012,-.004,.034),['#fff0b0','gem'],{n:20}))
  // The astronomers walk on the steps beside the light.
  k.moves(()=>{const [x,y]=on(s.high-3.2);return place(x,y,.02)},()=>person(k,[0,0,0],.1,'#2f6f5a','#f1ead8',Math.PI));k.moves(()=>{const [x,y]=on(s.high+3.6);return place(x,y,.02)},()=>person(k,[0,0,0],.1,'#7a3b35','#f1ead8'))
  person(k,[1.2,.015,-.2],.1,'#3d4a78','#f1ead8',2);person(k,[1.28,.015,-.3],.1,'#8a6a2e','#f1ead8',2.4)
}
const MONTHS=[say('January','Januar'),say('February','Februar'),say('March','März'),'April',say('May','Mai'),say('June','Juni'),say('July','Juli'),'August','September',say('October','Oktober'),'November',say('December','Dezember')],DAYS=[31,28,31,30,31,30,31,31,30,31,30,31]
const dated=day=>{let d=Math.floor(day),i=0;while(d>=DAYS[i]){d-=DAYS[i];i++}return language(d+1,MONTHS[i])},language=(d,month)=>say(`${d} ${month}`,`${d}. ${month}`)
/** Noon after noon the light of the sun stands at another place. Its highest and lowest give the tilt of the Earth. */
export function use(b,m){
  const {s}=m,sun=day=>90-LAT+Math.asin(Math.sin(TILT*rad)*Math.sin((day-79.5)/365.25*2*Math.PI))/rad
  let day=79,goal=sun(79),most=null,least=null
  const high=b.reading(say('Height of the Sun at noon','Höhe der Sonne am Mittag')),far=b.reading(say('Place on the arc','Ort auf dem Bogen')),tilt=b.reading(say('Tilt of the Earth','Neigung der Erde'))
  const year=m.inset(say('Noon through the year','Mittag durchs Jahr'),(c,z)=>{
    const x=d=>18+d/365*(z-36),y=h=>z-34-(h-22)/56*(z-74);c.fillStyle='#101c26';c.fillRect(0,0,z,z);c.strokeStyle='#ffffff30';c.lineWidth=1.5
    for(const h of [30,50,70]){c.beginPath();c.moveTo(18,y(h));c.lineTo(z-18,y(h));c.stroke();c.fillStyle='#a9bbbb';c.font='600 16px Inter Variable,sans-serif';c.fillText(h+'°',20,y(h)-5)}
    c.strokeStyle='#ffd166';c.lineWidth=3;c.beginPath();for(let d=0;d<=365;d+=3)c.lineTo(x(d),y(sun(d)));c.stroke()
    for(const v of [most,least])if(v!==null){c.setLineDash([5,6]);c.strokeStyle='#7fd8d2';c.beginPath();c.moveTo(18,y(v));c.lineTo(z-18,y(v));c.stroke();c.setLineDash([])}
    c.fillStyle='#fff';c.beginPath();c.arc(x(day),y(s.high),7,0,7);c.fill()
  },{round:false})
  const show=()=>{
    if(Math.abs(s.high-goal)<.02){if(goal>90-LAT+TILT-.03)most=goal;if(goal<90-LAT-TILT+.03)least=goal}
    high(minutes(s.high));far(num(s.high*.7,1)+' m');tilt(most!==null&&least!==null?minutes((most-least)/2):'?')
    b.tell(most!==null&&least!==null?say('Half the difference between the longest and the shortest day is the tilt of the Earth’s axis. Ulugh Beg found 23° 30′ 17″, less than a minute of arc off. The middle of the two gives the latitude of Samarkand.','Die Hälfte des Unterschieds zwischen dem längsten und dem kürzesten Tag ist die Neigung der Erdachse. Ulugh Beg fand 23° 30′ 17″, weniger als eine Bogenminute daneben. Die Mitte der beiden ergibt die Breite von Samarkand.')
      :most!==null?say('The Sun cannot stand higher. Now measure on the shortest day, in December.','Höher kann die Sonne nicht stehen. Miss nun am kürzesten Tag, im Dezember.'):least!==null?say('The Sun cannot stand lower. Now measure on the longest day, in June.','Tiefer kann die Sonne nicht stehen. Miss nun am längsten Tag, im Juni.')
      :say('At noon a beam of light falls through the opening on the arc. One degree is 70 centimetres long here, so that even a minute of arc can be seen. Go through the year.','Am Mittag fällt ein Lichtstrahl durch die Öffnung auf den Bogen. Ein Grad ist hier 70 Zentimeter lang, darum ist selbst eine Bogenminute zu sehen. Geh durch das Jahr.'))
    year()
  }
  const go=d=>{day=d;goal=sun(d)},slider=b.slider(say('Day of the year','Tag im Jahr'),{min:0,max:364,step:1,value:day,show:dated},go)
  b.button(say('Longest day','Längster Tag'),()=>go(slider.value=171));b.button(say('Shortest day','Kürzester Tag'),()=>go(slider.value=354))
  m.at();show()
  return past=>{if(s.high!==goal){s.high=Math.abs(goal-s.high)<.01?goal:s.high+(goal-s.high)*turnBy(5,past);m.at();show()}}
}
