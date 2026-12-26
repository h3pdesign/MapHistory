import {INK,FINE,CUT,PALE,ROPE,DARK,n,at,line,area,many,box,ring,words,span} from '../resolution/pen.js'
import {round} from '../resolution/plan.js'
import {hatchWork,mastPlan} from '../resolution/detail.js'

/** Casks, sacks, walls, hatches, planks and other things that every ship needs, in feet like all drawings. */
export const strip=(points,thick=.28,f=CUT)=>area([...points,...[...points].reverse().map(([x,z])=>[x,z-thick])],f,{w:.7})
export const cask=(x,z,l=3.3,r=1.25)=>[area(round([[x,z+r*.8],[x+l/2,z+r],[x+l,z+r*.8]],5).concat(round([[x+l,z-r*.8],[x+l/2,z-r],[x,z-r*.8]],5)),'#b98f58',{w:.7}),many([.08,.27,.73,.92].map(t=>{const h=r*(.8+.2*Math.sin(Math.PI*t));return [[x+l*t,z+h],[x+l*t,z-h]]}),{w:1.1,c:'#4a3f35'}),many([-.45,0,.45].map(k=>[[x+.05,z+r*k],[x+l-.05,z+r*k]]),{w:.4,c:'#7d5c33'})]
export const sack=(x,z)=>area(round([[x,z],[x-.1,z+1],[x+.5,z+1.7],[x+1.3,z+1.6],[x+1.7,z+.9],[x+1.5,z]],4),'#d8c7a0',{w:.7})
export const rolled=(x,z,l)=>[box(x,z,x+l,z+.9,'#efe6d0',{w:.7}),many([.25,.5,.75].map(t=>[[x+l*t,z],[x+l*t,z+.9]]),{w:.8})]
export const coil=(x,z,r=1.5)=>span(0,3,1).map(i=>area(round([[x-r,z+i*.42],[x,z+i*.42-.1],[x+r,z+i*.42],[x+r,z+i*.42+.36],[x,z+i*.42+.28],[x-r,z+i*.42+.36]],3),'#a58a5c',{w:.5}))
export const wall=(x,a,b)=>area([[x-.1,a],[x+.1,a],[x+.1,b],[x-.1,b]],'#7a5a35',{w:.5})
export const plan=(points,sign)=>points.map(([x,y])=>[x,sign*y])
export const ringOf=points=>[...points,...plan(points,-1).reverse()]
export const insetHalf=(points,by)=>points.map(([x,y],i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [x+(b[1]-a[1])/l*by,Math.max(0,y-(b[0]-a[0])/l*by)]})
export const planks=(points,from,to,gap=.85)=>many(span(-Math.floor(15/gap),Math.floor(15/gap),1).map(i=>[[from,i*gap],[to,i*gap]]),{w:.4,c:'#c4ab7c'})
export const hatch=(x0,x1,h,{grate=false,ladder=false}={})=>[box(x0-.35,-h-.35,x1+.35,h+.35,'#b98d5d'),box(x0,-h,x1,h,grate?'#5c4a36':'#3a2f26'),grate?many([...span(x0+.4,x1-.2,.45).map(x=>[[x,-h],[x,h]]),...span(-h+.4,h-.2,.45).map(y=>[[x0,y],[x1,y]])],{w:1.3,c:'#c9a874'}):'',ladder?many(span(x0+.5,x1-.2,.55).map(x=>[[x,-h+.3],[x,h-.3]]),{w:1.8,c:'#c9a874'}):'',hatchWork(x0,x1,h)]
export const mastSpot=(m,r)=>[ring(m.x,0,r*1.35,{f:'#c9a874'}),ring(m.x,0,r,{f:'#e3c48d'}),mastPlan(m.x,r),ring(m.x,0,r*.2,{f:INK})]
export const named=(x,y,list,s=8.5)=>list.map((w,i)=>words(x,y-(i-(list.length-1)/2)*.98-.25,w,{s}))
export const boatPlan=(x,y,l,w,f='#e8dcbf')=>[area(round([[x,y-w*.62],[x+l*.25,y-w*.95],[x+l*.55,y-w],[x+l*.85,y-w*.6],[x+l,y],[x+l*.85,y+w*.6],[x+l*.55,y+w],[x+l*.25,y+w*.95],[x,y+w*.62]],5),f,{w:1}),many([.2,.4,.6,.78].map(t=>[[x+l*t,y-w*(.93-(t>.7?.25:0))],[x+l*t,y+w*(.93-(t>.7?.25:0))]]),{w:1.8,c:'#a98250'})]
export const door=(x,y,l,up,way=-1)=>{const tip=[x+way*l*.8,y+up*l*.6];return [line([[x,y],[x+way*l,y]],{w:2.6,c:PALE}),line([[x,y],tip],{w:1.3}),`<path d="M${at(tip)}A${n(l*10)} ${n(l*10)} 0 0 ${way*up>0?1:0} ${at([x+way*l,y])}" fill="none" stroke="${FINE}" stroke-width=".6" stroke-dasharray="2 2"/>`]}
