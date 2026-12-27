import {num,say} from '../labs/bench.js'
import {steady,wake} from './sound.js'
import {black,brass,drum,oak,place,steel,upright} from './tools.js'
import {face,lamps} from './panels.js'
export const motion=['Calculate a trajectory','Eine Flugbahn berechnen'],look=[20,30,1.06]
const case_=['#23262a','enamel'],front=['#3a3f44','enamel'],neon=['#ffa14e','shade'],P=.122,H=.5
/** One of the forty units, 61 centimetres wide and 2.4 metres high. Kinds: a accumulator with its field of neon lamps, s switches, p plugs. */
function unit(k,kind,seed,off){
  k.box([0,H/2,-.05],[P-.003,H,.09],case_);k.box([0,H+.012,-.05],[P,.022,.1],['#5c6166','enamel'])
  face(k,[0,H/2,-.004],()=>{
    k.box([0,0,0],[P-.012,.004,H-.05],front)
    const spots=[]
    if(kind==='a')for(let r=0;r<10;r++)for(let c=0;c<10;c++)spots.push([(c-4.5)*.0098,.0025,-.19+r*.0095])
    else for(let r=0;r<2;r++)for(let c=0;c<8;c++)spots.push([(c-3.5)*.012,.0025,-.2+r*.012])
    if(kind==='a')k.box([0,.0022,-.147],[.1,.001,.1],black)
    lamps(k,spots,.0032,neon,{groups:4,pace:.11+.013*(seed%5),share:.42,seed,off})
    for(let r=0;r<(kind==='s'?9:4);r++)for(let c=0;c<6;c++)upright(k,[[.002,.0052],[.009,.004],[.01,0]],(r+c+seed)%4?black:steel,[(c-2.5)*.0165,0,(kind==='s'?-.15:-.05)+r*.021],6)
    for(let r=0;r<2;r++)for(let c=0;c<7;c++)k.box([(c-3)*.014,.003,.085+r*.018],[.007,.002,.007],brass)
  })
  // Trays with the trunk lines run along the foot, cables hang from them.
  for(let i=0;i<3;i++)k.box([0,.045+i*.022,.018],[P,.014,.04],['#8a8f92','metal'])
  for(let i=0;i<2+seed%3;i++){const x=(i-1)*.03,to=(((seed*3+i*5)%7)-3)*.034;k.tube([[x,H/2-.09,.002],[(x+to)/2,H/2-.14-(seed+i)%3*.02,.035],[to,.1,.034]],.0026,['#16171a','rubber'],{n:5,steps:4})}
}
const long=16,back=8,z0=.92,w=back*P/2+.05,kindsBehind='aapaaspa'
export function draw(k,o){
  const kinds='sspaaaaaaaaassaa'
  for(let i=0;i<long;i++)k.at([-w,0,z0-(i+.5)*P],[0,Math.PI/2,0],()=>unit(k,kinds[i],i))
  for(let i=0;i<back;i++)k.at([(i-(back-1)/2)*P,0,z0-long*P-.05],[],()=>unit(k,kindsBehind[i],i+16,()=>o.using&&kindsBehind[i]==='a'))
  for(let i=0;i<long;i++)k.at([w,0,z0-(long-i-.5)*P],[0,-Math.PI/2,0],()=>unit(k,'aasaaapassaaaspp'[i],i+24))
  // Pipes for the air that cools the valves
  for(const s of [-1,1])k.bar([s*(w+.06),H+.06,z0],[s*(w+.06),H+.06,z0-long*P],.03,['#9aa0a3','metal'],.03,14)
  k.bar([-w-.06,H+.06,z0-long*P-.06],[w+.06,H+.06,z0-long*P-.06],.03,['#9aa0a3','metal'],.03,14)
  // Function tables on wheels, with 1,456 switches each in truth
  for(const [x,z,turn] of [[-.14,.02,.35],[.16,-.12,-.2],[.05,-.52,.08]])k.at([x,0,z],[0,turn,0],()=>{
    k.box([0,.23,0],[.27,.38,.03],case_);for(const s of [-1,1]){k.box([s*.12,.02,0],[.014,.03,.12],steel);for(const e of [-.05,.05])k.turned(drum(-.004,.004,.011),black,{centre:[s*.12,.012,e],n:10})}
    for(const s of [-1,1])k.at([0,.235,s*.016],[s>0?Math.PI/2:-Math.PI/2,0,0],()=>{for(let r=0;r<20;r++)for(let c=0;c<14;c++)k.box([(c-6.5)*.018,.002,(r-9.5)*.0178],[.0085,.005,.0085],(r*3+c)%5?['#d6d2c6','enamel']:black)})
  })
  // Reader and punch for the cards
  k.at([.25,0,.62],[0,-.5,0],()=>{k.box([0,.12,0],[.18,.17,.1],case_);k.box([-.05,.23,0],[.06,.06,.08],steel);k.box([-.05,.265,0],[.045,.012,.05],['#e3d2a4','shade']);k.box([.05,.215,0],[.07,.02,.08],steel);for(const s of [-1,1])k.box([s*.08,.02,0],[.015,.04,.09],black)})
  k.at([-.2,0,.6],[0,.3,0],()=>{k.box([0,.145,0],[.24,.01,.13],oak);for(const x of [-.11,.11])for(const z of [-.055,.055])k.box([x,.07,z],[.009,.14,.009],oak);k.box([.03,.152,.01],[.06,.002,.045],['#efe9d8','shade'],[0,.3,0])})
}
/** The path of a shell step by step, slowed by the air, which thins with height. Every step gives [seconds, metres along, metres up, speed along, speed up]. */
export function* shell(speed,angle,dt=.05){
  let x=0,y=0,u=speed*Math.cos(angle*Math.PI/180),v=speed*Math.sin(angle*Math.PI/180),t=0
  while(true){yield [t,x,y,u,v];const drag=5.5e-5*Math.hypot(u,v)*Math.exp(-y/9000);u-=drag*u*dt;v-=(9.81+drag*v)*dt;x+=u*dt;y+=v*dt;t+=dt;if(y<0){yield [t,x,0,u,v];return}}
}
/** The table a gunner needed: ENIAC worked out a flight faster than the shell flew. */
export function use(b,m){
  const {s}=m,hum=steady({tone:98,f:240,q:1});s.using=true
  let speed=600,angle=45,path=null,now=null,line=[],shots=[],goal=11000,due=0
  const far=b.reading(say('Distance','Weite')),high=b.reading(say('Height','Höhe')),time=b.reading(say('Flight','Flugzeit'))
  // Five adders behind show time, distance, height and both speeds, a figure in each column of ten lamps.
  const board=m.lights([0,H/2,z0-long*P-.046],[back*P,H],1000),adders=[...kindsBehind].map((kind,i)=>kind==='a'?(i-(back-1)/2)*P:null).filter(x=>x!==null)
  const lamps=()=>{board.clear();now?.forEach((value,n)=>{const digits=String(Math.round(Math.abs(value)*(n<1?100:n>2?100:10))).padStart(10,'0');for(let c=0;c<10;c++)board.dot(adders[n]+(c-4.5)*.0098,-.19+digits[c]*.0095,.0036,'#ffa14e')});board.changed()}
  const view=m.inset(say('Path of the shell','Flugbahn'),(c,z)=>{
    const X=x=>16+x/28000*(z-32),Y=y=>z*.86-y/28000*(z-32);c.fillStyle='#101a20';c.fillRect(0,0,z,z);c.strokeStyle='#59707a';c.lineWidth=2;c.beginPath();c.moveTo(0,Y(0));c.lineTo(z,Y(0));c.stroke()
    c.fillStyle='#e35d4a';c.fillRect(X(goal)-1.5,Y(0)-20,3,20);c.fillRect(X(goal),Y(0)-20,13,9);c.fillStyle='#a9bbbb';c.font='15px Inter Variable,Inter,sans-serif';c.textAlign='center';for(const k of [0,10,20])c.fillText(k+' km',Math.max(22,X(k*1000)),Y(0)+20)
    const draw=(list,colour,wide)=>{c.strokeStyle=colour;c.lineWidth=wide;c.beginPath();list.forEach(([,x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.stroke()};for(const old of shots)draw(old,'#4f6a74',1.6);draw(line,'#ffc37a',3.4)
    if(line.length){const [,x,y]=line.at(-1);c.fillStyle='#fff';c.beginPath();c.arc(X(x),Y(y),4.5,0,7);c.fill()}
  },{round:false})
  const show=()=>{const v=now||[0,0,0];far(num(v[1])+' m');high(num(Math.max(0,...line.map(p=>p[2])))+' m');time(num(v[0],1)+' s');lamps();view()}
  const fire=()=>{wake();if(line.length)shots=[...shots.slice(-3),line];line=[];path=shell(speed,angle);due=0;b.tell(say('Each step takes the drag of the air, the new speed and the new place from the step before. ENIAC needed about half a minute for a flight of a minute. A person with a desk calculator sat over it for more than a day’s work.','Jeder Schritt nimmt den Luftwiderstand, das neue Tempo und den neuen Ort aus dem Schritt davor. ENIAC brauchte rund eine halbe Minute für einen Flug von einer Minute. Ein Mensch mit einer Tischrechenmaschine saß daran länger als einen Arbeitstag.'))}
  b.slider(say('Angle of the gun','Winkel des Rohrs'),{min:10,max:80,value:angle,show:v=>v+'°'},v=>{angle=v})
  b.slider(say('Speed at the muzzle','Tempo an der Mündung'),{min:300,max:800,step:10,value:speed,show:v=>v+' m/s'},v=>{speed=v})
  b.button(say('Calculate the flight','Flug berechnen'),fire).classList.add('main')
  b.button(say('Move the flag','Flagge versetzen'),()=>{goal=3000+Math.round(Math.random()*110)*100;shots=[];line=[];now=null;path=null;show();aim()})
  const aim=()=>b.tell(say(`The flag stands ${num(goal)} metres away. Find the angle and speed that reach it. Such tables were the work for which the army paid the machine.`,`Die Flagge steht ${num(goal)} Meter entfernt. Finde Winkel und Tempo, die sie treffen. Für solche Tabellen bezahlte die Armee die Maschine.`))
  m.spot([0,.3,-.95],.35,fire);b.onEnd(()=>hum.stop());show();aim()
  return past=>{
    hum.set(path?.05:.012,1);if(!path)return
    m.at(m.clock+past);due+=past*4
    while(due>0){due-=.05;const {value,done}=path.next();if(done){path=null;const off=now[1]-goal;b.tell(Math.abs(off)<=150?say(`Hit! ${num(Math.abs(off))} metres from the flag, at ${angle}° and ${speed} metres a second.`,`Treffer! ${num(Math.abs(off))} Meter neben der Flagge, bei ${angle}° und ${speed} Metern je Sekunde.`):off<0?say(`${num(-off)} metres too short. Up to about 45° a steeper gun shoots farther, beyond that shorter again.`,`${num(-off)} Meter zu kurz. Bis etwa 45° schießt ein steileres Rohr weiter, darüber wieder kürzer.`):say(`${num(off)} metres too far.`,`${num(off)} Meter zu weit.`));break}now=value;line.push(value)}
    show()
  }
}
