import * as T from 'three'
import {drum,upright} from '../../inventions/tools.js'
import {ebony,keyboard,walnut} from './parts.js'

const brass=['#c9a24a','bright'],steel=['#b9bec0','metal'],cabinet=['#7a4322','lacquer'],black=['#1d1e20','enamel'],white=['#f0ede4','enamel']
// The theremin of 1929: a cabinet with two aerials. The right hand near the rod changes the pitch, the left hand above the loop the strength.
const rod=.56,far=.95
export const theremin={felt:'#3a3f52',look:[6,8,1.35],
  draw(k){
    for(const x of [-.34,.34])for(const z of [-.14,.14])k.loft([[0,.016],[.7,.026]].map(([h,w])=>[[x*1.1-w,h,z*1.1-w],[x*1.1+w,h,z*1.1-w],[x+w,h,z+w],[x-w,h,z+w]]),cabinet)
    k.pad([0,.83,0],[.84,.28,.42],cabinet,[],.02);k.box([0,.985,0],[.9,.03,.47],walnut)
    k.at([0,1,.06],[-.5,0,0],()=>k.pad([0,.14,0],[.8,.3,.03],cabinet,[],.012));k.pad([0,.84,.214],[.6,.17,.008],['#5b3019','lacquer'],[],.004);for(const x of [-.18,.18]){k.turned([[0,.03],[.02,.03],[.03,.022],[.03,0]],black,{centre:[x,.84,.218],turn:[0,-Math.PI/2,0],n:20});k.box([x,.85,.25],[.004,.022,.004],white)}
    k.bar([rod,.9,0],[rod,1.72,0],.012,brass,.01,16);k.ball([rod,1.725,0],.016,brass);k.tube([[.42,.88,0],[.5,.88,0],[rod,.9,0]],.014,brass,{n:10})
    k.tube([[-.42,.86,0],[-.52,.86,.0],[-.72,.86,.06],[-.84,.86,.0],[-.82,.86,-.1],[-.7,.86,-.13],[-.54,.86,-.07],[-.42,.86,-.06]],.0115,brass,{n:10,steps:8})
    // The loudspeaker on its stand
    k.at([.92,0,-.5],[0,-.3,0],()=>{k.loft([[1,.26,.34],[1.26,.3,.3],[1.5,0.001,.0]].slice(0,2).map(([y,w])=>[[-w,y,-.04],[w,y,-.04],[w,y,.04],[-w,y,.04]]),cabinet);k.loft([-.04,.04].map(z=>[[-.34,.92,z],[0,.68,z],[.34,.92,z],[.34,1.2,z],[0,1.46,z],[-.34,1.2,z]]),cabinet);k.loft([.042,.05].map(z=>[[-.28,.95,z],[0,.76,z],[.28,.95,z],[.28,1.17,z],[0,1.38,z],[-.28,1.17,z]]),['#a58c62','cloth']);k.bar([0,.04,0],[0,.72,0],.02,walnut,.018,12);k.pad([0,.025,0],[.44,.05,.34],walnut,[],.02)})
  },
  /** The hand: a shining point that follows the finger in the air left of the rod. */
  more({group,m,voice,trash}){
    const hand=new T.Group(),glass=new T.MeshStandardMaterial({color:'#8fd3ff',emissive:'#3aa0ff',emissiveIntensity:.9,transparent:true,opacity:.85,roughness:.2}),ball=new T.Mesh(new T.SphereGeometry(.035,24,16),glass),ring=new T.Mesh(new T.TorusGeometry(.06,.004,8,40),glass)
    hand.add(ball,ring);ball.userData.key=ring.userData.key='';hand.position.set(-.1,1.4,.02);group.add(hand);trash.push(glass,ball.geometry,ring.geometry)
    const low=voice.notes[0],high=voice.notes.at(-1),plane=new T.Plane(new T.Vector3(0,0,1),0),p=new T.Vector3()
    // Nearer to the rod is higher. Half the distance makes an octave, as the capacity grows.
    const where=note=>rod-.05-far*(1-(note-low)/(high-low))**1.25
    return {
      find(ray){if(!ray.ray.intersectPlane(plane,p)||p.y<1.02||p.y>1.85||p.x>rod+.02||p.x<rod-.05-far-.5)return null;const note=low+(high-low)*(1-Math.max(0,Math.min(1,(rod-.05-p.x)/far))**.8);return {note,loud:.25+.75*Math.min(1,(p.y-1.02)/.5),y:p.y}},
      hand(y){hand.position.y=y},
      live(past,heard){const h=[...heard.values()].findLast(q=>q.held);if(h)hand.position.x+=(where(h.note)-hand.position.x)*Math.min(1,past*18);const on=m.clock.going;ring.scale.setScalar(1+.6*on*(1+Math.sin(m.clock.time*18)*.25));glass.emissiveIntensity=.5+1.4*on}
    }
  }}

