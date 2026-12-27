import {black,brass,drum,oak,place,steel,upright} from './tools.js'
import {face,lamps} from './panels.js'
export const motion=['Calculate a trajectory','Eine Flugbahn berechnen'],look=[20,30,1.06]
const case_=['#23262a','enamel'],front=['#3a3f44','enamel'],neon=['#ffa14e','shade'],P=.122,H=.5
/** One of the forty units, 61 centimetres wide and 2.4 metres high. Kinds: a accumulator with its field of neon lamps, s switches, p plugs. */
function unit(k,kind,seed){
  k.box([0,H/2,-.05],[P-.003,H,.09],case_);k.box([0,H+.012,-.05],[P,.022,.1],['#5c6166','enamel'])
  face(k,[0,H/2,-.004],()=>{
    k.box([0,0,0],[P-.012,.004,H-.05],front)
    const spots=[]
    if(kind==='a')for(let r=0;r<10;r++)for(let c=0;c<10;c++)spots.push([(c-4.5)*.0098,.0025,-.19+r*.0095])
    else for(let r=0;r<2;r++)for(let c=0;c<8;c++)spots.push([(c-3.5)*.012,.0025,-.2+r*.012])
    if(kind==='a')k.box([0,.0022,-.147],[.1,.001,.1],black)
    lamps(k,spots,.0032,neon,{groups:4,pace:.11+.013*(seed%5),share:.42,seed})
    for(let r=0;r<(kind==='s'?9:4);r++)for(let c=0;c<6;c++)upright(k,[[.002,.0052],[.009,.004],[.01,0]],(r+c+seed)%4?black:steel,[(c-2.5)*.0165,0,(kind==='s'?-.15:-.05)+r*.021],6)
    for(let r=0;r<2;r++)for(let c=0;c<7;c++)k.box([(c-3)*.014,.003,.085+r*.018],[.007,.002,.007],brass)
  })
  // Trays with the trunk lines run along the foot, cables hang from them.
  for(let i=0;i<3;i++)k.box([0,.045+i*.022,.018],[P,.014,.04],['#8a8f92','metal'])
  for(let i=0;i<2+seed%3;i++){const x=(i-1)*.03,to=(((seed*3+i*5)%7)-3)*.034;k.tube([[x,H/2-.09,.002],[(x+to)/2,H/2-.14-(seed+i)%3*.02,.035],[to,.1,.034]],.0026,['#16171a','rubber'],{n:5,steps:4})}
}
export function draw(k){
  const long=16,back=8,w=back*P/2+.05,z0=.92
  const kinds='sspaaaaaaaaassaa'
  for(let i=0;i<long;i++)k.at([-w,0,z0-(i+.5)*P],[0,Math.PI/2,0],()=>unit(k,kinds[i],i))
  for(let i=0;i<back;i++)k.at([(i-(back-1)/2)*P,0,z0-long*P-.05],[],()=>unit(k,'aapaaspa'[i],i+16))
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
