// A monk and a nun as small sculptures for the picture of their museum on the start page. x points forward, y up, z to the right hand, in metres.
import {landKit} from '/src/land/kit.js'
import {head} from '/src/land/bodyParts.js'

const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t)
const between=(rows,t)=>{const q=Math.max(0,Math.min(rows.length-1.0001,t*(rows.length-1))),i=Math.floor(q);return rows[i].map((v,k)=>mix(v,rows[i+1][k],ease(q-i)))}
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)))

/** Cloth with two sides: p(t,u) is a place on it, t from its front edge to the back, u along the edge. */
const cloth=(k,look,rows,n,p,thick=.006)=>k.loft(many(n,u=>{
  const line=many(rows,t=>p(t,u)),next=many(rows,t=>p(t,Math.min(1,u+.004))),before=many(rows,t=>p(t,Math.max(0,u-.004)))
  const inner=line.map((v,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(rows-1,i+1)],e=b.map((q,j)=>q-a[j]),f=next[i].map((q,j)=>q-before[i][j]),c=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...c)||1;return v.map((q,j)=>q+c[j]/l*thick)})
  return [...line,...inner.reverse()]
}),look,{smooth:true})
function figure(k,{habit,over,hood,veil,wimple,girdle,beard,hair,skin='#d9ab8a',seed=1}){
  const look=c=>[c,'shade']
  // height, reach to the front and back, reach to each side
  const body=[[.015,.235,.255],[.3,.215,.24],[.62,.19,.222],[.9,.165,.2],[1.05,.15,.185],[1.2,.158,.2],[1.33,.145,.205],[1.42,.1,.165],[1.47,.066,.085],[1.5,.06,.066]]
  const folds=(h,a)=>{const low=Math.max(0,Math.min(1,(1.02-h)/.9));return low*(.017*Math.pow(Math.abs(Math.sin(a*5.5+seed+.5*Math.sin(h*3+a))),.7)-.008+.007*Math.sin(a*17+seed*3+h*2))}
  const skirt=(d=0,from=0,to=1,a0=0,a1=TAU,n=140)=>many(70,t=>{const [h,f,s]=between(body,mix(from,to,t));return many(n,u=>{const a=mix(a0,a1,u),r=folds(h,a)+d;return [(f+r)*Math.cos(a),h,(s+r)*Math.sin(a)]})})
  k.loft(skirt(),look(habit),{smooth:true})
  // The scapular: a strip of cloth in front and behind
  if(over)for(const mid of [0,Math.PI])k.loft(many(60,t=>{const [h,f]=between(body,mix(.045,.68,t));return many(24,u=>{const z=mix(-.135,.135,u),edge=1-Math.pow(Math.abs(u*2-1),8)*.012/.03;const x=f*Math.sqrt(Math.max(.1,1-(z/.27)**2))+.02*edge+.004*Math.sin(z*50+h*2+seed)*Math.min(1,(1.2-h));return [mid?-x:x,h,z]})}),look(over),{smooth:true})
  // Wide sleeves that meet in front; the hands are inside
  for(const s of [-1,1]){
    const way=[[-.01,1.385,.1],[-.01,1.33,.165],[0,1.2,.2],[.05,1.07,.205],[.14,1.045,.15],[.2+.012*s,1.045,.05],[.215+.012*s,1.045,-.03]],wide=[[.05,.05],[.066,.066],[.07,.07],[.085,.075],[.105,.07],[.125,.062],[.115,.05]]
    k.tube(way.map(([x,y,z])=>[x,y,z*s]),wide,look(habit),{n:44,steps:10,across:[0,1,0],relief:(u,w)=>.006*Math.sin(w*3+u*19+seed)*Math.sin(u*3)+.003*Math.sin(w*7-u*13)})
  }
  if(girdle)k.tube([[.185,.98,.1],[.215,.8,.105],[.225,.55,.11],[.232,.36,.112]],[[.009,.009],[.008,.008],[.008,.008],[.008,.008]],look(girdle),{n:10,steps:10}),[.62,.56,.5].forEach(y=>k.ball([.224,y,.109],[.015,.017,.015],look(girdle)))
  k.at([.02,1.61,0],[0,0,-.06],()=>{
    head(k,{hair,beard,head:veil?'cap':'bare',brows:hair},seed,[skin,'skin'])
    // Cloth around the head: arches from the edge at the face to the back
    const arch=(rows,colour,n=70)=>cloth(k,look(colour),rows.length*6,n,(t,u)=>{const [x,top,side,low,back]=between(rows,t),a=mix(-1,1,u),q=Math.abs(a);const up=Math.min(1,q/.55),down=Math.max(0,(q-.55)/.45),y=q<.55?mix(0,top,Math.cos(up*Math.PI/2)**.85):mix(0,low,down),z=(q<.55?side*Math.sin(up*Math.PI/2)**.85:side*(1+down*(low<-.2?.42:.12)))*Math.sign(a);return [x-back*down+.003*Math.sin(u*26+x*30),y+.004*Math.sin(t*14+u*9),z]})
    if(hood)arch([[.122,.122,.09,-.15,.05],[.114,.138,.106,-.17,.06],[.05,.15,.117,-.18,.04],[-.02,.152,.118,-.2,.02],[-.09,.142,.1,-.2,0],[-.15,.125,.07,-.2,-.02],[-.2,.095,.03,-.19,-.05],[-.215,.08,.004,-.18,-.07]],hood)
    if(veil){
      arch([[.094,.072,.064,-.125,.045],[.1,.08,.074,-.135,.05],[.082,.115,.092,-.15,.05],[.03,.133,.107,-.17,.03],[-.05,.13,.1,-.17,.02],[-.11,.1,.06,-.17,0],[-.13,.07,.004,-.17,0]],wimple)
      arch([[.062,.13,.106,-.19,.075],[.068,.14,.118,-.2,.085],[.01,.152,.13,-.26,.085],[-.06,.15,.128,-.38,.05],[-.12,.125,.1,-.48,.01],[-.155,.09,.06,-.52,.0],[-.165,.07,.004,-.53,0]],veil)
      // The white cloth below the chin
      cloth(k,look(wimple),26,60,(t,u)=>{const h=mix(-.085,-.26,t),r=mix(.062,.2,ease(t)**1.1),s=mix(.075,.2,ease(t)),a=mix(-1.9,1.9,u);return [.012+(r+.003*Math.sin(a*14))*Math.cos(a)*(1-.05*t),h-.035*Math.cos(a)*t,s*Math.sin(a)]})
    }
  })
  // The cape of the hood on the shoulders
  if(hood)k.loft(many(30,t=>{const h=mix(1.49,1.235,t),r=mix(.075,.215,Math.sin(t*1.45)),s=mix(.085,.275,Math.sin(t*1.5));return many(100,u=>{const a=u*TAU,f=t*(.006*Math.sin(a*9+seed)+.004*Math.sin(a*15));return [(r+f)*Math.cos(a),h-.05*t*Math.cos(a)**2*(Math.cos(a)>0?1:.6),(s+f)*Math.sin(a)]})}),look(hood),{smooth:true})
}
export function buildHabit(who){
  const k=landKit()
  figure(k,who)
  return {...k.made(5),muzzles:[],felt:'#5b4a35'}
}
