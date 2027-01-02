import {drum,upright} from '../../inventions/tools.js'
import {bone,bowl,ebony,gutString,hole,maple,outline,peg,rose,silver,slab,spread,spruce,walnut,wireString} from './parts.js'

// Instruments with a neck. They lie along x with the front towards the visitor, the head on the left, tilted on a stand. x of the nut and the bridge give the place of each fret.
const tilt=1.02,lay=(m,y,draw,a=tilt)=>m.at([0,y,0],[a,0,0],draw)
const stand=(k,xs,y,z=.1)=>{for(const x of xs){k.box([x,y*.5,-z],[.045,y,.04],walnut,[-.28,0,0]);k.pad([x,.02,0],[.06,.04,.46],walnut,[],.015);k.box([x,y*.32,z*1.1],[.045,y*.62,.03],walnut,[.12,0,0])}}
const fretAt=(a,b,n)=>a+(b-a)*(1-2**(-n/12))

export const oud={felt:'#274e4a',look:[8,16,1],
  draw(k,m){
    const nut=-.62,bridge=.72,half=[[-.16,.05],[.0,.16],[.2,.3],[.45,.4],[.7,.395],[.86,.3],[.96,.12],[.975,.01]]
    stand(k,[-.34,.55],.42,.16)
    lay(m,.5,()=>{
      bowl(k,half,1.05,maple);for(let i=1;i<9;i++){const a=i*Math.PI/9;k.tube([[-.13,0],[.05,0],[.25,0],[.45,0],[.7,0],[.86,0],[.96,0]].map(([x],j)=>{const w=[.055,.2,.33,.402,.397,.302,.125][j];return [x,-w*1.055*Math.sin(a),w*1.005*Math.cos(a)]}),.0035,bone,{n:6})}
      slab(k,outline(half),0,.016,spruce);slab(k,outline(half.map(([x,w])=>[x,w*1.012]),5),-.004,.004,ebony)
      rose(k,[.36,.018,0],.115,walnut);for(const s of [-1,1])rose(k,[.56,.018,s*.19],.05,walnut)
      k.loft([[-.14,.052,.07],[-.4,.05,.055],[nut-.03,.047,.045]].map(([x,w,d])=>[[x,0,-w],[x,0,w],[x,-d*.7,w*.8],[x,-d,0],[x,-d*.7,-w*.8]]),walnut)
      slab(k,[[nut-.02,-.047],[nut-.02,.047],[.04,.056],[.1,0],[.04,-.056]],.012,.022,ebony);k.box([nut-.005,.022,0],[.016,.026,.1],bone)
      // The pegbox is bent far back.
      k.at([nut-.02,-.02,0],[0,0,1.25],()=>{k.loft([[0,.045],[-.25,.034],[-.5,.024]].map(([x,w])=>[[x,-.02,-w],[x,-.02,w],[x,.03,w],[x,.03,-w]]),walnut);for(let i=0;i<11;i++){const x=-.05-i*.04,s=i%2?1:-1;peg(k,[x,.005,0],[x,.005,s*.13])}k.ball([-.52,.005,0],[.04,.04,.03],walnut)})
      k.box([bridge,.026,0],[.035,.022,.34],walnut)
      const z=spread(6,.038,-.038),Z=spread(6,.12,-.12)
      m.neck(z.map((a,i)=>[[nut,.037,a],[bridge-.01,.036,Z[i]]]),{r:[.0038,.0035,.003,.0027,.0024,.002],look:z.map((_,i)=>i<3?['#c0914d','metal']:gutString),pairs:.011,hit:.03})
      slab(k,[[.5,-.07],[.7,-.06],[.7,.06],[.5,.07]],.0165,.0175,['#5b3320','enamel'])
    })
  }}

