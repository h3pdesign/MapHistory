import {num,say} from '../labs/bench.js'
import {brass,dark,gone,iron,oak,place,steel} from '../inventions/tools.js'
import {drum,rad,turnBy,upright} from './parts.js'
export const look=[-28,14,1.15]
// About eight times as large as the real one.
const Y=1.02,tilt=-27*rad,vellum=['#6b5a3a','leather'],card=['#8c7a55','leather'],ray=['#ffd45e','gem'],mirror=['#e8e4da','chrome']
const M=.72,F=-.46,EYE=.26
export function draw(k,s){
  Object.assign(s,{turn:0,open:0,focus:0})
  k.pad([0,.045,0],[1.5,.09,.78],oak,[],.03);k.pad([0,.11,0],[.62,.05,.5],dark,[],.02)
  // The ball sits in a cup of two springs, so that the tube can be turned to all sides.
  upright(k,[[.13,0],[.13,.17],[.17,.17],[.22,.07],[.38,.055],[.42,.12],[.46,.15],[.46,0]],dark,[.05,0,0],32)
  for(const e of [-1,1])k.tube([[.05,.42,e*.1],[.05,.5,e*.2],[.05,.64,e*.235],[.05,.74,e*.19]],[[.03,.012],[.05,.012],[.05,.012],[.035,.01]],iron,{n:10})
  k.ball([.05,.6,0],.205,oak,{n:30})
  const stand=()=>place(.05,.6,0,[0,s.turn,0]).multiply(place(-.05,Y-.6,0,[0,0,tilt]))
  k.moves(stand,()=>{
    k.box([.05,-.2,0],[.34,.05,.16],dark);for(const x of [-.06,.17])k.ring([x,0,0],.196,.012,iron,[0,Math.PI/2,0],40)
    // Behind the mirror a screw moves it for focussing.
    k.turned([[.8,0],[.8,.2],[.83,.2],[.84,.17],[.86,.04],[.93,.035]],brass,{n:40});for(let i=0;i<3;i++)k.bar([.8,Math.cos(i*2.094)*.215,Math.sin(i*2.094)*.215],[.7,Math.cos(i*2.094)*.215,Math.sin(i*2.094)*.215],.009,iron,.009,8)
    k.turned([[M,0],[M+.006,.1],[M+.022,.165],[M+.05,.165],[M+.05,0]],mirror,{n:44})
    k.bar([F,-.19,0],[F,0,0],.008,iron,.008,8);k.at([F,0,0],[0,0,-Math.PI/4],()=>{k.turned(drum(-.006,.02,.062),brass,{n:28,turn:[0,0,-Math.PI/2]});k.turned(drum(.02,.025,.058),mirror,{n:28,turn:[0,0,Math.PI/2]})})
    // The eye looks in from the side.
    upright(k,[[.17,.028],[.17,.055],[.185,.055],[.19,.036],[EYE,.036],[EYE+.01,.045],[EYE+.03,.045],[EYE+.03,.018],[.19,.02]],brass,[F,0,0],24);k.box([-.18,.21,0],[.3,.012,.02],brass);for(const x of [-.3,-.06])k.box([x,.232,0],[.008,.045,.03],brass)
  })
  k.moves(()=>place(.05,.6,0,[0,s.turn,0]).multiply(place(-.05,Y-.6,0,[0,0,tilt])).multiply(place(.93+s.focus*.03,0,0,[s.focus*5,0,0])),()=>{k.turned([[0,0],[0,.06],[.035,.06],[.035,0]],brass,{n:12});k.box([.02,0,0],[.02,.15,.03],brass)})
  const tube=half=>{
    const shell=(from,to,r,look)=>{if(!half)return k.turned([[from,r-.012],[from,r],[to,r],[to,r-.012],[from,r-.012]],look,{n:44});for(let i=0;i<22;i++){const a=(i+.5)/22*Math.PI+Math.PI*.5;k.at([(from+to)/2,-Math.sin(a)*(r-.006),Math.cos(a)*(r-.006)],[a,0,0],()=>k.box([0,0,0],[to-from,r*Math.PI/22*1.05,.012],look))}}
    shell(-.74,.12,.176,card);shell(.02,.8,.193,vellum);if(!half)for(const [x,r] of [[-.74,.181],[.02,.199],[.79,.2]])k.turned([[x,r-.02],[x,r],[x+.02,r],[x+.02,r-.02]],brass,{n:44})
  }
  k.moves(()=>s.open?gone():stand(),()=>tube(false));k.moves(()=>s.open?stand():gone(),()=>tube(true))
  // Light: in, back from the hollow mirror, and out at the side by the small flat one
  k.moves(()=>s.open?stand():gone(),()=>{for(const y of [-.12,.12]){const f=(M-F)/(M-F+EYE),at=y*(1-f);k.bar([-1.05,y,0],[M,y,0],.005,ray,.005,6);k.bar([M,y,0],[F-at,at,0],.005,ray,.005,6);k.bar([F-at,at,0],[F,EYE,0],.005,ray,.005,6)}})
}
/** What a mirror does better than a lens: all colours meet in one place. */
export function use(b,m){
  const {s}=m,BEST=.22
  let what='jupiter',glass='mirror',focus=-.5,turn=0
  const times=b.reading(say('Enlarges','Vergrößert')),edge=b.reading(say('Colours','Farben'));times(say('about 38 times','etwa 38-fach'))
  const eye=m.inset(say('At the eyepiece','Am Okular'),(c,z)=>{
    c.fillStyle='#03060d';c.fillRect(0,0,z,z);c.globalCompositeOperation='lighter'
    const things=what==='jupiter'?[[0,0,34],[-96,4,3],[62,-3,3],[112,6,3],[-58,-5,2.6]]:[[0,0,3.4],[70,-60,1.6],[-84,40,1.8],[-40,-92,1.4]],x=z/2-turn*240,y=z/2
    ;[['255,0,0',-.42],['0,255,0',0],['0,0,255',.42]].forEach(([colour,shift])=>{
      const far=Math.abs(focus-BEST-(glass==='lens'?shift:0))*26+.8
      for(const [dx,dy,r] of things){const out=r+far,g=c.createRadialGradient(x+dx,y+dy,Math.max(0,r-far),x+dx,y+dy,out),power=Math.min(1,(r+1)**2/(r+far*.55)**2*1.1);g.addColorStop(0,`rgba(${colour},${power*.94})`);g.addColorStop(1,`rgba(${colour},0)`);c.fillStyle=g;c.beginPath();c.arc(x+dx,y+dy,out,0,7);c.fill()}
    })
    c.globalCompositeOperation='source-over'
    if(what==='jupiter'){const far=Math.abs(focus-BEST);c.fillStyle=`rgba(120,70,30,${Math.max(0,.34-far*1.1)*(glass==='lens'?.5:1)})`;for(const q of [-11,10])c.fillRect(x-31,y+q-3,62,6)}
    const g=c.createRadialGradient(z/2,z/2,z*.36,z/2,z/2,z*.5);g.addColorStop(0,'#0000');g.addColorStop(1,'#000d');c.fillStyle=g;c.fillRect(0,0,z,z)
  })
  const show=()=>{
    const off=Math.abs(focus-BEST),sharp=off<.06
    edge(glass==='mirror'?say('meet in one place','treffen sich an einem Ort'):say('each has its own focus','jede hat ihren eigenen Brennpunkt'))
    b.tell(glass==='lens'?say('A lens bends blue light more than red. Whatever you do, one colour is always out of focus and leaves a fringe. Newton thought it could not be cured and took a mirror.','Eine Linse bricht blaues Licht stärker als rotes. Was du auch tust, eine Farbe ist immer unscharf und bildet einen Saum. Newton hielt das für unheilbar und nahm einen Spiegel.')
      :sharp?say('Sharp, and without coloured edges. The telescope was only some 15 centimetres long. Newton wrote that it showed more than a tube with lenses of six feet.','Scharf und ohne farbige Ränder. Das Fernrohr war nur etwa 15 Zentimeter lang. Newton schrieb, es zeige mehr als ein sechs Fuß langes Rohr mit Linsen.'):say('Turn the screw behind the mirror until the picture is sharp.','Dreh die Schraube hinter dem Spiegel, bis das Bild scharf ist.'));eye()
  }
  b.choice(say('Telescope','Fernrohr'),[['mirror',say('With a mirror','Mit Spiegel')],['lens',say('With a lens','Mit Linse')]],glass,v=>{glass=v;show()})
  const slider=b.slider(say('Turn the screw','Schraube drehen'),{min:-1,max:1,step:.01,value:focus,show:v=>num(v*2,1)+say(' turns',' Umdrehungen')},v=>{focus=v;s.focus=v;m.at();show()})
  b.slider(say('Turn the tube','Rohr schwenken'),{min:-.4,max:.4,step:.01,value:0,show:v=>num(v*3,1)+'°'},v=>{turn=v;show()})
  const open=b.button(say('Cut the tube open','Rohr aufschneiden'),()=>{s.open=s.open?0:1;open.textContent=s.open?say('Close the tube','Rohr schließen'):say('Cut the tube open','Rohr aufschneiden');m.at()})
  b.button(say('Star or Jupiter','Stern oder Jupiter'),()=>{what=what==='star'?'jupiter':'star';show()})
  m.spot([.98,.52,0],.2,()=>{focus=slider.value=Math.min(1,slider.value+.12);if(focus>=1)focus=slider.value=-1;s.focus=focus;m.at();show()})
  s.focus=focus;m.at();show()
  return past=>{const to=turn*.7;if(Math.abs(to-s.turn)>.001){s.turn+=(to-s.turn)*turnBy(8,past);m.at()}}
}
