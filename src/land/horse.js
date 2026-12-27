import {dice} from './kit.js'
import {bell,mix} from './garment.js'
import {named} from '../partMarks.js'
horse=named('horse',horse)

// The horses of the riders with their saddle, cloth and bridle; sizes in metres. The withers stand at 1.5 m.
const bronze=['#b98a43','metal'],brass=['#d0a545','metal'],steel=['#aeb4b8','metal'],black=['#1b1b1d','leather'],hide=['#5b3a20','leather'],cloth=c=>Array.isArray(c)?c:[c,'cloth'],TAU=Math.PI*2
// The trunk from tail to breast: place, height of the back, of the belly, half width
const trunk=[[-.962,1.21,1.17,.012],[-.95,1.28,1.09,.07],[-.91,1.36,1.0,.15],[-.8,1.45,.94,.235],[-.62,1.5,.93,.278],[-.42,1.478,.885,.268],[-.18,1.44,.835,.285],[.08,1.44,.8,.3],[.3,1.485,.815,.285],[.48,1.5,.86,.262],[.66,1.43,.92,.24],[.79,1.32,1.0,.185],[.865,1.23,1.08,.08],[.878,1.18,1.13,.02]]
/** Legs by pace: near and off fore, then hind. Each goes from elbow or hip by its joints to the hoof; hind legs have the stifle first. */
const paces={
  gallop:[[[.54,1.04],[.87,.93],[1.13,.74],[1.27,.68]],[[.5,1.04],[.75,.8],[.6,.53],[.48,.5]],[[-.68,1.12],[-.52,.87],[-.72,.52],[-.62,.17],[-.56,.07]],[[-.7,1.12],[-.72,.84],[-1.03,.63],[-1.24,.33],[-1.33,.24]]],
  trot:[[[.55,1.04],[.82,.83],[.73,.5],[.63,.42]],[[.52,1.04],[.54,.62],[.5,.24],[.55,.07]],[[-.68,1.12],[-.54,.86],[-.9,.6],[-.98,.3],[-1.05,.2]],[[-.66,1.12],[-.46,.86],[-.67,.54],[-.6,.19],[-.54,.07]]],
  walk:[[[.55,1.04],[.62,.62],[.66,.24],[.72,.07]],[[.52,1.04],[.5,.62],[.44,.25],[.48,.07]],[[-.68,1.12],[-.52,.86],[-.72,.55],[-.66,.19],[-.6,.07]],[[-.68,1.12],[-.6,.86],[-.9,.56],[-.94,.2],[-.89,.07]]]
}