export const lute={felt:'#5a3030',look:[6,16,1],
  draw(k,m){
    const nut=-.66,bridge=.66,half=[[-.13,.045],[.02,.12],[.22,.225],[.45,.3],[.66,.305],[.82,.23],[.92,.09],[.935,.01]]
    stand(k,[-.34,.5],.42,.15)
    lay(m,.48,()=>{
      bowl(k,half,1,['#b9803f','lacquer'],22);for(let i=1;i<11;i++){const a=i*Math.PI/11;k.tube([-.1,.05,.22,.45,.66,.82,.91].map((x,j)=>{const w=[.055,.137,.227,.302,.307,.232,.1][j];return [x,-w*1.004*Math.sin(a),w*1.004*Math.cos(a)]}),.003,ebony,{n:6})}
      slab(k,outline(half),0,.014,['#b07a38','wood']);rose(k,[.3,.016,0],.1,['#8f5c28','wood']);for(const r of [.03,.055,.08])k.ring([.3,.02,0],r,.0035,walnut,[Math.PI/2,0,0],8)
      k.loft([[-.1,.055,.06],[-.4,.05,.05],[nut-.03,.046,.042]].map(([x,w,d])=>[[x,0,-w],[x,0,w],[x,-d*.7,w*.8],[x,-d,0],[x,-d*.7,-w*.8]]),walnut)
      slab(k,[[nut-.02,-.046],[nut-.02,.046],[.0,.056],[.0,-.056]],.01,.02,ebony);k.box([nut-.005,.02,0],[.014,.026,.096],bone)
      for(let f=1;f<=8;f++){const x=fretAt(nut,bridge,f),w=.047+.009*(x-nut)/.66;k.ring([x-.004,0,0],.001,.0001,hole);k.box([x-.004,.022,0],[.0055,.006,w*2],gutString);for(const s of [-1,1])k.box([x-.004,-.006,s*w],[.0055,.05,.005],gutString)}
      k.box([fretAt(nut,bridge,9)-.004,.017,0],[.006,.006,.11],walnut)
      k.at([nut-.02,-.016,0],[0,0,1.45],()=>{k.loft([[0,.046],[-.22,.036],[-.42,.028]].map(([x,w])=>[[x,-.018,-w],[x,-.018,w],[x,.026,w],[x,.026,-w]]),walnut);for(let i=0;i<11;i++){const x=-.04-i*.034,s=i%2?1:-1;peg(k,[x,.005,0],[x,.005,s*.12])}})
      k.loft([[.63,.02,.14],[.68,.02,.14]].map(([x,h,w])=>[[x,.012,-w],[x,.012,w],[x,.012+h,w*.8],[x,.012+h,-w*.8]]),walnut)
      const z=spread(6,.037,-.037),Z=spread(6,.1,-.1);m.neck(z.map((a,i)=>[[nut,.034,a],[bridge-.02,.033,Z[i]]]),{r:[.0036,.0032,.0028,.0024,.002,.0017],pairs:.01,hit:.028})
    })
  }}

