import {line,area,many,box,ring,words,span,INK,FINE} from '../../resolution/pen.js'
import {lineAt} from '../bismarck/plan.js'

/** Colours and fittings that the drawings of the steel ships share. Ten units are one metre. */
export const HULL='#99a1a5',SIDE='#c3c9cb',PALE='#dfe3e4',DIM='#7d868b',RED='#93493d',BOOT='#3a3836',TEAK='#d8bb88',GLASS='#33444c',GUN='#6f787d',CUT='#b98d5d',BLUE='#5d87a1',OIL='#8a7a5a',HEAT='#d8a08a',POWDER='#d9c27a',ROOM='#eef0ee',PAPER='#fbf7ec',SHELL='#8d959a',RADIO='#c5cfe0',SHELLS='#a9b59a'
export const thin={w:.45}
// Keep the bevel inside the profile's outer radius. Stroke widths are drawing units (10 per metre).
export const portLight=(x,z,r,f=GLASS)=>ring(x,z,r-.02,{f,c:f===GLASS?DIM:BOOT,w:.4})

export const mirror=points=>[...points,...points.map(([x,y])=>[x,-y]).reverse()]
export const bar=(a,b,t,f=SIDE,o={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[-(b[1]-a[1])/l*t/2,(b[0]-a[0])/l*t/2];return area([[a[0]+u[0],a[1]+u[1]],[b[0]+u[0],b[1]+u[1]],[b[0]-u[0],b[1]-u[1]],[a[0]-u[0],a[1]-u[1]]],f,{w:.4,...o})}
export const man=(x,z,c='#5b4a3c')=>`<g fill="${c}" opacity=".85">${ring(x,z+1.62,.12,{f:c,c:'none'})}${area([[x-.2,z+1.45],[x+.2,z+1.45],[x+.24,z+.85],[x+.14,z+.85],[x+.13,z],[x-.13,z],[x-.14,z+.85],[x-.24,z+.85]],c,{w:0})}</g>`
export const scale=(x,z,length,step)=>[box(x,z,x+length,z-.7,'#fff',{w:.5}),span(0,length-step,step*2).map(s=>box(x+s,z,x+s+step,z-.7,INK,{w:.3})),span(0,length,step).map(s=>words(x+s,z-2.1,s,{s:step<5?5:11,c:FINE})),words(x+length+(step<5?.8:3),z-.7,'m',{s:step<5?5:11,c:FINE,anchor:'start'})]
export const boat=(x,z,l=11)=>[area([[x-l/2,z+1.4],[x-l/2+.8,z],[x+l/2-1.6,z],[x+l/2,z+1.6]],'#e6cfa3',{w:.5}),line([[x-l/2+.2,z+1.1],[x+l/2-.3,z+1.2]],{w:.3})]
export const plane=(x,z)=>[area([[x-5.4,z+2.6],[x-4,z+2.1],[x+3.6,z+1.7],[x+5.2,z+2.2],[x+5.2,z+3.1],[x+3.4,z+3.4],[x+1.4,z+4.1],[x-.6,z+3.7],[x-5.5,z+3.1]],'#7f8f86',{w:.5}),area([[x-5.6,z+2.8],[x-6,z+4.3],[x-4.9,z+4.3],[x-4.2,z+3.1]],'#7f8f86',{w:.4}),area([[x-3.8,z+.5],[x-2.8,z+.1],[x+3.6,z+.1],[x+4.9,z+.8],[x+3.2,z+1.1],[x-3,z+1]],PALE,{w:.5}),many([[[x+2.4,z+1.1],[x+2,z+1.9]],[[x-.6,z+1.1],[x-.4,z+2]],[[x+5.3,z+1.2],[x+5.3,z+4]]],{w:.5}),box(x-.3,z+3.7,x+1.6,z+4.1,GLASS,{w:.3})]
export const lamp=(x,z)=>[box(x-.5,z,x+.5,z+.6,DIM,{w:.3}),ring(x,z+1.2,.85,{f:PALE,w:.5}),ring(x,z+1.2,.55,{f:'#f8f4dc',w:.3})]
export const railing=(from,to,z)=>many([[[from,z+1],[to,z+1]],[[from,z+.5],[to,z+.5]],...span(from,to,1.7).map(q=>[[q,z],[q,z+1]])],{w:.2,c:DIM})
export const breadth=(edge,x)=>x<edge[0][0]||x>edge.at(-1)[0]?0:lineAt(edge,x)
export const drum=([x,z,z2,arm,r],s=1)=>[box(x-r,z,x+r,z2,PALE,{w:.5}),box(x-.5,z+(z2-z)*.4,x+.5,z+(z2-z)*.4+1,SIDE,{w:.5}),ring(x,z+(z2-z)*.4+.5,.28,{f:GLASS,w:.3}),line([[x-r,z2],[x+r,z2]],{w:.8,c:DIM})]
export const propeller=(x,z,r=2.35,edge=true)=>edge?[area([[x-1.7,z],[x-.6,z+.6],[x+.9,z+.6],[x+.9,z-.6],[x-.6,z-.6]],'#c9a24b',{w:.4}),area([[x-.5,z+.5],[x-.7,z+r],[x+.1,z+r-.3],[x+.6,z+.5]],'#c9a24b',{w:.4}),area([[x-.4,z-.5],[x+.2,z-r*.92],[x+.9,z-r*.8],[x+.6,z-.5]],'#c9a24b',{w:.4})]:
  [span(0,2,1).map(i=>{const a=Math.PI/2+i*Math.PI*2/3,c=Math.cos,s=Math.sin;return area([[.2,-1],[.35,-.62],[.55,-.52],[.75,-.44],[.9,-.3],[.98,-.12],[1,.06],[.95,.24],[.82,.36],[.62,.44],[.42,.52],[.2,.9]].map(([q,w])=>[x+r*q*c(a+w),z+r*q*s(a+w)]),'#c9a24b',{w:.5})}),ring(x,z,.62,{f:'#a9853a',w:.5})]
export const fills={boiler:HEAT,turbine:'#a9bcc6',generator:'#b9c9a8',magazine:POWDER,shells:SHELLS,oil:OIL,crew:ROOM,plot:RADIO}
export const furnish={
  boiler:(x,x2)=>[0,1].map(i=>{const q=x+.4+i*(x2-x)/2,w=(x2-x)/2-.8;return [area([[q,2],[q+w,2],[q+w*.8,7.6],[q+w*.2,7.6]],'#efe3dc',{w:.5}),ring(q+w/2,7.3,.75,{f:PALE,w:.5}),ring(q+w*.18,2.7,.45,{f:PALE,w:.4}),ring(q+w*.82,2.7,.45,{f:PALE,w:.4}),many([[[q+w*.18,3.1],[q+w*.45,6.7]],[[q+w*.82,3.1],[q+w*.55,6.7]]],{w:.4}),area([[q+w*.4,2.2],[q+w*.6,2.2],[q+w*.5,4]],HEAT,{w:.3})]}),
  turbine:(x,x2)=>[ring(x+2.2,4.2,1.6,{f:PALE,w:.5}),box(x+2.2,3,x2-1.6,5.4,PALE,{w:.5}),box(x+(x2-x)*.45,2.4,x+(x2-x)*.8,6.2,PALE,{w:.5}),many(span(x+3,x2-2,.7).map(q=>[[q,3.1],[q,5.3]]),{w:.2}),bar([x,4.2],[x+1,4.2],.5,DIM)],
  generator:(x,x2)=>span(0,Math.floor((x2-x-3.4)/3),1).map(i=>[box(x+.8+i*3,2.4,x+3.2+i*3,4.4,PALE,{w:.4}),ring(x+2.8+i*3,3.4,.8,{f:SIDE,w:.4})]),
  plot:(x,x2,z,z2)=>[box(x+.6,z+.2,x2-2.6,z+1.2,PALE,{w:.4}),many(span(x+1,x2-3,.7).map(q=>[[q,z+.35],[q,z+1.1]]),{w:.3}),man(x2-1.6,z+.05)],
  radio:(x,x2,z)=>[box(x+.5,z+.2,x2-2.4,z+1.7,PALE,{w:.4}),span(x+1.1,x2-3,.9).map(q=>ring(q,z+1.1,.2,{f:GLASS,w:.2})),man(x2-1.4,z+.05)],
  chain:(x,x2,z,z2)=>many(span(x+.3,x2-.3,.45).map((q,i)=>[[q,z+.2],[q+(i%2?.2:-.2),z2-.6]]),{w:.7}),
  steering:(x,x2,z)=>x<25?[box(x+.6,z+.1,x+3.4,z+1.4,PALE,{w:.4}),box(x+3.8,z+.1,x+5,z+1.6,SIDE,{w:.4})]:[ring(x+2.4,z+1.2,.85,{w:.7}),many([[[x+1.6,z+1.2],[x+3.2,z+1.2]],[[x+2.4,z+.3],[x+2.4,z+2]]],{w:.4})],
  magazine:(x,x2,z)=>span(x+.7,x2-.6,.75).map(q=>box(q-.2,z+.2,q+.2,z+1.5,'#c7ad5a',{w:.2})),
  shellRoom:(x,x2,z)=>span(x+.6,x2-.5,.7).map(q=>area([[q-.17,z+.15],[q+.17,z+.15],[q+.17,z+1.1],[q,z+1.7],[q-.17,z+1.1]],'#5d6b52',{w:.2}))
}
/** Words in a room, broken into lines and made as large as they fit. */
export const label=([,x,x2,y,y2,text])=>{
  const w=x2-x,h=y2-y,parts=text.split(' ')
  let best={s:0,rows:[]}
  for(let n=1;n<=parts.length;n++){
    const lines=Array.from({length:n},()=>[]),most=text.length/n+1
    let i=0
    for(const p of parts){if(lines[i].length&&(lines[i].join(' ')+' '+p).length>most&&i<n-1)i++;lines[i].push(p)}
    const rows=lines.filter(l=>l.length).map(l=>l.join(' ')),s=Math.min(7.5,(w*10-1.5)/(Math.max(...rows.map(r=>r.length))*.5),(h*10-1)/(rows.length*1.12))
    if(s>best.s)best={s,rows}
  }
  return best.rows.map((r,i)=>words((x+x2)/2,(y+y2)/2+((best.rows.length-1)/2-i)*best.s*.112-best.s*.032,r,{s:Math.round(best.s*10)/10}))
}
export const shade=mm=>mm>=300?'#1d1713':mm>=200?'#55504c':mm>=140?'#7d7672':mm>=100?'#a59e98':mm>=60?'#c7c1bb':'#e2ddd6'
export const ruler=(x,z,l,step,t,s)=>[box(x,z,x+l,z-t,'#fff',{w:.12}),span(0,l-step,step*2).map(q=>box(x+q,z,x+q+step,z-t,INK,{w:.1})),span(0,l,step).map(q=>words(x+q,z-t-s*.1,q===l?q+' m':q,{s,c:FINE}))]
