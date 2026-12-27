import * as T from 'three'
import {knock,wake} from './sound.js'
import {say} from '../labs/bench.js'
import {brass,dark,drum,ease,gone,iron,oak,pale,place,steel,upright} from './tools.js'
export const motion=['Print a sheet','Einen Bogen drucken'],look=[33,17,1.02]
const lead=['#7d8286','metal'],skin=['#dccba4','leather'],sheet=['#ede4cd','shade'],ink=['#2a241f','shade'],LAST=9
// One sheet takes nine seconds: close the frames, slide in, pull the bar, slide out, open.
const time=t=>t%LAST,hold=(t,a,b,c,d)=>ease(time(t),a,b)-ease(time(t),c,d)
const slide=t=>-.8+.8*hold(t,2.2,3.1,4.9,5.8),pull=t=>hold(t,3.2,3.8,4.1,4.7),down=t=>pull(t)*.05,lid=t=>2-1.995*hold(t,1.5,2.2,5.9,6.6),leaf=t=>2.7-2.695*hold(t,.8,1.5,6.6,7.3)
const hinge=t=>[slide(t)-.33,.826,0]
export function draw(k,s){
  // Cheeks, cap, head and winter, all of heavy oak
  for(const s of [-1,1]){
    const z=s*.5
    k.pad([0,1.04,z],[.2,1.96,.15],oak,[],.012);k.pad([-.02,.06,z],[1,.12,.19],oak,[],.015)
    for(const x of [-1,1])k.bar([x*.43,.1,z],[x*.08,.62,z],.042,oak,.042,4)
    for(const y of [.6,1.24,1.62])for(const x of [-.05,.05])k.turned(drum(.075,.1,.018),pale,{centre:[x,y,s*.5-(s<0?.18:0)],turn:[0,-Math.PI/2,0],n:10})
  }
  k.pad([0,2.05,0],[.32,.15,1.36],oak,[],.02);k.pad([0,2.14,0],[.38,.04,1.44],dark,[],.012);k.pad([0,1.64,0],[.24,.28,.88],oak,[],.012);k.pad([0,.58,0],[.24,.2,.88],oak,[],.012)
  k.box([0,1.24,0],[.2,.07,.86],oak);k.pad([0,.14,0],[.12,.1,.9],oak,[],.01)
  // The hose keeps the platen from turning with the screw.
  k.moves(t=>place(0,-down(t),0),()=>{
    k.box([0,1.09,0],[.17,.34,.17],pale);for(const y of [.96,1.2])k.box([0,y,0],[.182,.022,.182],iron)
    k.pad([0,.87,0],[.42,.085,.56],dark,[],.01);k.box([0,.918,0],[.2,.016,.2],iron)
    for(const x of [-1,1])for(const z of [-1,1])k.bar([x*.08,.98,z*.08],[x*.18,.915,z*.25],.006,steel,.006,6)
  })
  k.moves(t=>place(0,-down(t),0,[0,pull(t)*1.25,0]),()=>{
    upright(k,[[1.24,.05],...Array.from({length:14},(_,i)=>[1.27+i*.018,i%2?.062:.048]),[1.53,.05]],steel,[0,0,0],24)
    upright(k,drum(1.29,1.41,.085),iron);k.at([0,1.35,0],[0,-.6,0],()=>k.turned([[.05,.02],[.2,.018],[.4,.02],[.42,.034],[.6,.04],[.76,.032],[.79,.02],[.8,0]],pale,{n:16}))
  })
  // The bed with its rails
  for(const z of [-.17,.17]){k.box([-.28,.715,z],[1.9,.045,.05],oak);k.box([-.28,.741,z],[1.88,.008,.018],steel)}
  for(const x of [-1.2,.64])k.box([x,.715,0],[.05,.05,.42],oak)
  for(const z of [-.17,.17])k.bar([-1.12,.69,z],[-1.2,0,z*1.3],.032,oak,.036,4)
  k.box([-1.16,.25,0],[.035,.05,.42],oak)
  k.moves(t=>place(slide(t),0,0),()=>{
    k.pad([0,.765,0],[.66,.035,.54],oak,[],.008);k.box([0,.79,0],[.5,.02,.42],['#a7a59c','iron'])
    for(const s of [-1,1]){k.box([s*.245,.803,0],[.03,.05,.46],dark);k.box([0,.803,s*.215],[.46,.05,.03],dark)}
    k.box([0,.802,0],[.42,.03,.38],['#6d5236','wood'])
    // Two columns of type, line by line
    for(const z of [-.09,.09])for(let i=0;i<21;i++)k.box([-.155+i*.0155,.815,z],[.011,.03,.145],lead)
  })
  k.moves(t=>place(...hinge(t),[0,0,lid(t)]),()=>{
    for(const z of [-.25,.25])k.box([.31,.008,z],[.62,.022,.028],pale);for(const x of [.014,.606])k.box([x,.008,0],[.028,.022,.5],pale)
    k.box([.31,.012,0],[.58,.004,.49],skin);k.box([.33,.0085,0],[.46,.003,.42],sheet)
    for(const z of [-.2,.2])k.box([0,0,z],[.05,.012,.05],iron)
  })
  k.moves(t=>{const [x,y]=hinge(t),a=lid(t);return place(x+Math.cos(a)*.62,y+Math.sin(a)*.62,0,[0,0,a-leaf(t)])},()=>{
    for(const z of [-.24,.24])k.box([-.3,-.008,z],[.6,.014,.016],iron);for(const x of [-.592,-.008])k.box([x,-.008,0],[.016,.014,.48],iron)
    // Paper covers all but the two columns, so that the margins stay clean.
    for(const [z,w] of [[-.205,.06],[0,.025],[.205,.06]])k.box([-.3,-.008,z],[.58,.003,w],skin);for(const x of [-.51,-.07])k.box([x,-.008,0],[.15,.003,.47],skin)
  })
  // What has been printed is seen until the next sheet is laid on.
  k.moves(t=>{const at=time(t);if(s.text||at>.5&&at<4.2)return gone();const [x,y]=hinge(t);return place(x,y,0,[0,0,lid(t)])},()=>{
    for(const z of [-.09,.09])for(let i=0;i<21;i++)k.box([.175+i*.0155,.0055,z],[.0075,.003,i%7===6?.1:.14],ink)
  })
  // Two balls of leather to spread the ink, and paper
  k.at([.86,0,-.02],[],()=>{
    k.pad([0,.6,0],[.42,.035,.7],oak,[],.008);for(const x of [-.17,.17])for(const z of [-.3,.3])k.bar([x,.6,z],[x*1.1,0,z*1.06],.022,oak,.026,4)
    k.box([0,.2,0],[.36,.02,.62],oak)
    k.box([-.02,.625,.2],[.24,.016,.22],['#8c8a83','iron']);k.box([-.02,.634,.2],[.18,.004,.16],['#16120f','enamel'])
    for(const [x,z,r] of [[.06,.04,1.1],[-.08,-.02,.6]])k.at([x,.69,z],[0,r,.35],()=>{k.ball([0,0,0],[.055,.07,.07],['#2b1d14','leather'],{n:18});k.turned([[.04,.045],[.07,.022],[.12,.016],[.2,.022],[.22,.012],[.225,0]],pale,{n:14})})
    k.pad([0,.655,-.24],[.3,.07,.19],sheet,[],.004)
    for(let i=0;i<4;i++)k.box([.02*Math.sin(i*2),.216+i*.012,.02*Math.cos(i*3)],[.3,.01,.42],i%2?sheet:['#dcd1b6','shade'],[0,.05*Math.sin(i*5),0])
  })
}
/** Sets a line of type and prints it as often as one likes. */
export function use(b,m){
  let text='MAPHISTORY',going=false,sheets=0,heard=0
  m.s.text=true
  // The face of the page is seen from the side of the type: its right is towards -z, its top away from the hinge.
  const lay=new T.Matrix4().makeBasis(new T.Vector3(0,0,-1),new T.Vector3(1,0,0),new T.Vector3(0,-1,0)),page=m.sheet(.4,.43,1200),type=m.sheet(.36,.33,900,{side:T.BackSide,metalness:.5,roughness:.5})
  page.mesh.matrixAutoUpdate=type.mesh.matrixAutoUpdate=false
  const set=(s,ground,ink)=>{
    const {c,w,h}=s;c.fillStyle=ground;c.fillRect(0,0,w,h);if(!ink)return s.changed()
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
    const words=text.trim().split(/\s+/),lines=[];for(const word of words)lines.length&&(lines.at(-1)+' '+word).length<=12?lines.push(lines.pop()+' '+word):lines.push(word)
    let size=h*.17;const font=()=>{c.font=`700 ${size}px Georgia,"Times New Roman",serif`};font()
    while(size>12&&(lines.some(l=>c.measureText(l).width>w*.86)||lines.length*size*1.15>h*.5)){size*=.95;font()}
    const top=h*.3-(lines.length-1)*size*.575;lines.forEach((l,i)=>c.fillText(l,w/2,top+i*size*1.15))
    // Two columns of small lines below, as on a page of his Bible
    for(const x of [.09,.53])for(let i=0;i<13;i++)c.fillRect(w*x,h*(.6+i*.027),w*(i%5===4?.27:.38),h*.0085)
    s.changed()
  }
  const fresh=()=>{set(type,'#7f8488','#23262a');if(!going)set(page,'#ede4cd',sheets?'#2a241f':'')}
  const lie=()=>{
    const t=m.clock,[x,y]=hinge(t);page.mesh.matrix.copy(place(x,y,0,[0,0,lid(t)])).multiply(new T.Matrix4().makeTranslation(.33,.0062,0)).multiply(lay)
    type.mesh.matrix.copy(place(slide(t),0,0)).multiply(new T.Matrix4().makeTranslation(0,.8325,0)).multiply(lay)
  }
  const done=b.reading(say('Sheets printed','Gedruckte Bogen')),told=[
    [0,say('The type is inked with two leather balls, and a damp sheet lies on the frame.','Die Lettern werden mit zwei Lederballen eingefärbt, und ein feuchter Bogen liegt im Rahmen.')],
    [2.1,say('The bed with the type slides under the press.','Das Bett mit den Lettern gleitet unter die Presse.')],
    [3.1,say('A pull at the bar turns the screw, and the plate presses the paper onto the type.','Ein Zug am Bengel dreht die Spindel, und die Platte drückt das Papier auf die Lettern.')],
    [4.8,say('The bed slides out again.','Das Bett gleitet wieder heraus.')],
    [6.6,say('The type stands mirrored, the print reads the right way round. The same page can be printed again and again.','Die Lettern stehen spiegelverkehrt, der Druck ist richtig herum. Dieselbe Seite lässt sich immer wieder drucken.')]]
  const print=()=>{if(going)return;wake();going=true;heard=0;set(page,'#ede4cd','');m.at(0);key.disabled=true}
  m.field(say('Set your own line','Eigene Zeile setzen'),{value:text,max:36},v=>{text=v;fresh()},print)
  const key=b.button(say('Print','Drucken'),print);key.classList.add('main')
  m.spot([.54,1.35,.37],.22,print,{active:()=>!going})
  m.at(0);fresh();lie();done('0');b.tell(say('Type a line, then pull the bar.','Schreibe eine Zeile, dann zieh am Bengel.'))
  const sounds=[[1.4,{f:500,long:.12}],[2.1,{f:900,long:.1}],[2.9,{f:260,long:.18,loud:.9}],[3.7,{f:180,long:.3,loud:1}],[5.7,{f:260,long:.18}],[6.7,{f:900,long:.1}]]
  return past=>{
    if(!going)return
    const t=m.clock+past*1.25
    while(heard<sounds.length&&t>sounds[heard][0])knock(sounds[heard++][1])
    if(t>=4&&m.clock<4)set(page,'#ede4cd','#2a241f')
    b.tell(told.findLast(([at])=>t>=at)[1])
    if(t>=8.9){m.at(0);going=false;done(String(++sheets));key.disabled=false}else m.at(t)
    lie()
  }
}
