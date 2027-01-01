import {buildUnit} from '../land/soldiers.js'

// The men of the watch, dressed as the Kriegsmarine was at sea in May 1941: dark blue jackets and trousers, side caps, officers in long coats with peaked caps.
// They are types, no portraits. Each is there in three grades: near, some steps away, and far.
const navy='#1b2230',cap='#171d29',man={modern:true,legs:navy,coat:navy,collar:navy,skirt:.8,flare:.02,boots:['#141416','leather'],wide:true,head:'fieldcap',hat:cap,hold:'rest',buttons:'brass'}
const kinds={stand:[{},{pose:'step'}],look:[{hold:'glasses'}],officer:[{head:'peaked',hat:'#1a202c',skirt:.56,hold:'back'},{head:'peaked',hat:'#1a202c',skirt:.56,hold:'glasses'}]}
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4

/** Points that lie in one cell of a grid become one. */
function coarse({at,turn,tint},cell){
  const key=new Map(),p=[],n=[],c=[],index=[],many=at.length/3,to=new Uint32Array(many)
  for(let i=0;i<many;i++){
    const k=[0,1,2].map(j=>Math.round(at[i*3+j]/cell)).join()+'|'+Math.round(tint[i*3]*40)+Math.round(tint[i*3+2]*40);let j=key.get(k)
    if(j===undefined){j=p.length;key.set(k,j);p.push([0,0,0,0]);n.push([0,0,0]);c.push([tint[i*3],tint[i*3+1],tint[i*3+2]])}
    for(let q=0;q<3;q++){p[j][q]+=at[i*3+q];n[j][q]+=turn[i*3+q]}p[j][3]++;to[i]=j
  }
  for(let i=0;i<many;i+=3){const [a,b,d]=[to[i],to[i+1],to[i+2]];if(a!==b&&b!==d&&a!==d)index.push(a,b,d)}
  return {at:Float32Array.from(p.flatMap(q=>[q[0]/q[3],q[1]/q[3],q[2]/q[3]])),turn:Float32Array.from(n.flatMap(q=>{const l=Math.hypot(...q)||1;return q.map(v=>v/l)})),tint:Float32Array.from(c.flat()),index:Uint32Array.from(index)}
}
export function buildMen(){
  return Object.entries(kinds).flatMap(([what,list])=>list.map(change=>{
    const {group}=buildUnit({dress:{...man,...change},figures:[[0,0,{}]]},.9),at=[],turn=[],tint=[]
    for(const m of group.children){
      const [colour]=JSON.parse(m.userData.key),hex=Array.isArray(colour)?colour[0]:colour,rgb=[1,3,5].map(i=>linear(parseInt(hex.slice(i,i+2),16)/255)),p=m.geometry.attributes.position.array,n=m.geometry.attributes.normal.array
      for(let i=0;i<p.length;i++){at.push(p[i]);turn.push(n[i]);tint.push(rgb[i%3])}
    }
    // The glasses he looks through
    if(change.hold==='glasses')for(const z of [-.032,.032])for(const [x0,x1,r] of [[.125,.185,.019],[.185,.265,.027]])for(let i=0;i<8;i++){
      const [a,b]=[i/8,(i+1)/8].map(k=>k*Math.PI*2),q=(x,w)=>[x,1.632+r*Math.cos(w),z+r*Math.sin(w)],out=w=>[0,Math.cos(w),Math.sin(w)]
      for(const [c,w] of [[x0,a],[x1,a],[x1,b],[x0,a],[x1,b],[x0,b]]){at.push(...q(c,w));turn.push(...out(w));tint.push(.012,.013,.026)}
      for(const [x,d] of [[x1,1]])for(const c of [[x,1.632,z],q(x,a),q(x,b)]){at.push(...c);turn.push(d,0,0);tint.push(.02,.03,.04)}
    }
    let low=1e9;for(let i=1;i<at.length;i+=3)low=Math.min(low,at[i]);for(let i=1;i<at.length;i+=3)at[i]-=low
    const whole={at,turn,tint};return {what,grades:[coarse(whole,.0035),coarse(whole,.026),coarse(whole,.075)]}
  }))
}
