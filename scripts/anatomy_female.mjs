// Organs for the atlas of the body that the scan of a man does not give: the female ones, which lie where they would lie in his pelvis (the womb
// leans over the bladder, the bowel is behind it), and the penis, which is shown as a dissection without skin. Shaped by hand after school books,
// plain anatomy for a museum with children among its visitors. Metres. scripts/anatomy.mjs packs them.
import {ball,carve,join,rod} from '../src/biology/carve.js'

const at=[0,.8,.06],{abs,max,min,sin}=Math
const body=rod([[0,.4,.1,1.15],[0,1.5,.2,1.2],[0,3.6,1.1,1.75],[0,5.4,3.1,2.05],[0,6,4.4,1.75]],{steps:9}),tube=rod([[1.4,6.3,3.6,.4],[2.8,7,3.2,.27],[4.3,6.9,2.2,.32],[5.5,6.1,1.2,.46],[5.7,5,.8,.62]],{steps:9}),band=rod([[1.6,5.6,2.9,.17],[3.3,5,1.8,.15]],{steps:1})
const fringe=Array.from({length:9},(_,i)=>{const a=i/9*6.283,u=Math.cos(a)*.5,w=Math.sin(a)*.5;return rod([[5.7+u,5.1,.8+w,.15],[5.75+u*1.7,4.5,.8+w*1.7,.14],[5.6+u*1.4,4-(i%3)*.12,.75+w*1.4,.04]],{steps:4})})
const womb=(x,y,z)=>{const a=abs(x);let d=join(join(body(x*.86,y,z),tube(a,y,z),.7),band(a,y,z),.3);for(const f of fringe)d=join(d,f(a,y,z),.12);return d}
const ovary=(x,y,z)=>ball(abs(x),y,z,[4.5,4.6,1.2],[1.5,.85,.8])+.03*sin(x*6)*sin(y*7)*sin(z*7)
// A canal with cross folds inside. Its left half is taken away as far as the ring at the end, so that one sees them and the neck of the womb.
const canal=[[0,1.1,.05,1.3],[0,-1.2,.9,1.12],[0,-3.4,2.1,1],[0,-5.9,3.8,.95]],outside=rod(canal,{steps:8}),inside=rod([...canal.map(([x,y,z,r])=>[x,y,z,r*.62]),[0,-7.4,4.8,.6]],{steps:8})
const vagina=(x,y,z)=>{const way=z*.5-y*.85,fold=.075*sin(way*11+sin(x*3)*.6);return max(outside(x*.72,y,z),-(inside(x*.66,y,z)+fold),min(x-.12,4.9-way),way-6.9)}
const arch=rod([[0,-2.5,6.5,.42],[0,-2.1,7.7,.45],[0,-2.6,8.6,.45],[0,-3.5,8.9,.4]],{steps:8}),leg=rod([[.25,-2.5,6.5,.42],[1.5,-3.1,5,.45],[2.9,-3.9,3,.42],[4.2,-4.4,.9,.2]],{steps:8}),bulb=rod([[.35,-3.2,7,.3],[1.35,-4.5,5.8,.6],[1.85,-5.5,4.3,.68],[1.75,-5.9,3.2,.4]],{steps:8})
const clitoris=(x,y,z)=>{const a=abs(x);return join(join(join(arch(x,y,z),ball(x,y,z,[0,-3.75,8.95],[.42,.5,.46]),.12),leg(a,y,z),.35),bulb(a,y,z),.12)}
// The two upper bodies with their legs on the pubic bones, the lower one with its bulb around the urethra, and the glans at its end.
const upper=rod([[4,-4.1,.6,.3],[2.6,-3.8,3.2,.62],[1,-3.5,6.4,.75],[.66,-3.4,8.9,.78],[.64,-4.7,11,.78],[.62,-7.6,12,.76],[.6,-10.2,12.1,.66],[.42,-11.2,12.1,.4]],{steps:9})
const lower=rod([[0,-2.6,2.5,.28],[0,-3.6,2.7,.32],[0,-4.9,3.3,.95],[0,-4.9,5.4,.72],[0,-4.6,8,.6],[0,-5.5,10,.58],[0,-7.9,11,.56],[0,-10.6,11.4,.62]],{steps:9})
const glans=(x,y,z)=>max(join(ball(x,y,z,[0,-11.3,11.85],[1.42,1.35,1.36]),ball(x,y,z,[0,-10.75,11.9],[1.47,.6,1.4]),.5),-ball(x,y,z,[0,-12.7,11.7],[.09,.3,.24]))
const penis=(x,y,z)=>join(join(upper(abs(x),y,z),lower(x,y,z),.1),glans(x,y,z),.06)
// The outer organs of the man for the view of the full body, at rest like those of a statue. They grow softly out of the skin, whose front is given by height.
const front=[[-1,10.8],[-2,10.65],[-4,10.3],[-6,9.75],[-8,9.45],[-10,8.75],[-12,7.7],[-14,6]],skinAt=y=>{let i=0;while(i<front.length-2&&y<front[i+1][0])i++;const [a,u]=front[i],[b,v]=front[i+1];return u+(v-u)*min(1,max(0,(y-a)/(b-a)))}
const hang=rod([[0,-2.9,9.6,1.35],[0,-4.1,11.1,1.32],[0,-6,11.95,1.25],[0,-8.1,12,1.27],[0,-9.2,11.85,1.05],[0,-9.95,11.7,.55]],{steps:9})
const outer=(x,y,z)=>{
  const a=abs(x),bag=join(ball(a,y,z,[1.55,-8.1,9.9],[1.95,2.75,2]),ball(x,y,z,[0,-5.3,9.5],[2.5,1.8,1.6]),1.2)+.03*sin(y*5+sin(x*3))*max(0,min(1,-5.5-y))
  return max(join(join(hang(x,y,z),bag,.35),z-skinAt(y)+.13,1.1),Math.hypot(x/4.3,(y+6.4)/5.4)*4.5-4.5,skinAt(y)-1.2-z)
}
// Long hair around the measured head, parted in the middle, down to the waist. It leaves the face free.
const crown=[0,1.55,.093],fall=rod([[0,0,-3,8.6],[0,-6,-5.2,8.3],[0,-11,-6.6,8],[0,-17,-10.4,8.2],[0,-24,-13.2,7.8],[0,-32,-13.8,7.6],[0,-41,-13.6,7],[0,-50,-12.6,5.4]],{flat:.34,steps:6}),lock=rod([[6.6,3,1.5,2.6],[7.9,-3,-.5,2.3],[7.6,-9,-2.4,2.3],[8.2,-15,-6.2,2.2],[7.6,-23,-11.6,2.2],[7,-32,-13.4,2.1],[6,-42,-13.2,1.8],[4.6,-50,-12.4,1.2]],{steps:7})
const longhair=(x,y,z)=>{
  const a=abs(x),turn=Math.atan2(x,-z),d=join(join(ball(x,y,z,[0,.1,-.3],[8.9,10.5,10.9]),fall(x,y,z),2),lock(a,y,z),1.5)
  const strand=.14*sin(turn*26+sin(y*.3)*1.2)+.06*sin(turn*47+y*.3),part=.55*Math.exp(-((x/.45)**2))*(y>4&&z>-5?1:0)
  return max(d+strand+part,-ball(x,y,z,[0,-4.2,12.4],[6.7,10,9.2]))
}
const shape=(near,box,step,at0=at)=>{const g=carve(near,{box,step});return [g.attributes.position.array.map((v,i)=>(v*.01+at0[i%3])*1000),new Uint32Array(g.index.array)]}
export const female={longhair:()=>shape(longhair,[[-11.5,-59,-22],[11.5,11.4,12]],.3,crown),womb:()=>shape(womb,[[-7.4,-1.2,-1.4],[7.4,8.4,6.6]],.075),ovaries:()=>shape(ovary,[[-6.4,3.4,.1],[6.4,5.8,2.3]],.07),vagina:()=>shape(vagina,[[-2.1,-7.4,-1.6],[2.1,2.6,5.4]],.06),clitoris:()=>shape(clitoris,[[-4.6,-6.6,.4],[4.6,-1.4,9.7]],.06)}
export const male={outer:()=>shape(outer,[[-4.6,-12.4,5],[4.6,-.6,13.8]],.08),penis:()=>shape(penis,[[-4.5,-13,0],[4.5,-2,13.6]],.07)}
