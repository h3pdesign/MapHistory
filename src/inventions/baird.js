import {brass,dark,drum,iron,oak,place,steel,upright} from './tools.js'
export const motion=['Spin the disc','Scheibe drehen'],look=[-34,14,1]
const card=['#2b2a28','paint'],skin=['#d8a27c','skin'],Y=.9
export function draw(k){
  k.pad([0,.045,0],[2.2,.09,.96],oak,[],.03)
  // Disc with thirty holes along a spiral: each draws one line of the picture.
  k.moves(t=>place(.18,Y,0,[-t*5,0,0]),()=>{
    k.turned(drum(-.008,.008,.72),card,{n:80});k.turned(drum(-.05,.06,.08),brass,{n:28});k.turned(drum(-.1,.32,.018),steel,{n:12});k.turned(drum(-.011,.011,.723),['#8c8272','paint'],{n:80});k.turned(drum(-.012,.012,.71),card,{n:80})
    for(let i=0;i<30;i++){const a=i/30*Math.PI*2,r=.66-i*.0085;k.turned(drum(-.0135,.0135,.0165),['#f0ead8','shade'],{centre:[0,Math.cos(a)*r,Math.sin(a)*r],n:12})}
    for(let i=0;i<6;i++){const a=i*Math.PI/3;k.turned(drum(-.0135,.0135,.05),['#5d5a55','paint'],{centre:[0,Math.cos(a)*.24,Math.sin(a)*.24],n:20})}
  })
  // Motor on its trestle
  for(const s of [-1,1]){k.bar([.46,.76,s*.1],[.46,.09,s*.3],.028,oak,.032,4)}k.box([.48,.78,0],[.34,.04,.3],oak);k.box([.47,.36,0],[.05,.05,.44],oak)
  k.turned([[.32,0],[.32,.09],[.35,.13],[.62,.13],[.65,.09],[.68,.04],[.68,0]],iron,{centre:[0,Y+.025,0],n:32});for(let i=0;i<10;i++){const a=i*Math.PI/5;k.at([.485,Y+.025+Math.cos(a)*.13,Math.sin(a)*.13],[a,0,0],()=>k.box([0,0,0],[.22,.012,.012],iron))}
  // The head of a ventriloquist's doll, called Stooky Bill, as a living face could not stand the light
  k.at([-.82,.09,0],[],()=>{
    upright(k,[[0,.13],[.03,.13],[.05,.04],[.5,.03],[.52,.12],[.56,.1],[.6,.06],[.72,.055],[.72,0]],dark,[0,0,0],26)
    k.at([0,Y+.03,0],[],()=>{
      k.ball([0,0,0],[.13,.165,.125],skin,{n:32});k.ball([.03,-.09,0],[.1,.085,.095],skin,{n:24});k.ball([.128,-.005,0],[.034,.03,.022],skin,{n:14});for(const s of [-1,1]){k.ball([.108,.035,s*.05],[.02,.018,.024],['#f5f1e8','enamel'],{n:14});k.ball([.124,.035,s*.05],[.008,.011,.011],['#1c1a18','enamel'],{n:10});k.box([.112,.078,s*.052],[.02,.01,.05],['#3a2416','fur'],[s*.2,0,0]);k.ball([0,0,s*.128],[.028,.045,.016],skin,{n:14});k.ball([.095,-.04,s*.07],[.02,.022,.022],['#cf7f62','skin'],{n:12});k.box([.112,-.105,s*.043],[.012,.075,.005],['#5d3a28','paint'])}
      k.ball([.118,-.07,0],[.014,.01,.042],['#a53a32','paint'],{n:12});k.ball([-.025,.045,0],[.128,.145,.135],['#4a2c18','fur'],{n:26,to:1.75})
    })
    k.loft([[.76,.045,.05],[.72,.07,.1],[.67,.1,.2],[.58,.12,.23],[.5,.12,.22]].map(([y,a,b])=>k.oval(0,y,0,a,b,24)),['#39424d','cloth'],{smooth:true})
  })
  // Strong lamps with their shades
  for(const s of [-1,1])k.at([-.42,.09,s*.36],[],()=>{
    upright(k,[[0,.09],[.02,.09],[.03,.014],[1.0,.012],[1.0,0]],iron,[0,0,0],20);k.at([0,1.0,0],[0,s*.75+Math.PI,-.12],()=>{k.turned([[-.1,.03],[-.08,.05],[0,.075],[.12,.13],[.12,.122],[0,.066],[-.08,.04]],['#c9cdd0','bright'],{n:32});k.ball([.045,0,0],.05,['#fff3cf','gem'],{n:18})})
  })
  // Lens in front of the disc, the light cell in its box behind
  k.at([-.12,.09,0],[],()=>{upright(k,[[0,.08],[.02,.08],[.03,.016],[1.2,.014],[1.2,0]],brass,[0,0,0],18);k.turned([[-.05,.08],[-.05,.095],[.05,.095],[.05,.08]],brass,{centre:[0,1.33,0],n:36});k.ball([0,1.33,0],[.03,.085,.085],['#cfe5ea','lens'],{n:26})})
  k.at([.86,.09,0],[],()=>{k.pad([0,.6,0],[.3,.03,.42],oak,[],.008);for(const x of [-.11,.11])for(const z of [-.17,.17])k.bar([x,.6,z],[x*1.1,0,z*1.1],.02,oak,.022,4);k.pad([0,.78,0],[.26,.32,.36],dark,[],.012);k.box([0,1.3,0],[.2,.24,.2],dark);k.box([0,1.05,0],[.06,.28,.06],dark);k.turned([[-.38,.045],[-.38,.055],[-.1,.07],[-.1,0]],card,{centre:[0,1.3,0],n:28});for(let i=0;i<3;i++){k.turned(drum(.13,.15,.035),['#17181a','enamel'],{centre:[0,.8,-.11+i*.11],n:22});k.box([.153,.815,-.11+i*.11],[.004,.03,.006],['#efe9da','enamel'])}})
  for(const z of [-.09,.09])k.tube([[.96,.8,z*1.6],[1.0,.5,z*2],[.98,.12,z*3],[.7,.1,z*4]],.007,['#3f6b4e','cloth'],{n:6,steps:6})
}
