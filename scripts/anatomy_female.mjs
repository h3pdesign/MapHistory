// The inner female organs for the atlas of the body, which was measured from a man. They are shaped by hand after school books and lie where
// they would lie in his pelvis: the womb leans over the bladder, the bowel is behind it. Metres. scripts/anatomy.mjs packs them.
import {ball,carve,join,rod} from '../src/biology/carve.js'

const at=[0,.8,.06],{abs,min,sin}=Math
const body=rod([[0,.4,.1,1.15],[0,1.5,.2,1.2],[0,3.6,1.1,1.75],[0,5.4,3.1,2.05],[0,6,4.4,1.75]],{steps:9}),tube=rod([[1.4,6.3,3.6,.4],[2.8,7,3.2,.27],[4.3,6.9,2.2,.32],[5.5,6.1,1.2,.46],[5.7,5,.8,.62]],{steps:9}),band=rod([[1.6,5.6,2.9,.17],[3.3,5,1.8,.15]],{steps:1})
const fringe=Array.from({length:9},(_,i)=>{const a=i/9*6.283,u=Math.cos(a)*.5,w=Math.sin(a)*.5;return rod([[5.7+u,5.1,.8+w,.15],[5.75+u*1.7,4.5,.8+w*1.7,.14],[5.6+u*1.4,4-(i%3)*.12,.75+w*1.4,.04]],{steps:4})})
const womb=(x,y,z)=>{const a=abs(x);let d=join(join(body(x*.86,y,z),tube(a,y,z),.7),band(a,y,z),.3);for(const f of fringe)d=join(d,f(a,y,z),.12);return d}
const ovary=(x,y,z)=>ball(abs(x),y,z,[4.5,4.6,1.2],[1.5,.85,.8])+.03*sin(x*6)*sin(y*7)*sin(z*7)
const vagina=(x,y,z)=>rodV(x*.72,y,z)-.025*sin(y*7+z*2),rodV=rod([[0,.7,.15,1.15],[0,-1.2,.9,1.05],[0,-3.4,2.1,.95],[0,-5.6,3.6,.9]],{steps:8})
const shape=(near,box,step)=>{const g=carve(near,{box,step});return [g.attributes.position.array.map((v,i)=>(v*.01+at[i%3])*1000),new Uint32Array(g.index.array)]}
export const female={womb:()=>shape(womb,[[-7.4,-1.2,-1.4],[7.4,8.4,6.6]],.075),ovaries:()=>shape(ovary,[[-6.4,3.4,.1],[6.4,5.8,2.3]],.07),vagina:()=>shape(vagina,[[-2,-7,-1.4],[2,2.2,5]],.07)}
