import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {turning} from './use.js'
import {across,brass,dark,drum,gone,iron,oak,pale,place,steel} from './tools.js'
export const motion=['Turn the crank','Kurbel drehen'],look=[34,20,1]
const cotton=['#f6f2e8','fur'],seed=['#4a3a26','leather'],W=.46
export function draw(k){
  const turn=t=>t*2.4,A=[0,.98],B=[-.33,.93]
  for(const s of [-1,1]){
    // Cheeks of the case, the nearer one cut open to show what happens inside
    const z=s*(W+.03)
    if(s<0)k.box([-.08,.96,z],[1.06,.62,.05],oak);else{k.box([-.08,.7,z],[1.06,.1,.05],oak);k.box([A[0],.86,z],[.12,.24,.05],oak);k.box([B[0],.84,z],[.1,.2,.05],oak)}
    for(const x of [-.55,.38])k.pad([x,.36,z],[.075,.72,.07],oak,[],.008);k.box([-.08,.2,z],[.95,.06,.045],oak)
  }
  for(const x of [-.55,.38])k.box([x,.2,0],[.055,.06,W*2],oak);k.box([-.08,.665,0],[1.02,.03,W*2],oak)
  // Cylinder of wood with rings of wire teeth
  k.moves(t=>place(...A,0,[0,0,-turn(t)]),()=>{
    across(k,drum(-W+.02,W-.02,.135),pale,[0,0,0],36);across(k,drum(-W-.1,W+.24,.018),iron,[0,0,0],14)
    for(let j=0;j<17;j++)for(let i=0;i<22;i++){const a=i/22*Math.PI*2+j*.14,z=-W+.07+j*.0495;k.bar([Math.cos(a)*.13,Math.sin(a)*.13,z],[Math.cos(a-.13)*.176,Math.sin(a-.13)*.176,z],.0024,steel,.0012,4)}
    across(k,[[W+.09,0],[W+.09,.15],[W+.105,.14],[W+.125,.14],[W+.14,.15],[W+.14,0]],dark,[0,0,0],40)
    k.box([.13,0,W+.22],[.3,.04,.025],iron);across(k,[[W+.23,0],[W+.23,.016],[W+.27,.026],[W+.38,.022],[W+.4,.027],[W+.41,0]],pale,[.26,0,0],16)
  })
  // Brushes turn the other way and faster, and sweep the fibres off the teeth.
  k.moves(t=>place(...B,0,[0,0,turn(t)*2.3]),()=>{
    across(k,drum(-W+.03,W-.03,.05),dark,[0,0,0],20);across(k,drum(-W-.08,W+.14,.014),iron,[0,0,0],12);across(k,[[W+.09,0],[W+.09,.065],[W+.105,.058],[W+.125,.058],[W+.14,.065],[W+.14,0]],dark,[0,0,0],26)
    for(let i=0;i<8;i++)k.at([0,0,0],[0,0,i*Math.PI/4],()=>{k.box([.06,0,0],[.04,.03,W*2-.08],pale);k.box([.112,0,0],[.075,.02,W*2-.1],['#6b5a45','fur'])})
  })
  // The crossed cord between the two
  for(const s of [-1,1])k.bar([A[0]-.02,A[1]+s*.142,W+.115+s*.006],[B[0]-.01,B[1]-s*.062,W+.115+s*.006],.007,['#3b2b1d','leather'],.007,6)
  // Iron bars so close that no seed gets through, and the box for the raw cotton
  for(let j=0;j<18;j++)k.tube([[.24,.78,-W+.045+j*.0495],[.17,.9,-W+.045+j*.0495],[.15,1.02,-W+.045+j*.0495],[.1,1.15,-W+.045+j*.0495]],.0062,iron,{n:6,steps:5})
  k.at([.32,.86,0],[0,0,-.42],()=>k.box([0,.12,0],[.025,.5,W*2],oak));k.box([.12,1.18,0],[.04,.05,W*2],oak)
  const tuft=(x,y,z,r,look=cotton)=>k.ball([x,y,z],[r,r*.85,r*.95],look,{n:10})
  for(let i=0;i<34;i++){const a=i*2.4,r=.09*Math.sqrt((i%11)/11);tuft(.29+Math.cos(a)*r,1.08+(i%5)*.026,-W+.08+(i/33)*(W*2-.16),.05+.018*((i*7)%3));if(i%2)k.ball([.3+Math.cos(a*1.3)*.08,1.15+(i%4)*.012,-W+.09+((i*13)%34)/34*(W*2-.18)],[.013,.009,.009],seed,{n:7})}
  // Seeds fall into a trough in front, clean cotton flies out behind.
  k.at([.52,.2,0],[],()=>{k.box([0,.0,0],[.3,.02,.8],oak);for(const s of [-1,1]){k.box([s*.15,.06,0],[.02,.14,.8],oak);k.box([0,.06,s*.4],[.3,.14,.02],oak)}for(let i=0;i<90;i++)k.ball([(i*.618%1-.5)*.24,.02+(i%3)*.008,(i*.7549%1-.5)*.7],[.014,.01,.01],seed,{turn:[0,i,0],n:7})})
  for(let i=0;i<30;i++){const a=i*2.4,r=Math.sqrt(i/30);tuft(-.92+Math.cos(a)*r*.24,.1+.16*(1-r)*(i%3)/2,Math.sin(a)*r*.36,.085)}
  for(let i=0;i<14;i++)k.moves(t=>{const n=t*.9+i/14,f=n%1,at=n-f;if(t<f/.9)return gone();return place(-.46-f*.45,.98+f*.35-f*f*1.15,Math.sin(i*4+at)*.32,[f*4,0,i],.6+f*.5)},()=>tuft(0,0,0,.042))
  for(let i=0;i<8;i++)k.moves(t=>{const n=t*.8+i/8,f=n%1;if(t<f/.8)return gone();return place(.27+f*.24,.82+f*.04-f*f*.6,Math.sin(i*5+n-f)*.34,[f*6,f*3,0])},()=>k.ball([0,0,0],[.014,.01,.01],seed,{n:7}))
  for(const s of [-1,1])for(const [x,y] of [A,B])across(k,drum(s*(W+.03)-.035,s*(W+.03)+.035,.034),brass,[x,y,0],18)
}
export function use(b,m){
  let hours=0,beat=0
  const time=b.reading(say('Hours of work','Arbeitsstunden')),gin=b.reading(say('With the gin','Mit der Maschine')),hand=b.reading(say('By hand','Von Hand'))
  b.tell(say('Wire teeth pull the fibres through bars so close that no seed can follow. The brushes sweep them off. It made cotton pay, and slavery in the American South grew with it.','Drahtzähne ziehen die Fasern durch Stäbe, so eng, dass kein Samen folgen kann. Die Bürsten streifen sie ab. Baumwolle wurde dadurch einträglich, und mit ihr wuchs die Sklaverei im Süden der USA.'))
  // Whitney wrote of fifty pounds a day with the machine. One pound a day by hand is the figure usually given.
  return turning(b,m,say('Turn the crank','Kurbel drehen'),{max:2.5,step:.1,where:[.26,.98,.76],reach:0.2,show:v=>num(v*23)+say(' a minute',' je Minute')},(past,now)=>{
    hours+=past*now*.25;time(num(hours,1));gin(num(hours*2.3,1)+' kg');hand(num(hours*.045,2)+' kg')
    if((beat+=past*now)>.33){beat=0;knock({f:1300,long:.05,loud:.12})}
  })
}
