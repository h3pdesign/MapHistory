import {feet,lineAt,water} from './plan.js'

/** Pens for the drawings of the Resolution: every helper gives SVG text. Ten units are one foot, heights go up. */
export const INK='#2b241c',FINE='#6d5d49',CUT='#b98d5d',WOOD='#e6cfa3',PALE='#f3e6c8',DARK='#3a2f26',RED='#a8452f',ROPE='#4a4036',BLUE='#5d87a1',IRON='#3f4346'
export const n=v=>Math.round(v*10)/10
export const at=([x,z])=>n(x*10)+' '+n(-z*10)
export const px=(...p)=>feet(...p)
export const d=(points,close)=>'M'+points.map(at).join('L')+(close?'Z':'')
export const line=(points,{w=1,c=INK,f='none',close=false,o,dash,cap}={})=>`<path d="${d(points,close)}" fill="${f}" stroke="${c}" stroke-width="${w}"${o==null?'':` opacity="${o}"`}${dash?` stroke-dasharray="${dash}"`:''}${cap?' stroke-linecap="round"':''}/>`
export const area=(points,f,o={})=>line(points,{close:true,f,...o})
export const many=(lists,{w=.6,c=FINE,o}={})=>lists.length?`<path d="${lists.map(p=>d(p)).join('')}" fill="none" stroke="${c}" stroke-width="${w}"${o==null?'':` opacity="${o}"`}/>`:''
export const box=(x,z,x2,z2,f=PALE,o={})=>area([[x,z],[x2,z],[x2,z2],[x,z2]],f,{w:.9,...o})
export const ring=(x,z,r,{f='none',c=INK,w=1,o}={})=>`<circle cx="${n(x*10)}" cy="${n(-z*10)}" r="${n(r*10)}" fill="${f}" stroke="${c}" stroke-width="${w}"${o==null?'':` opacity="${o}"`}/>`
export const words=(x,z,text,{s=11,anchor='middle',c=INK,o,turn}={})=>`<text x="${n(x*10)}" y="${n(-z*10)}" font-size="${s}" text-anchor="${anchor}" fill="${c}" font-family="Georgia,'Times New Roman',serif" font-style="italic"${o==null?'':` opacity="${o}"`}${turn?` transform="rotate(${turn} ${n(x*10)} ${n(-z*10)})"`:''}>${text}</text>`
export const part=(id,...inner)=>`<g data-part="${id}">${inner.flat(9).join('')}</g>`
export const clip=(id,points,inner)=>`<clipPath id="${id}"><path d="${d(points,true)}"/></clipPath><g clip-path="url(#${id})">${inner.flat(9).join('')}</g>`
export const sheet=(box,name,inner)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" role="img" aria-label="${name}" stroke-linejoin="round">${inner.flat(9).join('')}</svg>`
export const span=(from,to,step)=>Array.from({length:Math.max(0,Math.floor((to-from)/step+1e-6)+1)},(_,i)=>from+i*step)
export const cutLine=(points,from,to)=>[[from,lineAt(points,from)],...points.filter(p=>p[0]>from&&p[0]<to),[to,lineAt(points,to)]]
export const between=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
/** A ruler in feet with the scale of the old drawings below a figure. */
export const ruler=(x,z,length)=>[box(x,z,x+length,z-.6,'#fff',{w:.7}),span(0,length-10,20).map(s=>box(x+s,z,x+s+10,z-.6,INK,{w:.3})),span(0,length,10).map(s=>words(x+s,z-2,s,{s:10,c:FINE})),words(x+length+2.2,z-.9,'ft',{s:10,c:FINE,anchor:'start'})]
/** Repeatable scatter for heaps, so that a drawing is always the same. */
export const noise=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)}
export const seaLine=(from,to)=>line([[from,water],[to,water]],{w:1.2,c:BLUE,o:.75})
/** A man of five feet six, to give the size. */
export const man=(x,z,c='#5b4a3c')=>`<g fill="${c}" opacity=".8">${ring(x,z+5.1,.36,{f:c,c:'none'})}<path d="${d([[x-.55,z+4.6],[x+.55,z+4.6],[x+.75,z+2.7],[x+.42,z+2.7],[x+.4,z],[x+.08,z],[x,z+2.3],[x-.08,z],[x-.4,z],[x-.42,z+2.7],[x-.75,z+2.7]],true)}"/></g>`