export const sitar={felt:'#6d4a1f',look:[6,14,1.1],
  draw(k,m){
    const nut=-.84,bridge=.72,teak=['#4a2410','lacquer'],y0=.055
    stand(k,[-.5],.46,.13);k.pad([.68,.07,-.06],[.34,.14,.4],walnut,[],.03);k.ring([.69,.185,-.09],.17,.045,['#8c2f2a','cloth'],[Math.PI/2,0,0],28)
    lay(m,.5,()=>{
      k.ball([.7,0,0],[.27,.31,.25],['#7a3a16','lacquer'],{n:40,from:Math.PI/2});const face=Array.from({length:40},(_,i)=>{const a=i/40*Math.PI*2;return [.7+.255*Math.cos(a),.235*Math.sin(a)]});slab(k,face,-.01,.02,teak);for(const s of [.96,.8])k.ring([.7,.022,0],.24*s,.004,bone,[Math.PI/2,0,0],48)
      for(let i=0;i<9;i++){const a=Math.PI*.62+i*Math.PI*.095;k.ball([.7+.262*Math.cos(a),-.02,.245*Math.sin(a)],[.03,.05,.02],teak,{n:10})}
      k.loft([[.5,.058,.07],[.3,.055,.062],[nut-.2,.05,.052]].map(([x,w,d])=>[[x,y0-.03,-w],[x,y0-.03,w],[x,-d*.5,w],[x,-d,w*.4],[x,-d,-w*.4],[x,-d*.5,-w]]),teak)
      for(const s of [-1,1])k.box([-.27,y0-.027,s*.053],[1.54,.01,.007],bone)
      // Frets that arch high above the neck, so that a finger can pull the string aside
      for(let f=1;f<=21;f++){const x=fretAt(nut,bridge,f);if([1,3,6,8,13,15,18,20].includes(f)&&f>12)continue;k.tube([[x,y0-.03,-.052],[x,y0+.008,-.035],[x,y0+.014,0],[x,y0+.008,.035],[x,y0-.03,.052]],.0045,silver,{n:8})}
      k.box([nut,y0+.005,0],[.014,.05,.09],bone);k.box([.72,.04,0],[.07,.04,.13],bone);k.box([.8,.02,0],[.1,.015,.08],ebony)
      const z=[-.006,.012,.03];m.neck(z.map(a=>[[nut,y0+.026,a],[bridge,.064,a*1.15]]),{r:[.003,.0026,.002],look:[['#c0914d','metal'],wireString,wireString],hit:.03,wide:.02})
      // Drone strings beside them and the thirteen that only answer, below the frets
      for(let i=0;i<4;i++)k.bar([nut+(i>1?.5:0),y0+.024,-.02-.009*i],[bridge,.063,-.026-.01*i],.0014,wireString,.0014,6);for(let i=0;i<13;i++)k.bar([-.62+i*.055,y0-.024,.03-i*.005],[.69,.046,.04-i*.0066],.0011,wireString,.0011,5)
      for(let i=0;i<7;i++){const x=i<5?nut-.05-i*.033:-.42+(i-5)*.2,s=i<5&&i%2?-1:1;k.bar([x,.01,s*.04],[x,i<5&&!(i%2)&&i<4?.01:.01,s*.14],.011,teak,.014,10);k.ball([x,.01,s*.15],[.024,.024,.016],bone,{n:12})}
      for(let i=0;i<13;i++){const x=-.62+i*.055;k.bar([x,-.005,-.045],[x,-.005,-.1],.005,teak,.007,8);k.ball([x,-.005,-.104],.009,bone,{n:8})}
      k.ball([nut-.2,.012,0],[.05,.04,.05],teak);k.at([nut+.02,-.15,0],[],()=>{k.ball([0,0,0],[.14,.11,.14],['#7a3a16','lacquer'],{n:28});k.turned(drum(-.02,.05,.045),bone,{turn:[0,0,Math.PI/2],centre:[0,.1,0],n:20})})
    },.86)
  }}