export function horse(k,o,seed=1){
  const {tube,ball,loft,oval,bar,box,turned,ring}=k,coat=[o.horse||'#5d3a22','leather'],dark=[o.mane||'#1d1511','fur'],pace=o.pace||'walk',roll=dice(seed*331),sock=o.horseSocks?['#e4dfd3','leather']:coat,sided=draw=>{for(const s of [-1,1])draw(s)}
  /** How far shoulder, ribs and haunches stand out, by the place along the horse and the height. */
  const muscle=(x,y)=>.018*bell(x,.5,.13)*bell(y,1.14,.2)-.014*bell(x-.25*(y-1.2),.31,.035)*bell(y,1.18,.2)+.02*bell(x,-.68,.15)*bell(y,1.2,.2)-.02*bell(x,-.44,.055)*bell(y,1.1,.17)+.0025*Math.sin(x*95)*bell(x,-.08,.2)*bell(y,1.12,.14)-.01*bell(x,-.86,.06)*bell(y,1.15,.12)
  const n=30,rows=[];for(let i=0;i<trunk.length-1;i++)for(let j=0;j<3;j++){const q=m=>trunk[Math.max(0,Math.min(trunk.length-1,m))],t=j/3,[a,b,c,d]=[q(i-1),q(i),q(i+1),q(i+2)];rows.push(b.map((v,m)=>v+.5*t*(c[m]-a[m]+t*(2*a[m]-5*v+4*c[m]-d[m]+t*(3*(v-c[m])+d[m]-a[m])))))}
  rows.push(trunk.at(-1))
  loft(rows.map(([x,up,down,w])=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,s=Math.sin(a),c=Math.cos(a),y=(up+down)/2+(up-down)/2*Math.sign(s)*Math.abs(s)**.92,g=w*Math.sign(c)*Math.abs(c)**.88*(1-.2*Math.max(0,s)**3);return [x,y-.006*bell(c,0,.12)*(s>0?1:0),g+Math.sign(c)*muscle(x,y)*Math.min(1,Math.abs(c)*2)]})),coat,{smooth:true})
  /** Half the width of the trunk at a place and height, for the straps that lie on it. */
  const side=(x,y)=>{const i=Math.max(1,rows.findIndex(q=>q[0]>=x)),a=rows[i-1],b=rows[i],[,up,down,w]=mix(a,b,(x-a[0])/(b[0]-a[0])),s=Math.max(-1,Math.min(1,(2*y-up-down)/(up-down)));return w*Math.sqrt(1-s*s)**.88*(1-.2*Math.max(0,s)**3)+muscle(x,y)}
  // Neck and head; w runs around: to the right, down, left and up
  tube([[.42,1.2,0],[.7,1.44,0],[.9,1.74,0],[1.015,1.95,0]],[[.16,.27],[.142,.215],[.084,.135],[.064,.09]],coat,{n:24,steps:6,relief:(u,w)=>{const s=Math.abs(Math.cos(w)),up=Math.sin(w);return .01*bell(u,.35,.25)*s*bell(up,.25,.35)-.009*bell(u,.5,.4)*s*bell(up,-.42,.14)+.005*bell(u,.55,.3)*bell(up,-.75,.2)}})
  tube([[.94,1.975,0],[1.03,1.965,0],[1.115,1.88,0],[1.21,1.755,0],[1.3,1.64,0],[1.35,1.578,0],[1.366,1.552,0]],[[.05,.06],[.073,.095],[.072,.108],[.05,.076],[.043,.055],[.043,.05],[.022,.024]],coat,{n:22,steps:4,relief:(u,w)=>{const s=Math.abs(Math.cos(w)),up=-Math.sin(w);return .009*bell(u,.26,.09)*s*bell(up,.35,.35)+.007*bell(u,.33,.1)*s*bell(up,-.6,.25)-.007*bell(u,.5,.13)*s*bell(up,.1,.3)+.004*bell(u,.52,.25)*bell(up,.95,.12)+.005*bell(u,.86,.05)*s}})
  sided(s=>{
    tube([[.985,2.02,.043*s],[.99,2.075,.056*s],[1.0,2.12,.058*s],[1.012,2.165,.048*s]],[[.017,.02],[.02,.023],[.014,.016],[.001,.002]],coat,{n:9,steps:3});tube([[1.0,2.04,.052*s],[1.009,2.085,.063*s],[1.014,2.14,.053*s]],[[.006,.009],[.009,.013],[.001,.002]],black,{n:6,steps:3})
    ball([1.092,1.936,.069*s],[.0175,.015,.012],['#100b08','metal'],{n:12});tube([[1.07,1.94,.072*s],[1.09,1.954,.079*s],[1.114,1.942,.07*s]],[.0045,.006,.0035],coat,{n:6,steps:3});tube([[1.074,1.93,.074*s],[1.092,1.92,.077*s],[1.112,1.93,.07*s]],[.003,.004,.003],coat,{n:6,steps:3})
    tube([[1.333,1.618,.036*s],[1.348,1.604,.038*s],[1.35,1.585,.031*s]],[[.004,.006],[.0065,.009],[.003,.004]],black,{n:7,steps:3})
  })
  if(o.horseSocks||o.blaze)tube([[1.112,2.0,0],[1.17,1.915,0],[1.25,1.79,0],[1.33,1.68,0],[1.36,1.625,0]].map(([x,y])=>[x-.012,y-.012,0]),[[.008,.004],[.017,.006],[.012,.006],[.016,.006],[.01,.004]],['#e4dfd3','leather'],{n:7,steps:4})
  tube([[1.335,1.557,-.03],[1.352,1.548,0],[1.335,1.557,.03]],[.003,.0035,.003],black,{n:5,steps:3})
  // Mane and tail in strands
  const wind=pace==='gallop'?1:pace==='trot'?.4:0
  for(let i=0;i<20;i++){const t=i/19,x=.985-.44*t,y=2.03-.5*t-.03*Math.sin(t*3),l=.13+roll()*.07;tube([[x,y,0],[x-.03,y,.045],[x-.05-roll()*.03-.05*wind,y-l*.6,.075+.055*t],[x-.05-roll()*.06-.12*wind,y-l*1.2+.05*wind,.085+.06*t]],[[.022,.02],[.022,.022],[.015,.018],[.002,.003]],dark,{n:7,steps:3})}
  for(let i=0;i<4;i++)tube([[.99,2.04,(i-1.5)*.018],[1.06,2.03,(i-1.5)*.024],[1.12,1.945,(i-1.5)*.02]],[.013,.013,.002],dark,{n:6,steps:3})
  for(let i=0;i<10;i++){const z=(i-4.5)*.012,q=roll()*.08;tube([[-.92,1.33,z*.4],[-1.02-.1*wind,1.31+.05*wind,z*1.2],[-1.1-.22*wind-q,1.0+.2*wind,z*1.9],[-1.06-.38*wind-q,.56+.34*wind+q*2,z*2.7]],[[.024,.024],[.034,.03],[.03,.026],[.003,.004]],dark,{n:7,steps:4})}
  paces[pace].forEach((leg,i)=>{
    const z=(i%2?-1:1)*(o.horseArmour?.12:.15),hind=i>1,p=leg.map(([x,y],j)=>[x,y,z*(hind?[.95,1.1,.9,.92,.92][j]:[1,.92,.9,.92][j])]),[b,c,d]=p.slice(-3),flat=(u,w)=>.006*bell(u,.35,.2)*Math.abs(Math.cos(w))
    if(hind)tube([p[0],p[1],mix(p[1],b,.5),b],[[.1,.2],[.105,.165],[.062,.088],[.041,.058]],coat,{n:18,steps:5,relief:flat});else tube([[p[0][0]-.02,p[0][1]+.1,z*.9],p[0],mix(p[0],b,.4),mix(p[0],b,.8),b],[[.07,.12],[.082,.125],[.062,.082],[.042,.05],[.04,.048]],coat,{n:18,steps:4,relief:flat})
    // Knee or hock, cannon bone with its tendon, fetlock and pastern
    ball(b,hind?[.042,.052,.038]:[.043,.048,.041],coat,{n:12});if(hind){ball([b[0]-.026,b[1]+.028,b[2]],[.02,.028,.02],coat,{n:8});tube([b,mix(b,c,.2),mix(b,c,.8),c],[[.036,.048],[.027,.036],[.026,.034],[.034,.04]],coat,{n:12,steps:3})}else tube([b,mix(b,c,.22),mix(b,c,.8),c],[[.037,.043],[.026,.034],[.025,.032],[.033,.039]],coat,{n:12,steps:3})
    ball(c,[.036,.037,.034],sock,{n:10});if(sock!==coat)tube([mix(b,c,.6),mix(b,c,.8),c],[[.0275,.0355],[.0275,.0345],[.034,.041]],sock,{n:12,steps:2});tube([c,mix(c,d,.55),d],[[.033,.037],[.027,.031],[.038,.042]],sock,{n:12,steps:3})
    const u=d.map((v,j)=>v-c[j]),l=Math.hypot(...u),lifted=d[1]>.1;k.frame(d,u.map((v,j)=>v/l*(lifted?.9:.35)+(j===1?lifted?-.25:-.8:0)),[1,0,0],()=>{turned([[-.02,0],[-.02,.042],[0,.045],[.06,.06],[.068,.06],[.068,0]],black,{n:16});turned([[.066,.061],[.075,.061],[.075,.044],[.068,.044]],['#8b8b88','iron'],{n:16});tube([[-.05,-.03,0],[-.01,-.052,0],[.03,-.052,0]],[.013,.012,.002],dark,{n:6,steps:3})})
  })
  if(o.cloth){
    // Saddle cloth over the back. Light cavalry has long points behind.
    const edge=a=>{const c=Math.cos(a);return o.point&&c<-.35?-.22*Math.min(1,(-c-.35)/.35)*bell(Math.abs(Math.sin(a)),.6,.45):c<-.3?-.05*Math.min(1,(-.3-c)/.1):0},rows=[[1.515,.33,.14,-.05],[1.45,.4,.245,-.06],[1.33,.44,.3,-.075],[1.18,.455,.322,-.09],[1.03,.465,.328,-.1]],m=52
    const place=(j,i,d=0)=>{const [y,a,b,x]=rows[j],q=i/m*TAU,c=Math.cos(q),s=Math.sin(q);return [x+(a+d)*Math.sign(c)*Math.abs(c)**.6*(1+.006*j*Math.sin(i)),y+edge(q)*(j/4)**2,(b+d)*Math.sign(s)*Math.abs(s)**.42+.003*j*Math.sin(i*1.3)*Math.sign(s)]}
    loft(rows.map((_,j)=>Array.from({length:m},(_,i)=>place(j,i))),cloth(o.cloth),{smooth:true})
    if(o.clothTrim)loft([.16,0].map(t=>Array.from({length:m},(_,i)=>mix(place(4,i,.005),place(3,i,.005),t))),cloth(o.clothTrim),{smooth:true}),tube(Array.from({length:m/2+1},(_,i)=>mix(place(4,i*2%m,.007),place(3,i*2%m,.007),.3)),Array(m/2+1).fill(.004),cloth(o.clothTrim),{n:4,steps:1})
  }
  if(!o.noSaddle){
    tube([[-.31,1.575,0],[-.25,1.535,0],[-.05,1.478,0],[.1,1.495,0],[.18,1.535,0],[.21,1.535,0]],[[.11,.02],[.155,.035],[.145,.03],[.11,.032],[.06,.022],[.035,.012]],hide,{n:16,steps:4})
    sided(s=>{tube([[-.03,1.47,.12*s],[.03,1.35,.285*s],[.05,1.13,.335*s]],[[.12,.01],[.145,.01],[.115,.008]],hide,{n:10,steps:4,across:[1,0,0]})
      if(o.high!==false&&!o.horseArmour&&o.cloth)tube([[.26,1.5,.12*s],[.32,1.39,.25*s],[.35,1.24,.3*s]],[[.05,.04],[.055,.045],[.035,.03]],o.holster?[o.holster,'fur']:black,{n:12,steps:3})})
    if(o.high!==false&&!o.horseArmour){turned([[-.2,0],[-.2,.055],[-.192,.064],[.192,.064],[.2,.055],[.2,0]],cloth(o.valise||o.cloth||o.coat),{centre:[-.43,1.545,0],turn:[0,Math.PI/2,0],n:18});if(o.clothTrim)sided(s=>ring([-.43,1.545,.2*s],.05,.005,cloth(o.clothTrim),[],18));for(const z of [-.1,0,.1])ring([-.43,1.545,z],.0655,.004,hide,[],16)}
  }
  // A rope around the neck is all that a Numidian needs
  if(o.noBridle){tube(Array.from({length:17},(_,i)=>{const a=i/16*Math.PI*2;return [.76-.09*Math.sin(a)*1.05,1.52+.235*Math.sin(a),.135*Math.cos(a)]}),Array(17).fill(.009),['#a08a5a','cloth'],{n:6,steps:2});return}
  // Girth, bridle and reins, breast strap
  const rein=o.rein||hide,strap=(places,r=.0085)=>tube(places,places.map(()=>[r,.0025]),rein,{n:5,steps:3})
  tube(Array.from({length:9},(_,i)=>{const a=i/8*4.4+Math.PI/2+.94;return [.17,1.13+.342*Math.sin(a),.31*Math.cos(a)]}),Array(9).fill([.022,.004]),rein,{n:6,steps:3,across:[1,0,0]})
  if(o.horseArmour){loft([oval(-.05,1.545,0,.76,.17,48),oval(-.045,1.46,0,.92,.3,48),oval(-.04,1.32,0,.985,.37,48),oval(-.035,1.12,0,1.0,.39,48),oval(-.04,.85,0,.97,.4,48)],o.horseArmour,{smooth:true});tube([[.48,1.24,0],[.72,1.48,0],[.91,1.76,0],[1.0,1.93,0]],[[.2,.3],[.145,.225],[.1,.15],[.08,.112]],o.horseArmour,{n:24,steps:5});tube([[.985,2.0,0],[1.05,1.96,0],[1.13,1.87,0],[1.22,1.75,0],[1.29,1.66,0]],[[.07,.08],[.088,.112],[.085,.12],[.06,.086],[.052,.066]],o.horseArmour,{n:18,steps:4});sided(s=>{ring([1.095,1.935,.087*s],.024,.006,bronze,[0,.25*s,0],18);ball([1.1,1.935,.083*s],[.013,.014,.01],['#100b08','metal'],{n:9})})
    const p=oval(-.04,.85,0,.975,.405,48);p.forEach((q,i)=>bar(q,p[(i+1)%48],.011,hide,.011,5))}
  sided(s=>{
    tube([[1.315,1.615,.052*s],[1.08,1.53,.12*s],[.72,1.6,.1*s],[.29,1.715,-.1+.014*s]],[.005,.005,.005,.005],rein,{n:5,steps:5});tube([[1.312,1.625,.053*s],[1.2,1.775,.08*s],[1.06,1.9,.092*s],[.985,2.0,.057*s]],Array(4).fill([.008,.003]),rein,{n:5,steps:4});ring([1.316,1.617,.053*s],.016,.0032,brass,[0,.1,0],14);ball([1.035,1.985,.076*s],.011,brass,{n:8});bar([1.316,1.625,.056*s],[1.3,1.555,.056*s],.0035,steel,.0035,5)
    if(!o.horseArmour)strap([[1.0,1.99,.072*s],[1.04,1.9,.093*s],[1.02,1.86,.06*s],[1.03,1.845,0]],.006)
  })
  strap([[1.2,1.69,0],[1.212,1.735,.067],[1.262,1.795,.044],[1.272,1.806,0],[1.262,1.795,-.044],[1.212,1.735,-.067],[1.2,1.69,0]],.007);tube([[1.01,1.985,-.08],[1.075,2.01,0],[1.01,1.985,.08]],[.0065,.0065,.0065],rein,{n:5,steps:4})
  if(!o.horseArmour){const run=[[.24,1.33],[.36,1.29],[.48,1.25],[.6,1.215],[.7,1.19],[.78,1.175],[.84,1.165]].map(([x,y])=>[x,y,side(x,y)+.004]);tube([...run.map(([x,y,z])=>[x,y,-z]),[.884,1.16,0],...run.reverse()],Array(15).fill([.014,.004]),rein,{n:6,steps:2,across:[0,1,0]})}ball([.89,1.16,0],[.006,.02,.02],brass,{n:12})
}