/** A round knob with a white line. turn 0 points up. */
const knob=(k,x,y,z,r,turn=0,look=black)=>k.at([x,y,z],[0,-turn,0],()=>{upright(k,[[0,r*1.1],[r*.25,r*1.1],[r*.3,r*.85],[r*1.1,r*.78],[r*1.15,r*.7],[r*1.15,0]],look,[0,0,0],24);k.box([0,r*1.16,-r*.45],[r*.14,r*.05,r*.62],white)})
// The Minimoog: 44 keys, and above them the panel in its frame of walnut that folds up
export const minimoog={felt:'#31414a',look:[10,34,1.1],
  draw(k,m){
    const wood=['#8a5530','lacquer'],w=.0655
    k.box([0,.1,.06],[2.02,.14,.86],black);for(const s of [-1,1])k.pad([s*1.03,.15,.03],[.06,.25,.94],wood,[],.012);k.pad([0,.1,.5],[2.1,.16,.04],wood,[],.012);k.box([0,.175,-.3],[2,.02,.18],black)
    keyboard(k,m,{from:41,to:84,x:-.76,y:.215,z:.475,w,long:.42,white:['#f4f1e8','enamel'],black:ebony,thick:.05,turn:.05})
    // Two wheels beside the keys: bend and tremble
    for(const x of [-.91,-.83])k.turned(drum(-.02,.02,.1),['#3a3c3f','rubber'],{centre:[x,.16,.28],n:36});k.box([-.87,.178,.28],[.2,.006,.3],black)
    k.at([0,.2,-.34],[1.02,0,0],()=>{
      k.pad([0,.0,-.34],[2.04,.1,.78],wood,[],.014);k.box([0,.052,-.34],[1.92,.008,.68],black)
      for(const x of [-.72,-.3,-.02,.5,.8])k.box([x,.0568,-.34],[.004,.002,.64],white)
      for(let r=0;r<3;r++){for(const [i,x] of [-.63,-.52,-.4].entries())knob(k,x,.056,-.55+r*.2,.034,(i*2+r)%5*.5-1);knob(k,-.2,.056,-.55+r*.2,.028,r*.4-.4);k.box([-.1,.06,-.55+r*.2],[.022,.01,.04],['#2d6fb4','enamel'])}
      for(const [x,z,a] of [[-.86,-.55,.3],[-.86,-.35,-.5],[-.77,-.35,.4],[.08,-.55,-.3],[.2,-.55,.6],[.33,-.55,-.8],[.08,-.35,.5],[.2,-.35,-.2],[.33,-.35,.9],[.08,-.12,.1],[.2,-.12,-.7],[.33,-.12,.4],[.62,-.55,.5],[.62,-.35,0]])knob(k,x,.056,z,.032,a)
      for(const z of [-.5,-.3])k.box([.42,.06,z],[.022,.01,.04],['#e0862c','enamel']);k.ball([.87,.06,-.56],.014,['#ff3b28','glass'],{n:12});k.box([.87,.06,-.14],[.03,.012,.05],['#e0862c','enamel'])
      for(const [x,l] of [[-.5,.3],[-.15,.16],[.2,.3],[.62,.14]])k.box([x,.0568,-.66],[l,.002,.014],white)
    })
  }}

// The TR-808: knobs for each sound in a row, and below sixteen coloured keys for the sixteen steps of a bar
export const steps=i=>-.79+i*.0995+Math.floor(i/4)*.0
export const tr808={felt:'#3c3c40',look:[0,42,1.15],
  draw(k,m){
    const grey=['#3a3c3d','enamel'],colours=['#c8402c','#de7f2b','#e2c43c','#ece8dc']
    k.pad([0,.08,0],[2.1,.14,1.18],grey,[],.03);k.pad([0,.155,-.02],[2.04,.012,1.1],['#2c2e2f','enamel'],[],.005);k.box([0,.163,-.5],[2,.004,.07],['#c9c5b8','enamel'])
    for(const s of [-1,1])for(const z of [-.45,.45])upright(k,drum(0,.02,.05),black,[s*.9,0,z],18)
    // One column for each sound, pressed to hear it
    m.notes.forEach((n,i)=>{const x=-.5+i*.17;k.box([x,.162,-.1],[.14,.003,.66],['#37393a','enamel']);for(const [j,z] of [-.35,-.2,-.05].entries())knob(k,x,.16,z,.034,(i*3+j*2)%7*.35-1,j?black:['#d9542f','enamel']);m.key(n,{pivot:[x,.17,.14],shift:[0,-.014,0]},()=>k.pad([0,0,0],[.11,.034,.11],['#d8d4c8','enamel'],[],.01))})
    for(const [z,r] of [[-.33,.05],[-.1,.075]])knob(k,-.84,.16,z,r,.4);knob(k,-.68,.16,-.33,.035,-.5);knob(k,.94,.16,-.33,.04,.6);k.box([-.72,.17,.12],[.12,.02,.08],['#c8402c','enamel']);k.box([-.88,.17,.12],[.12,.02,.08],['#c9c5b8','enamel'])
    for(let i=0;i<16;i++)m.key('step'+i,{pivot:[steps(i)+.04,.172,.4],shift:[0,-.012,0]},()=>k.pad([0,0,0],[.078,.036,.17],[colours[Math.floor(i/4)],'enamel'],[],.01))
  },
  /** Small lamps above the sixteen keys. show(list of 16, the step that sounds now) */
  more({group,trash}){
    const dark=new T.Color('#4a1410'),red=new T.Color('#ff3a1e'),pale=new T.Color('#ffd9a0'),shape=new T.SphereGeometry(.014,14,10);trash.push(shape)
    const lamps=Array.from({length:16},(_,i)=>{const look=new T.MeshBasicMaterial({color:dark}),q=new T.Mesh(shape,look);q.position.set(steps(i)+.04,.172,.285);q.userData.key='';group.add(q);trash.push(look);return look})
    return {show(list,now){lamps.forEach((l,i)=>l.color.copy(i===now?pale:list[i]?red:dark))}}
  }}