export const pole=(a,b,thick,thin=thick*.72,f='#e3c48d',o={})=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[-(b[1]-a[1])/l,(b[0]-a[0])/l],p=thick/24,q=thin/24
  return area([[a[0]+u[0]*p,a[1]+u[1]*p],[b[0]+u[0]*q,b[1]+u[1]*q],[b[0]-u[0]*q,b[1]-u[1]*q],[a[0]-u[0]*p,a[1]-u[1]*p]],f,{w:.8,...o})
}
export const block=(x,z,r=.42)=>`<ellipse cx="${n(x*10)}" cy="${n(-z*10)}" rx="${n(r*7.5)}" ry="${n(r*10)}" fill="#8a6234" stroke="${INK}" stroke-width=".6"/>`
export const rope=(a,b,w=.7,sag=0)=>{
  if(!sag)return line([a,b],{w,c:ROPE})
  const m=[(a[0]+b[0])/2,(a[1]+b[1])/2-sag]
  return `<path d="M${at(a)}Q${at(m)} ${at(b)}" fill="none" stroke="${ROPE}" stroke-width="${w}"/>`
}

/** Small dots for nails and bolts, all in one path: [x, z] each. */
export const dots=(points,{w=.9,c=FINE}={})=>points.length?`<path class="dot" d="${points.map(p=>'M'+at(p)+'h0').join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`:''
/** An arc or ellipse as points. */
export const arc=(x,z,rx,rz=rx,from=0,to=Math.PI*2,steps=24)=>Array.from({length:steps+1},(_,i)=>{const a=from+(to-from)*i/steps;return [x+rx*Math.cos(a),z+rz*Math.sin(a)]})
/** A thick bar between two points. */
export const bar=(a,b,thick,f='#a98250',o={})=>pole(a,b,thick*12,thick*12,f,o)

/* ---- pen drawing ---- */
const solid=new Set([INK,'#5b4a3c']),cut=new Set([CUT]),dark=new Set(['#2b2724','#1d1713','#3a2f26','#33373a','#3a3836','#111','#5c4a36','#33444c','#4a3828'])
/**
 * The same drawing as a black and white pen drawing with thin lines. Coloured areas become white, cut timber and dark things
 * get hatching, and a thick coloured line becomes two thin ones. The classes p1 to p3 keep lines thin at every zoom, see resolution.css.
 */
export function ink(svg){
  const defs='<defs><pattern id="penCut" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff"/><path d="M0 0V4" stroke="#111" stroke-width=".5"/></pattern><pattern id="penDark" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="1.6" height="1.6" fill="#fff"/><path d="M0 0V1.6" stroke="#111" stroke-width=".85"/></pattern></defs>'
  let inClip=false
  return svg.replace(/<(\/?)(\w+)([^>]*?)(\/?)>/g,(tag,end,name,rest,close)=>{
    if(name==='svg')return end?tag:tag+defs
    if(name==='clipPath'){inClip=!end;return tag}
    if(end||inClip)return tag
    const get=k=>rest.match(new RegExp(' '+k+'="([^"]*)"'))?.[1],drop=k=>{rest=rest.replace(new RegExp(' '+k+'="[^"]*"'),'')}
    const fill=get('fill'),stroke=get('stroke'),width=+(get('stroke-width')??1),opacity=+(get('opacity')??1)
    if(name==='text'){drop('fill');return `<text${rest} fill="#111">`}
    if(fill==null&&stroke==null)return tag
    if(opacity<.1&&close)return ''
    for(const k of ['fill','stroke','stroke-width','opacity','fill-opacity'])drop(k)
    const paint=fill==null||fill==='none'?fill:fill.startsWith('url')||solid.has(fill)?(solid.has(fill)?'#111':fill):cut.has(fill)?'url(#penCut)':dark.has(fill)?'url(#penDark)':'#fff'
    const f=paint==null?'':` fill="${paint}"`
    if(rest.includes('class="dot"'))return `<${name}${rest}${f} stroke="#111" stroke-width="${width*.7}"/>`
    if(name==='g')return `<g${rest}${f}>`
    if(!stroke||stroke==='none'||!width)return `<${name}${rest}${f} stroke="none"/>`
    if(fill==='none'&&width>=1.5&&!rest.includes('dasharray'))return `<${name}${rest}${f} stroke="#111" stroke-width="${width}"/><${name}${rest}${f} class="core" stroke="#fff" style="--w:${width}" stroke-width="${Math.round((width-.8)*100)/100}"/>`
    return `<${name}${rest}${f} class="${width<.55?'p1':width<1.2?'p2':'p3'}" stroke="#111" stroke-width="${width<.55?.3:width<1.2?.45:.7}"/>`
  })
}
/** Several closed shapes of one colour in one path. */
export const areas=(lists,f,{w=.6,c=INK,o}={})=>lists.length?`<path d="${lists.map(p=>d(p,true)).join('')}" fill="${f}" stroke="${c}" stroke-width="${w}"${o==null?'':` opacity="${o}"`}/>`:''
export const square=(x,z,x2,z2)=>[[x,z],[x2,z],[x2,z2],[x,z2]]
