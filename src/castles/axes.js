import {F} from './timber.js'

/**
 * A frame of its own for a house or a garden that stands askew: u to the right along its front, v towards the viewer, both in metres from
 * [x, z]; turn: degrees by which u runs down to the south. W(side, a, b, c): its face looking to n, s, e or w, from a to b on one axis, at c
 * on the other; of(q) on a face turns such a place into metres along the face.
 */
export function axes(x,z,turn){
  const C=Math.cos(turn/57.29578),S=Math.sin(turn/57.29578),L=(u,v)=>[x+u*C-v*S,z+u*S+v*C]
  const W=(d,a,b,c)=>{const f=d==='n'?F(L(b,c),L(a,c)):d==='s'?F(L(a,c),L(b,c)):d==='e'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
  return {turn,L,W,own:(a,b)=>[(a-x)*C+(b-z)*S,-(a-x)*S+(b-z)*C],at:(u,v,y)=>{const [a,b]=L(u,v);return [a,y,b]},box:(a,b,c,d)=>[L(a,c),L(b,c),L(b,d),L(a,d)]}
}