export const guitar={felt:'#33404e',look:[4,16,1],
  draw(k,m){
    const nut=-.78,bridge=.52,top=.034,body=['#c5822a','lacquer'],neck=['#a8702f','lacquer']
    stand(k,[-.42,.42],.36,.13)
    const edge=[[.16,.1],[.06,.2],[.07,.27],[.18,.3],[.32,.262],[.44,.25],[.58,.3],[.72,.32],[.84,.25],[.875,.1],[.875,-.06],[.84,-.22],[.72,-.3],[.58,-.285],[.44,-.24],[.34,-.235],[.24,-.262],[.14,-.258],[.1,-.2],[.15,-.13],[.2,-.06]]
    lay(m,.42,()=>{
      slab(k,smooth(edge),-.045,top-.004,body);slab(k,smooth(edge).map(([x,z])=>[.48+(x-.48)*.975,z*.97]),-.052,top,body)
      slab(k,smooth([[.2,.06],[.18,.2],[.3,.215],[.46,.2],[.6,.235],[.7,.18],[.6,.09],[.52,.07],[.5,-.06],[.46,-.16],[.3,-.16],[.22,-.06]]),top,top+.006,black)
      k.loft([[.26,.046,.03],[-.2,.042,.034],[nut,.036,.03]].map(([x,w,d])=>[[x,top+.006,-w],[x,top+.006,w],[x,top-d*.5,w*.95],[x,top-d-.008,w*.4],[x,top-d-.008,-w*.4],[x,top-d*.5,-w*.95]]),neck)
      slab(k,[[nut,-.036],[nut,.036],[.27,.047],[.27,-.047]],top+.006,top+.013,['#7a4a22','wood'])
      for(let f=1;f<=21;f++){const x=fretAt(nut,bridge,f);k.box([x,top+.0155,0],[.005,.006,.076+.018*(x-nut)],silver)}
      for(const f of [3,5,7,9,12,15,17,19,21]){const x=(fretAt(nut,bridge,f)+fretAt(nut,bridge,f-1))/2;for(const z of f===12?[-.022,.022]:[0])upright(k,drum(0,.0015,.008),ebony,[x,top+.013,z],14)}
      k.box([nut-.004,top+.014,0],[.01,.014,.074],bone)
      // The head with all pegs on one side
      slab(k,smooth([[nut+.02,-.036],[nut-.02,-.045],[nut-.1,-.06],[nut-.24,-.075],[nut-.33,-.07],[nut-.35,-.02],[nut-.3,.03],[nut-.2,.04],[nut-.08,.042],[nut+.02,.036]]),top-.022,top-.002,neck)
      for(let i=0;i<6;i++){const x=nut-.06-i*.045,z=.026-i*.012;upright(k,drum(0,.022,.009),silver,[x,top-.002,z],14);k.bar([x,top-.014,-.06],[x,top-.014,-.105],.004,silver,.004,8);k.pad([x,top-.014,-.115],[.026,.01,.026],silver,[],.005);k.bar([nut-.008,top+.018,.029-i*.0116],[x,top+.01,z],.0014,wireString,.0014,5)}
      const z=spread(6,.029,-.029),Z=spread(6,.05,-.05)
      for(const [x,a] of [[.4,.16],[.26,0]]){k.pad([x,top+.012,0],[.032,.016,.13],x<.3?silver:black,[0,a,0],.007);for(const q of Z)if(x>.3)upright(k,drum(0,.003,.0055),silver,[x+q*.16,top+.02,q],10)}
      k.pad([bridge+.03,top+.008,0],[.1,.014,.15],silver,[],.005);for(const q of Z)k.pad([bridge+.012,top+.02,q],[.045,.012,.014],silver,[],.004)
      slab(k,smooth([[.56,-.17],[.74,-.13],[.76,-.16],[.74,-.19],[.58,-.215]],3),top,top+.005,silver);for(const x of [.62,.7])upright(k,[[0,.018],[.024,.016],[.026,.013],[.026,0]],silver,[x,top+.005,-.17-.0*x],20)
      for(const x of [.22])k.ball([x,top+.01,-.2],.006,silver)
      m.neck(z.map((a,i)=>[[nut,top+.021,a],[bridge,top+.03,Z[i]]]),{r:[.0032,.0027,.0023,.0018,.0015,.0013],look:wireString,hit:.03,wide:.016})
      k.tube([[.85,.0,.27],[.98,-.02,.34],[1.0,-.12,.42],[.9,-.22,.44]],.009,black,{n:8})
    })
    // A small valve amplifier behind it
    k.at([.62,0,-.5],[0,-.12,0],()=>{k.pad([0,.3,0],[.62,.56,.26],['#b08a4c','leather'],[],.03);k.pad([0,.26,.13],[.54,.38,.01],['#5d4a33','cloth'],[],.004);k.box([0,.52,.132],[.54,.06,.012],silver);for(let i=0;i<5;i++)k.turned(drum(0,.02,.013),ebony,{centre:[-.2+i*.07,.52,.138],turn:[0,-Math.PI/2,0],n:12});k.ball([.22,.52,.142],.01,['#ff5a34','glass'],{n:10});k.pad([0,.6,0],[.2,.02,.03],ebony,[],.01);for(const x of [-.24,.24])k.box([x,.01,0],[.05,.02,.2],ebony)})
  }}
const black=['#1a1a1c','lacquer']
/** An outline through the given points, rounded and closed. */
function smooth(p,n=6){const out=[];for(let i=0;i<p.length;i++){const [a,b,c,d]=[-1,0,1,2].map(j=>p[(i+j+p.length)%p.length]);for(let s=0;s<n;s++){const f=s/n;out.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f**3)))}}return out}
